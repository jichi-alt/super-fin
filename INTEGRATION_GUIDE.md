# 前后端集成指南

## 概述

本指南说明如何将前端 React 应用与后端 Node.js API 集成。

## 架构图

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│  React Frontend │ ◄─────► │  Express Server │ ◄─────► │  OpenAI API     │
│  (Port 3000)    │  HTTP   │  (Port 3001)    │  HTTPS  │                 │
│                 │         │                 │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
                                     │
                                     │
                                     ▼
                            ┌─────────────────┐
                            │                 │
                            │  SQLite DB      │
                            │  (chat.db)      │
                            │                 │
                            └─────────────────┘
```

## 集成步骤

### 步骤 1: 安装后端依赖

```bash
cd server
npm install
```

### 步骤 2: 配置环境变量

**后端配置** (`server/.env`):
```env
PORT=3001
OPENAI_API_KEY=sk-your-key-here
DATABASE_PATH=./database/chat.db
UPLOAD_DIR=./uploads
```

**前端配置** (根目录 `.env`):
```env
VITE_API_URL=http://localhost:3001/api
```

### 步骤 3: 启动服务

**终端 1 - 后端**:
```bash
cd server
npm run dev
```

**终端 2 - 前端**:
```bash
npm run dev
```

### 步骤 4: 验证连接

访问 http://localhost:3001/api/health 应该看到:
```json
{
  "status": "ok",
  "timestamp": "..."
}
```

## 前端集成改造

### 1. 修改 ChatInterface.jsx

**原代码** (使用 Mock 数据):
```javascript
import chatResponsesData from '../data/chatResponses.json'

const generateResponse = (question) => {
  const template = chatResponsesData[questionKey]
  // ... Mock 逻辑
}
```

**新代码** (使用真实 API):
```javascript
import api from '../services/api'

const handleSendMessage = async (text = inputValue) => {
  if (!text.trim()) return

  const userMessage = {
    type: 'user',
    content: text
  }
  
  setMessages(prev => [...prev, userMessage])
  setInputValue('')
  setIsTyping(true)

  try {
    const response = await api.sendMessage(
      conversationId,
      text,
      chatData.company.id,
      chatData.company.name,
      chatData.period
    )

    setConversationId(response.conversationId)

    const aiMessage = {
      type: 'ai',
      content: response.response,
      citations: response.citations
    }
    
    setMessages(prev => [...prev, aiMessage])
  } catch (error) {
    console.error('Send message error:', error)
    
    const errorMessage = {
      type: 'ai',
      content: '抱歉,我遇到了一些问题。请稍后再试。',
      citations: []
    }
    setMessages(prev => [...prev, errorMessage])
  } finally {
    setIsTyping(false)
  }
}
```

### 2. 修改 CompanySelection.jsx

添加 PDF 上传功能:

```javascript
import { useState } from 'react'
import api from '../services/api'

function CompanySelection() {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setUploading(true)

    try {
      const result = await api.uploadPDF(
        file,
        selectedCompany.id,
        selectedPeriod
      )

      alert(`PDF 上传成功！提取到 ${Object.keys(result.data.metrics).length} 个财务指标`)
      setUploadedFile(result.data.fileName)
    } catch (error) {
      alert('PDF 上传失败: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      {/* 现有的公司选择 UI */}
      
      {/* 新增: PDF 上传区域 */}
      <div className="upload-section">
        <h3>上传财报 PDF（可选）</h3>
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileUpload}
          disabled={uploading || !selectedCompany}
        />
        {uploading && <p>上传中...</p>}
        {uploadedFile && <p>已上传: {uploadedFile}</p>}
      </div>
    </div>
  )
}
```

### 3. 修改 ReportPreview.jsx

使用真实 API 生成报告:

```javascript
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'

function ReportPreview() {
  const [searchParams] = useSearchParams()
  const conversationId = searchParams.get('conversationId')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const generateReport = async () => {
      try {
        const result = await api.generateReport(
          conversationId,
          reportTitle
        )
        
        const reportData = await api.getReport(result.reportId)
        setReport(reportData.content)
      } catch (error) {
        console.error('Generate report error:', error)
      } finally {
        setLoading(false)
      }
    }

    if (conversationId) {
      generateReport()
    }
  }, [conversationId])

  const handleExportPDF = () => {
    const url = api.getReportPDFUrl(report.id)
    window.open(url, '_blank')
  }

  const handleExportMarkdown = () => {
    const url = api.getReportMarkdownUrl(report.id)
    window.open(url, '_blank')
  }

  if (loading) return <div>生成报告中...</div>

  return (
    <div>
      {/* 报告内容 */}
      <button onClick={handleExportPDF}>导出 PDF</button>
      <button onClick={handleExportMarkdown}>导出 Markdown</button>
    </div>
  )
}
```

### 4. 修改 Settings.jsx

集成用户偏好 API:

```javascript
import { useEffect, useState } from 'react'
import api from '../services/api'

