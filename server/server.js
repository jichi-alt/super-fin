import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import chatRoutes from './routes/chat.js';
import uploadRoutes from './routes/upload.js';
import reportRoutes from './routes/report.js';
import companyRoutes from './routes/company.js';
import preferencesRoutes from './routes/preferences.js';
import crawlerRoutes from './routes/crawler.js';

import { initDatabase } from './database/init.js';
import { initScheduler } from './services/scheduler.js';
import logger from './services/logger.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

initDatabase();

if (process.env.ENABLE_SCHEDULER !== 'false') {
  initScheduler();
}

app.use('/api/chat', chatRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/preferences', preferencesRoutes);
app.use('/api/crawler', crawlerRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
