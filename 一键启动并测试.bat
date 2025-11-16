@echo off
chcp 65001 >nul
title 智能财报系统 - 一键启动测试

echo.
echo ╔════════════════════════════════════════════════════════╗
echo ║     智能财报对话系统 - 一键启动并测试                  ║
echo ╚════════════════════════════════════════════════════════╝
echo.

REM 设置控制台颜色
color 0A

echo [步骤 1/6] 检查环境...
echo ════════════════════════════════════════════════════════

REM 检查 Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo ❌ Node.js 未安装！
    echo.
    echo 请从以下地址下载安装 Node.js:
    echo https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js 已安装: 
node --version
echo.

echo [步骤 2/6] 检查依赖...
echo ════════════════════════════════════════════════════════

if not exist "node_modules" (
    echo ⚠️  前端依赖未安装
    echo 正在安装前端依赖...
    call npm install
    echo.
)

if not exist "server\node_modules" (
    echo ⚠️  后端依赖未安装
    echo 正在安装后端依赖...
    cd server
    call npm install
    cd ..
    echo.
)

echo ✅ 所有依赖已就绪
echo.

echo [步骤 3/6] 配置环境...
echo ════════════════════════════════════════════════════════

if not exist "server\.env" (
    if exist "server\.env.example" (
        copy "server\.env.example" "server\.env" >nul
        echo ✅ 已创建 server\.env 配置文件
    )
) else (
    echo ✅ 配置文件已存在
)
echo.

echo [步骤 4/6] 清理端口...
echo ════════════════════════════════════════════════════════

REM 检查并清理端口
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do (
    echo 正在结束占用 3001 端口的进程 %%a...
    taskkill /PID %%a /F >nul 2>&1
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do (
    echo 正在结束占用 3000 端口的进程 %%a...
    taskkill /PID %%a /F >nul 2>&1
)

timeout /t 1 /nobreak >nul
echo ✅ 端口已清理
echo.

echo [步骤 5/6] 启动服务...
echo ════════════════════════════════════════════════════════
echo.
echo 🚀 正在启动后端服务器 (端口 3001)...

REM 启动后端（新窗口）
start "智能财报系统 - 后端API [端口3001]" cmd /k "cd /d %~dp0server && echo 正在启动后端服务器... && echo. && node server.js"

echo ⏳ 等待后端启动...
timeout /t 5 /nobreak >nul

echo.
echo 🚀 正在启动前端服务器 (端口 3000)...

REM 启动前端（新窗口）
start "智能财报系统 - 前端界面 [端口3000]" cmd /k "cd /d %~dp0 && echo 正在启动前端服务器... && echo. && npm run dev"

echo ⏳ 等待前端启动...
timeout /t 8 /nobreak >nul

echo.
echo [步骤 6/6] 测试连接...
echo ════════════════════════════════════════════════════════
echo.

REM 测试后端健康检查
echo 📡 测试后端 API...
curl -s http://localhost:3001/api/health >nul 2>&1
if %errorlevel% equ 0 (
    color 0A
    echo ✅ 后端 API 正常运行
    curl http://localhost:3001/api/health
    echo.
) else (
    color 0E
    echo ⚠️  后端可能未完全启动，请查看后端窗口
    echo    如果有错误，请截图错误信息
    echo.
)

echo.
echo ╔════════════════════════════════════════════════════════╗
echo ║                 🎉 启动完成！                          ║
echo ╚════════════════════════════════════════════════════════╝
echo.
echo 📌 访问地址:
echo    前端界面: http://localhost:3000
echo    后端API:  http://localhost:3001
echo    健康检查: http://localhost:3001/api/health
echo.
echo 💡 使用说明:
echo    1. 浏览器会自动打开前端界面
echo    2. 如未自动打开，请手动访问 http://localhost:3000
echo    3. 点击导航栏 "🔍 搜索财报" 测试搜索功能
echo    4. 关闭时请关闭两个命令窗口
echo.
echo 🔍 故障排查:
echo    如果财报搜索显示 "Failed to fetch":
echo    - 检查 "后端API" 窗口是否有错误
echo    - 访问 http://localhost:3001/api/health 确认后端运行
echo    - 按 F12 打开浏览器控制台查看详细错误
echo.
echo 📝 详细文档:
echo    - 启动说明.md
echo    - 修复财报搜索问题.md
echo.

REM 等待5秒后尝试自动打开浏览器
timeout /t 3 /nobreak >nul
start http://localhost:3000

echo 正在打开浏览器...
echo.
echo 按任意键退出此窗口（不会关闭服务器）
pause >nul
