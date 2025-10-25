import { create } from 'zustand';
import { AudioState, EmotionData, AudioFeatures } from '../types';

interface AudioStore extends AudioState {
  // WebSocket相关
  ws: WebSocket | null;
  isConnected: boolean;
  mediaRecorder: MediaRecorder | null;
  connectWebSocket: () => void;
  disconnectWebSocket: () => void;
  sendAudioChunk: (audioData: ArrayBuffer) => void;
  
  // 录音相关
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  
  // 数据更新
  updateEmotionData: (data: EmotionData) => void;
  updateAudioFeatures: (features: AudioFeatures) => void;
  updateAudioData: (data: number[]) => void;
  updateVolume: (volume: number) => void;
  
  // 状态管理
  setProcessing: (processing: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAudioStore = create<AudioStore>((set, get) => ({
  // 初始状态
  isRecording: false,
  isProcessing: false,
  emotionData: null,
  audioFeatures: null,
  audioData: [],
  volume: 0,
  error: null,
  ws: null,
  mediaRecorder: null,
  isConnected: false,
  
  // WebSocket连接
  connectWebSocket: () => {
    const { ws } = get();
    if (ws?.readyState === WebSocket.OPEN) return;
    
    try {
      const websocket = new WebSocket('ws://localhost:8000/ws');
      
      websocket.onopen = () => {
        console.log('WebSocket连接已建立');
        set({ isConnected: true, error: null });
      };
      
      websocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const { updateEmotionData, updateAudioFeatures, setProcessing, setError } = get();
          
          switch (data.type) {
            case 'emotion_result':
              updateEmotionData(data.data);
              setProcessing(false);
              break;
            case 'audio_features':
              updateAudioFeatures(data.data);
              break;
            case 'processing_status':
              setProcessing(data.processing);
              break;
            case 'error':
              setError(data.message);
              setProcessing(false);
              break;
            default:
              console.log('未知消息类型:', data.type);
          }
        } catch (error) {
          console.error('解析WebSocket消息失败:', error);
          set((state) => ({ ...state, error: '消息解析失败' }));
        }
      };
      
      websocket.onclose = () => {
        console.log('WebSocket连接已关闭');
        set({ isConnected: false, ws: null });
        
        // 尝试重连
        setTimeout(() => {
          const { connectWebSocket } = get();
          connectWebSocket();
        }, 3000);
      };
      
      websocket.onerror = (error) => {
        console.error('WebSocket错误:', error);
        set({ isConnected: false, error: 'WebSocket连接失败' });
      };
      
      set({ ws: websocket });
    } catch (error) {
      console.error('WebSocket连接失败:', error);
      set({ error: 'WebSocket连接失败' });
    }
  },
  
  // 断开WebSocket连接
  disconnectWebSocket: () => {
    const { ws } = get();
    if (ws) {
      ws.close();
      set({ ws: null, isConnected: false });
    }
  },
  
  // 发送音频数据
  sendAudioChunk: (audioData: ArrayBuffer) => {
    const { ws, isConnected } = get();
    if (!ws || !isConnected) return;
    
    try {
      const uint8Array = new Uint8Array(audioData);
      ws.send(JSON.stringify({
        type: 'audio_chunk',
        data: Array.from(uint8Array),
        timestamp: Date.now()
      }));
      
      set({ isProcessing: true });
    } catch (error) {
      console.error('发送音频数据失败:', error);
      set({ error: '发送音频数据失败' });
    }
  },
  
  // 开始录音
  startRecording: async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
          channelCount: 1
        }
      });
      
      // 创建MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      const { sendAudioChunk } = get();
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          const reader = new FileReader();
          reader.onload = () => {
            if (reader.result instanceof ArrayBuffer) {
              sendAudioChunk(reader.result);
            }
          };
          reader.readAsArrayBuffer(event.data);
        }
      };
      
      mediaRecorder.start(1000); // 每秒发送一次数据
      
      set((state) => ({ 
        ...state,
        isRecording: true, 
        error: null,
        mediaRecorder
      }));
      
    } catch (error) {
      console.error('开始录音失败:', error);
      set({ error: '无法访问麦克风，请检查权限设置' });
    }
  },
  
  // 停止录音
  stopRecording: () => {
    const state = get();
    
    if (state.mediaRecorder) {
      state.mediaRecorder.stop();
      state.mediaRecorder.stream?.getTracks().forEach(track => track.stop());
    }
    
    set((state) => ({ 
      ...state,
      isRecording: false,
      isProcessing: false,
      audioData: [],
      volume: 0,
      mediaRecorder: null
    }));
  },
  
  // 更新情绪数据
  updateEmotionData: (data: EmotionData) => {
    set((state) => ({ ...state, emotionData: data }));
  },
  
  // 更新音频特征
  updateAudioFeatures: (features: AudioFeatures) => {
    set((state) => ({ ...state, audioFeatures: features }));
  },
  
  // 更新音频数据
  updateAudioData: (data: number[]) => {
    set((state) => ({ ...state, audioData: data }));
  },
  
  // 更新音量
  updateVolume: (volume: number) => {
    set((state) => ({ ...state, volume }));
  },
  
  // 设置处理状态
  setProcessing: (processing: boolean) => {
    set((state) => ({ ...state, isProcessing: processing }));
  },
  
  // 设置错误
  setError: (error: string | null) => {
    set((state) => ({ ...state, error }));
  },
  
  // 清除错误
  clearError: () => {
    set((state) => ({ ...state, error: null }));
  }
}));