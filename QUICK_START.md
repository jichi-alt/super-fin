# 🚀 快速启动指南

## ✅ 系统已配置完成！

你的智能财报对话系统已经完全配置好了，使用**阿里云通义千问**作为 AI 引擎。

## 📋 当前状态

- ✅ **通义千问 API** - 已测试，全部通过
- ✅ **后端依赖** - 已安装完成
- ✅ **环境变量** - 已配置 API Key
- ✅ **数据库** - SQLite 已初始化
- ✅ **前端代码** - 完整功能

## 🎯 启动步骤

### 方式一：双击启动（推荐）

#### 1. 启动后端服务器
双击运行：`START_SERVER.bat`

你会看到：
```
Server is running on port 3001
Health check: http://localhost:3001/api/health
Database initialized successfully
```

#### 2. 启动前端界面（新开一个窗口）
双击运行：`START_FRONTEND.bat`

你会看到：
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

#### 3. 访问应用
打开浏览器访问：**http://localhost:3000**

### 方式二：命令行启动

#### 终端 1 - 启动后端
```bash
cd server
npm run dev
```

#### 终端 2 - 启动前端
```bash
npm run dev
```

## 🧪 测试系统

### 1. 测试后端 API

访问：http://localhost:3001/api/health

应该返回：
```json
{
  "status": "ok",
  "timestamp": "2024-11-15T..."
}
```

### 2. 测试通义千问对话

```bash
cd server
node test-tongyi.js sk-347ccc4fad18492589b20b37b62da542
```

### 3. 测试前端界面

访问：http://localhost:3000

你应该看到欢迎页面。

## 🎨 功能展示

### 1. 文件上传（多格式）

在公司选择页面，可以上传：
- ✅ PDF 财报
- ✅ Word 文档 (.doc/.docx)
- ✅ Excel 表格 (.xls/.xlsx)
- ✅ 图片文件 (.jpg/.png) - 支持 OCR

### 2. 财报搜索（网络爬取）

可以搜索和下载：
- 📊 巨潮资讯网
- 📈 上海证券交易所
- 📉 深圳证券交易所
- 🏛️ 中国证监会

### 3. 智能对话（通义千问）

- 💬 自然语言提问
- 🧠 上下文记忆
- 📝 专业财报分析
- 🔗 数据引用标注

### 4. 报告生成

- 📄 自动生成专业报告
- 💾 导出 PDF
- 📝 导出 Markdown

## 📊 完整功能清单

| 功能模块 | 状态 | 说明 |
|---------|------|------|
| 前端界面 | ✅ | 6个完整页面 |
| 多格式上传 | ✅ | PDF/Word/Excel/图片 |
| PDF 解析 | ✅ | pdf-parse |
| Word 解析 | ✅ | mammoth |
| Excel 解析 | ✅ | xlsx |
| 图片 OCR | ✅ | Tesseract.js |
| 网络爬虫 | ✅ | 5+ 数据源 |
| 通义千问 AI | ✅ | 已测试通过 |
| 对话管理 | ✅ | SQLite 存储 |
| 报告生成 | ✅ | PDF/Markdown |
| 用户偏好 | ✅ | 个性化分析 |
| 定时任务 | ✅ | 自动更新 |
| 日志审计 | ✅ | Winston |

## 🎓 使用流程

### 完整体验流程

1. **访问欢迎页** → 点击"立即开始"
2. **选择公司** → 搜索或选择公司（如 Apple）
3. **选择财报期次** → 2024 Q3
4. **上传财报**（可选）→ 拖拽 PDF/Excel 上传
5. **或搜索财报**（可选）→ 自动爬取在线财报
6. **开始对话** → 点击快速问题或自定义提问
7. **AI 分析** → 通义千问提供专业分析
8. **生成报告** → 自动整理对话内容
9. **导出报告** → PDF 或 Markdown

## 🔧 故障排除

### 后端无法启动

**问题**：端口 3001 被占用
```bash
# 查看占用
netstat -ano | findstr :3001

# 结束进程
taskkill /PID <进程ID> /F
```

### 前端无法启动

**问题**：端口 3000 被占用
```bash
# 查看占用
netstat -ano | findstr :3000

# 结束进程
taskkill /PID <进程ID> /F
```

### API 调用失败

检查：
1. 后端服务器是否运行
2. API Key 是否正确配置
3. 查看服务器日志

### 数据库错误

删除并重新初始化：
```bash
cd server
del database\chat.db
npm run dev
```

## 💡 使用技巧

### 1. 快速问题模板

左侧面板有 6 大类快速问题：
- 💊 健康诊断
- 💰 盈利能力
- 💧 流动性分析
- 📈 增长性
- ⚠️ 风险识别
- 🔬 深度挖掘

### 2. 个性化设置

在设置页面配置：
- 分析视角（投资者/分析师/企业财务）
- 关注指标（ROE、现金流、营收等）
- 对话风格（详细/简洁/专家）
- 风险容忍度

### 3. 历史记录

访问历史页面：
- 查看过往对话
- 继续之前的分析
- 查看生成的报告

## 📚 文档索引

- **TONGYI_SETUP.md** - 通义千问配置指南
- **BACKEND_SETUP.md** - 后端详细文档
- **INTEGRATION_GUIDE.md** - 前后端集成
- **FINANCIAL_REPORT_ACQUISITION.md** - 财报获取功能
- **PROJECT_OVERVIEW.md** - 项目概览

## 🎉 恭喜！

系统已经完全配置好，可以开始使用了！

**特点**：
- ✅ 国内直连，无需 VPN
- ✅ 通义千问，中文理解优秀
- ✅ 多格式支持，自动解析
- ✅ 网络爬虫，自动获取
- ✅ 完整功能，开箱即用

---

**开始探索你的智能财报分析系统吧！** 🚀

有问题？查看文档或检查服务器日志！
