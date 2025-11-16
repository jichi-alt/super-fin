# 通义千问集成指南

## 🎉 为什么选择通义千问？

相比 Google Gemini，通义千问有以下优势：
- ✅ **国内可直接访问** - 无需 VPN，速度快
- ✅ **免费额度充足** - 每天 100 万 tokens
- ✅ **中文理解优秀** - 阿里云原生中文模型
- ✅ **获取简单** - 支付宝实名认证即可
- ✅ **稳定可靠** - 阿里云基础设施

## 📝 获取通义千问 API Key

### 步骤 1: 访问阿里云百炼平台

打开浏览器访问：https://bailian.console.aliyun.com/

### 步骤 2: 登录/注册

1. 点击右上角 **"登录"**
2. 使用支付宝扫码登录（最快）
3. 或使用淘宝/阿里云账号登录
4. 首次使用需要实名认证（支付宝已实名则自动通过）

### 步骤 3: 开通模型服务

1. 进入 [模型广场](https://bailian.console.aliyun.com/#/model-market)
2. 找到 **"通义千问"** 系列模型
3. 选择 **"qwen-plus"** 或 **"qwen-turbo"**
4. 点击 **"开通"** 或 **"试用"**
5. 同意服务协议

### 步骤 4: 创建 API Key

1. 访问 [API Key 管理](https://bailian.console.aliyun.com/#/api-key)
2. 点击 **"创建新的 API Key"**
3. 复制生成的 API Key（格式类似：`sk-xxx...`）

⚠️ **重要**：妥善保管你的 API Key，不要分享或提交到 Git！

### 步骤 5: 配置环境变量

在 `server` 目录下创建 `.env` 文件：

```bash
cd server
copy .env.example .env
```

编辑 `.env` 文件，添加你的 API Key：

```env
PORT=3001
TONGYI_API_KEY=sk-你的API_Key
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

通义千问使用 `axios` 调用 API，无需额外安装包。

### 2. 启动服务器

```bash
npm run dev
```

你应该看到：

```
Server is running on port 3001
Health check: http://localhost:3001/api/health
Database initialized successfully
```

### 3. 测试 API

```bash
curl http://localhost:3001/api/health
```

## 🧪 测试通义千问功能

```bash
cd server
node test-tongyi.js YOUR_API_KEY
```

替换 `YOUR_API_KEY` 为你的真实 API Key。

**示例**：
```bash
node test-tongyi.js sk-abc123...
```

如果成功，你会看到：

```
🚀 开始测试通义千问 API...

📝 测试 1: 基础对话
----------------------------------------
✅ 通义千问回答:
你好！我是通义千问，由阿里云开发的大语言模型。
我可以帮助你回答问题、进行对话、创作内容等。

🎉 测试成功！
```

## 📊 通义千问 vs 其他模型对比

| 特性 | 通义千问 | Gemini Pro | GPT-4 |
|------|---------|-----------|-------|
| 国内访问 | ✅ 直接访问 | ❌ 需要 VPN | ❌ 需要 VPN |
| 免费额度 | 100万 tokens/天 | 60 请求/分钟 | 3 请求/分钟 |
| 中文支持 | ✅ 原生优秀 | 良好 | 良好 |
| 成本 | 免费试用 | 免费 | $0.01-0.03/1K tokens |
| 响应速度 | ✅ 快（国内） | 慢 | 中等 |
| API Key 获取 | 支付宝实名 | Google 账号 | 信用卡 |

## 🔧 代码变更说明

### 1. 依赖变更

**之前**（Gemini）：
```json
"@google/generative-ai": "^0.1.3"
```

**现在**（通义千问）：
```json
"@alicloud/openapi-client": "^0.4.10"  // 可选
"axios": "^1.6.2"  // 已有，用于 API 调用
```

### 2. API 调用变更

**之前**（Gemini）：
```javascript
import { GoogleGenerativeAI } from '@google/generative-ai';
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
const result = await model.generateContent(prompt);
```

**现在**（通义千问）：
```javascript
import axios from 'axios';

const response = await axios.post(
  'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
  {
    model: 'qwen-plus',
    input: { messages: [...] },
    parameters: { temperature: 0.7 }
  },
  {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### 3. 支持的模型

| 模型 | 特点 | 适用场景 |
|------|------|----------|
| qwen-turbo | 快速、便宜 | 简单对话 |
| qwen-plus | 平衡 | 财报分析（推荐） |
| qwen-max | 最强、最贵 | 复杂任务 |

## 🎯 使用建议

### 1. Prompt 优化

通义千问对中文 prompt 理解更好：

```javascript
const systemPrompt = `你是一个专业的财报分析助手。

分析风格：
- 数据驱动，客观准确
- 突出关键指标和趋势
- 提供可操作的建议

重点关注：${focusMetrics.join('、')}
`;
```

### 2. 错误处理

```javascript
try {
  const result = await createChatCompletion(...);
  console.log(result.content);
} catch (error) {
  if (error.response?.status === 429) {
    console.log('请求过于频繁，请稍后再试');
  } else if (error.response?.status === 401) {
    console.log('API Key 无效或已过期');
  }
}
```

### 3. 速率限制

免费版限制：
- **100 万 tokens/天**
- **60 请求/分钟**

建议添加请求间隔：
```javascript
await new Promise(resolve => setTimeout(resolve, 1000));
```

## 🔒 安全建议

1. **不要硬编码 API Key**
   ```javascript
   // ❌ 错误
   const apiKey = "sk-abc...";
   
   // ✅ 正确
   const apiKey = process.env.TONGYI_API_KEY;
   ```

2. **添加到 .gitignore**
   ```
   .env
   server/.env
   ```

3. **定期轮转 API Key**
   - 在控制台可以随时删除和创建新的 Key

## 📈 监控使用情况

访问控制台查看使用统计：
https://bailian.console.aliyun.com/#/usage

可以看到：
- 每日请求次数
- Token 消耗量
- 成本统计

## 🆘 常见问题

### Q1: API Key 无效
**A**: 检查是否正确复制，确保以 `sk-` 开头。

### Q2: 超过速率限制
**A**: 等待 1 分钟后重试，或升级到付费版。

### Q3: "InvalidApiKey" 错误
**A**: 
1. 确认在控制台已开通通义千问服务
2. 确认 API Key 未过期
3. 重新生成新的 Key

### Q4: 响应速度慢
**A**: 通义千问在国内响应通常很快（<2秒），如果慢可能是：
- 网络问题
- 请求过于复杂
- 系统负载高（换个时间段试试）

### Q5: 无法生成 JSON
**A**: 在 prompt 中更明确地要求 JSON 格式，或使用正则提取。

## 🎓 进阶功能

### 1. 流式输出（SSE）

```javascript
const response = await axios.post(
  url,
  {
    model: 'qwen-plus',
    input: { messages },
    parameters: {
      incremental_output: true  // 启用增量输出
    }
  },
  {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'X-DashScope-SSE': 'enable'  // 启用 SSE
    },
    responseType: 'stream'
  }
);

response.data.on('data', (chunk) => {
  // 处理流式数据
});
```

### 2. 上下文长度

通义千问支持：
- qwen-turbo: 6K tokens
- qwen-plus: 30K tokens
- qwen-max: 30K tokens

### 3. 系统角色

```javascript
const messages = [
  {
    role: 'system',
    content: '你是一个严谨的财报分析师，拥有10年经验。'
  },
  { role: 'user', content: '...' }
];
```

## 📚 相关文档

- [通义千问官方文档](https://help.aliyun.com/zh/dashscope/)
- [API 参考](https://help.aliyun.com/zh/dashscope/developer-reference/api-details)
- [模型说明](https://help.aliyun.com/zh/dashscope/developer-reference/model-square)
- [价格说明](https://help.aliyun.com/zh/dashscope/developer-reference/tongyi-qianwen-metering-and-billing)

## ✅ 验证安装

运行测试：

```bash
# 测试健康检查
curl http://localhost:3001/api/health

# 测试对话（使用通义千问）
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d "{\"message\":\"你好\",\"companyId\":\"test\",\"companyName\":\"测试\",\"reportPeriod\":\"2024\"}"
```

## 💡 优势总结

### 为什么通义千问是最佳选择？

1. **✅ 无障碍访问** - 国内直连，无需任何代理
2. **✅ 免费额度大** - 100万 tokens/天，足够开发使用
3. **✅ 中文理解强** - 专门针对中文优化
4. **✅ 响应速度快** - 国内服务器，延迟低
5. **✅ 获取简单** - 支付宝扫码即可，无需信用卡
6. **✅ 文档完善** - 中文文档，易于理解
7. **✅ 稳定可靠** - 阿里云基础设施支持

## 🚀 下一步

测试成功后，你可以：

1. **完成后端安装**
   ```bash
   # VS Build Tools 安装完成后
   cd server
   npm install
   copy .env.example .env
   # 编辑 .env 添加 TONGYI_API_KEY
   npm run dev
   ```

2. **测试完整功能**
   ```bash
   curl -X POST http://localhost:3001/api/chat/message \
     -H "Content-Type: application/json" \
     -d '{"message":"分析财报","companyId":"aapl",...}'
   ```

3. **启动前端**
   ```bash
   cd ..
   npm run dev
   ```

---

**恭喜！** 🎉

现在你的系统使用通义千问作为 AI 引擎，享受国内最快、最稳定的智能对话体验！
