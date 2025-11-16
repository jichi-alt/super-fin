# 财报获取功能文档

## 概述

本系统实现了完整的财报获取功能，支持多格式文件上传和网络多源抓取两种方式。

## 一、多格式文件上传功能

### 1.1 支持的文件格式

| 格式 | 扩展名 | 最大大小 | 解析方式 |
|------|--------|----------|----------|
| PDF | .pdf | 50MB | pdf-parse |
| Word | .doc, .docx | 50MB | mammoth |
| Excel | .xls, .xlsx | 50MB | xlsx |
| 图片 | .jpg, .jpeg, .png | 50MB | Tesseract OCR |

### 1.2 前端上传组件

**组件**: `FileUploader.jsx`

**功能特性**:
- ✅ 拖拽上传
- ✅ 点击选择文件
- ✅ 实时上传进度
- ✅ 文件类型验证
- ✅ 文件大小限制（50MB）
- ✅ 上传历史记录
- ✅ 错误提示

**使用示例**:
```jsx
import FileUploader from './components/FileUploader'

<FileUploader
  companyId="aapl"
  reportPeriod="2024 Q3"
  onUploadSuccess={(result) => {
    console.log('提取到的指标:', result.data.metrics)
  }}
/>
```

### 1.3 后端上传服务

**API 端点**: `POST /api/upload/file`

**请求格式**:
```
Content-Type: multipart/form-data

file: [文件]
companyId: "aapl"
reportPeriod: "2024 Q3"
```

**响应示例**:
```json
{
  "success": true,
  "message": "File processed successfully",
  "data": {
    "fileName": "apple_report.pdf",
    "fileType": "pdf",
    "fileSize": 2456789,
    "metrics": {
      "revenue": 89500000000,
      "netIncome": 22956000000,
      "roe": 147.5
    },
    "pageCount": 45
  }
}
```

### 1.4 文件解析流程

```
上传文件
    ↓
文件验证（类型、大小）
    ↓
病毒扫描
    ↓
根据文件类型解析
    ├── PDF → pdf-parse
    ├── Word → mammoth
    ├── Excel → xlsx
    └── Image → Tesseract OCR
    ↓
提取财务指标
    ↓
存储到数据库
    ↓
返回结果
```

### 1.5 财务指标提取

**支持的指标**:
- 营业收入 (Revenue)
- 净利润 (Net Income)
- 总资产 (Total Assets)
- 经营活动现金流 (Operating Cash Flow)
- ROE (净资产收益率)
- 毛利率 (Gross Margin)

**Excel 特殊处理**:
- 自动识别表格结构
- 匹配标签行和数值行
- 支持多个工作表
- 识别单位（亿、万、million、billion）

**OCR 识别**:
- 支持中英文混合识别
- 自动文字方向检测
- 适用于扫描版财报

## 二、网络多源抓取功能

### 2.1 支持的数据源

| 数据源 | URL | 说明 |
|--------|-----|------|
| 巨潮资讯网 | www.cninfo.com.cn | 中国证监会指定信息披露平台 |
| 上海证券交易所 | www.sse.com.cn | 沪市上市公司财报 |
| 深圳证券交易所 | www.szse.cn | 深市上市公司财报 |
| 中国证监会 | www.csrc.gov.cn | 监管信息和公告 |
| 公司官网 | 自定义域名 | 企业官方财报 |

### 2.2 智能搜索功能

**前端组件**: `ReportSearcher.jsx`

**搜索条件**:
- 公司名称
- 股票代码
- 年份
- 季度 (Q1/Q2/Q3)
- 报告类型（年报/季报/半年报）

**使用示例**:
```jsx
import ReportSearcher from './components/ReportSearcher'

<ReportSearcher
  onReportSelect={(report) => {
    console.log('选中的报告:', report)
  }}
/>
```

### 2.3 爬虫 API 端点

#### 搜索财报

**端点**: `POST /api/crawler/search`

**请求**:
```json
{
  "companyName": "苹果公司",
  "stockCode": "600000",
  "year": 2024,
  "quarter": 1,
  "reportType": "annual"
}
```

