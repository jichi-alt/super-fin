# Windows 安装指南

## 问题：better-sqlite3 编译失败

在 Windows 上安装时，`better-sqlite3` 需要 Visual Studio C++ 构建工具。

### 解决方案 1：安装 Visual Studio 构建工具（推荐）

1. 下载并安装 [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2022)

2. 在安装程序中选择 "Desktop development with C++"

3. 重新运行：
```bash
npm install
```

### 解决方案 2：使用简化版（无数据库）

如果不想安装构建工具，可以使用内存模式运行：

1. 编辑 `package.json`，删除或注释掉 `better-sqlite3`:
```json
{
  "dependencies": {
    // "better-sqlite3": "^9.2.2",  // 注释掉这行
    ...其他依赖
  }
}
```

2. 使用内存存储模式启动：
```bash
npm install
npm run dev
```

### 解决方案 3：使用 Docker（最简单）

```bash
# 在项目根目录
docker-compose up
```

### 解决方案 4：使用预编译版本

```bash
npm install better-sqlite3 --build-from-source=false
```

## 当前状态

由于缺少 Visual Studio 构建工具，建议：

1. **临时方案**：使用前端 Mock 数据模式运行（无需后端）
2. **完整方案**：安装 Visual Studio Build Tools 后再启动后端

## 前端运行（无需后端）

```bash
# 在项目根目录
cd ..
npm install
npm run dev
```

前端会使用本地 JSON 文件作为 Mock 数据，所有功能都可以正常演示。

## 需要帮助？

查看完整安装文档：
- `INSTALLATION.md` - 完整安装指南  
- `BACKEND_SETUP.md` - 后端配置指南
