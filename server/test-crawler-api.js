// 测试爬虫API
import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

async function testCrawlerAPI() {
  console.log('========================================');
  console.log('  测试爬虫搜索功能');
  console.log('========================================\n');

  try {
    // 测试 1: 搜索财报
    console.log('测试 1: 搜索财报...');
    const searchResponse = await axios.post(`${API_BASE}/crawler/search`, {
      companyName: 'Apple Inc.',
      stockCode: 'AAPL',
      year: 2024,
      quarter: 3,
      reportType: 'quarterly'
    });

    console.log('✅ 搜索成功!');
    console.log('响应数据:', JSON.stringify(searchResponse.data, null, 2));
    console.log(`找到 ${searchResponse.data.count} 条结果\n`);

    if (searchResponse.data.results && searchResponse.data.results.length > 0) {
      const firstReport = searchResponse.data.results[0];
      console.log('第一条结果:');
      console.log('  公司名称:', firstReport.companyName);
      console.log('  股票代码:', firstReport.stockCode);
      console.log('  年份:', firstReport.year);
      console.log('  季度:', firstReport.quarter);
      console.log('  数据源:', firstReport.source);
      console.log('  下载链接:', firstReport.downloadUrl);
    }

    // 测试 2: 获取已下载财报
    console.log('\n测试 2: 获取已下载财报...');
    const reportsResponse = await axios.get(`${API_BASE}/crawler/reports?limit=10`);
    
    console.log('✅ 获取成功!');
    console.log(`共有 ${reportsResponse.data.count} 条已下载记录\n`);

    console.log('========================================');
    console.log('  ✅ 所有测试通过！');
    console.log('========================================');

  } catch (error) {
    console.error('❌ 测试失败!');
    
    if (error.response) {
      console.error('错误响应:', error.response.status);
      console.error('错误信息:', error.response.data);
    } else if (error.request) {
      console.error('❌ 无法连接到后端服务器');
      console.error('请确保后端服务运行在 http://localhost:3001');
      console.error('运行命令: cd server && npm start');
    } else {
      console.error('错误详情:', error.message);
    }
    
    process.exit(1);
  }
}

// 运行测试
testCrawlerAPI();
