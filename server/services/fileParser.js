import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import xlsx from 'xlsx';
import Tesseract from 'tesseract.js';
import fs from 'fs';
import path from 'path';
import { extractFinancialMetrics } from './financial.js';
import logger from './logger.js';

export async function parsePDF(filePath) {
  try {
    logger.info(`Parsing PDF: ${filePath}`);
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    
    const extractedText = pdfData.text;
    const pageCount = pdfData.numpages;
    
    const metrics = extractFinancialMetrics(extractedText);
    
    logger.info(`PDF parsed successfully: ${pageCount} pages, ${Object.keys(metrics).length} metrics`);
    
    return {
      type: 'pdf',
      text: extractedText,
      pageCount: pageCount,
      metrics: metrics,
      metadata: {
        info: pdfData.info,
        version: pdfData.version
      }
    };
  } catch (error) {
    logger.error(`PDF parsing error: ${error.message}`);
    throw new Error(`Failed to parse PDF: ${error.message}`);
  }
}

export async function parseWord(filePath) {
  try {
    logger.info(`Parsing Word document: ${filePath}`);
    const result = await mammoth.extractRawText({ path: filePath });
    
    const extractedText = result.value;
    const metrics = extractFinancialMetrics(extractedText);
    
    logger.info(`Word document parsed successfully: ${Object.keys(metrics).length} metrics`);
    
    return {
      type: 'word',
      text: extractedText,
      metrics: metrics,
      warnings: result.messages
    };
  } catch (error) {
    logger.error(`Word parsing error: ${error.message}`);
    throw new Error(`Failed to parse Word document: ${error.message}`);
  }
}

export async function parseExcel(filePath) {
  try {
    logger.info(`Parsing Excel file: ${filePath}`);
    const workbook = xlsx.readFile(filePath);
    
    const allData = {};
    const allText = [];
    
    workbook.SheetNames.forEach(sheetName => {
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
      
      allData[sheetName] = jsonData;
      
      jsonData.forEach(row => {
        row.forEach(cell => {
          if (cell !== null && cell !== undefined) {
            allText.push(String(cell));
          }
        });
      });
    });
    
    const textContent = allText.join(' ');
    const metrics = extractFinancialMetrics(textContent);
    
    const structuredMetrics = extractFromExcelStructure(allData);
    Object.assign(metrics, structuredMetrics);
    
    logger.info(`Excel parsed successfully: ${workbook.SheetNames.length} sheets, ${Object.keys(metrics).length} metrics`);
    
    return {
      type: 'excel',
      text: textContent,
      sheets: workbook.SheetNames,
      data: allData,
      metrics: metrics
    };
  } catch (error) {
    logger.error(`Excel parsing error: ${error.message}`);
    throw new Error(`Failed to parse Excel: ${error.message}`);
  }
}

export async function parseImage(filePath) {
  try {
    logger.info(`Parsing image with OCR: ${filePath}`);
    
    const { data: { text } } = await Tesseract.recognize(
      filePath,
      'chi_sim+eng',
      {
        logger: m => {
          if (m.status === 'recognizing text') {
            logger.debug(`OCR progress: ${Math.round(m.progress * 100)}%`);
          }
        }
      }
    );
    
    const metrics = extractFinancialMetrics(text);
    
    logger.info(`Image OCR completed: ${text.length} characters, ${Object.keys(metrics).length} metrics`);
    
    return {
      type: 'image',
      text: text,
      metrics: metrics,
      method: 'ocr'
    };
  } catch (error) {
    logger.error(`Image OCR error: ${error.message}`);
    throw new Error(`Failed to parse image: ${error.message}`);
  }
}

function extractFromExcelStructure(sheetsData) {
  const metrics = {};
  
  for (const sheetName in sheetsData) {
    const rows = sheetsData[sheetName];
    
    for (let i = 0; i < rows.length - 1; i++) {
      const row = rows[i];
      const nextRow = rows[i + 1];
      
      if (Array.isArray(row) && row.length > 1) {
        const label = String(row[0] || '').toLowerCase();
        
        if (label.includes('营业收入') || label.includes('revenue')) {
          const value = parseFinancialValue(row[1] || nextRow?.[1]);
          if (value) metrics.revenue = value;
        }
        
        if (label.includes('净利润') || label.includes('net income')) {
          const value = parseFinancialValue(row[1] || nextRow?.[1]);
          if (value) metrics.netIncome = value;
        }
        
        if (label.includes('总资产') || label.includes('total assets')) {
          const value = parseFinancialValue(row[1] || nextRow?.[1]);
          if (value) metrics.totalAssets = value;
        }
        
        if (label.includes('经营活动现金流') || label.includes('operating cash flow')) {
          const value = parseFinancialValue(row[1] || nextRow?.[1]);
          if (value) metrics.operatingCashFlow = value;
        }
        
        if (label.includes('roe') || label.includes('净资产收益率')) {
          const value = parseFloat(row[1] || nextRow?.[1]);
          if (!isNaN(value)) metrics.roe = value;
        }
      }
    }
  }
  
  return metrics;
}

function parseFinancialValue(value) {
  if (!value) return null;
  
  const str = String(value).replace(/,/g, '');
  const num = parseFloat(str);
  
  if (isNaN(num)) return null;
  
  if (str.includes('亿') || str.includes('billion')) {
    return num * 100000000;
  } else if (str.includes('万') || str.includes('million')) {
    return num * 10000;
  }
  
  return num;
}

export async function parseFile(filePath, fileType) {
  const ext = path.extname(filePath).toLowerCase();
  
  switch (ext) {
    case '.pdf':
      return await parsePDF(filePath);
    
    case '.doc':
    case '.docx':
      return await parseWord(filePath);
    
    case '.xls':
    case '.xlsx':
      return await parseExcel(filePath);
    
    case '.jpg':
    case '.jpeg':
    case '.png':
      return await parseImage(filePath);
    
    default:
      throw new Error(`Unsupported file type: ${ext}`);
  }
}
