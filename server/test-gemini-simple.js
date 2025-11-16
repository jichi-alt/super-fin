// Gemini API 简单测试 - 最小化版本
// 只测试最基本的功能

import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || process.argv[2];

if (!apiKey) {
  console.error('❌ 请提供 API Key');
  console.log('使用方法: node test-gemini-simple.js YOUR_API_KEY');
  process.exit(1);
}

console.log('🚀 测试 Gemini API...\n');

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

try {
  console.log('📝 问题: 你好，请介绍一下你自己\n');
  
  const result = await model.generateContent('你好，请用一句话介绍你自己');
  const response = await result.response;
  const text = response.text();
  
  console.log('✅ Gemini 回答:');
  console.log(text);
  console.log('\n🎉 测试成功！API 工作正常！');
  
} catch (error) {
  console.error('❌ 测试失败:', error.message);
  console.log('\n可能的原因:');
  console.log('  1. API Key 不正确');
  console.log('  2. 网络连接问题');
  console.log('  3. 超过免费额度限制');
}