**响应**:
```json
{
  "success": true,
  "count": 3,
  "results": [
    {
      "source": "cninfo",
      "title": "苹果公司 2024年年度报告",
      "company": "苹果公司",
      "stockCode": "600000",
      "reportType": "annual",
      "year": 2024,
      "publishDate": "2024-04-30",
      "url": "http://www.cninfo.com.cn/...",
      "format": "pdf",
      "size": "2.5MB"
    }
  ]
}
```

#### 下载财报

**端点**: `POST /api/crawler/download`

**请求**:
```json
{
  "reportUrl": "http://www.cninfo.com.cn/...",
  "companyId": "aapl",
  "companyName": "Apple Inc.",
  "reportPeriod": "2024 Q3",
  "stockCode": "600000",
  "reportType": "annual"
}
```

**响应**:
```json
{
  "success": true,
  "message": "Report downloaded and processed",
  "data": {
    "reportId": 1,
    "fileName": "aapl_2024_Q3_1699999999.pdf",
    "fileSize": 2456789,
    "metrics": {
      "revenue": 89500000000,
      "netIncome": 22956000000
    }
  }
}
```

#### 查询已爬取报告

**端点**: `GET /api/crawler/reports`

**参数**:
- `stockCode`: 股票代码
- `year`: 年份
- `reportType`: 报告类型
- `status`: 状态 (pending/downloaded/processed/parse_failed)
- `limit`: 返回数量限制

**示例**:
```
GET /api/crawler/reports?stockCode=600000&year=2024&limit=10
```

### 2.4 定时任务系统

**功能**:
- ✅ 每日凌晨 2:00 检查新报告
- ✅ 每 6 小时重试失败的下载
- ✅ 每周日清理旧的失败记录

**配置**:
```env
ENABLE_SCHEDULER=true  # 启用定时任务
```

**手动触发更新**:
```javascript
// 在 scheduler.js 中
import { triggerManualUpdate } from './services/scheduler.js'

triggerManualUpdate('aapl', 'Apple Inc.', '600000')
```

### 2.5 数据去重机制

**去重键**:
```
{stockCode}_{year}_{quarter}_{reportType}
```

**实现**:
```javascript
function deduplicateReports(reports) {
  const seen = new Set()
  const unique = []
  
  for (const report of reports) {
    const key = `${report.stockCode}_${report.year}_${report.quarter || ''}_${report.reportType}`
    
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(report)
    }
  }
  
  return unique
}
```

### 2.6 版本控制

**数据库表**: `crawled_reports`

**字段**:
- `file_hash`: SHA-256 哈希值
- `download_date`: 下载时间
- `status`: 状态追踪
- `details`: JSON 详情字段

**状态流转**:
```
pending → downloaded → processed
                    ↓
                parse_failed → (retry) → processed
```

## 三、安全机制

### 3.1 病毒扫描

**实现**: `virusScanner.js`

**当前模式**: Mock 扫描（生产环境需接入真实杀毒软件）

**扩展**: 可集成 ClamAV
```javascript
import clamscan from 'clamscan'

const ClamScan = new clamscan({
  clamdscan: {
    path: '/usr/bin/clamdscan'
  }
})

await ClamScan.scanFile(filePath)
```

### 3.2 文件验证

**验证内容**:
- ✅ 文件类型（MIME type + 扩展名）
- ✅ 文件大小（50MB 限制）
- ✅ 文件名安全化（移除特殊字符）
- ✅ 病毒扫描

**文件名安全化**:
```javascript
const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')
```

### 3.3 日志系统

**实现**: Winston logger

**日志级别**:
- `error`: 错误日志
- `warn`: 警告信息
- `info`: 一般信息
- `debug`: 调试信息

**日志文件**:
- `logs/error.log`: 错误日志（5MB × 5 个文件）
- `logs/combined.log`: 综合日志（5MB × 10 个文件）
- `logs/audit.log`: 审计日志（10MB × 20 个文件）

**使用示例**:
```javascript
import logger from './services/logger.js'
import { auditLog } from './services/logger.js'

logger.info('File uploaded', { fileName, userId })
logger.error('Parse failed', { error: err.message })

auditLog(userId, 'FILE_UPLOAD', fileName, { 
  companyId, 
  fileSize,
  ip: req.ip 
})
```

### 3.4 审计功能

