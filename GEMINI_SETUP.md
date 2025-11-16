# Google Gemini 集成指南

## 🎉 为什么选择 Gemini？

相比 OpenAI，Gemini 有以下优势：
- ✅ **免费额度更大** - 每分钟 60 次请求（免费）
- ✅ **获取 API Key 更简单** - 无需信用卡
- ✅ **中文支持更好** - Google 原生支持
- ✅ **更快的响应速度** - 特别是在亚洲地区

## 📝 获取 Gemini API Key

### 步骤 1: 访问 Google AI Studio

打开浏览器访问：https://makersuite.google.com/app/apikey

或者：https://aistudio.google.com/app/apikey

### 步骤 2: 登录 Google 账号

使用你的 Google 账号登录（Gmail 账号）

### 步骤 3: 创建 API Key

1. 点击 **"Create API Key"** 按钮
2. 选择一个 Google Cloud 项目，或创建新项目
3. 点击 **"Create API key in new project"**
4. 复制生成的 API Key（格式类似：`AIzaSy...`）

⚠️ **重要**：妥善保管你的 API Key，不要分享或提交到 Git！

### 步骤 4: 配置环境变量

在 `server` 目录下创建 `.env` 文件：

```bash
cd server
copy .env.example .env
```

编辑 `.env` 文件，添加你的 API Key：

```env
PORT=3001
GEMINI_API_KEY=AIzaSy...你的API_Key
DATABASE_PATH=./database/chat.db
UPLOAD_DIR=./uploads
ENABLE_SCHEDULER=true
```

## 🚀 安装和启动

### 1. 安装依赖

```bash
cd server
npm install
```

这会安装 `@google/generative-ai` 包。

### 2. 启动服务器

```bash
npm run dev
```

你应该看到：

```
Server is running on port 3001
Health check: http://localhost:3001/api/health
Database initialized successfully
Scheduled tasks initialized successfully
```

### 3. 测试 API

```bash
curl http://localhost:3001/api/health
```

应该返回：

```json
{
  "status": "ok",
  "timestamp": "2024-11-15T..."
}
```

## 🧪 测试对话功能

```bash
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "这家公司的财务状况如何？",
    "companyId": "aapl",
    "companyName": "Apple Inc.",
    "reportPeriod": "2024 Q3"
  }'
```

应该返回 Gemini 生成的回答。

## 📊 Gemini vs OpenAI 对比

| 特性 | Gemini Pro | GPT-4 |
|------|-----------|-------|
| 免费额度 | 60 请求/分钟 | 3 请求/分钟 |
| 成本 | 免费（有限制） | $0.01-0.03/1K tokens |
| 中文支持 | 优秀 | 良好 |
| 响应速度 | 快 | 中等 |
| 上下文长度 | 30K tokens | 128K tokens |
| API Key 获取 | 简单，无需信用卡 | 需要信用卡 |

## 🔧 代码变更说明

### 1. 依赖变更

**之前**（OpenAI）：
```json
"openai": "^4.20.0"
```

**现在**（Gemini）：
```json
"@google/generative-ai": "^0.1.3"
```

### 2. API 调用变更

**之前**（OpenAI）：
```javascript
import OpenAI from 'openai';
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const completion = await openai.chat.completions.create({
  model: 'gpt-4-turbo-preview',
  messages: messages
});
```

**现在**（Gemini）：
```javascript
import { GoogleGenerativeAI } from '@google/generative-ai';
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
const result = await model.generateContent(prompt);
```

### 3. 响应格式处理

Gemini 不支持 OpenAI 的 Function Calling，所以我们：
- 在 prompt 中要求返回 JSON 格式
- 使用正则表达式提取 JSON
- 提供降级处理（如果无法解析 JSON）

## 🎯 使用建议

### 1. Prompt 优化

Gemini 对中文 prompt 响应更好，建议：

```javascript
const systemPrompt = `你是一个专业的财报分析助手。

请用中文回答，并以 JSON 格式返回结果：
{
  "content": "你的详细分析（使用 Markdown 格式）",
  "citations": [...]
}

重点关注：${focusMetrics.join('、')}
`;
```

### 2. 错误处理

```javascript
try {
  const result = await createChatCompletion(prompt, history, message);
  console.log(result.content);
} catch (error) {
  if (error.message.includes('quota')) {
    console.log('免费额度已用完，请稍后再试');
  }
}
```

### 3. 速率限制

免费版限制：
- **60 请求/分钟**
- **1500 请求/天**

建议添加请求间隔：

```javascript
// 在多个请求之间添加延迟
await new Promise(resolve => setTimeout(resolve, 1000));
```

## 🔒 安全建议

1. **不要硬编码 API Key**
   ```javascript
   // ❌ 错误
   const apiKey = "AIzaSy...";
   
   // ✅ 正确
   const apiKey = process.env.GEMINI_API_KEY;
   ```

2. **添加到 .gitignore**
   ```
   .env
   server/.env
   ```

3. **API Key 轮转**
   - 定期更换 API Key
   - 在 Google AI Studio 中可以撤销旧的 Key

## 📈 监控使用情况

访问 Google AI Studio 查看使用统计：
https://makersuite.google.com/app/prompts

可以看到：
- 请求次数
- 错误率
- 平均响应时间

## 🆘 常见问题

### Q1: API Key 无效
**A**: 检查是否正确复制，确保没有多余空格。

### Q2: 超过速率限制
**A**: 等待 1 分钟后重试，或升级到付费版。

### Q3: 响应质量不如 GPT-4
**A**: 优化 prompt，使用更详细的指令和示例。

### Q4: 无法生成 JSON
**A**: 代码已包含降级处理，会返回原始文本。

### Q5: 支持流式输出吗？
**A**: 是的！已实现 `createStreamingCompletion` 函数。

## 🎓 进阶功能

### 1. 使用 Gemini Pro Vision（图片分析）

```javascript
const model = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });

const result = await model.generateContent([
  "分析这张财报图片中的关键指标",
  {
    inlineData: {
      data: imageBase64,
      mimeType: 'image/jpeg'
    }
  }
]);
```

### 2. 多轮对话优化

```javascript
const chat = model.startChat({
  history: conversationHistory,
  generationConfig: {
    temperature: 0.7,
    maxOutputTokens: 2000
  }
});

const result = await chat.sendMessage(userMessage);
```

## 📚 相关文档

- [Gemini API 官方文档](https://ai.google.dev/docs)
- [Google AI Studio](https://makersuite.google.com/)
- [价格和限制](https://ai.google.dev/pricing)
- [最佳实践](https://ai.google.dev/docs/best_practices)

## ✅ 验证安装

运行以下测试：

```bash
# 测试健康检查
curl http://localhost:3001/api/health

# 测试对话
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "你好",
    "companyId": "test",
    "companyName": "测试公司",
    "reportPeriod": "2024 Q1"
  }'
```

如果一切正常，你应该看到 Gemini 的中文回复！

---

**完成！** 🎉

现在你的系统使用 Google Gemini 作为 AI 引擎，享受更快、更便宜的智能对话体验！
