import express from 'express';
import { createChatCompletion } from '../services/llm.js';
import { saveMessage, getConversationMessages, createConversation } from '../services/conversation.js';
import { getUserPreferences } from '../services/preferences.js';
import { getFinancialData } from '../services/financial.js';

const router = express.Router();

router.post('/message', async (req, res) => {
  try {
    const { conversationId, message, companyId, companyName, reportPeriod, userId = 'default' } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    let convId = conversationId;
    
    if (!convId) {
      convId = createConversation(companyId, companyName, reportPeriod);
    }

    saveMessage(convId, 'user', message);

    const conversationHistory = getConversationMessages(convId);
    const preferences = getUserPreferences(userId);
    const financialData = getFinancialData(companyId, reportPeriod);

    const systemPrompt = buildSystemPrompt(preferences, financialData, companyName, reportPeriod);

    const aiResponse = await createChatCompletion(
      systemPrompt,
      conversationHistory,
      message
    );

    saveMessage(convId, 'assistant', aiResponse.content, JSON.stringify(aiResponse.citations));

    res.json({
      conversationId: convId,
      response: aiResponse.content,
      citations: aiResponse.citations
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process message', details: error.message });
  }
});

router.get('/conversation/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const messages = getConversationMessages(id);
    
    res.json({ messages });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({ error: 'Failed to get conversation' });
  }
});

function buildSystemPrompt(preferences, financialData, companyName, reportPeriod) {
  const perspective = preferences?.perspective || 'investor';
  const focusMetrics = preferences?.focus_metrics ? JSON.parse(preferences.focus_metrics) : ['ROE', 'Cash Flow'];
  
  let perspectiveGuide = '';
  if (perspective === 'investor') {
    perspectiveGuide = '关注估值、增长潜力、投资回报率和股息。';
  } else if (perspective === 'analyst') {
    perspectiveGuide = '关注财务比率、勾稽关系、行业对标和深度分析。';
  } else if (perspective === 'corporate_finance') {
    perspectiveGuide = '关注成本结构、预算对比、流动性管理和运营效率。';
  }

  return `你是一个专业的财报分析助手，正在分析 ${companyName} 的 ${reportPeriod} 财报。

用户偏好：
- 分析视角：${perspective}
- ${perspectiveGuide}
- 重点关注指标：${focusMetrics.join('、')}

财报数据摘要：
${JSON.stringify(financialData, null, 2)}

请基于财报数据回答用户问题，并：
1. 提供具体数据支撑
2. 标注数据来源（使用 [1], [2] 等引用标记）
3. 根据用户偏好调整分析重点
4. 保持专业但易懂的语言
5. 对比历史数据和同行业表现

当提供数据时，请在 citations 数组中包含引用信息，格式如下：
{
  "id": 1,
  "source": "2024 Q3 财报",
  "page": "第15页",
  "section": "利润表",
  "content": "具体数据摘要"
}`;
}

export default router;
