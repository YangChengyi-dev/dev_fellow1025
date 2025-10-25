"""
AudioVibe 数据库模型和初始化
"""

import sqlite3
import json
import uuid
from datetime import datetime
from typing import Optional, Dict, Any
import os

class AudioVibeDB:
    def __init__(self, db_path: str = "audiovibe.db"):
        self.db_path = db_path
        self.init_database()
    
    def get_connection(self):
        """获取数据库连接"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row  # 使结果可以通过列名访问
        return conn
    
    def init_database(self):
        """初始化数据库表"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            # 创建用户表
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
                    email VARCHAR(255) UNIQUE NOT NULL,
                    username VARCHAR(100) NOT NULL,
                    password_hash VARCHAR(255) NOT NULL,
                    user_type VARCHAR(20) DEFAULT 'basic' CHECK (user_type IN ('guest', 'basic', 'premium')),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            
            # 创建索引
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)')
            
            # 创建音频文件表
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS audio_files (
                    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
                    user_id TEXT NOT NULL,
                    filename VARCHAR(255) NOT NULL,
                    file_path VARCHAR(500) NOT NULL,
                    duration REAL NOT NULL,
                    format VARCHAR(10) NOT NULL,
                    file_size INTEGER NOT NULL,
                    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                )
            ''')
            
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_audio_files_user_id ON audio_files(user_id)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_audio_files_uploaded_at ON audio_files(uploaded_at DESC)')
            
            # 创建分析会话表
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS analysis_sessions (
                    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
                    user_id TEXT NOT NULL,
                    session_type VARCHAR(50) NOT NULL CHECK (session_type IN ('realtime', 'file_analysis', 'batch_processing')),
                    start_time TIMESTAMP NOT NULL,
                    end_time TIMESTAMP,
                    metadata TEXT,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                )
            ''')
            
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_analysis_sessions_user_id ON analysis_sessions(user_id)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_analysis_sessions_start_time ON analysis_sessions(start_time DESC)')
            
            # 创建情绪识别结果表
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS emotion_results (
                    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
                    audio_file_id TEXT,
                    session_id TEXT,
                    timestamp REAL NOT NULL,
                    emotions TEXT NOT NULL,
                    confidence REAL NOT NULL,
                    audio_features TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (audio_file_id) REFERENCES audio_files(id) ON DELETE CASCADE,
                    FOREIGN KEY (session_id) REFERENCES analysis_sessions(id) ON DELETE CASCADE
                )
            ''')
            
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_emotion_results_audio_file_id ON emotion_results(audio_file_id)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_emotion_results_session_id ON emotion_results(session_id)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_emotion_results_timestamp ON emotion_results(timestamp)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_emotion_results_confidence ON emotion_results(confidence DESC)')
            
            # 创建用户偏好设置表
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS user_preferences (
                    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
                    user_id TEXT NOT NULL,
                    preference_type VARCHAR(50) NOT NULL CHECK (preference_type IN ('visualization_theme', 'audio_settings', 'ui_preferences')),
                    settings TEXT NOT NULL,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                )
            ''')
            
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id)')
            cursor.execute('CREATE INDEX IF NOT EXISTS idx_user_preferences_type ON user_preferences(preference_type)')
            
            conn.commit()
            print("数据库表创建成功")
            
            # 插入初始数据
            self.insert_demo_data(cursor)
            conn.commit()
            
        except Exception as e:
            print(f"数据库初始化错误: {e}")
            conn.rollback()
        finally:
            conn.close()
    
    def insert_demo_data(self, cursor):
        """插入演示数据"""
        try:
            # 检查是否已有数据
            cursor.execute("SELECT COUNT(*) FROM users")
            user_count = cursor.fetchone()[0]
            
            if user_count == 0:
                # 插入演示用户
                demo_user_id = str(uuid.uuid4())
                test_user_id = str(uuid.uuid4())
                
                cursor.execute('''
                    INSERT INTO users (id, email, username, password_hash, user_type) 
                    VALUES (?, ?, ?, ?, ?)
                ''', (demo_user_id, 'demo@audiovibe.com', 'demo_user', 'hashed_password_here', 'premium'))
                
                cursor.execute('''
                    INSERT INTO users (id, email, username, password_hash, user_type) 
                    VALUES (?, ?, ?, ?, ?)
                ''', (test_user_id, 'test@audiovibe.com', 'test_user', 'hashed_password_here', 'basic'))
                
                # 插入用户偏好设置
                cursor.execute('''
                    INSERT INTO user_preferences (user_id, preference_type, settings) 
                    VALUES (?, ?, ?)
                ''', (demo_user_id, 'visualization_theme', json.dumps({
                    "theme": "neon_blue", 
                    "particle_count": 1000, 
                    "color_scheme": "gradient"
                })))
                
                cursor.execute('''
                    INSERT INTO user_preferences (user_id, preference_type, settings) 
                    VALUES (?, ?, ?)
                ''', (demo_user_id, 'audio_settings', json.dumps({
                    "sample_rate": 44100, 
                    "buffer_size": 1024, 
                    "noise_reduction": True
                })))
                
                print("演示数据插入成功")
                
        except Exception as e:
            print(f"插入演示数据错误: {e}")
    
    # 用户相关操作
    def create_user(self, email: str, username: str, password_hash: str, user_type: str = 'basic') -> str:
        """创建用户"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            user_id = str(uuid.uuid4())
            cursor.execute('''
                INSERT INTO users (id, email, username, password_hash, user_type) 
                VALUES (?, ?, ?, ?, ?)
            ''', (user_id, email, username, password_hash, user_type))
            
            conn.commit()
            return user_id
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
    
    def get_user_by_email(self, email: str) -> Optional[Dict]:
        """根据邮箱获取用户"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
            row = cursor.fetchone()
            return dict(row) if row else None
        finally:
            conn.close()
    
    def get_user_by_id(self, user_id: str) -> Optional[Dict]:
        """根据ID获取用户"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
            row = cursor.fetchone()
            return dict(row) if row else None
        finally:
            conn.close()
    
    # 音频文件相关操作
    def create_audio_file(self, user_id: str, filename: str, file_path: str, 
                         duration: float, format: str, file_size: int) -> str:
        """创建音频文件记录"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            audio_id = str(uuid.uuid4())
            cursor.execute('''
                INSERT INTO audio_files (id, user_id, filename, file_path, duration, format, file_size) 
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (audio_id, user_id, filename, file_path, duration, format, file_size))
            
            conn.commit()
            return audio_id
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
    
    def get_user_audio_files(self, user_id: str, limit: int = 50) -> list:
        """获取用户的音频文件列表"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                SELECT * FROM audio_files 
                WHERE user_id = ? 
                ORDER BY uploaded_at DESC 
                LIMIT ?
            ''', (user_id, limit))
            
            rows = cursor.fetchall()
            return [dict(row) for row in rows]
        finally:
            conn.close()
    
    # 分析会话相关操作
    def create_analysis_session(self, user_id: str, session_type: str, metadata: Dict = None) -> str:
        """创建分析会话"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            session_id = str(uuid.uuid4())
            cursor.execute('''
                INSERT INTO analysis_sessions (id, user_id, session_type, start_time, metadata) 
                VALUES (?, ?, ?, ?, ?)
            ''', (session_id, user_id, session_type, datetime.now().isoformat(), 
                  json.dumps(metadata) if metadata else None))
            
            conn.commit()
            return session_id
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
    
    def end_analysis_session(self, session_id: str):
        """结束分析会话"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                UPDATE analysis_sessions 
                SET end_time = ? 
                WHERE id = ?
            ''', (datetime.now().isoformat(), session_id))
            
            conn.commit()
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
    
    # 情绪结果相关操作
    def save_emotion_result(self, session_id: str, timestamp: float, emotions: Dict, 
                           confidence: float, audio_features: Dict = None, audio_file_id: str = None):
        """保存情绪识别结果"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            result_id = str(uuid.uuid4())
            cursor.execute('''
                INSERT INTO emotion_results (id, audio_file_id, session_id, timestamp, emotions, confidence, audio_features) 
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (result_id, audio_file_id, session_id, timestamp, json.dumps(emotions), 
                  confidence, json.dumps(audio_features) if audio_features else None))
            
            conn.commit()
            return result_id
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
    
    def get_session_emotions(self, session_id: str) -> list:
        """获取会话的情绪结果"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                SELECT * FROM emotion_results 
                WHERE session_id = ? 
                ORDER BY timestamp ASC
            ''', (session_id,))
            
            rows = cursor.fetchall()
            results = []
            for row in rows:
                result = dict(row)
                result['emotions'] = json.loads(result['emotions'])
                if result['audio_features']:
                    result['audio_features'] = json.loads(result['audio_features'])
                results.append(result)
            
            return results
        finally:
            conn.close()
    
    # 用户偏好相关操作
    def save_user_preference(self, user_id: str, preference_type: str, settings: Dict):
        """保存用户偏好设置"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            # 先尝试更新
            cursor.execute('''
                UPDATE user_preferences 
                SET settings = ?, updated_at = CURRENT_TIMESTAMP 
                WHERE user_id = ? AND preference_type = ?
            ''', (json.dumps(settings), user_id, preference_type))
            
            # 如果没有更新任何行，则插入新记录
            if cursor.rowcount == 0:
                preference_id = str(uuid.uuid4())
                cursor.execute('''
                    INSERT INTO user_preferences (id, user_id, preference_type, settings) 
                    VALUES (?, ?, ?, ?)
                ''', (preference_id, user_id, preference_type, json.dumps(settings)))
            
            conn.commit()
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
    
    def get_user_preferences(self, user_id: str) -> Dict:
        """获取用户偏好设置"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                SELECT preference_type, settings 
                FROM user_preferences 
                WHERE user_id = ?
            ''', (user_id,))
            
            rows = cursor.fetchall()
            preferences = {}
            for row in rows:
                preferences[row['preference_type']] = json.loads(row['settings'])
            
            return preferences
        finally:
            conn.close()

# 全局数据库实例
db = AudioVibeDB()

if __name__ == "__main__":
    # 测试数据库功能
    print("测试数据库功能...")
    
    # 测试获取用户
    user = db.get_user_by_email('demo@audiovibe.com')
    if user:
        print(f"找到用户: {user['username']}")
        
        # 测试获取用户偏好
        preferences = db.get_user_preferences(user['id'])
        print(f"用户偏好: {preferences}")
    
    print("数据库测试完成")