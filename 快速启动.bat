@echo off
chcp 65001 >nul
title 智能财报对话系统

echo.
echo ╔════════════════════════════════════════╗
echo ║   智能财报对话系统 - 快速启动          ║
echo ╚════════════════════════════════════════╝
echo.

REM 检查依赖
if not exist "node_modules" (
    echo ⚠️  检测到前端依赖未安装，正在安装...
    call npm install
    echo.
)

if not exist "server\node_modules" (
    echo ⚠️  检测到后端依赖未安装，正在安装...
    cd server
    call npm install
    cd ..
    echo.
)

echo ✅ 准备启动系统...
echo.
echo 📌 访问地址: http://localhost:3000
echo 📌 API 地址: http://localhost:3001
echo.
echo ⏳ 正在启动，请稍候...
echo.

REM 启动后端（新窗口）
start "财报系统-后端API" cmd /k "cd /d %~dp0server && npm start"

REM 等待2秒让后端先启动
timeout /t 2 /nobreak >nul

REM 启动前端（新窗口，自动打开浏览器）
start "财报系统-前端界面" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo ✅ 系统启动完成！
echo.
echo 💡 使用说明:
echo    1. 系统会自动打开浏览器访问 http://localhost:3000
echo    2. 如未自动打开，请手动访问上述地址
echo    3. 关闭时请分别关闭两个命令窗口
echo.
echo 🔍 故障排查:
echo    - 如页面空白: 检查两个窗口是否都成功启动
echo    - 如功能异常: 查看窗口中的错误信息
echo    - 详细说明: 阅读 启动说明.md
echo.

pause
