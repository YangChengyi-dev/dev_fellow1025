#!/bin/bash

# AudioVibe 部署脚本
# 用于自动化部署 AudioVibe 项目

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查 Docker 是否安装
check_docker() {
    if ! command -v docker &> /dev/null; then
        log_error "Docker 未安装，请先安装 Docker"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose 未安装，请先安装 Docker Compose"
        exit 1
    fi
    
    log_success "Docker 和 Docker Compose 已安装"
}

# 检查环境变量文件
check_env_files() {
    if [ ! -f ".env" ]; then
        if [ -f ".env.example" ]; then
            log_warning ".env 文件不存在，正在从 .env.example 复制..."
            cp .env.example .env
            log_warning "请编辑 .env 文件并设置正确的环境变量"
        else
            log_error ".env 和 .env.example 文件都不存在"
            exit 1
        fi
    fi
    
    if [ ! -f "frontend/.env.production" ]; then
        log_warning "frontend/.env.production 文件不存在，使用默认配置"
    fi
    
    log_success "环境变量文件检查完成"
}

# 构建镜像
build_images() {
    log_info "开始构建 Docker 镜像..."
    
    # 构建后端镜像
    log_info "构建后端镜像..."
    docker build -f Dockerfile.backend -t audiovibe-backend:latest .
    
    # 构建前端镜像
    log_info "构建前端镜像..."
    docker build -f Dockerfile.frontend -t audiovibe-frontend:latest .
    
    log_success "Docker 镜像构建完成"
}

# 启动服务
start_services() {
    local env_file=${1:-"docker-compose.yml"}
    
    log_info "启动服务 (使用 $env_file)..."
    
    # 停止现有服务
    docker-compose -f $env_file down
    
    # 启动新服务
    docker-compose -f $env_file up -d
    
    log_success "服务启动完成"
}

# 检查服务状态
check_services() {
    log_info "检查服务状态..."
    
    # 等待服务启动
    sleep 10
    
    # 检查后端服务
    if curl -f http://localhost:8000/health > /dev/null 2>&1; then
        log_success "后端服务运行正常"
    else
        log_error "后端服务启动失败"
        docker-compose logs backend
        exit 1
    fi
    
    # 检查前端服务
    if curl -f http://localhost:3000 > /dev/null 2>&1; then
        log_success "前端服务运行正常"
    else
        log_error "前端服务启动失败"
        docker-compose logs frontend
        exit 1
    fi
    
    log_success "所有服务运行正常"
}

# 显示服务信息
show_info() {
    echo ""
    log_success "=== AudioVibe 部署完成 ==="
    echo ""
    echo "服务地址："
    echo "  前端应用: http://localhost:3000"
    echo "  后端API:  http://localhost:8000"
    echo "  API文档:  http://localhost:8000/docs"
    echo ""
    echo "管理命令："
    echo "  查看日志: docker-compose logs -f"
    echo "  停止服务: docker-compose down"
    echo "  重启服务: docker-compose restart"
    echo ""
}

# 主函数
main() {
    local mode=${1:-"development"}
    
    echo "=== AudioVibe 自动部署脚本 ==="
    echo "部署模式: $mode"
    echo ""
    
    # 检查依赖
    check_docker
    check_env_files
    
    # 构建和启动
    build_images
    
    if [ "$mode" = "production" ]; then
        start_services "docker-compose.prod.yml"
    else
        start_services "docker-compose.yml"
    fi
    
    # 检查服务
    check_services
    
    # 显示信息
    show_info
}

# 脚本入口
if [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
    echo "用法: $0 [development|production]"
    echo ""
    echo "选项:"
    echo "  development  开发环境部署 (默认)"
    echo "  production   生产环境部署"
    echo "  --help, -h   显示帮助信息"
    exit 0
fi

main "$@"