# Backend Setup Guide

## 快速开始

### 1. 安装后端依赖

```bash
cd server
npm install
```

### 2. 配置环境变量

复制 `.env.example` 到 `.env`:

```bash
cp .env.example .env
```

编辑 `.env` 文件，添加你的 OpenAI API Key:

```
PORT=3001
OPENAI_API_KEY=sk-your-api-key-here
DATABASE_PATH=./database/chat.db
UPLOAD_DIR=./uploads
```

### 3. 启动后端服务器

```bash
npm run dev
```

服务器将在 `http://localhost:3001` 启动

### 4. 配置前端连接

在项目根目录创建 `.env` 文件:

```bash
cd ..
echo "VITE_API_URL=http://localhost:3001/api" > .env
```

### 5. 启动前端

```bash
npm run dev
```

前端将在 `http://localhost:3000` 启动

## 验证安装

访问 `http://localhost:3001/api/health` 应该返回:

```json
{
  "status": "ok",
  "timestamp": "2024-11-15T..."
}
```

## 后端架构

### 目录结构

```
server/
├── database/
│   ├── init.js          # 数据库初始化
│   └── chat.db          # SQLite 数据库文件（自动生成）
├── routes/
│   ├── chat.js          # 对话 API
│   ├── upload.js        # PDF 上传 API
│   ├── report.js        # 报告生成 API
│   ├── company.js       # 公司数据 API
│   └── preferences.js   # 用户偏好 API
├── services/
│   ├── llm.js           # OpenAI 集成
│   ├── conversation.js  # 对话管理
│   ├── preferences.js   # 偏好管理
│   └── financial.js     # 财务数据提取
├── uploads/             # PDF 上传目录（自动生成）
├── server.js            # 主服务器文件
├── package.json
└── README.md
```

### 主要功能模块

#### 1. LLM 服务 (`services/llm.js`)
- 集成 OpenAI GPT-4
- 使用 Function Calling 结构化输出
- 支持上下文管理
- 自动生成引用标注

#### 2. PDF 解析 (`routes/upload.js`)
- 使用 `pdf-parse` 提取文本
- 正则表达式提取财务指标
- 存储解析结果到数据库

#### 3. 对话管理 (`services/conversation.js`)
- SQLite 存储对话历史
- 支持多会话管理
- 消息检索和上下文构建

#### 4. 报告生成 (`routes/report.js`)
- 从对话自动生成结构化报告
- PDF 导出（使用 PDFKit）
- Markdown 导出
- 提取关键发现

#### 5. 用户偏好 (`services/preferences.js`)
- 存储用户分析偏好
- AI 学习用户习惯
- 个性化系统提示词

## API 端点

### 对话 API

**POST** `/api/chat/message`
```json
{
  "conversationId": 1,
  "message": "公司的现金流状况如何？",
  "companyId": "aapl",
  "companyName": "Apple Inc.",
  "reportPeriod": "2024 Q3",
  "userId": "default"
}
```

响应:
```json
{
  "conversationId": 1,
  "response": "根据2024 Q3财报...",
  "citations": [
    {
      "id": 1,
      "source": "2024 Q3 财报",
      "page": "第15页",
      "section": "现金流量表",
      "content": "经营活动现金流为 $26.7B..."
    }
  ]
}
```

**GET** `/api/chat/conversation/:id`
- 获取完整对话历史

### 上传 API

**POST** `/api/upload/pdf`
- Content-Type: `multipart/form-data`
- 字段: `file` (PDF), `companyId`, `reportPeriod`
- 自动解析并提取财务指标

**POST** `/api/upload/text`
- 直接上传文本数据（用于测试）

### 报告 API

**POST** `/api/report/generate`
```json
{
  "conversationId": 1,
  "title": "Apple Inc. 财务分析报告"
}
```

**GET** `/api/report/:id` - 获取报告 JSON

**GET** `/api/report/:id/pdf` - 下载 PDF

**GET** `/api/report/:id/markdown` - 下载 Markdown

### 公司 API

**GET** `/api/company/list` - 所有公司列表

**GET** `/api/company/:id` - 单个公司详情

### 偏好 API

**GET** `/api/preferences/:userId` - 获取用户偏好

**PUT** `/api/preferences/:userId` - 更新用户偏好
```json
{
  "perspective": "investor",
  "focus_metrics": ["ROE", "Cash Flow"],
  "conversation_style": "detailed",
  "risk_tolerance": 50,
  "risk_types": ["Debt Risk", "Liquidity Risk"]
}
```

**GET** `/api/preferences/:userId/learned` - AI 学习的偏好

## 数据库表结构

### conversations
```sql
CREATE TABLE conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_id TEXT NOT NULL,
  company_name TEXT NOT NULL,
  report_period TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### messages
```sql
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  citations TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id)
);
```

### user_preferences
```sql
CREATE TABLE user_preferences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL UNIQUE,
  perspective TEXT DEFAULT 'investor',
  focus_metrics TEXT,
  conversation_style TEXT DEFAULT 'detailed',
  risk_tolerance INTEGER DEFAULT 50,
  risk_types TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 前端集成

### 使用 API Service

```javascript
import api from './services/api';

// 发送消息
const response = await api.sendMessage(
  conversationId,
  "公司现金流如何？",
  "aapl",
  "Apple Inc.",
  "2024 Q3"
);

// 上传 PDF
const result = await api.uploadPDF(file, "aapl", "2024 Q3");

// 生成报告
const report = await api.generateReport(conversationId, "财务分析报告");

// 更新偏好
await api.updateUserPreferences('default', {
  perspective: 'investor',
  focus_metrics: ['ROE', 'Cash Flow']
});
```

## 切换模式

### 使用真实后端

1. 启动后端服务器（见上文）
2. 确保 `.env` 中配置了 `VITE_API_URL`
3. 在前端代码中使用 `api` 服务

### 使用 Mock 数据（当前模式）

- 不启动后端
- 前端使用本地 JSON 文件
- 适合演示和开发 UI

## 故障排除

### 后端无法启动

1. 检查 Node.js 版本（需要 16+）
2. 确认端口 3001 未被占用
3. 检查 `.env` 文件是否正确配置

### API 请求失败

1. 确认后端服务器正在运行
2. 检查浏览器控制台的 CORS 错误
3. 验证 API URL 配置正确

### OpenAI API 错误

1. 确认 API Key 有效
2. 检查账户余额
3. 查看 OpenAI 服务状态

### 数据库错误

1. 确保 `database` 目录存在
2. 检查文件权限
3. 删除 `chat.db` 重新初始化

## 性能优化

- 使用 SQLite WAL 模式提高并发性能
- 实现响应缓存减少 LLM 调用
- 添加请求限流防止滥用
- 使用流式响应改善用户体验

## 安全建议

- 不要将 `.env` 文件提交到 Git
- 使用环境变量存储敏感信息
- 实现速率限制
- 添加用户认证（生产环境）
- 验证和清理用户输入

## 下一步

- [ ] 添加用户认证系统
- [ ] 实现 WebSocket 流式响应
- [ ] 集成 Anthropic Claude
- [ ] 添加多公司对比功能
- [ ] 实现行业基准分析
- [ ] 支持 Excel 导出
- [ ] 添加缓存层
- [ ] 实现 API 文档（Swagger）

## 获取帮助

查看 `server/README.md` 了解更多 API 详情
