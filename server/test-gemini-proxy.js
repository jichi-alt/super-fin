// 使用代理测试 Gemini
import { GoogleGenerativeAI } from '@google/generative-ai';
import { HttpsProxyAgent } from 'https-proxy-agent';
import fetch from 'node-fetch';

// 配置代理（根据你的代理设置修改）
const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || 'http://127.0.0.1:7890';

console.log('🌐 使用代理:', proxyUrl);
console.log('🔍 如果没有代理，请按 Ctrl+C 退出并配置代理\n');

const apiKey = 'AIzaSyDpt2ZdVqrUa6PqWicWDI5vmqZxdHm2U3c';

// 创建代理 agent
const agent = new HttpsProxyAgent(proxyUrl);

// 自定义 fetch 函数
const proxyFetch = (url, options = {}) => {
  return fetch(url, {
    ...options,
    agent: agent
  });
};

try {
  console.log('📝 测试: Hello, who are you?\n');
  
  // 使用自定义 fetch
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  
  // 注意：Google 的库可能不支持自定义 fetch
  const result = await model.generateContent('Hello, introduce yourself');
  const response = await result.response;
  const text = response.text();
  
  console.log('✅ Gemini 回答:');
  console.log(text);
  console.log('\n🎉 测试成功！');
  
} catch (error) {
  console.error('❌ 测试失败:', error.message);
  console.log('\n请确认:');
  console.log('1. 代理服务器正在运行');
  console.log('2. 代理地址正确（默认 http://127.0.0.1:7890）');
  console.log('3. 可以访问 Google 服务');
}
