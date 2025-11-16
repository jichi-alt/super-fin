# 智能财报对话系统

一个全栈的智能财报分析对话系统，集成了 PDF 解析、LLM 对话和自动报告生成功能。

## 🎯 项目特点

- **对话式交互**：像聊天一样提问，AI实时解答财报问题
- **PDF 解析**：上传 PDF 财报自动提取财务数据
- **LLM 集成**：使用 OpenAI GPT-4 进行智能分析
- **个性化记忆**：系统记住用户的分析偏好和风险敏感点
- **智能报告生成**：对话自动整理成专业研究报告，支持 PDF/Markdown 导出
- **精美UI设计**：参考 Anthropic Claude 的设计语言，简洁专业
- **完整功能流程**：从公司选择到对话分析再到报告生成

## 📐 系统架构

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│  React Frontend │ ◄─────► │  Express Server │ ◄─────► │  OpenAI API     │
│  (Port 3000)    │  REST   │  (Port 3001)    │         │  (GPT-4)        │
└─────────────────┘         └─────────────────┘         └─────────────────┘
                                     │
                                     ▼
                            ┌─────────────────┐
                            │  SQLite DB      │
                            │  + PDF Parser   │
                            └─────────────────┘
```

## 📁 项目结构

```
chat/
├── src/                     # 前端源码
│   ├── components/          # 共享组件
│   ├── pages/               # 页面组件
│   ├── services/            # API 服务
│   │   └── api.js           # 后端 API 集成
│   ├── data/                # Mock 数据（后备）
│   └── ...
├── server/                  # 后端源码
│   ├── routes/              # API 路由
│   │   ├── chat.js          # 对话 API
│   │   ├── upload.js        # PDF 上传
│   │   ├── report.js        # 报告生成
│   │   ├── company.js       # 公司数据
│   │   └── preferences.js   # 用户偏好
│   ├── services/            # 业务逻辑
│   │   ├── llm.js           # OpenAI 集成
│   │   ├── conversation.js  # 对话管理
│   │   ├── preferences.js   # 偏好管理
│   │   └── financial.js     # 财务数据提取
│   ├── database/            # 数据库
│   │   └── init.js          # SQLite 初始化
│   ├── uploads/             # PDF 上传目录
│   ├── server.js            # 服务器入口
│   └── package.json
├── BACKEND_SETUP.md         # 后端配置指南
├── INTEGRATION_GUIDE.md     # 集成指南
└── README.md
```

## 🚀 快速开始

### 前置要求

- Node.js 18+ 
- npm 或 yarn
- OpenAI API Key（用于 LLM 功能）

### 方式一：完整功能（前端 + 后端）

1. **安装依赖**

```bash
# 安装前端依赖
npm install

# 安装后端依赖
cd server
npm install
cd ..
```

2. **配置环境变量**

**后端配置** (`server/.env`):
```bash
cd server
cp .env.example .env
# 编辑 .env，添加你的 OpenAI API Key
```

**前端配置** (根目录 `.env`):
```bash
cp .env.example .env
# 默认配置即可，指向 http://localhost:3001/api
```

3. **启动服务**

**终端 1 - 启动后端**:
```bash
cd server
npm run dev
```

**终端 2 - 启动前端**:
```bash
npm run dev
```

4. **访问应用**

- 前端：`http://localhost:3000`
- 后端 API：`http://localhost:3001`
- 健康检查：`http://localhost:3001/api/health`

### 方式二：仅前端演示（使用 Mock 数据）

1. **安装依赖**

```bash
npm install
```

2. **启动开发服务器**

```bash
npm run dev
```

3. **访问应用**

打开浏览器访问：`http://localhost:3000`

> 注意：此模式使用本地 Mock 数据，AI 回复基于预设模板，无需后端和 API Key。

## 📖 使用指南

### 完整使用流程

1. **欢迎页**
   - 查看产品介绍和核心功能
   - 点击"立即开始"进入公司选择

2. **选择公司**
   - 搜索或浏览 20 家公司
   - 选择公司和财报期次
   - 点击"开始对话"

3. **对话分析**
   - 使用左侧快速问题开始
   - 或直接输入自定义问题
   - AI 会基于财报数据回答并标注来源
   - 查看右侧的关键发现和数据来源

4. **生成报告**
   - 对话完成后点击"生成报告"
   - 预览自动生成的专业分析报告
   - 导出为 PDF 或 Markdown