**审计事件**:
- `FILE_UPLOAD`: 文件上传
- `FILE_PROCESSED`: 文件处理完成
- `REPORT_SEARCH`: 财报搜索
- `REPORT_DOWNLOAD`: 财报下载
- `REPORT_PROCESSED`: 财报处理完成
- `REPORT_DELETE`: 报告删除

**审计信息**:
```json
{
  "userId": "user123",
  "action": "FILE_UPLOAD",
  "resource": "apple_report.pdf",
  "details": {
    "companyId": "aapl",
    "fileSize": 2456789,
    "ip": "192.168.1.100"
  },
  "timestamp": "2024-11-15T12:00:00.000Z"
}
```

## 四、数据库表结构

### 4.1 crawled_reports

```sql
CREATE TABLE crawled_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stock_code TEXT NOT NULL,
  company_name TEXT,
  report_type TEXT NOT NULL,
  year INTEGER NOT NULL,
  quarter INTEGER,
  source TEXT NOT NULL,
  url TEXT NOT NULL,
  file_path TEXT,
  file_hash TEXT,
  file_size INTEGER,
  publish_date TEXT,
  download_date TEXT,
  status TEXT DEFAULT 'pending',
  details TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_crawled_reports_stock ON crawled_reports(stock_code);
CREATE INDEX idx_crawled_reports_year ON crawled_reports(year);
CREATE INDEX idx_crawled_reports_status ON crawled_reports(status);
```

### 4.2 financial_reports (扩展)

```sql
-- 原有表增加字段
ALTER TABLE financial_reports ADD COLUMN file_type TEXT;
ALTER TABLE financial_reports ADD COLUMN file_name TEXT;
ALTER TABLE financial_reports ADD COLUMN file_size INTEGER;
ALTER TABLE financial_reports ADD COLUMN source TEXT;
```

## 五、性能优化

### 5.1 并发控制

**上传限制**:
- 单个文件最大 50MB
- 建议限制并发上传数为 3

**爬虫限制**:
- 每次搜索间隔 1-5 秒
- 避免被反爬虫机制阻止
- 使用 User-Agent 伪装

### 5.2 缓存策略

**搜索结果缓存**:
```javascript
const cacheKey = `search_${companyName}_${year}_${reportType}`
const cached = cache.get(cacheKey)
if (cached) return cached

// ... 执行搜索
cache.set(cacheKey, results, 3600) // 缓存 1 小时
```

### 5.3 文件存储

**目录结构**:
```
uploads/
├── manual/              # 手动上传
│   ├── 1699999999-report.pdf
│   └── 1699999998-data.xlsx
└── crawled/             # 爬虫下载
    ├── aapl_2024Q3_1699999999.pdf
    └── msft_2024Q2_1699999998.pdf
```

**清理策略**:
- 保留最近 12 个月的文件
- 失败的解析文件保留 30 天
- 成功处理的文件永久保存

## 六、错误处理

### 6.1 常见错误

| 错误 | 原因 | 解决方案 |
|------|------|----------|
| File type not allowed | 文件格式不支持 | 使用 PDF/Word/Excel/图片 |
| File size exceeds limit | 文件超过 50MB | 压缩或分割文件 |
| Virus detected | 检测到病毒 | 使用安全的文件 |
| Parse failed | 解析失败 | 检查文件完整性 |
| Download failed | 网络错误 | 重试或手动上传 |
| OCR failed | 图片质量差 | 使用更清晰的图片 |

### 6.2 错误响应格式

```json
{
  "error": "Failed to process file",
  "details": "Unsupported file format",
  "code": "INVALID_FILE_TYPE"
}
```

## 七、使用示例

### 7.1 完整上传流程

```javascript
import api from './services/api'

// 1. 上传文件
const file = document.getElementById('fileInput').files[0]

try {
  const result = await api.uploadFile(file, 'aapl', '2024 Q3')
  
  console.log('上传成功！')
  console.log('文件类型:', result.data.fileType)
  console.log('提取指标:', result.data.metrics)
  
  // 2. 使用提取的数据进行对话
  const chatResult = await api.sendMessage(
    null,
    "分析这份财报的主要亮点",
    'aapl',
    'Apple Inc.',
    '2024 Q3'
  )
  
  console.log('AI 回复:', chatResult.response)
  
} catch (error) {
  console.error('上传失败:', error.message)
}
```

