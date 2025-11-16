import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = 'AIzaSyDpt2ZdVqrUa6PqWicWDI5vmqZxdHm2U3c';

console.log('🔍 开始详细诊断...\n');
console.log('1. 检查 API Key 格式:', apiKey.substring(0, 20) + '...');
console.log('   长度:', apiKey.length, '字符');
console.log('   格式:', apiKey.startsWith('AIza') ? '✅ 正确' : '❌ 错误');
console.log();

console.log('2. 初始化 GoogleGenerativeAI...');
try {
  const genAI = new GoogleGenerativeAI(apiKey);
  console.log('   ✅ 初始化成功\n');
  
  console.log('3. 获取模型实例...');
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  console.log('   ✅ 模型获取成功\n');
  
  console.log('4. 发送测试请求...');
  console.log('   提示词: "Hello, introduce yourself in one sentence"');
  console.log('   等待响应...\n');
  
  const result = await model.generateContent('Hello, introduce yourself in one sentence');
  
  console.log('5. 接收响应...');
  const response = await result.response;
  const text = response.text();
  
  console.log('   ✅ 响应接收成功\n');
  console.log('═══════════════════════════════════════');
  console.log('📝 Gemini 回答:');
  console.log(text);
  console.log('═══════════════════════════════════════\n');
  
  console.log('🎉 测试完全成功！API 工作正常！\n');
  
  // 测试中文
  console.log('6. 测试中文支持...');
  const result2 = await model.generateContent('用中文说：你好');
  const response2 = await result2.response;
  const text2 = response2.text();
  console.log('   中文回答:', text2);
  console.log('   ✅ 中文支持正常\n');
  
} catch (error) {
  console.log('   ❌ 失败\n');
  console.log('错误详情:');
  console.log('  类型:', error.constructor.name);
  console.log('  消息:', error.message);
  console.log('  堆栈:', error.stack?.substring(0, 200) + '...');
  
  if (error.message.includes('fetch failed')) {
    console.log('\n可能的解决方案:');
    console.log('  1. 检查网络连接');
    console.log('  2. 尝试使用 VPN');
    console.log('  3. 检查防火墙设置');
  } else if (error.message.includes('API key')) {
    console.log('\n可能的解决方案:');
    console.log('  1. 确认 API Key 正确');
    console.log('  2. 在 Google AI Studio 重新生成');
  }
}
