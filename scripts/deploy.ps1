# AudioVibe PowerShell 部署脚本
# 用于在 Windows 环境下自动化部署 AudioVibe 项目

param(
    [Parameter(Position=0)]
    [ValidateSet("development", "production")]
    [string]$Mode = "development",
    
    [switch]$Help
)

# 颜色定义
$Colors = @{
    Red = "Red"
    Green = "Green"
    Yellow = "Yellow"
    Blue = "Blue"
    White = "White"
}

# 日志函数
function Write-Log {
    param(
        [string]$Message,
        [string]$Level = "INFO"
    )
    
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $color = switch ($Level) {
        "INFO" { $Colors.Blue }
        "SUCCESS" { $Colors.Green }
        "WARNING" { $Colors.Yellow }
        "ERROR" { $Colors.Red }
        default { $Colors.White }
    }
    
    Write-Host "[$timestamp] [$Level] $Message" -ForegroundColor $color
}

# 检查 Docker 是否安装
function Test-Docker {
    Write-Log "检查 Docker 安装状态..."
    
    try {
        $dockerVersion = docker --version 2>$null
        if (-not $dockerVersion) {
            throw "Docker 未安装"
        }
        Write-Log "Docker 已安装: $dockerVersion" "SUCCESS"
    }
    catch {
        Write-Log "Docker 未安装，请先安装 Docker Desktop" "ERROR"
        exit 1
    }
    
    try {
        $composeVersion = docker-compose --version 2>$null
        if (-not $composeVersion) {
            throw "Docker Compose 未安装"
        }
        Write-Log "Docker Compose 已安装: $composeVersion" "SUCCESS"
    }
    catch {
        Write-Log "Docker Compose 未安装，请先安装 Docker Compose" "ERROR"
        exit 1
    }
}

# 检查环境变量文件
function Test-EnvFiles {
    Write-Log "检查环境变量文件..."
    
    if (-not (Test-Path ".env")) {
        if (Test-Path ".env.example") {
            Write-Log ".env 文件不存在，正在从 .env.example 复制..." "WARNING"
            Copy-Item ".env.example" ".env"
            Write-Log "请编辑 .env 文件并设置正确的环境变量" "WARNING"
        }
        else {
            Write-Log ".env 和 .env.example 文件都不存在" "ERROR"
            exit 1
        }
    }
    
    if (-not (Test-Path "frontend\.env.production")) {
        Write-Log "frontend\.env.production 文件不存在，使用默认配置" "WARNING"
    }
    
    Write-Log "环境变量文件检查完成" "SUCCESS"
}

# 构建镜像
function Build-Images {
    Write-Log "开始构建 Docker 镜像..."
    
    try {
        # 构建后端镜像
        Write-Log "构建后端镜像..."
        docker build -f Dockerfile.backend -t audiovibe-backend:latest .
        if ($LASTEXITCODE -ne 0) {
            throw "后端镜像构建失败"
        }
        
        # 构建前端镜像
        Write-Log "构建前端镜像..."
        docker build -f Dockerfile.frontend -t audiovibe-frontend:latest .
        if ($LASTEXITCODE -ne 0) {
            throw "前端镜像构建失败"
        }
        
        Write-Log "Docker 镜像构建完成" "SUCCESS"
    }
    catch {
        Write-Log "镜像构建失败: $_" "ERROR"
        exit 1
    }
}

# 启动服务
function Start-Services {
    param([string]$ComposeFile = "docker-compose.yml")
    
    Write-Log "启动服务 (使用 $ComposeFile)..."
    
    try {
        # 停止现有服务
        Write-Log "停止现有服务..."
        docker-compose -f $ComposeFile down
        
        # 启动新服务
        Write-Log "启动新服务..."
        docker-compose -f $ComposeFile up -d
        if ($LASTEXITCODE -ne 0) {
            throw "服务启动失败"
        }
        
        Write-Log "服务启动完成" "SUCCESS"
    }
    catch {
        Write-Log "服务启动失败: $_" "ERROR"
        exit 1
    }
}

# 检查服务状态
function Test-Services {
    Write-Log "检查服务状态..."
    
    # 等待服务启动
    Start-Sleep -Seconds 10
    
    try {
        # 检查后端服务
        $response = Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing -TimeoutSec 10
        if ($response.StatusCode -eq 200) {
            Write-Log "后端服务运行正常" "SUCCESS"
        }
        else {
            throw "后端服务响应异常"
        }
    }
    catch {
        Write-Log "后端服务启动失败" "ERROR"
        docker-compose logs backend
        exit 1
    }
    
    try {
        # 检查前端服务
        $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 10
        if ($response.StatusCode -eq 200) {
            Write-Log "前端服务运行正常" "SUCCESS"
        }
        else {
            throw "前端服务响应异常"
        }
    }
    catch {
        Write-Log "前端服务启动失败" "ERROR"
        docker-compose logs frontend
        exit 1
    }
    
    Write-Log "所有服务运行正常" "SUCCESS"
}

# 显示服务信息
function Show-Info {
    Write-Host ""
    Write-Log "=== AudioVibe 部署完成 ===" "SUCCESS"
    Write-Host ""
    Write-Host "服务地址：" -ForegroundColor White
    Write-Host "  前端应用: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "  后端API:  http://localhost:8000" -ForegroundColor Cyan
    Write-Host "  API文档:  http://localhost:8000/docs" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "管理命令：" -ForegroundColor White
    Write-Host "  查看日志: docker-compose logs -f" -ForegroundColor Gray
    Write-Host "  停止服务: docker-compose down" -ForegroundColor Gray
    Write-Host "  重启服务: docker-compose restart" -ForegroundColor Gray
    Write-Host ""
}

# 显示帮助信息
function Show-Help {
    Write-Host "AudioVibe PowerShell 部署脚本" -ForegroundColor Green
    Write-Host ""
    Write-Host "用法:" -ForegroundColor White
    Write-Host "  .\deploy.ps1 [development|production] [-Help]" -ForegroundColor Gray
    Write-Host ""
    Write-Host "参数:" -ForegroundColor White
    Write-Host "  development  开发环境部署 (默认)" -ForegroundColor Gray
    Write-Host "  production   生产环境部署" -ForegroundColor Gray
    Write-Host "  -Help        显示帮助信息" -ForegroundColor Gray
    Write-Host ""
    Write-Host "示例:" -ForegroundColor White
    Write-Host "  .\deploy.ps1                    # 开发环境部署" -ForegroundColor Gray
    Write-Host "  .\deploy.ps1 production         # 生产环境部署" -ForegroundColor Gray
    Write-Host "  .\deploy.ps1 -Help              # 显示帮助" -ForegroundColor Gray
}

# 主函数
function Main {
    if ($Help) {
        Show-Help
        return
    }
    
    Write-Host "=== AudioVibe 自动部署脚本 ===" -ForegroundColor Green
    Write-Host "部署模式: $Mode" -ForegroundColor Yellow
    Write-Host ""
    
    # 检查依赖
    Test-Docker
    Test-EnvFiles
    
    # 构建和启动
    Build-Images
    
    if ($Mode -eq "production") {
        Start-Services "docker-compose.prod.yml"
    }
    else {
        Start-Services "docker-compose.yml"
    }
    
    # 检查服务
    Test-Services
    
    # 显示信息
    Show-Info
}

# 脚本入口
try {
    Main
}
catch {
    Write-Log "部署过程中发生错误: $_" "ERROR"
    exit 1
}