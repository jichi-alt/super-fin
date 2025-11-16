import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { saveFinancialData } from '../services/financial.js';
import { parseFile } from '../services/fileParser.js';
import { scanFile } from '../services/virusScanner.js';
import logger from '../services/logger.js';
import { auditLog } from '../services/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/jpg',
  'image/png'
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${uniqueSuffix}-${sanitizedName}`);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      const ext = path.extname(file.originalname).toLowerCase();
      const allowedExts = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png'];
      
      if (allowedExts.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error(`File type not allowed. Supported: ${allowedExts.join(', ')}`));
      }
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024
  }
});

router.post('/file', upload.single('file'), async (req, res) => {
  let filePath = null;
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { companyId, reportPeriod } = req.body;
    
    if (!companyId || !reportPeriod) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Company ID and report period are required' });
    }

    filePath = req.file.path;
    const userId = req.headers['x-user-id'] || 'default';
    const clientIp = req.ip || req.connection.remoteAddress;

    logger.info(`File upload started: ${req.file.originalname} by user ${userId}`);
    auditLog(userId, 'FILE_UPLOAD', req.file.originalname, { 
      companyId, 
      reportPeriod, 
      fileSize: req.file.size,
      ip: clientIp
    });

    await scanFile(filePath);
    logger.info(`Virus scan passed for: ${req.file.originalname}`);

    const parsedData = await parseFile(filePath, req.file.mimetype);
    
    const dataToSave = {
      summary: parsedData.metrics,
      textContent: parsedData.text.substring(0, 10000),
      fileType: parsedData.type,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      uploadDate: new Date().toISOString(),
      ...(parsedData.pageCount && { pageCount: parsedData.pageCount }),
      ...(parsedData.sheets && { sheets: parsedData.sheets })
    };
    
    saveFinancialData(companyId, reportPeriod, dataToSave);

    logger.info(`File processed successfully: ${req.file.originalname}`);
    auditLog(userId, 'FILE_PROCESSED', req.file.originalname, { 
      companyId, 
      reportPeriod, 
      metricsCount: Object.keys(parsedData.metrics).length
    });

    res.json({
      success: true,
      message: 'File processed successfully',
      data: {
        fileName: req.file.originalname,
        fileType: parsedData.type,
        fileSize: req.file.size,
        metrics: parsedData.metrics,
        ...(parsedData.pageCount && { pageCount: parsedData.pageCount }),
        ...(parsedData.sheets && { sheets: parsedData.sheets })
      }
    });

  } catch (error) {
    logger.error(`File upload error: ${error.message}`, { 
      file: req.file?.originalname,
      error: error.stack 
    });
    
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    res.status(500).json({ 
      error: 'Failed to process file', 
      details: error.message 
    });
  }
});

router.post('/text', async (req, res) => {
  try {
    const { companyId, reportPeriod, textData } = req.body;
    
    if (!companyId || !reportPeriod || !textData) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const metrics = extractFinancialMetrics(textData);
    
    const parsedData = {
      summary: metrics,
      textContent: textData,
      uploadDate: new Date().toISOString()
    };
    
    saveFinancialData(companyId, reportPeriod, parsedData);

    res.json({
      success: true,
      message: 'Text data saved successfully',
      data: { metrics }
    });

  } catch (error) {
    console.error('Text upload error:', error);
    res.status(500).json({ error: 'Failed to process text data' });
  }
});

export default router;
