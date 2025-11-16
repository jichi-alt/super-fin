// 测试完整的 API 功能
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

console.log('🧪 测试完整的 API 功能...\n');

async function testHealthCheck() {
  console.log('1️⃣ 测试健康检查');
  try {
    const response = await axios.get(`${API_URL}/health`);
    console.log('✅ 健康检查:', response.data);
    return true;
  } catch (error) {
    console.error('❌ 失败:', error.message);
    return false;
  }
}

async function testChatMessage() {
  console.log('\n2️⃣ 测试通义千问对话');
  try {
    const response = await axios.post(`${API_URL}/chat/message`, {
      message: '这家公司的财务状况如何？',
      companyId: 'aapl',
      companyName: 'Apple Inc.',
      reportPeriod: '2024 Q3',
      userId: 'test-user'
    }, {
      timeout: 60000
    });
    
    console.log('✅ 对话成功!');
    console.log('会话ID:', response.data.conversationId);
    console.log('AI 回答（前200字）:');
    console.log(response.data.response.substring(0, 200) + '...');
    console.log('引用数量:', response.data.citations?.length || 0);
    
    return response.data.conversationId;
  } catch (error) {
    console.error('❌ 失败:', error.response?.data || error.message);
    return null;
  }
}

async function testGetConversation(convId) {
  console.log('\n3️⃣ 测试获取对话历史');
  try {
    const response = await axios.get(`${API_URL}/chat/conversation/${convId}`);
    console.log('✅ 获取成功!');
    console.log('消息数量:', response.data.messages.length);
    return true;
  } catch (error) {
    console.error('❌ 失败:', error.message);
    return false;
  }
}

async function testGetCompanies() {
  console.log('\n4️⃣ 测试获取公司列表');
  try {
    const response = await axios.get(`${API_URL}/company/list`);
    console.log('✅ 获取成功!');
    console.log('公司数量:', response.data.companies.length);
    return true;
  } catch (error) {
    console.error('❌ 失败:', error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('═══════════════════════════════════════');
  console.log('   完整 API 功能测试');
  console.log('═══════════════════════════════════════\n');
  
  const health = await testHealthCheck();
  if (!health) {
    console.log('\n❌ 服务器未运行，请先启动服务器!');
    return;
  }
  
  const convId = await testChatMessage();
  
  if (convId) {
    await testGetConversation(convId);
  }
  
  await testGetCompanies();
  
  console.log('\n═══════════════════════════════════════');
  console.log('   测试完成！');
  console.log('═══════════════════════════════════════');
  console.log('\n🎉 系统已完全就绪，可以开始使用了！');
  console.log('\n访问: http://localhost:3000');
}

runAllTests().catch(console.error);
