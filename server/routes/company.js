import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

router.get('/list', (req, res) => {
  try {
    const companiesPath = path.join(__dirname, '../../src/data/companies.json');
    const companies = JSON.parse(fs.readFileSync(companiesPath, 'utf-8'));
    
    res.json({ companies });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ error: 'Failed to get companies list' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const companiesPath = path.join(__dirname, '../../src/data/companies.json');
    const companies = JSON.parse(fs.readFileSync(companiesPath, 'utf-8'));
    
    const company = companies.find(c => c.id === id);
    
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }
    
    res.json({ company });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ error: 'Failed to get company' });
  }
});

export default router;
