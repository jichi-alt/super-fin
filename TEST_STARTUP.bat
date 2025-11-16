@echo off
chcp 65001 >nul
echo ========================================
echo   智能财报对话系统 - 启动检测
echo ========================================
echo.

echo [1/6] 检查 Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js 未安装或未添加到 PATH
    echo 请从 https://nodejs.org 下载安装 Node.js
    goto :error
) else (
    node --version
    echo ✅ Node.js 已安装
)
echo.

echo [2/6] 检查 npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm 未安装
    goto :error
) else (
    npm --version
    echo ✅ npm 已安装
)
echo.

echo [3/6] 检查前端依赖...
if not exist "node_modules" (
    echo ⚠️  前端依赖未安装
    echo 正在安装前端依赖...
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ 前端依赖安装失败
        goto :error
    )
) else (
    echo ✅ 前端依赖已安装
)
echo.

echo [4/6] 检查后端依赖...
if not exist "server\node_modules" (
    echo ⚠️  后端依赖未安装
    echo 正在安装后端依赖...
    cd server
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ 后端依赖安装失败
        goto :error
    )
    cd ..
) else (
    echo ✅ 后端依赖已安装
)
echo.

echo [5/6] 检查端口占用...
netstat -ano | findstr ":3000" >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️  端口 3000 被占用
    echo 请手动结束占用进程或使用其他端口
) else (
    echo ✅ 端口 3000 可用
)

netstat -ano | findstr ":3001" >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️  端口 3001 被占用
    echo 请手动结束占用进程或使用其他端口
) else (
    echo ✅ 端口 3001 可用
)
echo.

echo [6/6] 检查环境配置...
if exist "server\.env" (
    echo ✅ 后端环境配置文件存在
) else (
    echo ⚠️  后端环境配置文件不存在
    echo 正在创建默认配置...
    if exist "server\.env.example" (
        copy "server\.env.example" "server\.env" >nul
        echo ✅ 已创建 server\.env
        echo ⚠️  请编辑 server\.env 填入通义千问 API Key
    ) else (
        echo ⚠️  需要手动创建 server\.env 文件
    )
)
echo.

echo ========================================
echo   检测完成！
echo ========================================
echo.
echo 💡 启动建议:
echo.
echo 方式 1 - 完整启动 (推荐):
echo    双击 START_COMPLETE_SYSTEM.bat
echo.
echo 方式 2 - 分别启动:
echo    终端 1: 双击 START_SERVER.bat
echo    终端 2: 双击 START_FRONTEND.bat
echo.
echo 方式 3 - 手动启动:
echo    终端 1: cd server ^&^& npm start
echo    终端 2: npm run dev
echo.
echo ⚠️  重要提示:
echo    不要直接双击打开 index.html！
echo    请通过开发服务器访问: http://localhost:3000
echo.
pause
exit /b 0

:error
echo.
echo ========================================
echo   检测失败！请解决上述问题后重试
echo ========================================
pause
exit /b 1
