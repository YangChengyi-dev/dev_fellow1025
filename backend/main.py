"""AudioVibe 后端服务
基于 FastAPI 的音频情绪识别与可视化后端
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import json
import asyncio
import numpy as np
from typing import List, Dict, Optional
import uuid
from datetime import datetime
import hashlib
import os
import aiofiles
import librosa
import logging

# 导入自定义模块
from database import db
from audio_processor import audio_processor

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AudioVibe API", version="1.0.0")

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 创建上传目录
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# WebSocket连接管理器
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket连接已建立，当前连接数: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        logger.info(f"WebSocket连接已断开，当前连接数: {len(self.active_connections)}")

    async def send_personal_message(self, message: str, websocket: WebSocket):
        try:
            await websocket.send_text(message)
        except Exception as e:
            logger.error(f"发送消息失败: {e}")

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception as e:
                logger.error(f"广播消息失败: {e}")

manager = ConnectionManager()

# 根路径
@app.get("/")
async def root():
    return {
        "message": "Welcome to AudioVibe API",
        "version": "1.0.0",
        "status": "running"
    }

# 健康检查
@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "AudioVibe API"}

# 模拟情绪识别API
@app.post("/api/audio/analyze")
async def analyze_audio():
    """模拟音频情绪分析"""
    import random
    import time
    
    # 模拟处理时间
    await asyncio.sleep(0.1)
    
    # 模拟情绪识别结果
    emotions = {
        "happy": random.uniform(0.1, 0.9),
        "sad": random.uniform(0.1, 0.9),
        "angry": random.uniform(0.1, 0.9),
        "neutral": random.uniform(0.1, 0.9)
    }
    
    # 归一化
    total = sum(emotions.values())
    emotions = {k: v/total for k, v in emotions.items()}
    
    return {
        "timestamp": time.time(),
        "emotions": emotions,
        "confidence": random.uniform(0.7, 0.95),
        "audio_features": {
            "mfcc": [random.uniform(-2, 2) for _ in range(13)],
            "spectral_centroid": random.uniform(1000, 4000),
            "tempo": random.uniform(60, 180)
        }
    }

# WebSocket端点 - 实时音频处理
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket端点，用于实时音频处理"""
    await manager.connect(websocket)
    try:
        while True:
            # 接收客户端消息
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message["type"] == "start_recording":
                # 开始录音
                await manager.send_personal_message(
                    json.dumps({
                        "type": "recording_started",
                        "message": "开始录音"
                    }), 
                    websocket
                )
                
                # 模拟实时情绪识别数据流
                asyncio.create_task(simulate_realtime_analysis(websocket))
                
            elif message["type"] == "stop_recording":
                # 停止录音
                await manager.send_personal_message(
                    json.dumps({
                        "type": "recording_stopped",
                        "message": "停止录音"
                    }), 
                    websocket
                )
                
            elif message["type"] == "audio_chunk":
                # 处理音频数据块
                # 这里可以添加实际的音频处理逻辑
                pass
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket错误: {e}")
        manager.disconnect(websocket)

async def simulate_realtime_analysis(websocket: WebSocket):
    """模拟实时情绪分析数据流"""
    import random
    import time
    
    try:
        for i in range(100):  # 模拟100个数据点
            # 生成模拟情绪数据
            emotions = {
                "happy": random.uniform(0.1, 0.9),
                "sad": random.uniform(0.1, 0.9), 
                "angry": random.uniform(0.1, 0.9),
                "neutral": random.uniform(0.1, 0.9)
            }
            
            # 归一化
            total = sum(emotions.values())
            emotions = {k: v/total for k, v in emotions.items()}
            
            # 生成可视化数据
            visualization_data = {
                "spectrum": [random.uniform(0, 1) for _ in range(64)],
                "waveform": [random.uniform(-1, 1) for _ in range(128)],
                "particles": {
                    "count": random.randint(50, 200),
                    "color": f"hsl({random.randint(0, 360)}, 70%, 50%)",
                    "speed": random.uniform(0.5, 2.0)
                }
            }
            
            result = {
                "type": "emotion_result",
                "timestamp": time.time(),
                "data": {
                    "emotions": emotions,
                    "confidence": random.uniform(0.7, 0.95),
                    "audio_features": {
                        "mfcc": [random.uniform(-2, 2) for _ in range(13)],
                        "spectral_centroid": random.uniform(1000, 4000),
                        "tempo": random.uniform(60, 180)
                    },
                    "visualization": visualization_data
                }
            }
            
            await manager.send_personal_message(json.dumps(result), websocket)
            await asyncio.sleep(0.1)  # 100ms间隔
            
    except Exception as e:
        logger.error(f"实时分析模拟错误: {e}")

# 用户认证相关API
@app.post("/api/auth/register")
async def register():
    """用户注册"""
    return {
        "success": True,
        "user_id": "demo_user_123",
        "token": "demo_jwt_token",
        "message": "注册成功"
    }

@app.post("/api/auth/login")
async def login():
    """用户登录"""
    return {
        "success": True,
        "token": "demo_jwt_token",
        "user_info": {
            "id": "demo_user_123",
            "username": "demo_user",
            "email": "demo@audiovibe.com",
            "user_type": "premium"
        }
    }

# 音频文件上传API
@app.post("/api/audio/upload")
async def upload_audio():
    """音频文件上传"""
    import uuid
    return {
        "audio_id": str(uuid.uuid4()),
        "duration": 120.5,
        "file_path": "/uploads/audio_123.wav",
        "message": "上传成功"
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )