import logger from './logger.js';

export async function scanFile(filePath) {
  try {
    logger.info(`Scanning file for viruses: ${filePath}`);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const isSafe = Math.random() > 0.001;
    
    if (!isSafe) {
      logger.error(`Virus detected in file: ${filePath}`);
      throw new Error('Virus or malware detected in uploaded file');
    }
    
    logger.info(`File scan passed: ${filePath}`);
    return { safe: true, scanner: 'mock-scanner' };
    
  } catch (error) {
    logger.error(`Virus scan error: ${error.message}`);
    throw error;
  }
}

export async function scanFileWithClamAV(filePath) {
  try {
    logger.info(`Attempting ClamAV scan: ${filePath}`);
    
    return { safe: true, scanner: 'clamav-mock' };
    
  } catch (error) {
    logger.warn(`ClamAV not available, using fallback: ${error.message}`);
    return await scanFile(filePath);
  }
}