5. **个性化设置**
   - 在设置页面配置分析偏好
   - 选择分析视角（投资者/分析师/企业财务）
   - 设置风险容忍度和关注指标

## 🎨 设计特点

### 配色方案
- 主色调：紫色（`#7c3aed`）- 专业、智能
- 强调色：橙色（`#f59e0b`）- 行动、激励
- 灰度系统：精心设计的文字和背景层级

### 间距系统
- 基于 4px 的间距单位
- 保持视觉节奏的一致性

### 字体
- 英文：Inter
- 中文：苹方/微软雅黑
- 多层级字号系统（12px - 36px）

## 🔧 技术栈

### 前端
- **框架**：React 18
- **构建工具**：Vite
- **路由**：React Router v6
- **样式**：原生 CSS（CSS Variables）
- **HTTP 客户端**：Fetch API

### 后端
- **运行时**：Node.js
- **框架**：Express
- **数据库**：SQLite (better-sqlite3)
- **LLM**：OpenAI GPT-4
- **PDF 解析**：pdf-parse
- **PDF 生成**：PDFKit
- **文件上传**：Multer

## 📦 可用命令

```bash
# 开发模式
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

## 🌟 核心功能

### 1. PDF 财报解析
- 上传 PDF 财报文档
- 自动提取文本内容
- 识别财务指标（营收、净利润、ROE等）
- 存储到数据库供对话使用

### 2. 智能对话分析
- 基于 OpenAI GPT-4 的自然语言理解
- 上下文记忆（对话历史）
- 根据用户偏好调整分析视角
- 自动生成数据引用和来源标注
- 流式输出效果（打字机动画）

### 3. 个性化偏好
- 分析视角（投资者/分析师/企业财务）
- 关注指标配置（ROE、现金流、营收增长等）
- 对话风格（详细/简洁/专家）
- 风险容忍度设置
- AI 自动学习用户习惯

### 4. 公司数据管理
- 20 家知名公司数据
- 多期财报数据（Q1-Q3、年报）
- 支持上传自定义财报

### 5. 智能报告生成
- 自动整理对话内容为结构化报告
- 包含执行摘要、Q&A记录、关键发现
- 导出为 PDF（专业格式）
- 导出为 Markdown（便于编辑）

### 6. 对话历史管理
- SQLite 数据库持久化存储
- 查看和继续历史对话
- 搜索和筛选功能

## 🎯 MVP 完成度

✅ 6个核心页面全部实现  
✅ 完整的用户流程  
✅ 精美的UI设计  
✅ 交互动画效果  
✅ Mock 数据支持  
✅ 本地存储集成  
✅ 响应式布局  

## 📚 文档

- **[BACKEND_SETUP.md](./BACKEND_SETUP.md)** - 后端配置详细指南
- **[INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)** - 前后端集成指南
- **[PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md)** - 项目概览和设计文档
- **[server/README.md](./server/README.md)** - 后端 API 文档

## 🔮 后续扩展

- [ ] 集成 Anthropic Claude API
- [ ] WebSocket 流式响应
- [ ] 用户认证系统（JWT）
- [ ] 多公司对比分析
- [ ] 行业基准分析
- [ ] Excel 数据导出
- [ ] 移动端适配
- [ ] 多语言支持
- [ ] 高级财务分析算法

## 📝 注意事项

- 需要 OpenAI API Key 才能使用完整功能
- Mock 数据模式可用于演示和 UI 开发
- PDF 上传限制为 10MB
- 推荐使用 Chrome/Edge 等现代浏览器
- 生产环境需要配置 HTTPS 和域名

## 🐛 故障排除

### 后端无法启动
- 检查 Node.js 版本（需要 16+）
- 确认端口 3001 未被占用
- 验证 `.env` 文件配置正确

### API 请求失败
- 确认后端服务器正在运行
- 检查浏览器控制台的 CORS 错误
- 验证 API URL 配置（`VITE_API_URL`）

### OpenAI API 错误
- 确认 API Key 有效且有余额
- 检查网络连接
- 查看 OpenAI 服务状态

查看完整故障排除指南：[BACKEND_SETUP.md](./BACKEND_SETUP.md)

## 📄 许可

MIT License

---

**开发者**: Factory AI Assistant  
**生成时间**: 2024-11-14  
**版本**: 1.0.0 MVP