### 7.2 完整爬虫流程

```javascript
import api from './services/api'

// 1. 搜索财报
const searchResults = await api.searchReports({
  companyName: '苹果公司',
  stockCode: '600000',
  year: 2024,
  reportType: 'annual'
})

console.log(`找到 ${searchResults.count} 份报告`)

// 2. 下载并解析
const report = searchResults.results[0]

const downloadResult = await api.downloadReport({
  reportUrl: report.url,
  companyId: 'aapl',
  companyName: report.company,
  reportPeriod: `${report.year} ${report.quarter ? 'Q' + report.quarter : ''}`,
  stockCode: report.stockCode,
  reportType: report.reportType
})

console.log('下载完成:', downloadResult.data.fileName)
console.log('提取指标:', downloadResult.data.metrics)

// 3. 查询历史
const crawledReports = await api.getCrawledReports({
  stockCode: '600000',
  year: 2024,
  status: 'processed'
})

console.log(`已处理 ${crawledReports.count} 份报告`)
```

## 八、部署配置

### 8.1 环境变量

```env
# 上传配置
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=52428800  # 50MB

# 爬虫配置
ENABLE_SCHEDULER=true
CRAWLER_DELAY=2000  # 请求间隔（毫秒）

# 日志配置
LOG_LEVEL=info
LOG_DIR=./logs
```

### 8.2 依赖安装

```bash
cd server
npm install mammoth xlsx tesseract.js cheerio axios node-cron winston
```

### 8.3 OCR 语言包

Tesseract.js 会自动下载中英文语言包，首次运行可能较慢。

**手动预下载**:
```bash
# 下载中文简体
wget https://github.com/naptha/tessdata/raw/gh-pages/4.0.0/chi_sim.traineddata.gz

# 下载英文
wget https://github.com/naptha/tessdata/raw/gh-pages/4.0.0/eng.traineddata.gz
```

## 九、测试

### 9.1 上传测试

```bash
# 测试 PDF 上传
curl -X POST http://localhost:3001/api/upload/file \
  -F "file=@test.pdf" \
  -F "companyId=aapl" \
  -F "reportPeriod=2024 Q3"

# 测试 Excel 上传
curl -X POST http://localhost:3001/api/upload/file \
  -F "file=@test.xlsx" \
  -F "companyId=aapl" \
  -F "reportPeriod=2024 Q3"
```

### 9.2 爬虫测试

```bash
# 测试搜索
curl -X POST http://localhost:3001/api/crawler/search \
  -H "Content-Type: application/json" \
  -d '{"companyName":"苹果","year":2024}'

# 查询已爬取报告
curl "http://localhost:3001/api/crawler/reports?stockCode=600000&year=2024"
```

## 十、监控与维护

### 10.1 日志监控

```bash
# 实时查看错误日志
tail -f server/logs/error.log

# 查看审计日志
grep "FILE_UPLOAD" server/logs/audit.log

# 统计上传文件类型
grep "File upload started" server/logs/combined.log | \
  awk '{print $NF}' | sort | uniq -c
```

### 10.2 数据库维护

```sql
-- 查看上传统计
SELECT 
  JSON_EXTRACT(parsed_data, '$.fileType') as file_type,
  COUNT(*) as count
FROM financial_reports
WHERE created_at > date('now', '-30 days')
GROUP BY file_type;

-- 查看爬虫状态
SELECT status, COUNT(*) as count
FROM crawled_reports
GROUP BY status;

-- 清理失败记录
DELETE FROM crawled_reports
WHERE status = 'parse_failed'
AND created_at < date('now', '-30 days');
```

## 十一、未来扩展

- [ ] 支持更多文件格式（CSV、JSON）
- [ ] 实现真实的 ClamAV 病毒扫描
- [ ] 添加文件预览功能
- [ ] 优化 OCR 识别准确率
- [ ] 支持更多证券交易所
- [ ] 实现智能反爬虫规避
- [ ] 添加财报对比功能
- [ ] 实现财报自动分类

---

**文档版本**: 1.0  
**最后更新**: 2024-11-15  
**维护者**: Factory AI Team
