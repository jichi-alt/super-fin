# 🧪 Gemini API 测试指南

在等待 Visual Studio Build Tools 安装时，你可以先测试 Gemini API！

## 📋 前置准备

### 1. 获取 Gemini API Key

访问：https://makersuite.google.com/app/apikey

1. 用 Google 账号登录
2. 点击 "Create API Key"
3. 复制生成的 Key（格式：`AIzaSy...`）

### 2. 安装 Gemini 包（不需要编译）

```bash
# 在 server 目录
npm install @google/generative-ai
```

这个包是纯 JavaScript，**不需要** Visual Studio Build Tools！

## 🚀 快速测试

### 方式 1：简单测试（推荐）

```bash
cd server
node test-gemini-simple.js YOUR_API_KEY
```

替换 `YOUR_API_KEY` 为你的真实 API Key。

**示例**：
```bash
node test-gemini-simple.js AIzaSyAbc123...
```

如果成功，你会看到：
```
🚀 测试 Gemini API...

📝 问题: 你好，请介绍一下你自己

✅ Gemini 回答:
我是 Gemini，一个由 Google 开发的大型语言模型...

🎉 测试成功！API 工作正常！
```

### 方式 2：完整测试套件

```bash
node test-gemini.js YOUR_API_KEY
```

这会运行 6 个测试：
1. ✅ 基础对话
2. 📊 财务分析场景
3. 🔧 JSON 格式响应
4. 🌊 流式输出
5. 💬 多轮对话上下文
6. ⏱️  速率限制检查

### 方式 3：使用环境变量

```bash
# Windows CMD
set GEMINI_API_KEY=YOUR_API_KEY
node test-gemini-simple.js

# Windows PowerShell
$env:GEMINI_API_KEY="YOUR_API_KEY"
node test-gemini-simple.js
```

## 📝 测试场景说明

### 测试 1: 基础对话
验证 API 连接和基本响应能力。

### 测试 2: 财务分析
测试在财报分析场景下的表现：
- 给定财务数据
- 要求专业分析
- 检查回答质量

### 测试 3: JSON 格式
测试结构化输出能力：
- 要求返回 JSON 格式
- 包含引用信息
- 验证解析成功率

### 测试 4: 流式输出
测试实时响应能力：
- 逐字输出
- 适用于聊天界面
- 更好的用户体验

### 测试 5: 多轮对话
测试上下文理解：
- 第一轮提问
- 基于上轮回答追问
- 验证上下文连贯性

### 测试 6: 速率限制
测试并发能力：
- 快速发送多个请求
- 检查免费额度限制
- 60 请求/分钟

## ❓ 常见问题

### Q1: "API key not valid"
**解决方案**：
- 检查 API Key 是否完整复制
- 确保没有多余空格
- 在 Google AI Studio 重新生成 Key

### Q2: "Resource has been exhausted"
**解决方案**：
- 已超过免费额度（60 请求/分钟）
- 等待 1 分钟后重试
- 或升级到付费版

### Q3: 网络连接失败
**解决方案**：
- 检查网络连接
- 可能需要代理访问 Google 服务
- 尝试使用 VPN

### Q4: "Module not found: @google/generative-ai"
**解决方案**：
```bash
npm install @google/generative-ai
```

### Q5: 响应是英文的
**改进方案**：
在 prompt 中明确要求中文：
```javascript
const prompt = '请用中文回答：你是谁？';
```

## 🎯 预期结果

### 成功的输出示例

```
🚀 测试 Gemini API...

📝 问题: 你好，请介绍一下你自己

✅ Gemini 回答:
你好！我是 Gemini，由 Google 开发的大型语言模型。
我可以帮助你进行对话、回答问题、创作内容等多种任务。

🎉 测试成功！API 工作正常！
```

### 完整测试通过示例

```
═══════════════════════════════════════
   测试结果总结
═══════════════════════════════════════

✅ 基础对话
✅ 财务分析
✅ JSON 响应
✅ 流式输出
✅ 多轮对话
✅ 速率限制

总计: 6/6 通过

🎉 恭喜！所有测试通过！
你的 Gemini API 已经可以正常使用了。
```

## 🔧 调试技巧

### 1. 查看详细错误

修改测试脚本，添加详细日志：
```javascript
catch (error) {
  console.error('完整错误:', error);
  console.error('错误堆栈:', error.stack);
}
```

### 2. 测试网络连接

```bash
# 测试能否访问 Google API
curl https://generativelanguage.googleapis.com/
```

### 3. 逐步测试

如果完整测试失败，尝试简单测试：
```bash
node test-gemini-simple.js YOUR_API_KEY
```

## 📊 性能基准

### 免费版限制
- 60 请求/分钟
- 1,500 请求/天
- 单次最大 tokens: 30,720

### 响应时间（参考）
- 简单问题: 1-2 秒
- 复杂分析: 3-5 秒
- 流式输出: 开始 < 1 秒

### 中文支持质量
- ✅ 理解能力: 优秀
- ✅ 生成质量: 优秀
- ✅ 专业术语: 准确

## 🎓 测试完成后

### 如果测试成功 ✅

恭喜！你可以：
1. 继续等待 VS Build Tools 安装完成
2. 然后运行 `npm install` 安装所有依赖
3. 配置 `.env` 文件
4. 启动完整的后端服务

### 如果测试失败 ❌

检查：
1. API Key 是否正确
2. 网络是否通畅
3. 是否需要 VPN
4. 查看错误消息获取更多信息

## 💡 下一步

测试成功后，你可以：

1. **集成到项目**
   ```bash
   # VS Build Tools 安装完成后
   npm install
   copy .env.example .env
   # 编辑 .env 添加 GEMINI_API_KEY
   npm run dev
   ```

2. **测试完整功能**
   ```bash
   curl -X POST http://localhost:3001/api/chat/message \
     -H "Content-Type: application/json" \
     -d '{"message":"测试","companyId":"test",...}'
   ```

3. **启动前端**
   ```bash
   cd ..
   npm run dev
   ```

## 📞 需要帮助？

如果遇到问题：
1. 查看 `GEMINI_SETUP.md` 完整文档
2. 检查错误日志
3. 确认 API Key 有效性

---

**祝测试顺利！** 🚀