function Settings() {
  const [preferences, setPreferences] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const result = await api.getUserPreferences('default')
        setPreferences(result.preferences)
      } catch (error) {
        console.error('Load preferences error:', error)
      } finally {
        setLoading(false)
      }
    }

    loadPreferences()
  }, [])

  const handleSave = async () => {
    try {
      await api.updateUserPreferences('default', preferences)
      alert('偏好设置已保存')
    } catch (error) {
      alert('保存失败: ' + error.message)
    }
  }

  return (
    <div>
      {/* 偏好设置 UI */}
      <button onClick={handleSave}>保存设置</button>
    </div>
  )
}
```

### 5. 修改 History.jsx

从数据库加载历史对话:

```javascript
import { useEffect, useState } from 'react'
import api from '../services/api'

function History() {
  const [conversations, setConversations] = useState([])

  useEffect(() => {
    // 注意: 需要添加 getAllConversations 端点
    // 暂时可以使用 localStorage 作为后备
  }, [])

  // 实现继续对话、查看报告等功能
}
```

## API 响应格式

### 发送消息响应
```javascript
{
  "conversationId": 1,
  "response": "根据2024 Q3财报，Apple的整体财务健康状况良好...",
  "citations": [
    {
      "id": 1,
      "source": "2024 Q3 财报",
      "page": "第15页",
      "section": "利润表",
      "content": "截至2024年9月30日，净利润为 $23.0B..."
    }
  ]
}
```

### 上传 PDF 响应
```javascript
{
  "success": true,
  "message": "PDF parsed successfully",
  "data": {
    "fileName": "apple-q3-2024.pdf",
    "pageCount": 45,
    "metrics": {
      "revenue": 89500000000,
      "netIncome": 22956000000,
      "roe": 147.5
    }
  }
}
```

### 生成报告响应
```javascript
{
  "success": true,
  "reportId": 1,
  "data": {
    "title": "Apple Inc. 财务分析报告 - 2024 Q3",
    "company": "Apple Inc.",
    "period": "2024 Q3",
    "executive_summary": "...",
    "conversation_transcript": [...],
    "key_findings": {...}
  }
}
```

## 错误处理

所有 API 调用都应该包含错误处理:

```javascript
try {
  const response = await api.sendMessage(...)
  // 处理成功响应
} catch (error) {
  console.error('API Error:', error)
  
  // 显示用户友好的错误消息
  if (error.message.includes('network')) {
    alert('网络连接失败，请检查后端服务器是否运行')
  } else if (error.message.includes('OpenAI')) {
    alert('AI 服务暂时不可用，请稍后再试')
  } else {
    alert('操作失败: ' + error.message)
  }
}
```

## 渐进式迁移策略

你可以逐步迁移功能，而不是一次性改造：

### 阶段 1: 保留 Mock 数据作为后备
```javascript
const handleSendMessage = async (text) => {
  try {
    // 尝试使用真实 API
    const response = await api.sendMessage(...)
    return response
  } catch (error) {
    // 失败时降级到 Mock 数据
    console.warn('API failed, using mock data')
    return generateMockResponse(text)
  }
}
```

### 阶段 2: 添加功能开关
```javascript
const USE_BACKEND = import.meta.env.VITE_USE_BACKEND === 'true'

if (USE_BACKEND) {
  // 使用真实 API
} else {
  // 使用 Mock 数据
}
```

### 阶段 3: 完全移除 Mock 数据
删除所有 Mock 数据相关代码

## 测试集成

### 1. 测试健康检查
```bash
curl http://localhost:3001/api/health
```

### 2. 测试发送消息
```bash
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "公司财务健康吗？",
    "companyId": "aapl",
    "companyName": "Apple Inc.",
    "reportPeriod": "2024 Q3"
  }'
```

### 3. 测试 PDF 上传
```bash
curl -X POST http://localhost:3001/api/upload/pdf \
  -F "file=@test.pdf" \
  -F "companyId=aapl" \
  -F "reportPeriod=2024 Q3"
```

## 部署考虑

### 开发环境
- 前端: `localhost:3000`
- 后端: `localhost:3001`
- 使用 CORS 允许跨域

### 生产环境
- 前端: `https://yourdomain.com`
- 后端: `https://api.yourdomain.com`
- 配置 NGINX 反向代理
- 使用 HTTPS
- 添加速率限制

## 常见问题

### Q: CORS 错误怎么办？
A: 确保后端已配置 CORS:
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}))
```

### Q: 如何处理大文件上传？
A: 增加 Multer 限制:
```javascript
limits: {
  fileSize: 50 * 1024 * 1024 // 50MB
}
```

### Q: OpenAI API 太慢怎么办？
A: 使用流式响应:
```javascript
// 后端实现 SSE (Server-Sent Events)
// 前端使用 EventSource 接收
```

### Q: 如何实现用户认证？
A: 添加 JWT 中间件:
```javascript
import jwt from 'jsonwebtoken'

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.userId
    next()
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' })
  }
}
```

## 下一步

1. ✅ 后端 API 已完成
2. ⏳ 前端集成 API (需要修改现有组件)
3. ⏳ 添加流式响应
4. ⏳ 实现用户认证
5. ⏳ 部署到生产环境

## 参考资料

- [Express.js 文档](https://expressjs.com/)
- [OpenAI API 文档](https://platform.openai.com/docs)
- [React 文档](https://react.dev/)
- [Better-sqlite3 文档](https://github.com/WiseLibs/better-sqlite3)
