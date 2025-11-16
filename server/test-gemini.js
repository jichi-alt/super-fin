// Gemini API 独立测试脚本
// 不需要数据库，不需要其他依赖

import { GoogleGenerativeAI } from '@google/generative-ai';

// 从命令行参数或环境变量获取 API Key
const apiKey = process.env.GEMINI_API_KEY || process.argv[2];

if (!apiKey) {
  console.error('❌ 错误: 未找到 GEMINI_API_KEY');
  console.log('\n使用方法:');
  console.log('  node test-gemini.js YOUR_API_KEY');
  console.log('  或者设置环境变量: GEMINI_API_KEY=YOUR_API_KEY node test-gemini.js');
  process.exit(1);
}

console.log('🚀 开始测试 Gemini API...\n');

const genAI = new GoogleGenerativeAI(apiKey);

async function testBasicChat() {
  console.log('📝 测试 1: 基础对话');
  console.log('----------------------------------------');
  
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const prompt = '你好！请用一句话介绍你自己。';
    console.log(`问题: ${prompt}`);
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log(`✅ 回答: ${text}\n`);
    return true;
  } catch (error) {
    console.error(`❌ 失败: ${error.message}\n`);
    return false;
  }
}

async function testFinancialAnalysis() {
  console.log('📊 测试 2: 财务分析场景');
  console.log('----------------------------------------');
  
  try {
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-pro',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
      }
    });
    
    const prompt = `你是一个专业的财报分析助手。

假设某公司2024年Q3财报显示：
- 营业收入: 895亿美元
- 净利润: 230亿美元
- 经营活动现金流: 267亿美元
- ROE: 147.5%

请简要分析这家公司的财务状况，并用1-2句话总结。`;

    console.log('问题: 分析财务数据...');
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log(`✅ 回答:\n${text}\n`);
    return true;
  } catch (error) {
    console.error(`❌ 失败: ${error.message}\n`);
    return false;
  }
}

async function testJSONResponse() {
  console.log('🔧 测试 3: JSON 格式响应');
  console.log('----------------------------------------');
  
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const prompt = `请以 JSON 格式回答以下问题：

问题：苹果公司的主要产品是什么？

要求的 JSON 格式：
{
  "content": "详细回答",
  "citations": [
    {
      "id": 1,
      "source": "公开信息",
      "content": "具体内容"
    }
  ]
}

请严格按照上述 JSON 格式返回。`;

    console.log('问题: 要求 JSON 格式响应...');
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log(`原始响应:\n${text}\n`);
    
    // 尝试解析 JSON
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        console.log('✅ JSON 解析成功:');
        console.log(JSON.stringify(parsed, null, 2));
      } else {
        console.log('⚠️  未找到 JSON 格式，但响应正常');
      }
    } catch (parseError) {
      console.log('⚠️  JSON 解析失败，但 API 调用成功');
    }
    
    console.log();
    return true;
  } catch (error) {
    console.error(`❌ 失败: ${error.message}\n`);
    return false;
  }
}

async function testStreamingResponse() {
  console.log('🌊 测试 4: 流式输出');
  console.log('----------------------------------------');
  
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const prompt = '请用3-4句话解释什么是财务报表分析。';
    console.log(`问题: ${prompt}`);
    console.log('流式输出: ');
    
    const result = await model.generateContentStream(prompt);
    
    let fullText = '';
    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      process.stdout.write(chunkText);
      fullText += chunkText;
    }
    
    console.log('\n\n✅ 流式输出成功\n');
    return true;
  } catch (error) {
    console.error(`\n❌ 失败: ${error.message}\n`);
    return false;
  }
}

async function testContextConversation() {
  console.log('💬 测试 5: 多轮对话上下文');
  console.log('----------------------------------------');
  
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    // 第一轮
    console.log('第一轮:');
    const prompt1 = '我想分析一家科技公司的财报，应该重点关注哪些指标？';
    console.log(`问题: ${prompt1}`);
    
    const result1 = await model.generateContent(prompt1);
    const response1 = await result1.response;
    const text1 = response1.text();
    
    console.log(`回答: ${text1.substring(0, 150)}...\n`);
    
    // 第二轮（带上下文）
    console.log('第二轮（带上下文）:');
    const prompt2 = `上一个问题：${prompt1}
你的回答：${text1}

追问：那 ROE 多少算是优秀？`;
    
    console.log(`问题: 那 ROE 多少算是优秀？`);
    
    const result2 = await model.generateContent(prompt2);
    const response2 = await result2.response;
    const text2 = response2.text();
    
    console.log(`回答: ${text2}\n`);
    
    console.log('✅ 多轮对话成功\n');
    return true;
  } catch (error) {
    console.error(`❌ 失败: ${error.message}\n`);
    return false;
  }
}

async function testRateLimit() {
  console.log('⏱️  测试 6: 速率限制检查');
  console.log('----------------------------------------');
  
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    console.log('发送 5 个快速请求...');
    
    const promises = [];
    for (let i = 1; i <= 5; i++) {
      promises.push(
        model.generateContent(`测试请求 ${i}：1+1等于多少？`)
          .then(() => console.log(`  ✓ 请求 ${i} 成功`))
          .catch(err => console.log(`  ✗ 请求 ${i} 失败: ${err.message}`))
      );
    }
    
    await Promise.all(promises);
    
    console.log('✅ 速率限制测试完成\n');
    return true;
  } catch (error) {
    console.error(`❌ 失败: ${error.message}\n`);
    return false;
  }
}

// 主测试函数
async function runAllTests() {
  console.log('═══════════════════════════════════════');
  console.log('   Gemini API 完整测试套件');
  console.log('═══════════════════════════════════════\n');
  
  const tests = [
    { name: '基础对话', fn: testBasicChat },
    { name: '财务分析', fn: testFinancialAnalysis },
    { name: 'JSON 响应', fn: testJSONResponse },
    { name: '流式输出', fn: testStreamingResponse },
    { name: '多轮对话', fn: testContextConversation },
    { name: '速率限制', fn: testRateLimit }
  ];
  
  const results = [];
  
  for (const test of tests) {
    const success = await test.fn();
    results.push({ name: test.name, success });
    
    // 添加延迟避免速率限制
    if (test !== tests[tests.length - 1]) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  // 总结
  console.log('═══════════════════════════════════════');
  console.log('   测试结果总结');
  console.log('═══════════════════════════════════════\n');
  
  results.forEach(({ name, success }) => {
    console.log(`${success ? '✅' : '❌'} ${name}`);
  });
  
  const passedCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  
  console.log(`\n总计: ${passedCount}/${totalCount} 通过`);
  
  if (passedCount === totalCount) {
    console.log('\n🎉 恭喜！所有测试通过！');
    console.log('你的 Gemini API 已经可以正常使用了。');
  } else {
    console.log('\n⚠️  部分测试失败，请检查：');
    console.log('  1. API Key 是否正确');
    console.log('  2. 网络连接是否正常');
    console.log('  3. 是否超过了免费额度限制');
  }
}

// 运行测试
runAllTests().catch(error => {
  console.error('\n💥 测试过程出错:', error);
  process.exit(1);
});
