"""
AudioVibe 音频处理和情绪识别模块
"""

import numpy as np
import librosa
import json
from typing import Dict, List, Tuple, Optional
from datetime import datetime
import asyncio
import logging

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmotionClassifier:
    """轻量级情绪分类器"""
    
    def __init__(self):
        # 情绪标签
        self.emotion_labels = [
            'happy', 'sad', 'angry', 'fear', 'surprise', 'disgust', 'neutral'
        ]
        
        # 音频特征权重（模拟训练好的模型参数）
        self.feature_weights = {
            'mfcc_mean': np.array([0.2, -0.1, 0.3, 0.1, -0.2, 0.15, 0.05]),
            'spectral_centroid': np.array([0.3, -0.2, 0.4, 0.2, 0.1, -0.1, -0.2]),
            'spectral_rolloff': np.array([0.1, 0.2, -0.3, 0.15, 0.25, 0.1, -0.15]),
            'zero_crossing_rate': np.array([-0.2, 0.3, 0.4, 0.1, -0.1, 0.2, 0.1]),
            'tempo': np.array([0.4, -0.3, 0.2, -0.1, 0.3, -0.2, 0.1]),
            'chroma_mean': np.array([0.15, 0.1, -0.2, 0.25, 0.2, 0.1, -0.1])
        }
    
    def extract_audio_features(self, audio_data: np.ndarray, sr: int = 22050) -> Dict:
        """提取音频特征"""
        try:
            # 确保音频数据不为空
            if len(audio_data) == 0:
                return self._get_default_features()
            
            # MFCC特征
            mfccs = librosa.feature.mfcc(y=audio_data, sr=sr, n_mfcc=13)
            mfcc_mean = np.mean(mfccs, axis=1)
            
            # 频谱质心
            spectral_centroids = librosa.feature.spectral_centroid(y=audio_data, sr=sr)
            spectral_centroid_mean = np.mean(spectral_centroids)
            
            # 频谱滚降
            spectral_rolloff = librosa.feature.spectral_rolloff(y=audio_data, sr=sr)
            spectral_rolloff_mean = np.mean(spectral_rolloff)
            
            # 过零率
            zero_crossing_rate = librosa.feature.zero_crossing_rate(audio_data)
            zcr_mean = np.mean(zero_crossing_rate)
            
            # 节拍和节奏
            tempo, _ = librosa.beat.beat_track(y=audio_data, sr=sr)
            
            # 色度特征
            chroma = librosa.feature.chroma_stft(y=audio_data, sr=sr)
            chroma_mean = np.mean(chroma, axis=1)
            
            # 频谱对比度
            spectral_contrast = librosa.feature.spectral_contrast(y=audio_data, sr=sr)
            contrast_mean = np.mean(spectral_contrast, axis=1)
            
            # 梅尔频谱
            mel_spectrogram = librosa.feature.melspectrogram(y=audio_data, sr=sr)
            mel_mean = np.mean(mel_spectrogram, axis=1)
            
            features = {
                'mfcc': mfcc_mean.tolist(),
                'mfcc_mean': float(np.mean(mfcc_mean)),
                'spectral_centroid': float(spectral_centroid_mean),
                'spectral_rolloff': float(spectral_rolloff_mean),
                'zero_crossing_rate': float(zcr_mean),
                'tempo': float(tempo),
                'chroma': chroma_mean.tolist(),
                'chroma_mean': float(np.mean(chroma_mean)),
                'spectral_contrast': contrast_mean.tolist(),
                'mel_spectrogram': mel_mean[:20].tolist(),  # 只取前20个梅尔系数
                'rms_energy': float(np.sqrt(np.mean(audio_data**2))),
                'duration': len(audio_data) / sr
            }
            
            return features
            
        except Exception as e:
            logger.error(f"特征提取错误: {e}")
            return self._get_default_features()
    
    def _get_default_features(self) -> Dict:
        """获取默认特征（当音频处理失败时）"""
        return {
            'mfcc': [0.0] * 13,
            'mfcc_mean': 0.0,
            'spectral_centroid': 0.0,
            'spectral_rolloff': 0.0,
            'zero_crossing_rate': 0.0,
            'tempo': 120.0,
            'chroma': [0.0] * 12,
            'chroma_mean': 0.0,
            'spectral_contrast': [0.0] * 7,
            'mel_spectrogram': [0.0] * 20,
            'rms_energy': 0.0,
            'duration': 0.0
        }
    
    def predict_emotion(self, features: Dict) -> Tuple[Dict, float]:
        """基于特征预测情绪"""
        try:
            # 计算每个情绪的得分
            scores = np.zeros(len(self.emotion_labels))
            
            # 基于不同特征计算得分
            for feature_name, weights in self.feature_weights.items():
                if feature_name in features:
                    feature_value = features[feature_name]
                    
                    # 归一化特征值
                    if feature_name == 'tempo':
                        normalized_value = min(max((feature_value - 60) / 120, 0), 1)
                    elif feature_name == 'spectral_centroid':
                        normalized_value = min(max(feature_value / 4000, 0), 1)
                    elif feature_name == 'spectral_rolloff':
                        normalized_value = min(max(feature_value / 8000, 0), 1)
                    else:
                        normalized_value = min(max(feature_value, 0), 1)
                    
                    scores += weights * normalized_value
            
            # 添加一些随机性和基于音频特征的调整
            if features.get('rms_energy', 0) > 0.1:
                scores[2] += 0.2  # angry
                scores[4] += 0.1  # surprise
            
            if features.get('tempo', 120) > 140:
                scores[0] += 0.3  # happy
                scores[4] += 0.2  # surprise
            elif features.get('tempo', 120) < 80:
                scores[1] += 0.3  # sad
                scores[6] += 0.1  # neutral
            
            # Softmax归一化
            exp_scores = np.exp(scores - np.max(scores))
            probabilities = exp_scores / np.sum(exp_scores)
            
            # 创建情绪字典
            emotions = {}
            for i, label in enumerate(self.emotion_labels):
                emotions[label] = float(probabilities[i])
            
            # 计算置信度（最高概率）
            confidence = float(np.max(probabilities))
            
            return emotions, confidence
            
        except Exception as e:
            logger.error(f"情绪预测错误: {e}")
            # 返回默认的中性情绪
            default_emotions = {label: 0.0 for label in self.emotion_labels}
            default_emotions['neutral'] = 1.0
            return default_emotions, 0.5

