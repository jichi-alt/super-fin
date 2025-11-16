@echo off
chcp 65001 >nul
title 后端服务器 - 调试启动

echo ========================================
echo   后端服务器 - 调试启动
echo ========================================
echo.

echo [1/5] 检查当前目录...
cd
echo ✅ 当前目录正确
echo.

echo [2/5] 检查 Node.js...
node --version
if %errorlevel% neq 0 (
    echo ❌ Node.js 未安装
    pause
    exit /b 1
)
echo ✅ Node.js 可用
echo.

echo [3/5] 检查依赖...
if exist "node_modules" (
    echo ✅ 依赖已安装
) else (
    echo ❌ 依赖未安装，正在安装...
    npm install
)
echo.

echo [4/5] 检查环境配置...
if exist ".env" (
    echo ✅ .env 文件存在
    type .env
) else (
    echo ⚠️  .env 文件不存在
    if exist ".env.example" (
        echo 正在创建默认配置...
        copy .env.example .env
        echo ✅ 已创建 .env 文件
    ) else (
        echo 创建基础配置...
        echo PORT=3001 > .env
        echo DATABASE_PATH=./database/chat.db >> .env
        echo UPLOAD_DIR=./uploads >> .env
        echo LOG_LEVEL=info >> .env
        echo ENABLE_SCHEDULER=false >> .env
        echo TONGYI_API_KEY=your-api-key-here >> .env
        echo ✅ 已创建基础 .env 文件
    )
)
echo.

echo [5/5] 检查端口占用...
netstat -ano | findstr :3001 >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️  端口 3001 已被占用
    echo 正在尝试结束占用进程...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do (
        echo 结束进程 %%a
        taskkill /PID %%a /F >nul 2>&1
    )
    timeout /t 2 /nobreak >nul
) else (
    echo ✅ 端口 3001 可用
)
echo.

echo ========================================
echo   开始启动服务器...
echo ========================================
echo.
echo 如果启动失败，请仔细查看错误信息
echo.

node server.js

pause
