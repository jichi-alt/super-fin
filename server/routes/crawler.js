import express from 'express';
import { searchReports, downloadReport, downloadReportSimulated, getCrawledReports, saveReportMetadata, updateReportStatus } from '../services/crawler.js';
import { parseFile } from '../services/fileParser.js';
import { saveFinancialData } from '../services/financial.js';
import logger from '../services/logger.js';
import { auditLog } from '../services/logger.js';

const router = express.Router();

router.post('/search', async (req, res) => {
  try {
    const { companyName, stockCode, year, quarter, reportType } = req.body;
    
    if (!companyName && !stockCode) {
      return res.status(400).json({ error: 'Company name or stock code is required' });
    }

    const userId = req.headers['x-user-id'] || 'default';
    logger.info(`Report search initiated by user ${userId}`, { companyName, stockCode, year });
    
    auditLog(userId, 'REPORT_SEARCH', `${companyName || stockCode}`, { 
      year, 
      quarter, 
      reportType 
    });

    const results = await searchReports({
      companyName,
      stockCode,
      year,
      quarter,
      reportType
    });

    res.json({
      success: true,
      count: results.length,
      results: results
    });

  } catch (error) {
    logger.error(`Report search error: ${error.message}`);
    res.status(500).json({ error: 'Failed to search reports', details: error.message });
  }
});

router.post('/download', async (req, res) => {
  try {
    const { reportUrl, companyId, companyName, reportPeriod, stockCode, reportType } = req.body;
    
    if (!reportUrl || !companyId || !reportPeriod) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const userId = req.headers['x-user-id'] || 'default';
    logger.info(`Report download initiated by user ${userId}`, { reportUrl, companyId });
    
    auditLog(userId, 'REPORT_DOWNLOAD', reportUrl, { companyId, reportPeriod });

    // 模拟下载结果（因为搜索返回的是模拟数据）
    const downloadResult = await downloadReportSimulated(reportUrl, companyId, reportPeriod, companyName, stockCode);

    const metadata = {
      stockCode: stockCode,
      companyName: companyName,
      reportType: reportType,
      year: reportPeriod.split(' ')[0],
      quarter: reportPeriod.includes('Q') ? reportPeriod.split('Q')[1].trim() : null,
      source: new URL(reportUrl).hostname,
      url: reportUrl,
      filePath: downloadResult.filePath,
      fileHash: downloadResult.hash,
      fileSize: downloadResult.size,
      publishDate: new Date().toISOString(),
      downloadDate: downloadResult.downloadDate,
      status: 'downloaded'
    };

    const reportId = saveReportMetadata(metadata);

    try {
      // 读取模拟财报内容并提取指标
      const fs = await import('fs');
      const fileContent = fs.readFileSync(downloadResult.filePath, 'utf-8');
      
      // 从模拟财报中提取财务指标
      const metrics = extractMetricsFromMockReport(fileContent);
      
      const dataToSave = {
        summary: metrics,
        textContent: fileContent.substring(0, 10000),
        fileType: 'text',
        fileName: downloadResult.filename,
        fileSize: downloadResult.size,
        uploadDate: downloadResult.downloadDate,
        source: 'crawler',
        crawledFrom: '模拟数据'
      };
      
      saveFinancialData(companyId, reportPeriod, dataToSave);
      
      updateReportStatus(reportId, 'processed', { 
        metricsCount: Object.keys(metrics).length 
      });

      logger.info(`Report processed successfully: ${reportId}`);
      auditLog(userId, 'REPORT_PROCESSED', reportUrl, { 
        reportId, 
        metricsCount: Object.keys(metrics).length 
      });

      res.json({
        success: true,
        message: '财报下载并处理成功（模拟数据）',
        data: {
          reportId: reportId,
          fileName: downloadResult.filename,
          fileSize: downloadResult.size,
          metrics: metrics
        }
      });

    } catch (parseError) {
      logger.error(`Report parsing failed: ${parseError.message}`);
      updateReportStatus(reportId, 'parse_failed', { error: parseError.message });
      
      res.json({
        success: true,
        warning: '财报已下载但解析失败',
        data: {
          reportId: reportId,
          fileName: downloadResult.filename,
          fileSize: downloadResult.size,
          parseError: parseError.message
        }
      });
    }

// 从模拟财报中提取财务指标的辅助函数
function extractMetricsFromMockReport(content) {
  const metrics = {};
  
  const patterns = {
    revenue: /营业收入:\s*([\d.]+)\s*亿元/,
    netIncome: /净利润:\s*([\d.]+)\s*亿元/,
    roe: /ROE.*?:\s*([\d.]+)%/,
    assets: /总资产:\s*([\d.]+)\s*亿元/,
    liabilities: /总负债:\s*([\d.]+)\s*亿元/,
    debtRatio: /资产负债率:\s*([\d.]+)%/,
    profitMargin: /净利润率:\s*([\d.]+)%/
  };
  
  for (const [key, pattern] of Object.entries(patterns)) {
    const match = content.match(pattern);
    if (match) {
      metrics[key] = parseFloat(match[1]);
    }
  }
  
  return metrics;
}

  } catch (error) {
    logger.error(`Report download error: ${error.message}`);
    res.status(500).json({ error: 'Failed to download report', details: error.message });
  }
});

router.get('/reports', async (req, res) => {
  try {
    const { stockCode, year, reportType, status, limit } = req.query;

    const filters = {
      stockCode,
      year: year ? parseInt(year) : undefined,
      reportType,
      status,
      limit: limit ? parseInt(limit) : 100
    };

    const reports = getCrawledReports(filters);

    res.json({
      success: true,
      count: reports.length,
      reports: reports
    });

  } catch (error) {
    logger.error(`Get crawled reports error: ${error.message}`);
    res.status(500).json({ error: 'Failed to get reports', details: error.message });
  }
});

router.delete('/reports/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.headers['x-user-id'] || 'default';

    const stmt = db.prepare('DELETE FROM crawled_reports WHERE id = ?');
    const result = stmt.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    logger.info(`Report deleted: ${id} by user ${userId}`);
    auditLog(userId, 'REPORT_DELETE', id);

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });

  } catch (error) {
    logger.error(`Delete report error: ${error.message}`);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

export default router;
