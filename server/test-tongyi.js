// 通义千问 API 测试脚本
import axios from 'axios';

const apiKey = process.env.TONGYI_API_KEY || process.argv[2];

if (!apiKey) {
  console.error('❌ 错误: 未找到 TONGYI_API_KEY');
  console.log('\n使用方法:');
  console.log('  node test-tongyi.js YOUR_API_KEY');
  console.log('  或设置环境变量: TONGYI_API_KEY=YOUR_API_KEY node test-tongyi.js');
  process.exit(1);
}

console.log('🚀 开始测试通义千问 API...\n');
console.log('API Key:', apiKey.substring(0, 10) + '...');
console.log();

async function testBasicChat() {
  console.log('📝 测试 1: 基础对话');
  console.log('----------------------------------------');
  
  try {
    const response = await axios.post(
      'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
      {
        model: 'qwen-plus',
        input: {
          messages: [
            { role: 'user', content: '你好，请用一句话介绍你自己' }
          ]
        },
        parameters: {
          result_format: 'message'
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    const text = response.data.output.choices[0].message.content;
    console.log(`✅ 通义千问回答:\n${text}\n`);
    return true;
  } catch (error) {
    console.error(`❌ 失败: ${error.response?.data?.message || error.message}\n`);
    if (error.response?.data) {
      console.log('错误详情:', JSON.stringify(error.response.data, null, 2));
    }
    return false;
  }
}

async function testFinancialAnalysis() {
  console.log('📊 测试 2: 财务分析场景');
  console.log('----------------------------------------');
  
  try {
    const response = await axios.post(
      'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
      {
        model: 'qwen-plus',
        input: {
          messages: [
            {
              role: 'system',
              content: '你是一个专业的财报分析助手。'
            },
            {
              role: 'user',
              content: `假设某公司2024年Q3财报显示：
- 营业收入: 895亿美元
- 净利润: 230亿美元
- 经营活动现金流: 267亿美元
- ROE: 147.5%

请简要分析这家公司的财务状况。`
            }
          ]
        },
        parameters: {
          result_format: 'message',
          temperature: 0.7
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    const text = response.data.output.choices[0].message.content;
    console.log(`✅ 分析结果:\n${text}\n`);
    return true;
  } catch (error) {
    console.error(`❌ 失败: ${error.response?.data?.message || error.message}\n`);
    return false;
  }
}

async function testJSONResponse() {
  console.log('🔧 测试 3: JSON 格式响应');
  console.log('----------------------------------------');
  
  try {
    const response = await axios.post(
      'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
      {
        model: 'qwen-plus',
        input: {
          messages: [
            {
              role: 'user',
              content: `请以 JSON 格式回答：苹果公司的主要产品是什么？

要求的格式：
{
  "content": "详细回答",
  "citations": [{"id": 1, "source": "公开信息", "content": "具体内容"}]
}`
            }
          ]
        },
        parameters: {
          result_format: 'message'
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    const text = response.data.output.choices[0].message.content;
    console.log(`原始响应:\n${text}\n`);
    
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
    console.error(`❌ 失败: ${error.response?.data?.message || error.message}\n`);
    return false;
  }
}

async function testMultiRound() {
  console.log('💬 测试 4: 多轮对话');
  console.log('----------------------------------------');
  
  try {
    const response = await axios.post(
      'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
      {
        model: 'qwen-plus',
        input: {
          messages: [
            { role: 'user', content: '分析科技公司财报应该关注哪些指标？' },
            { role: 'assistant', content: '分析科技公司财报应重点关注：1. 营收增长率 2. 研发投入比例 3. 毛利率和净利率 4. 自由现金流 5. ROE等关键指标。' },
            { role: 'user', content: '那 ROE 多少算优秀？' }
          ]
        },
        parameters: {
          result_format: 'message'
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    const text = response.data.output.choices[0].message.content;
    console.log(`✅ 通义千问回答:\n${text}\n`);
    return true;
  } catch (error) {
    console.error(`❌ 失败: ${error.response?.data?.message || error.message}\n`);
    return false;
  }
}

// 主测试函数
async function runAllTests() {
  console.log('═══════════════════════════════════════');
  console.log('   通义千问 API 测试套件');
  console.log('═══════════════════════════════════════\n');
  
  const tests = [
    { name: '基础对话', fn: testBasicChat },
    { name: '财务分析', fn: testFinancialAnalysis },
    { name: 'JSON 响应', fn: testJSONResponse },
    { name: '多轮对话', fn: testMultiRound }
  ];
  
  const results = [];
  
  for (const test of tests) {
    const success = await test.fn();
    results.push({ name: test.name, success });
    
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
    console.log('通义千问 API 已经可以正常使用了。');
  } else {
    console.log('\n⚠️  部分测试失败，请检查：');
    console.log('  1. API Key 是否正确');
    console.log('  2. 是否已开通通义千问服务');
    console.log('  3. 是否超过了免费额度限制');
  }
}

runAllTests().catch(error => {
  console.error('\n💥 测试过程出错:', error);
  process.exit(1);
});
