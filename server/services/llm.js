import axios from 'axios';
import logger from './logger.js';

const TONGYI_API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation';

function getTongyiApiKey() {
  const apiKey = process.env.TONGYI_API_KEY;
  if (!apiKey) {
    logger.error('TONGYI_API_KEY not configured in environment variables');
    throw new Error('TONGYI_API_KEY 未配置，请检查 .env 文件');
  }
  return apiKey;
}

export async function createChatCompletion(systemPrompt, conversationHistory, userMessage) {
  try {
    const TONGYI_API_KEY = getTongyiApiKey();
    
    // 构建消息历史
    const messages = [
      { role: 'system', content: systemPrompt }
    ];
    
    // 添加对话历史
    conversationHistory.forEach(msg => {
      messages.push({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      });
    });
    
    // 添加当前问题
    messages.push({
      role: 'user',
      content: `${userMessage}\n\n请以 JSON 格式回答，包含以下字段：
{
  "content": "回答内容（使用 Markdown 格式）",
  "citations": [
    {
      "id": 1,
      "source": "数据来源",
      "page": "页码",
      "section": "章节",
      "content": "引用内容摘要"
    }
  ]
}`
    });

    logger.info('Sending request to Tongyi Qianwen API');

    const response = await axios.post(
      TONGYI_API_URL,
      {
        model: 'qwen-plus',
        input: {
          messages: messages
        },
        parameters: {
          result_format: 'message',
          temperature: 0.7,
          max_tokens: 2000
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${TONGYI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    logger.info('Received response from Tongyi API');

    const text = response.data.output.choices[0].message.content;

    // 尝试解析 JSON 响应
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          content: parsed.content || text,
          citations: parsed.citations || []
        };
      }
    } catch (parseError) {
      logger.warn('Failed to parse JSON response, using raw text');
    }

    // 如果无法解析 JSON，返回原始文本
    return {
      content: text,
      citations: []
    };

  } catch (error) {
    logger.error('Tongyi API error:', error.response?.data || error.message);
    
    return {
      content: `抱歉，我遇到了一些技术问题。请稍后再试。\n\n错误详情：${error.message}`,
      citations: []
    };
  }
}

export async function createStreamingCompletion(systemPrompt, conversationHistory, userMessage, onChunk) {
  try {
    const TONGYI_API_KEY = getTongyiApiKey();
    
    const messages = [
      { role: 'system', content: systemPrompt }
    ];
    
    conversationHistory.forEach(msg => {
      messages.push({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      });
    });
    
    messages.push({ role: 'user', content: userMessage });

    logger.info('Sending streaming request to Tongyi API');

    const response = await axios.post(
      TONGYI_API_URL,
      {
        model: 'qwen-plus',
        input: {
          messages: messages
        },
        parameters: {
          result_format: 'message',
          temperature: 0.7,
          max_tokens: 2000,
          incremental_output: true
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${TONGYI_API_KEY}`,
          'Content-Type': 'application/json',
          'X-DashScope-SSE': 'enable'
        },
        responseType: 'stream',
        timeout: 60000
      }
    );

    let fullContent = '';
    
    response.data.on('data', (chunk) => {
      const lines = chunk.toString().split('\n').filter(line => line.trim());
      
      for (const line of lines) {
        if (line.startsWith('data:')) {
          try {
            const data = JSON.parse(line.slice(5));
            if (data.output?.choices?.[0]?.message?.content) {
              const content = data.output.choices[0].message.content;
              fullContent += content;
              onChunk(content);
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    });

    return new Promise((resolve, reject) => {
      response.data.on('end', () => resolve(fullContent));
      response.data.on('error', reject);
    });

  } catch (error) {
    logger.error('Streaming error:', error);
    throw error;
  }
}
