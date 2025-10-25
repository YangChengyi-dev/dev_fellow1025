# AudioVibe PowerShell 停止脚本
# 用于停止所有服务

Write-Host "=== AudioVibe 服务停止 ===" -ForegroundColor Blue
Write-Host ""

# 停止 Docker 容器
Write-Host "停止 Docker 容器..." -ForegroundColor Blue
docker-compose down

# 可选：清理未使用的镜像和容器
$cleanup = Read-Host "是否清理未使用的 Docker 资源？(y/N)"
if ($cleanup -eq "y" -or $cleanup -eq "Y") {
    Write-Host "清理未使用的 Docker 资源..." -ForegroundColor Blue
    docker system prune -f
    Write-Host "清理完成" -ForegroundColor Green
}

Write-Host ""
Write-Host "所有服务已停止" -ForegroundColor Green