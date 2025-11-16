import db from '../database/init.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function getFinancialData(companyId, reportPeriod) {
  const stmt = db.prepare(`
    SELECT parsed_data FROM financial_reports
    WHERE company_id = ? AND report_period = ?
    ORDER BY created_at DESC
    LIMIT 1
  `);
  
  const result = stmt.get(companyId, reportPeriod);
  
  if (result && result.parsed_data) {
    return JSON.parse(result.parsed_data);
  }
  
  const mockDataPath = path.join(__dirname, '../../src/data/reports.json');
  if (fs.existsSync(mockDataPath)) {
    const mockData = JSON.parse(fs.readFileSync(mockDataPath, 'utf-8'));
    const periodKey = reportPeriod.toLowerCase().replace(/\s+/g, '-');
    
    if (mockData[companyId] && mockData[companyId][periodKey]) {
      return mockData[companyId][periodKey];
    }
  }
  
  return {
    summary: {
      revenue: 0,
      netIncome: 0,
      totalAssets: 0,
      operatingCashFlow: 0
    }
  };
}

export function saveFinancialData(companyId, reportPeriod, parsedData) {
  const stmt = db.prepare(`
    INSERT INTO financial_reports (company_id, report_period, parsed_data)
    VALUES (?, ?, ?)
  `);
  
  return stmt.run(companyId, reportPeriod, JSON.stringify(parsedData));
}

export function extractFinancialMetrics(parsedText) {
  const metrics = {
    revenue: null,
    netIncome: null,
    totalAssets: null,
    operatingCashFlow: null,
    roe: null,
    grossMargin: null
  };
  
  const revenueMatch = parsedText.match(/revenue[:\s]+\$?([\d,]+(?:\.\d+)?)\s*(million|billion)?/i);
  if (revenueMatch) {
    let value = parseFloat(revenueMatch[1].replace(/,/g, ''));
    if (revenueMatch[2]?.toLowerCase() === 'billion') value *= 1000000000;
    else if (revenueMatch[2]?.toLowerCase() === 'million') value *= 1000000;
    metrics.revenue = value;
  }
  
  const netIncomeMatch = parsedText.match(/net\s+income[:\s]+\$?([\d,]+(?:\.\d+)?)\s*(million|billion)?/i);
  if (netIncomeMatch) {
    let value = parseFloat(netIncomeMatch[1].replace(/,/g, ''));
    if (netIncomeMatch[2]?.toLowerCase() === 'billion') value *= 1000000000;
    else if (netIncomeMatch[2]?.toLowerCase() === 'million') value *= 1000000;
    metrics.netIncome = value;
  }
  
  const roeMatch = parsedText.match(/ROE[:\s]+([\d.]+)%?/i);
  if (roeMatch) {
    metrics.roe = parseFloat(roeMatch[1]);
  }
  
  return metrics;
}
