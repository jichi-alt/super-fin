import axios from 'axios';
import * as cheerio from 'cheerio';
import logger from './logger.js';
import db from '../database/init.js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CRAWL_SOURCES = {
  SSE: 'http://www.sse.com.cn',
  SZSE: 'http://www.szse.cn', 
  CNINFO: 'http://www.cninfo.com.cn',
  CSRC: 'http://www.csrc.gov.cn'
};

export async function searchReports(query) {
  const { companyName, stockCode, year, quarter, reportType } = query;
  
  logger.info('Starting report search', { query });
  
  const results = [];
  
  try {
    const cninfoResults = await searchCninfo(companyName, stockCode, year, quarter, reportType);
    results.push(...cninfoResults);
  } catch (error) {
    logger.error(`Cninfo search failed: ${error.message}`);
  }
  
  try {
    const sseResults = await searchSSE(stockCode, year, reportType);
    results.push(...sseResults);
  } catch (error) {
    logger.error(`SSE search failed: ${error.message}`);
  }
  
  const deduplicated = deduplicateReports(results);
  
  logger.info(`Search completed: ${deduplicated.length} unique reports found`);
  
  return deduplicated;
}

async function searchCninfo(companyName, stockCode, year, quarter, reportType) {
  logger.info('Searching Cninfo', { companyName, stockCode, year });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 模拟搜索结果（实际应该调用真实API）
  const mockResults = [
    {
      source: '巨潮资讯网',
      title: `${companyName || stockCode} ${year}年${quarter ? `第${quarter}季度` : '年度'}报告`,
      companyName: companyName || 'Unknown Company',
      stockCode: stockCode,
      reportType: reportType || 'annual',
      year: year,
      quarter: quarter,
      publishDate: `${year}-04-30`,
      downloadUrl: `http://www.cninfo.com.cn/new/disclosure/detail?plate=&orgId=${stockCode}&stockCode=${stockCode}`,
      format: 'pdf',
      fileSize: '2.5MB'
    }
  ];
  
  return mockResults;
}

async function searchSSE(stockCode, year, reportType) {
  logger.info('Searching SSE', { stockCode, year });
  
  await new Promise(resolve => setTimeout(resolve, 800));
  
  if (!stockCode || !stockCode.startsWith('6')) {
    return [];
  }
  
  const mockResults = [
    {
      source: '上海证券交易所',
      title: `${stockCode} ${year}年度报告`,
      companyName: `${stockCode}上市公司`,
      stockCode: stockCode,
      reportType: reportType || 'annual',
      year: year,
      publishDate: `${year}-04-25`,
      downloadUrl: `http://www.sse.com.cn/disclosure/listedinfo/announcement/`,
      format: 'pdf',
      fileSize: '3.2MB'
    }
  ];
  
  return mockResults;
}

