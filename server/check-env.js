import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

console.log('检查环境变量...\n');
console.log('.env 文件位置:', join(__dirname, '.env'));
console.log('\n环境变量:');
console.log('PORT:', process.env.PORT);
console.log('TONGYI_API_KEY:', process.env.TONGYI_API_KEY ? process.env.TONGYI_API_KEY.substring(0, 15) + '...' : '❌ 未找到');
console.log('DATABASE_PATH:', process.env.DATABASE_PATH);
console.log('UPLOAD_DIR:', process.env.UPLOAD_DIR);
console.log('ENABLE_SCHEDULER:', process.env.ENABLE_SCHEDULER);
