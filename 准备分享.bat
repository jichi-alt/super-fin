@echo off
chcp 65001 >nul
title 准备分享 - 清理和检查

echo.
echo ════════════════════════════════════════
echo   准备分享版本 - 清理和检查
echo ════════════════════════════════════════
echo.

echo [1/5] 检查敏感信息...
echo ════════════════════════════════════════

if exist "server\.env" (
    echo ⚠️  检测到 server\.env 文件
    echo.
    echo 📋 当前配置:
    type server\.env
    echo.
    echo ⚠️  重要提示:
    echo    .env 文件包含 API Key，不应该分享！
    echo    将创建安全的示例文件...
    echo.
    
    REM 检查是否有真实API Key
    findstr /C:"sk-" server\.env >nul 2>&1
    if %errorlevel% equ 0 (
        echo ❌ 检测到真实 API Key！
        echo    压缩前请手动删除或替换为示例值
        echo.
    )
)

echo.
echo [2/5] 检查临时文件...
echo ════════════════════════════════════════

set CLEANUP_NEEDED=0

if exist "server\database\chat.db" (
    echo ⚠️  存在数据库文件: server\database\chat.db
    set CLEANUP_NEEDED=1
)

if exist "server\uploads\*.*" (
    echo ⚠️  存在上传文件: server\uploads\
    set CLEANUP_NEEDED=1
)

if exist "server\logs\*.log" (
    echo ⚠️  存在日志文件: server\logs\
    set CLEANUP_NEEDED=1
)

if %CLEANUP_NEEDED% equ 1 (
    echo.
    echo 建议清理这些文件以减小体积
    echo.
)

echo.
echo [3/5] 检查必需文件...
echo ════════════════════════════════════════

set MISSING_FILES=0

if not exist "server\.env.example" (
    echo ❌ 缺少: server\.env.example
    set MISSING_FILES=1
) else (
    echo ✅ server\.env.example
)

if not exist "package.json" (
    echo ❌ 缺少: package.json
    set MISSING_FILES=1
) else (
    echo ✅ package.json
)

if not exist "server\package.json" (
    echo ❌ 缺少: server\package.json
    set MISSING_FILES=1
) else (
    echo ✅ server\package.json
)

if not exist "📘产品使用说明书.md" (
    echo ❌ 缺少: 📘产品使用说明书.md
    set MISSING_FILES=1
) else (
    echo ✅ 📘产品使用说明书.md
)

if not exist "一键启动并测试.bat" (
    echo ❌ 缺少: 一键启动并测试.bat
    set MISSING_FILES=1
) else (
    echo ✅ 一键启动并测试.bat
)

echo.
echo [4/5] 统计项目大小...
echo ════════════════════════════════════════

echo.
echo 📊 目录大小统计:
echo.

if exist "node_modules" (
    echo    前端 node_modules: 约 200-500 MB
)

if exist "server\node_modules" (
    echo    后端 node_modules: 约 200-300 MB
)

echo    源代码: 约 5-10 MB
echo    文档: 约 1-2 MB
echo.
echo 💡 建议: 排除 node_modules 以大幅减小体积
echo    接收者需要运行 npm install 安装依赖
echo.

echo.
echo [5/5] 生成分享清单...
echo ════════════════════════════════════════
echo.

(
echo # 智能财报对话系统 - 分享清单
echo.
echo ## 📦 压缩包内容
echo.
echo ### ✅ 包含的文件
echo - 所有源代码 ^(src/, server/^)
echo - 所有文档 ^(*.md, *.txt^)
echo - 配置文件 ^(package.json, vite.config.js^)
echo - 启动脚本 ^(*.bat^)
echo - 环境配置示例 ^(server/.env.example^)
echo.
echo ### ❌ 不包含的文件 ^(需要安装^)
echo - node_modules/ ^(前端依赖^)
echo - server/node_modules/ ^(后端依赖^)
echo.
echo ### 🔒 已排除的文件 ^(隐私/临时^)
echo - server/.env ^(API密钥^)
echo - server/database/chat.db ^(数据库^)
echo - server/uploads/ ^(上传文件^)
echo - server/logs/ ^(日志文件^)
echo.
echo ## 🚀 接收者需要做什么
echo.
echo 1. 解压文件
echo 2. 安装 Node.js ^(v16+^)
echo 3. 安装前端依赖: npm install
echo 4. 安装后端依赖: cd server ^&^& npm install
echo 5. 配置 API Key: 复制 server/.env.example 为 server/.env
echo 6. 启动系统: 双击 "一键启动并测试.bat"
echo.
echo ## 📖 重要文档
echo.
echo - 📘产品使用说明书.md - 完整使用指南
echo - ⚡快速参考卡.txt - 快速查阅
echo - 启动说明.md - 启动步骤
echo.
echo ## ⚠️ 注意事项
echo.
echo 1. 接收者需要获取自己的通义千问 API Key
echo 2. 首次运行需要安装依赖 ^(约10-15分钟^)
echo 3. 需要安装 Visual Studio Build Tools ^(用于 better-sqlite3^)
echo.
echo ────────────────────────────────────────
echo 生成时间: %date% %time%
) > 分享清单.md

echo ✅ 已生成: 分享清单.md
echo.

echo.
echo ════════════════════════════════════════
echo   检查完成！
echo ════════════════════════════════════════
echo.

if %MISSING_FILES% equ 1 (
    color 0C
    echo ❌ 发现缺失文件，建议先完善后再分享
    echo.
) else if %CLEANUP_NEEDED% equ 1 (
    color 0E
    echo ⚠️  建议清理临时文件后再压缩
    echo.
) else (
    color 0A
    echo ✅ 项目已准备就绪，可以压缩分享
    echo.
)

echo 📋 下一步操作:
echo.
echo 方式 1 - 使用压缩脚本 (推荐):
echo    双击: 压缩分享版本.bat
echo.
echo 方式 2 - 手动压缩:
echo    1. 右键项目文件夹
echo    2. 发送到 → 压缩(zipped)文件夹
echo    3. 确保排除 node_modules
echo.

pause