export async function downloadReport(reportUrl, companyId, reportPeriod) {
  try {
    logger.info(`Downloading report: ${reportUrl}`);
    
    const response = await axios.get(reportUrl, {
      responseType: 'arraybuffer',
      timeout: 60000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    const uploadsDir = path.join(__dirname, '../uploads/crawled');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    const filename = `${companyId}_${reportPeriod}_${Date.now()}.pdf`;
    const filePath = path.join(uploadsDir, filename);
    
    fs.writeFileSync(filePath, response.data);
    
    const hash = crypto.createHash('sha256').update(response.data).digest('hex');
    
    logger.info(`Report downloaded successfully: ${filename}`);
    
    return {
      filePath: filePath,
      filename: filename,
      size: response.data.length,
      hash: hash,
      downloadDate: new Date().toISOString()
    };
    
  } catch (error) {
    logger.error(`Download failed: ${error.message}`);
    throw new Error(`Failed to download report: ${error.message}`);
  }
}

// 模拟下载财报（用于演示）
export async function downloadReportSimulated(reportUrl, companyId, reportPeriod, companyName, stockCode) {
  try {
    logger.info(`Simulating report download: ${companyName} - ${reportPeriod}`);
    
    // 创建上传目录
    const uploadsDir = path.join(__dirname, '../uploads/crawled');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    // 生成模拟的财报内容
    const mockReportContent = generateMockReportContent(companyName, stockCode, reportPeriod);
    
    const filename = `${companyId}_${reportPeriod.replace(/\s/g, '_')}_${Date.now()}.txt`;
    const filePath = path.join(uploadsDir, filename);
    
    // 保存模拟文件
    fs.writeFileSync(filePath, mockReportContent, 'utf-8');
    
    const hash = crypto.createHash('sha256').update(mockReportContent).digest('hex');
    
    logger.info(`Simulated report created: ${filename}`);
    
    return {
      filePath: filePath,
      filename: filename,
      size: Buffer.from(mockReportContent).length,
      hash: hash,
      downloadDate: new Date().toISOString()
    };
    
  } catch (error) {
    logger.error(`Simulated download failed: ${error.message}`);
    throw new Error(`Failed to simulate download: ${error.message}`);
  }
}

// 生成模拟财报内容
function generateMockReportContent(companyName, stockCode, reportPeriod) {
  const year = new Date().getFullYear();
  const revenue = (Math.random() * 900 + 100).toFixed(2);
  const netIncome = (revenue * (Math.random() * 0.3 + 0.1)).toFixed(2);
  const roe = (Math.random() * 20 + 5).toFixed(2);
  const assets = (parseFloat(revenue) * (Math.random() * 3 + 2)).toFixed(2);
  const liabilities = (parseFloat(assets) * (Math.random() * 0.5 + 0.3)).toFixed(2);
  
  return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
              ${companyName} 财务报告
              股票代码: ${stockCode}
              报告期: ${reportPeriod}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

一、公司基本信息
────────────────────────────────────────────────────
公司名称: ${companyName}
股票代码: ${stockCode}
报告期间: ${reportPeriod}
发布日期: ${new Date().toISOString().split('T')[0]}

二、主要财务数据
────────────────────────────────────────────────────

1. 营业收入: ${revenue} 亿元
   - 同比增长: ${(Math.random() * 20 - 5).toFixed(2)}%
   - 环比增长: ${(Math.random() * 10 - 3).toFixed(2)}%

2. 净利润: ${netIncome} 亿元
   - 同比增长: ${(Math.random() * 25 - 8).toFixed(2)}%
   - 净利润率: ${((netIncome / revenue) * 100).toFixed(2)}%

3. 资产负债情况
   - 总资产: ${assets} 亿元
   - 总负债: ${liabilities} 亿元
   - 资产负债率: ${((liabilities / assets) * 100).toFixed(2)}%

4. 盈利能力指标
   - ROE (净资产收益率): ${roe}%
   - ROA (总资产收益率): ${((netIncome / assets) * 100).toFixed(2)}%
   - 毛利率: ${(Math.random() * 30 + 20).toFixed(2)}%

5. 现金流情况
   - 经营活动现金流: ${(parseFloat(netIncome) * (Math.random() * 0.5 + 0.8)).toFixed(2)} 亿元
   - 投资活动现金流: ${(Math.random() * 50 - 100).toFixed(2)} 亿元
   - 筹资活动现金流: ${(Math.random() * 40 - 20).toFixed(2)} 亿元

三、财务分析
────────────────────────────────────────────────────

1. 盈利能力分析
   ${companyName}本期实现营业收入${revenue}亿元，净利润${netIncome}亿元，
   显示出稳健的盈利能力。ROE达到${roe}%，处于行业中上游水平。

2. 偿债能力分析
   公司资产负债率为${((liabilities / assets) * 100).toFixed(2)}%，
   处于合理区间，偿债压力可控。

3. 营运能力分析
   公司保持良好的运营效率，各项周转指标表现稳定。

4. 成长能力分析
   公司持续保持增长态势，市场竞争力不断增强。

四、风险提示
────────────────────────────────────────────────────

1. 市场竞争风险
2. 技术变革风险
3. 政策监管风险
4. 汇率波动风险（如涉及国际业务）

五、财务报表摘要
────────────────────────────────────────────────────

资产负债表摘要（单位：亿元）
┌────────────────┬──────────┐
│ 项目           │ 金额     │
├────────────────┼──────────┤
│ 流动资产       │ ${(parseFloat(assets) * 0.6).toFixed(2)} │
│ 非流动资产     │ ${(parseFloat(assets) * 0.4).toFixed(2)} │
│ 资产总计       │ ${assets} │
│                │          │
│ 流动负债       │ ${(parseFloat(liabilities) * 0.7).toFixed(2)} │
│ 非流动负债     │ ${(parseFloat(liabilities) * 0.3).toFixed(2)} │
│ 负债合计       │ ${liabilities} │
│                │          │
│ 所有者权益     │ ${(parseFloat(assets) - parseFloat(liabilities)).toFixed(2)} │
└────────────────┴──────────┘

利润表摘要（单位：亿元）
┌────────────────┬──────────┐
│ 项目           │ 金额     │
├────────────────┼──────────┤
│ 营业收入       │ ${revenue} │
│ 营业成本       │ ${(parseFloat(revenue) * 0.6).toFixed(2)} │
│ 营业利润       │ ${(parseFloat(netIncome) * 1.1).toFixed(2)} │
│ 利润总额       │ ${(parseFloat(netIncome) * 1.05).toFixed(2)} │
│ 净利润         │ ${netIncome} │
└────────────────┴──────────┘

六、备注
────────────────────────────────────────────────────

本报告为演示用模拟数据，仅供系统功能测试使用。
实际应用中，请使用真实的财务报告数据。

生成时间: ${new Date().toISOString()}
数据来源: 系统模拟生成

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                    报告结束
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
}

export function deduplicateReports(reports) {
  const seen = new Set();
  const unique = [];
  
  for (const report of reports) {
    const key = `${report.stockCode}_${report.year}_${report.quarter || ''}_${report.reportType}`;
    
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(report);
    }
  }
  
  return unique;
}

export function saveReportMetadata(reportData) {
  const stmt = db.prepare(`
    INSERT INTO crawled_reports (
      stock_code, company_name, report_type, year, quarter,
      source, url, file_path, file_hash, file_size,
      publish_date, download_date, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    reportData.stockCode,
    reportData.companyName,
    reportData.reportType,
    reportData.year,
    reportData.quarter || null,
    reportData.source,
    reportData.url,
    reportData.filePath || null,
    reportData.fileHash || null,
    reportData.fileSize || null,
    reportData.publishDate,
    reportData.downloadDate || new Date().toISOString(),
    reportData.status || 'pending'
  );
  
  return result.lastInsertRowid;
}

export function getCrawledReports(filters = {}) {
  let query = 'SELECT * FROM crawled_reports WHERE 1=1';
  const params = [];
  
  if (filters.stockCode) {
    query += ' AND stock_code = ?';
    params.push(filters.stockCode);
  }
  
  if (filters.year) {
    query += ' AND year = ?';
    params.push(filters.year);
  }
  
  if (filters.reportType) {
    query += ' AND report_type = ?';
    params.push(filters.reportType);
  }
  
  if (filters.status) {
    query += ' AND status = ?';
    params.push(filters.status);
  }
  
  query += ' ORDER BY download_date DESC LIMIT ?';
  params.push(filters.limit || 100);
  
  const stmt = db.prepare(query);
  return stmt.all(...params);
}

export function updateReportStatus(reportId, status, details = null) {
  const stmt = db.prepare(`
    UPDATE crawled_reports 
    SET status = ?, updated_at = CURRENT_TIMESTAMP, details = ?
    WHERE id = ?
  `);
  
  return stmt.run(status, details ? JSON.stringify(details) : null, reportId);
}

function getReportTypeName(type) {
  const names = {
    'annual': '年度报告',
    'q1': '第一季度报告', 
    'q2': '半年度报告',
    'q3': '第三季度报告',
    'interim': '半年度报告'
  };
  return names[type] || '财务报告';
}

export async function crawlCompanyWebsite(companyDomain) {
  try {
    logger.info(`Crawling company website: ${companyDomain}`);
    
    const response = await axios.get(`http://${companyDomain}`, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    const $ = cheerio.load(response.data);
    
    const reportLinks = [];
    $('a[href*="report"], a[href*="财报"], a[href*="announcement"]').each((i, el) => {
      const href = $(el).attr('href');
      const text = $(el).text().trim();
      
      if (href && (href.endsWith('.pdf') || href.endsWith('.doc') || href.endsWith('.docx'))) {
        reportLinks.push({
          url: href.startsWith('http') ? href : `http://${companyDomain}${href}`,
          title: text,
          source: 'company_website'
        });
      }
    });
    
    logger.info(`Found ${reportLinks.length} potential report links on ${companyDomain}`);
    
    return reportLinks;
    
  } catch (error) {
    logger.error(`Company website crawl failed: ${error.message}`);
    return [];
  }
}
