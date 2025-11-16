# 智能财报对话系统 - 项目压缩脚本
# 排除 node_modules 和其他不必要的文件

$sourcePath = "C:\Users\WANG XINGYAO\Trae\chat"
$destinationPath = "C:\Users\WANG XINGYAO\Trae\智能财报对话系统.zip"

Write-Host "开始压缩项目..." -ForegroundColor Green
Write-Host "源路径: $sourcePath" -ForegroundColor Cyan
Write-Host "目标路径: $destinationPath" -ForegroundColor Cyan

# 创建临时目录
$tempDir = Join-Path $env:TEMP "智能财报对话系统_temp"
if (Test-Path $tempDir) {
    Remove-Item -Path $tempDir -Recurse -Force
}
New-Item -Path $tempDir -ItemType Directory | Out-Null

Write-Host "`n正在复制文件（排除 node_modules）..." -ForegroundColor Yellow

# 要排除的目录和文件
$excludePatterns = @(
    "node_modules",
    ".git",
    "dist",
    "build",
    "coverage",
    ".DS_Store",
    "Thumbs.db",
    "*.log",
    ".env"
)

# 复制文件，排除指定内容
$items = Get-ChildItem -Path $sourcePath -Recurse | Where-Object {
    $item = $_
    $shouldExclude = $false
    
    foreach ($pattern in $excludePatterns) {
        if ($item.FullName -like "*\$pattern\*" -or $item.FullName -like "*\$pattern") {
            $shouldExclude = $true
            break
        }
    }
    
    -not $shouldExclude
}

$totalItems = $items.Count
$currentItem = 0

foreach ($item in $items) {
    $currentItem++
    $percentComplete = [math]::Round(($currentItem / $totalItems) * 100, 2)
    Write-Progress -Activity "复制文件" -Status "$percentComplete% 完成 ($currentItem / $totalItems)" -PercentComplete $percentComplete
    
    $relativePath = $item.FullName.Substring($sourcePath.Length + 1)
    $destPath = Join-Path $tempDir $relativePath
    
    if ($item.PSIsContainer) {
        if (-not (Test-Path $destPath)) {
            New-Item -Path $destPath -ItemType Directory -Force | Out-Null
        }
    } else {
        $destDir = Split-Path $destPath -Parent
        if (-not (Test-Path $destDir)) {
            New-Item -Path $destDir -ItemType Directory -Force | Out-Null
        }
        Copy-Item -Path $item.FullName -Destination $destPath -Force
    }
}

Write-Progress -Activity "复制文件" -Completed

Write-Host "`n正在创建 ZIP 文件..." -ForegroundColor Yellow

# 删除已存在的 ZIP 文件
if (Test-Path $destinationPath) {
    Remove-Item -Path $destinationPath -Force
}

# 创建 ZIP 文件
Compress-Archive -Path "$tempDir\*" -DestinationPath $destinationPath -CompressionLevel Optimal

# 清理临时目录
Write-Host "`n正在清理临时文件..." -ForegroundColor Yellow
Remove-Item -Path $tempDir -Recurse -Force

# 获取文件信息
$zipFile = Get-Item $destinationPath
$sizeInMB = [math]::Round($zipFile.Length / 1MB, 2)

Write-Host "`n✅ 压缩完成！" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "📦 文件名: $($zipFile.Name)" -ForegroundColor Cyan
Write-Host "📂 位置: $($zipFile.DirectoryName)" -ForegroundColor Cyan
Write-Host "📊 大小: $sizeInMB MB" -ForegroundColor Cyan
Write-Host "⏰ 创建时间: $($zipFile.CreationTime)" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host "`n💡 提示: node_modules 已被排除，部署时需要运行 'npm install'" -ForegroundColor Yellow
