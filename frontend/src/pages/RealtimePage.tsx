import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Square, 
  Settings, 
  Volume2,
  Activity
} from 'lucide-react';
import EmotionVisualizer from '../components/EmotionVisualizer';
import AudioWaveform from '../components/AudioWaveform';
import { EmotionData } from '../types';

const RealtimePage: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [emotionData, setEmotionData] = useState<EmotionData | null>(null);
  const [audioData, setAudioData] = useState<number[]>([]);
  const [volume, setVolume] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationIdRef = useRef<number>();

  // WebSocket连接
  useEffect(() => {
    connectWebSocket();
    return () => {
      disconnectWebSocket();
    };
  }, []);

  const connectWebSocket = () => {
    try {
      const ws = new WebSocket('ws://localhost:8000/ws');
      
      ws.onopen = () => {
        console.log('WebSocket连接已建立');
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleWebSocketMessage(data);
        } catch (error) {
          console.error('解析WebSocket消息失败:', error);
        }
      };

      ws.onclose = () => {
        console.log('WebSocket连接已关闭');
        setIsConnected(false);
        // 尝试重连
        setTimeout(connectWebSocket, 3000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket错误:', error);
        setIsConnected(false);
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('WebSocket连接失败:', error);
      setIsConnected(false);
    }
  };

  const disconnectWebSocket = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  const handleWebSocketMessage = (data: any) => {
    switch (data.type) {
      case 'emotion_result':
        setEmotionData(data.data);
        setIsProcessing(false);
        break;
      case 'audio_features':
        // 处理音频特征数据
        break;
      case 'error':
        console.error('服务器错误:', data.message);
        setIsProcessing(false);
        break;
      default:
        console.log('未知消息类型:', data.type);
    }
  };

  // 开始录音
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });

      // 创建音频上下文
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      
      analyser.fftSize = 2048;
      source.connect(analyser);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // 创建MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && wsRef.current?.readyState === WebSocket.OPEN) {
          // 发送音频数据到服务器
          const reader = new FileReader();
          reader.onload = () => {
            if (reader.result instanceof ArrayBuffer) {
              wsRef.current?.send(JSON.stringify({
                type: 'audio_chunk',
                data: Array.from(new Uint8Array(reader.result))
              }));
              setIsProcessing(true);
            }
          };
          reader.readAsArrayBuffer(event.data);
        }
      };

      mediaRecorder.start(1000); // 每秒发送一次数据
      mediaRecorderRef.current = mediaRecorder;

      setIsRecording(true);
      startAudioAnalysis();

    } catch (error) {
      console.error('开始录音失败:', error);
      alert('无法访问麦克风，请检查权限设置');
    }
  };

  // 停止录音
  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
    }

    setIsRecording(false);
    setAudioData([]);
    setVolume(0);
  };

  // 音频分析
  const startAudioAnalysis = () => {
    if (!analyserRef.current) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const analyze = () => {
      if (!analyser || !isRecording) return;

      analyser.getByteFrequencyData(dataArray);
      
      // 转换为归一化的数组
      const normalizedData = Array.from(dataArray).map(value => (value - 128) / 128);
      setAudioData(normalizedData);

      // 计算音量
      const sum = dataArray.reduce((acc, value) => acc + value, 0);
      const avgVolume = sum / bufferLength / 255;
      setVolume(avgVolume);

      animationIdRef.current = requestAnimationFrame(analyze);
    };

    analyze();
  };

  // 模拟情绪数据（用于演示）
  useEffect(() => {
    if (isRecording && !emotionData) {
      const timer = setTimeout(() => {
        setEmotionData({
          happy: 0.1,
          sad: 0.2,
          angry: 0.1,
          fear: 0.1,
          surprise: 0.1,
          disgust: 0.1,
          neutral: 0.3
        });
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isRecording, emotionData]);

  return (
    <div className="space-y-8">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">实时可视化</h1>
            <p className="text-gray-400">实时音频情绪识别与可视化展示</p>
          </div>
          
          {/* 连接状态 */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              } ${isConnected ? 'animate-pulse' : ''}`} />
              <span className="text-sm text-gray-400">
                {isConnected ? '已连接' : '未连接'}
              </span>
            </div>
            <button className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
              <Settings className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        {/* 主要可视化区域 */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* 3D情绪可视化 */}
          <div className="lg:col-span-2">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-white">情绪可视化</h2>
                <div className="flex items-center space-x-2">
                  {isProcessing && (
                    <div className="flex items-center space-x-2 text-blue-400">
                      <Activity className="w-4 h-4 animate-pulse" />
                      <span className="text-sm">分析中...</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="h-96 rounded-lg overflow-hidden">
                {emotionData && (
                  <EmotionVisualizer 
                    emotionData={emotionData}
                    confidence={Math.max(...Object.values(emotionData))}
                    isRealtime={isConnected}
                    className="w-full h-full"
                  />
                )}
              </div>
            </div>
          </div>

          {/* 控制面板 */}
          <div className="space-y-6">
            {/* 录音控制 */}
            <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">录音控制</h3>
              
              <div className="space-y-4">
                <div className="flex justify-center">
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={!isConnected}
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-105 ${
                      isRecording
                        ? 'bg-red-600 hover:bg-red-700 animate-pulse'
                        : 'bg-blue-600 hover:bg-blue-700'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {isRecording ? (
                      <Square className="w-8 h-8 text-white" />
                    ) : (
                      <Mic className="w-8 h-8 text-white" />
                    )}
                  </button>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-400">
                    {isRecording ? '点击停止录音' : '点击开始录音'}
                  </p>
                </div>

                {/* 音量指示器 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">音量</span>
                    <span className="text-sm text-white">{(volume * 100).toFixed(0)}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-green-500 to-red-500 rounded-full transition-all duration-100"
                      style={{ width: `${volume * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 情绪数据 */}
            {emotionData && (
              <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">情绪分析</h3>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400">主要情绪</span>
                      <span className="text-white font-semibold capitalize">
                        {Object.keys(emotionData).reduce((a, b) => 
                          emotionData[a as keyof EmotionData] > emotionData[b as keyof EmotionData] ? a : b
                        )}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(...Object.values(emotionData)) * 100}%` }}
                      />
                    </div>
                    <div className="text-right text-sm text-gray-400 mt-1">
                      {(Math.max(...Object.values(emotionData)) * 100).toFixed(1)}%
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-400">详细情绪</h4>
                    {Object.entries(emotionData).map(([emotion, value]) => (
                      <div key={emotion} className="flex items-center justify-between">
                        <span className="text-sm text-gray-300 capitalize">{emotion}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-purple-400 rounded-full"
                              style={{ width: `${(value as number) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-400 w-8">
                            {((value as number) * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 系统状态 */}
            <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">系统状态</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">WebSocket</span>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${
                      isConnected ? 'bg-green-500' : 'bg-red-500'
                    }`} />
                    <span className={`text-sm ${
                      isConnected ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {isConnected ? '已连接' : '断开'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-400">麦克风</span>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${
                      isRecording ? 'bg-green-500' : 'bg-gray-500'
                    }`} />
                    <span className={`text-sm ${
                      isRecording ? 'text-green-400' : 'text-gray-400'
                    }`}>
                      {isRecording ? '录音中' : '待机'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-400">AI处理</span>
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${
                      isProcessing ? 'bg-yellow-500 animate-pulse' : 'bg-gray-500'
                    }`} />
                    <span className={`text-sm ${
                      isProcessing ? 'text-yellow-400' : 'text-gray-400'
                    }`}>
                      {isProcessing ? '处理中' : '空闲'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 音频波形 */}
        <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">音频波形</h2>
            <div className="flex items-center space-x-2 text-gray-400">
              <Volume2 className="w-4 h-4" />
              <span className="text-sm">实时音频信号</span>
            </div>
          </div>
          
          <AudioWaveform
              waveformData={audioData}
              isPlaying={isRecording}
            />
        </div>
      </div>
  );
};

export default RealtimePage;