import cron from 'node-cron';
import { searchReports, downloadReport, saveReportMetadata, getCrawledReports, updateReportStatus } from './crawler.js';
import { parseFile } from './fileParser.js';
import { saveFinancialData } from './financial.js';
import logger from './logger.js';
import db from '../database/init.js';

export function initScheduler() {
  logger.info('Initializing scheduled tasks');

  cron.schedule('0 2 * * *', async () => {
    logger.info('Running daily report update check');
    await checkForNewReports();
  });

  cron.schedule('0 */6 * * *', async () => {
    logger.info('Running report download retry check');
    await retryFailedDownloads();
  });

  cron.schedule('0 0 * * 0', async () => {
    logger.info('Running weekly report cleanup');
    await cleanupOldReports();
  });

  logger.info('Scheduled tasks initialized successfully');
}

async function checkForNewReports() {
  try {
    const stmt = db.prepare(`
      SELECT DISTINCT company_id, company_name, report_period 
      FROM conversations 
      WHERE created_at > datetime('now', '-30 days')
      ORDER BY created_at DESC
      LIMIT 20
    `);
    
    const recentCompanies = stmt.all();
    
    logger.info(`Checking for new reports for ${recentCompanies.length} companies`);

    for (const company of recentCompanies) {
      try {
        const currentYear = new Date().getFullYear();
        
        const results = await searchReports({
          companyName: company.company_name,
          year: currentYear,
          reportType: 'q1'
        });

        if (results.length > 0) {
          logger.info(`Found ${results.length} reports for ${company.company_name}`);
          
          for (const report of results.slice(0, 2)) {
            const existing = getCrawledReports({
              stockCode: report.stockCode,
              year: report.year,
              reportType: report.reportType
            });

            if (existing.length === 0) {
              logger.info(`New report detected: ${report.title}`);
              
              try {
                const downloadResult = await downloadReport(
                  report.url, 
                  company.company_id, 
                  `${report.year} ${report.reportType}`
                );

                const metadata = {
                  stockCode: report.stockCode,
                  companyName: report.company || company.company_name,
                  reportType: report.reportType,
                  year: report.year,
                  quarter: report.quarter,
                  source: report.source,
                  url: report.url,
                  filePath: downloadResult.filePath,
                  fileHash: downloadResult.hash,
                  fileSize: downloadResult.size,
                  publishDate: report.publishDate,
                  downloadDate: downloadResult.downloadDate,
                  status: 'auto_downloaded'
                };

                saveReportMetadata(metadata);
                
                logger.info(`Auto-downloaded report: ${report.title}`);
              } catch (error) {
                logger.error(`Auto-download failed for ${report.title}: ${error.message}`);
              }
            }
          }
        }

        await new Promise(resolve => setTimeout(resolve, 5000));

      } catch (error) {
        logger.error(`Error checking reports for ${company.company_name}: ${error.message}`);
      }
    }

    logger.info('Daily report check completed');

  } catch (error) {
    logger.error(`Check for new reports failed: ${error.message}`);
  }
}

async function retryFailedDownloads() {
  try {
    const failedReports = getCrawledReports({
      status: 'parse_failed',
      limit: 10
    });

    logger.info(`Found ${failedReports.length} failed reports to retry`);

    for (const report of failedReports) {
      try {
        logger.info(`Retrying parsing for report ${report.id}`);

        const parsedData = await parseFile(report.file_path, 'application/pdf');
        
        const dataToSave = {
          summary: parsedData.metrics,
          textContent: parsedData.text.substring(0, 10000),
          fileType: parsedData.type,
          source: 'crawler_retry'
        };
        
        saveFinancialData(report.stock_code, `${report.year} Q${report.quarter}`, dataToSave);
        
        updateReportStatus(report.id, 'processed', { 
          retrySuccess: true,
          metricsCount: Object.keys(parsedData.metrics).length 
        });

        logger.info(`Successfully retried report ${report.id}`);

      } catch (error) {
        logger.error(`Retry failed for report ${report.id}: ${error.message}`);
        
        updateReportStatus(report.id, 'parse_failed', { 
          retryAttempts: (report.details?.retryAttempts || 0) + 1,
          lastError: error.message
        });
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
    }

  } catch (error) {
    logger.error(`Retry failed downloads error: ${error.message}`);
  }
}

async function cleanupOldReports() {
  try {
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - 12);

    const stmt = db.prepare(`
      DELETE FROM crawled_reports 
      WHERE status = 'parse_failed' 
      AND created_at < ?
    `);

    const result = stmt.run(cutoffDate.toISOString());

    logger.info(`Cleaned up ${result.changes} old failed reports`);

  } catch (error) {
    logger.error(`Cleanup old reports error: ${error.message}`);
  }
}

export function triggerManualUpdate(companyId, companyName, stockCode) {
  logger.info(`Manual update triggered for ${companyName}`);
  
  setTimeout(async () => {
    try {
      const currentYear = new Date().getFullYear();
      const results = await searchReports({
        companyName,
        stockCode,
        year: currentYear
      });

      logger.info(`Manual search found ${results.length} reports for ${companyName}`);

    } catch (error) {
      logger.error(`Manual update failed: ${error.message}`);
    }
  }, 1000);

  return { status: 'triggered', message: 'Update check started' };
}
