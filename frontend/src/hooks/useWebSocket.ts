import { useEffect, useRef, useCallback } from 'react';
import { useAudioStore } from '../stores/audioStore';

interface UseWebSocketOptions {
  url?: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export const useWebSocket = (options: UseWebSocketOptions = {}) => {
  const {
    url = 'ws://localhost:8000/ws',
    reconnectInterval = 3000,
    maxReconnectAttempts = 5
  } = options;

  const {
    ws,
    isConnected,
    setError
  } = useAudioStore();

  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<number>();

  // 连接WebSocket
  const connect = useCallback(() => {
    if (ws?.readyState === WebSocket.OPEN) return;

    try {
      const websocket = new WebSocket(url);

      websocket.onopen = () => {
        console.log('WebSocket连接已建立');
        reconnectAttemptsRef.current = 0;
        useAudioStore.setState({ 
          ws: websocket, 
          isConnected: true, 
          error: null 
        });
      };

      websocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          handleMessage(data);
        } catch (error) {
          console.error('解析WebSocket消息失败:', error);
          setError('消息解析失败');
        }
      };

      websocket.onclose = (event) => {
        console.log('WebSocket连接已关闭', event.code, event.reason);
        useAudioStore.setState({ 
          ws: null, 
          isConnected: false 
        });

        // 尝试重连
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current++;
          console.log(`尝试重连 (${reconnectAttemptsRef.current}/${maxReconnectAttempts})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectInterval);
        } else {
          setError('WebSocket连接失败，已达到最大重连次数');
        }
      };

      websocket.onerror = (error) => {
        console.error('WebSocket错误:', error);
        setError('WebSocket连接错误');
      };

    } catch (error) {
      console.error('创建WebSocket连接失败:', error);
      setError('无法创建WebSocket连接');
    }
  }, [url, reconnectInterval, maxReconnectAttempts, setError]);

  // 处理WebSocket消息
  const handleMessage = useCallback((data: any) => {
    const { 
      updateEmotionData, 
      updateAudioFeatures, 
      setProcessing 
    } = useAudioStore.getState();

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
      
      case 'connection_established':
        console.log('服务器确认连接建立');
        break;
      
      default:
        console.log('未知消息类型:', data.type);
    }
  }, [setError]);

  // 发送消息
  const sendMessage = useCallback((message: any) => {
    const currentWs = useAudioStore.getState().ws;
    
    if (!currentWs || currentWs.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket未连接，无法发送消息');
      return false;
    }

    try {
      currentWs.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('发送WebSocket消息失败:', error);
      setError('发送消息失败');
      return false;
    }
  }, [setError]);

  // 发送音频数据
  const sendAudioChunk = useCallback((audioData: ArrayBuffer) => {
    const uint8Array = new Uint8Array(audioData);
    const success = sendMessage({
      type: 'audio_chunk',
      data: Array.from(uint8Array),
      timestamp: Date.now()
    });

    if (success) {
      useAudioStore.getState().setProcessing(true);
    }
  }, [sendMessage]);

  // 发送控制命令
  const sendCommand = useCallback((command: string, params?: any) => {
    return sendMessage({
      type: 'command',
      command,
      params,
      timestamp: Date.now()
    });
  }, [sendMessage]);

  // 断开连接
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    const currentWs = useAudioStore.getState().ws;
    if (currentWs) {
      currentWs.close();
    }
    
    useAudioStore.setState({ 
      ws: null, 
      isConnected: false 
    });
  }, []);

  // 组件挂载时连接
  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  return {
    isConnected,
    connect,
    disconnect,
    sendMessage,
    sendAudioChunk,
    sendCommand,
    reconnectAttempts: reconnectAttemptsRef.current,
    maxReconnectAttempts
  };
};