class AudioProcessor:
    """音频处理器"""
    
    def __init__(self, sample_rate: int = 22050, chunk_size: int = 1024):
        self.sample_rate = sample_rate
        self.chunk_size = chunk_size
        self.emotion_classifier = EmotionClassifier()
        
        # 音频缓冲区
        self.audio_buffer = []
        self.buffer_max_length = sample_rate * 3  # 3秒缓冲区
        
    def process_audio_chunk(self, audio_chunk: bytes) -> Dict:
        """处理音频块"""
        try:
            # 将字节数据转换为numpy数组
            audio_data = np.frombuffer(audio_chunk, dtype=np.float32)
            
            # 添加到缓冲区
            self.audio_buffer.extend(audio_data)
            
            # 保持缓冲区大小
            if len(self.audio_buffer) > self.buffer_max_length:
                self.audio_buffer = self.audio_buffer[-self.buffer_max_length:]
            
            # 如果缓冲区有足够的数据，进行分析
            if len(self.audio_buffer) >= self.sample_rate:  # 至少1秒的数据
                return self._analyze_buffer()
            else:
                return self._get_default_result()
                
        except Exception as e:
            logger.error(f"音频块处理错误: {e}")
            return self._get_default_result()
    
    def process_audio_file(self, file_path: str) -> Dict:
        """处理音频文件"""
        try:
            # 加载音频文件
            audio_data, sr = librosa.load(file_path, sr=self.sample_rate)
            
            # 提取特征
            features = self.emotion_classifier.extract_audio_features(audio_data, sr)
            
            # 预测情绪
            emotions, confidence = self.emotion_classifier.predict_emotion(features)
            
            return {
                'emotions': emotions,
                'confidence': confidence,
                'features': features,
                'timestamp': datetime.now().isoformat(),
                'duration': len(audio_data) / sr
            }
            
        except Exception as e:
            logger.error(f"音频文件处理错误: {e}")
            return self._get_default_result()
    
    def _analyze_buffer(self) -> Dict:
        """分析音频缓冲区"""
        try:
            # 取最近的音频数据进行分析
            recent_audio = np.array(self.audio_buffer[-self.sample_rate:])
            
            # 提取特征
            features = self.emotion_classifier.extract_audio_features(recent_audio, self.sample_rate)
            
            # 预测情绪
            emotions, confidence = self.emotion_classifier.predict_emotion(features)
            
            # 计算音频可视化数据
            visualization_data = self._generate_visualization_data(recent_audio)
            
            return {
                'emotions': emotions,
                'confidence': confidence,
                'features': features,
                'visualization': visualization_data,
                'timestamp': datetime.now().isoformat(),
                'buffer_size': len(self.audio_buffer)
            }
            
        except Exception as e:
            logger.error(f"缓冲区分析错误: {e}")
            return self._get_default_result()
    
    def _generate_visualization_data(self, audio_data: np.ndarray) -> Dict:
        """生成可视化数据"""
        try:
            # FFT频谱分析
            fft = np.fft.fft(audio_data)
            magnitude = np.abs(fft)
            
            # 取前一半频率（对称性）
            half_length = len(magnitude) // 2
            spectrum = magnitude[:half_length]
            
            # 归一化
            if np.max(spectrum) > 0:
                spectrum = spectrum / np.max(spectrum)
            
            # 分频段（低、中、高频）
            low_freq = np.mean(spectrum[:len(spectrum)//3])
            mid_freq = np.mean(spectrum[len(spectrum)//3:2*len(spectrum)//3])
            high_freq = np.mean(spectrum[2*len(spectrum)//3:])
            
            # 波形数据（降采样用于可视化）
            downsample_factor = max(1, len(audio_data) // 200)
            waveform = audio_data[::downsample_factor]
            
            return {
                'spectrum': spectrum[::max(1, len(spectrum)//100)].tolist(),  # 降采样频谱
                'waveform': waveform.tolist(),
                'frequency_bands': {
                    'low': float(low_freq),
                    'mid': float(mid_freq),
                    'high': float(high_freq)
                },
                'rms': float(np.sqrt(np.mean(audio_data**2))),
                'peak': float(np.max(np.abs(audio_data)))
            }
            
        except Exception as e:
            logger.error(f"可视化数据生成错误: {e}")
            return {
                'spectrum': [0.0] * 100,
                'waveform': [0.0] * 200,
                'frequency_bands': {'low': 0.0, 'mid': 0.0, 'high': 0.0},
                'rms': 0.0,
                'peak': 0.0
            }
    
    def _get_default_result(self) -> Dict:
        """获取默认结果"""
        default_emotions = {label: 0.0 for label in self.emotion_classifier.emotion_labels}
        default_emotions['neutral'] = 1.0
        
        return {
            'emotions': default_emotions,
            'confidence': 0.5,
            'features': self.emotion_classifier._get_default_features(),
            'visualization': {
                'spectrum': [0.0] * 100,
                'waveform': [0.0] * 200,
                'frequency_bands': {'low': 0.0, 'mid': 0.0, 'high': 0.0},
                'rms': 0.0,
                'peak': 0.0
            },
            'timestamp': datetime.now().isoformat(),
            'buffer_size': len(self.audio_buffer)
        }
    
    def clear_buffer(self):
        """清空音频缓冲区"""
        self.audio_buffer = []
    
    def get_buffer_info(self) -> Dict:
        """获取缓冲区信息"""
        return {
            'buffer_length': len(self.audio_buffer),
            'buffer_duration': len(self.audio_buffer) / self.sample_rate,
            'max_duration': self.buffer_max_length / self.sample_rate
        }

# 全局音频处理器实例
audio_processor = AudioProcessor()

if __name__ == "__main__":
    # 测试音频处理功能
    print("测试音频处理功能...")
    
    # 生成测试音频数据
    duration = 2.0  # 2秒
    sample_rate = 22050
    t = np.linspace(0, duration, int(sample_rate * duration))
    
    # 生成混合频率的测试信号
    test_audio = (
        0.5 * np.sin(2 * np.pi * 440 * t) +  # A4音符
        0.3 * np.sin(2 * np.pi * 880 * t) +  # A5音符
        0.1 * np.random.normal(0, 0.1, len(t))  # 噪声
    )
    
    # 测试特征提取
    classifier = EmotionClassifier()
    features = classifier.extract_audio_features(test_audio, sample_rate)
    print(f"提取的特征: {list(features.keys())}")
    
    # 测试情绪预测
    emotions, confidence = classifier.predict_emotion(features)
    print(f"预测情绪: {emotions}")
    print(f"置信度: {confidence:.3f}")
    
    # 测试音频处理器
    processor = AudioProcessor()
    
    # 模拟实时音频块处理
    chunk_size = 1024
    for i in range(0, len(test_audio), chunk_size):
        chunk = test_audio[i:i+chunk_size]
        chunk_bytes = chunk.astype(np.float32).tobytes()
        result = processor.process_audio_chunk(chunk_bytes)
        
        if i == len(test_audio) - chunk_size:  # 最后一个块
            print(f"最终结果: 主要情绪 = {max(result['emotions'], key=result['emotions'].get)}")
            print(f"缓冲区信息: {processor.get_buffer_info()}")
    
    print("音频处理测试完成")