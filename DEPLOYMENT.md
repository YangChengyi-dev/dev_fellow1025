# AudioVibe 部署指南

本文档提供了 AudioVibe 项目的完整部署指南，包括开发环境和生产环境的部署方法。

## 目录

- [系统要求](#系统要求)
- [快速开始](#快速开始)
- [环境配置](#环境配置)
- [Docker 部署](#docker-部署)
- [生产环境部署](#生产环境部署)
- [故障排除](#故障排除)
- [维护和监控](#维护和监控)

## 系统要求

### 最低要求
- **操作系统**: Windows 10/11, macOS 10.15+, Ubuntu 18.04+
- **内存**: 4GB RAM (推荐 8GB+)
- **存储**: 10GB 可用空间
- **网络**: 稳定的互联网连接

### 必需软件
- [Docker](https://www.docker.com/get-started) 20.10+
- [Docker Compose](https://docs.docker.com/compose/install/) 2.0+
- [Git](https://git-scm.com/) (用于克隆代码)

### 可选软件
- [Node.js](https://nodejs.org/) 18+ (本地开发)
- [Python](https://www.python.org/) 3.11+ (本地开发)

## 快速开始

### 1. 克隆项目
```bash
git clone <repository-url>
cd audiovibe
```

### 2. 环境配置
```bash
# 复制环境变量文件
cp .env.example .env

# 编辑环境变量 (可选)
# 默认配置适用于大多数开发环境
```

### 3. 一键部署
```bash
# Linux/macOS
chmod +x scripts/deploy.sh
./scripts/deploy.sh

# Windows PowerShell
.\scripts\deploy.ps1
```

### 4. 访问应用
- **前端应用**: http://localhost:3000
- **后端API**: http://localhost:8000
- **API文档**: http://localhost:8000/docs

## 环境配置

### 环境变量说明

#### 后端配置 (.env)
```bash
# 应用环境
ENVIRONMENT=development          # 环境类型: development/production
DEBUG=true                      # 调试模式
LOG_LEVEL=DEBUG                 # 日志级别

# 服务器配置
HOST=0.0.0.0                   # 监听地址
PORT=8000                      # 监听端口
FRONTEND_URL=http://localhost:3000  # 前端地址

# CORS 配置
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# 文件上传配置
MAX_FILE_SIZE=50MB             # 最大文件大小
UPLOAD_DIR=./uploads           # 上传目录
TEMP_DIR=./temp               # 临时目录

# 音频处理配置
SAMPLE_RATE=22050             # 采样率
CHUNK_SIZE=1024               # 块大小
MAX_DURATION=300              # 最大时长(秒)

# 缓存配置
REDIS_URL=redis://localhost:6379  # Redis 连接
CACHE_TTL=3600                # 缓存过期时间

# 安全配置
SECRET_KEY=your-secret-key-here    # 密钥 (生产环境必须修改)
JWT_ALGORITHM=HS256               # JWT 算法
JWT_EXPIRE_MINUTES=1440           # JWT 过期时间
```

#### 前端配置 (frontend/.env.production)
```bash
# API 配置
VITE_API_BASE_URL=http://localhost:8000  # 后端API地址
VITE_WS_URL=ws://localhost:8000/ws       # WebSocket地址
VITE_ENVIRONMENT=production              # 环境类型
VITE_DEBUG=false                        # 调试模式

# 功能开关
VITE_ENABLE_ANALYTICS=true              # 启用分析
VITE_ENABLE_ERROR_REPORTING=true        # 启用错误报告
```

## Docker 部署

### 项目结构
```
audiovibe/
├── Dockerfile.backend          # 后端 Dockerfile
├── Dockerfile.frontend         # 前端 Dockerfile
├── docker-compose.yml          # 开发环境配置
├── docker-compose.prod.yml     # 生产环境配置
├── nginx.conf                  # Nginx 配置
└── scripts/                    # 部署脚本
    ├── deploy.sh              # Linux/macOS 部署脚本
    ├── deploy.ps1             # Windows 部署脚本
    ├── start.sh               # 快速启动脚本
    └── stop.sh                # 停止脚本
```

### 开发环境部署

#### 使用脚本部署 (推荐)
```bash
# Linux/macOS
./scripts/deploy.sh development

# Windows PowerShell
.\scripts\deploy.ps1 development
```

#### 手动部署
```bash
# 1. 构建镜像
docker build -f Dockerfile.backend -t audiovibe-backend:latest .
docker build -f Dockerfile.frontend -t audiovibe-frontend:latest .

# 2. 启动服务
docker-compose up -d

# 3. 查看状态
docker-compose ps
docker-compose logs -f
```

### 服务管理

#### 启动服务
```bash
# 快速启动
./scripts/start.sh              # Linux/macOS
.\scripts\start.ps1             # Windows

# 或使用 Docker Compose
docker-compose up -d
```

#### 停止服务
```bash
# 使用脚本
./scripts/stop.sh               # Linux/macOS
.\scripts\stop.ps1              # Windows

# 或使用 Docker Compose
docker-compose down
```

#### 重启服务
```bash
docker-compose restart
```

#### 查看日志
```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 生产环境部署

### 1. 环境准备
```bash
# 1. 复制生产环境配置
cp .env.production .env
cp frontend/.env.production frontend/.env.local

# 2. 修改配置文件
# 编辑 .env 文件，设置正确的域名和密钥
# 编辑 frontend/.env.local 文件，设置正确的API地址
```

### 2. 安全配置
```bash
# 生成安全的密钥
openssl rand -hex 32

# 更新 .env 文件中的 SECRET_KEY
SECRET_KEY=<生成的密钥>
```

### 3. 部署
```bash
# 使用生产环境配置部署
./scripts/deploy.sh production     # Linux/macOS
.\scripts\deploy.ps1 production    # Windows

# 或手动部署
docker-compose -f docker-compose.prod.yml up -d
```

### 4. 域名配置
如果使用自定义域名，需要：

1. 配置 DNS 记录指向服务器 IP
2. 更新环境变量中的域名设置
3. 配置 SSL 证书 (推荐使用 Let's Encrypt)

### 5. 反向代理 (可选)
生产环境建议使用 Nginx 作为反向代理：

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /ws {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## 故障排除

### 常见问题

#### 1. 端口冲突
**问题**: 端口 3000 或 8000 已被占用
**解决**: 
```bash
# 查看端口占用
netstat -tulpn | grep :3000
netstat -tulpn | grep :8000

# 停止占用端口的进程
sudo kill -9 <PID>

# 或修改 docker-compose.yml 中的端口映射
```

#### 2. Docker 权限问题
**问题**: Docker 命令需要 sudo
**解决**:
```bash
# 将用户添加到 docker 组
sudo usermod -aG docker $USER

# 重新登录或重启终端
```

#### 3. 内存不足
**问题**: 容器启动失败，内存不足
**解决**:
```bash
# 增加 Docker 内存限制
# 或在 docker-compose.yml 中添加内存限制
services:
  backend:
    mem_limit: 512m
  frontend:
    mem_limit: 256m
```

#### 4. 网络连接问题
**问题**: 前端无法连接后端
**解决**:
```bash
# 检查容器网络
docker network ls
docker network inspect audiovibe_default

# 检查容器状态
docker-compose ps
docker-compose logs backend
```

### 日志分析

#### 查看详细日志
```bash
# 后端日志
docker-compose logs -f --tail=100 backend

# 前端日志
docker-compose logs -f --tail=100 frontend

# 系统日志
docker system events
```

#### 调试模式
```bash
# 启用调试模式
echo "DEBUG=true" >> .env
docker-compose restart backend
```

## 维护和监控

### 健康检查
```bash
# 检查服务状态
curl http://localhost:8000/health
curl http://localhost:3000

# 检查容器健康状态
docker-compose ps
```

### 性能监控
```bash
# 查看资源使用情况
docker stats

# 查看容器详细信息
docker inspect <container_name>
```

### 备份和恢复
```bash
# 备份数据卷
docker run --rm -v audiovibe_data:/data -v $(pwd):/backup alpine tar czf /backup/backup.tar.gz /data

# 恢复数据卷
docker run --rm -v audiovibe_data:/data -v $(pwd):/backup alpine tar xzf /backup/backup.tar.gz -C /
```

### 更新部署
```bash
# 1. 拉取最新代码
git pull origin main

# 2. 重新构建镜像
docker-compose build --no-cache

# 3. 重启服务
docker-compose up -d
```

### 清理资源
```bash
# 清理未使用的镜像和容器
docker system prune -f

# 清理所有未使用的资源
docker system prune -a -f
```

## 支持和帮助

如果遇到问题，请：

1. 查看本文档的故障排除部分
2. 检查项目的 GitHub Issues
3. 查看容器日志获取详细错误信息
4. 确保系统满足最低要求

## 更新日志

- **v1.0.0**: 初始版本，支持基本的 Docker 部署
- **v1.1.0**: 添加生产环境配置和自动化脚本
- **v1.2.0**: 改进监控和日志记录功能