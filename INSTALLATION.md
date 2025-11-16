# 安装和运行指南

## 第一步：安装 Node.js

### macOS 用户

**方法 1：使用 Homebrew（推荐）**

```bash
# 如果还没有安装 Homebrew，先安装它
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 安装 Node.js
brew install node

# 验证安装
node --version
npm --version
```

**方法 2：从官网下载**

1. 访问 https://nodejs.org/
2. 下载 macOS 安装包（LTS 版本）
3. 运行安装包并按照提示完成安装

### 验证 Node.js 安装

在终端运行：

```bash
node --version
# 应该输出类似：v20.x.x

npm --version
# 应该输出类似：10.x.x
```

## 第二步：安装项目依赖

在项目目录中运行：

```bash
cd /Users/barca/Dev/some_ideas/chat
npm install
```

这会安装以下依赖：
- react & react-dom
- react-router-dom
- vite
- @vitejs/plugin-react

安装过程大约需要 1-2 分钟。

## 第三步：启动开发服务器

```bash
npm run dev
```

你应该看到类似的输出：

```
  VITE v5.4.3  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

## 第四步：访问应用

打开浏览器，访问：

```
http://localhost:3000
```

你会看到智能财报对话系统的欢迎页面！

## 常见问题

### Q: npm 命令找不到？
A: 需要先安装 Node.js，参考第一步。

### Q: 端口 3000 被占用？
A: 修改 `vite.config.js` 中的端口号：
```javascript
server: {
  port: 3001,  // 改为其他端口
  open: true
}
```

### Q: 安装依赖失败？
A: 尝试清理缓存后重新安装：
```bash
rm -rf node_modules package-lock.json
npm install
```

### Q: 浏览器显示空白页？
A: 检查浏览器控制台是否有错误信息，确保使用现代浏览器（Chrome, Firefox, Safari, Edge）。

## 其他有用的命令

```bash
# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 停止开发服务器
# 在终端按 Ctrl+C
```

## 项目结构概览

```
chat/
├── src/              # 源代码
├── index.html        # HTML 入口
├── package.json      # 项目配置
├── vite.config.js    # Vite 配置
└── README.md         # 项目说明
```

## 下一步

安装完成后，建议：

1. 阅读 `README.md` 了解项目功能
2. 浏览各个页面体验完整流程
3. 在 Settings 页面设置你的分析偏好
4. 尝试与 AI 对话分析财报
5. 生成并导出分析报告

享受使用！🎉
