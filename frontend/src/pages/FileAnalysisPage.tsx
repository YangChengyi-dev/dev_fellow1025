import React, { useState, useRef } from 'react';
import { Upload, Play, Pause, Download, FileAudio, Trash2, BarChart3 } from 'lucide-react';

interface AudioFile {
  id: string;
  name: string;
  size: number;
  duration: number;
  uploadTime: Date;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  emotionResult?: {
    dominant_emotion: string;
    confidence: number;
    emotions: Record<string, number>;
  };
}

const FileAnalysisPage: React.FC = () => {
  const [files, setFiles] = useState<AudioFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [currentPlaying, setCurrentPlaying] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    handleFiles(selectedFiles);
  };

  const handleFiles = (fileList: File[]) => {
    const audioFiles = fileList.filter(file => file.type.startsWith('audio/'));
    
    audioFiles.forEach(file => {
      const newFile: AudioFile = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        duration: 0, // 需要从音频文件中获取
        uploadTime: new Date(),
        status: 'uploading'
      };

      setFiles(prev => [...prev, newFile]);
      
      // 模拟上传和处理过程
      setTimeout(() => {
        setFiles(prev => prev.map(f => 
          f.id === newFile.id ? { ...f, status: 'processing' } : f
        ));
        
        setTimeout(() => {
          setFiles(prev => prev.map(f => 
            f.id === newFile.id ? {
              ...f,
              status: 'completed',
              duration: Math.floor(Math.random() * 300) + 30, // 模拟时长
              emotionResult: {
                dominant_emotion: ['happy', 'sad', 'angry', 'neutral', 'excited'][Math.floor(Math.random() * 5)],
                confidence: Math.random() * 0.4 + 0.6,
                emotions: {
                  happy: Math.random(),
                  sad: Math.random(),
                  angry: Math.random(),
                  neutral: Math.random(),
                  excited: Math.random()
                }
              }
            } : f
          ));
        }, 3000);
      }, 1000);
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getEmotionColor = (emotion: string) => {
    const colors = {
      happy: 'text-yellow-400',
      sad: 'text-blue-400',
      angry: 'text-red-400',
      neutral: 'text-gray-400',
      excited: 'text-purple-400'
    };
    return colors[emotion as keyof typeof colors] || 'text-gray-400';
  };

  const deleteFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const togglePlay = (id: string) => {
    setCurrentPlaying(currentPlaying === id ? null : id);
  };

  return (
    <div className="p-6 space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">文件分析</h1>
          <p className="text-gray-400 mt-2">上传音频文件进行情绪分析</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-400">
            已分析: {files.filter(f => f.status === 'completed').length} 个文件
          </div>
        </div>
      </div>

      {/* 上传区域 */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-purple-400 bg-purple-400/10'
            : 'border-gray-600 hover:border-gray-500'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="audio/*"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center">
            <Upload className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <p className="text-lg font-medium text-white">
              拖拽音频文件到这里，或点击选择文件
            </p>
            <p className="text-gray-400 mt-1">
              支持 MP3, WAV, M4A, FLAC 等格式
            </p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            选择文件
          </button>
        </div>
      </div>

      {/* 文件列表 */}
      {files.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">分析队列</h2>
          
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                      <FileAudio className="w-6 h-6 text-purple-400" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-white truncate">{file.name}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-400 mt-1">
                        <span>{formatFileSize(file.size)}</span>
                        {file.duration > 0 && <span>{formatDuration(file.duration)}</span>}
                        <span>{file.uploadTime.toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* 状态和操作 */}
                  <div className="flex items-center space-x-3">
                    {/* 状态指示器 */}
                    <div className="flex items-center space-x-2">
                      {file.status === 'uploading' && (
                        <div className="flex items-center space-x-2 text-blue-400">
                          <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-sm">上传中</span>
                        </div>
                      )}
                      {file.status === 'processing' && (
                        <div className="flex items-center space-x-2 text-yellow-400">
                          <div className="w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-sm">分析中</span>
                        </div>
                      )}
                      {file.status === 'completed' && file.emotionResult && (
                        <div className="flex items-center space-x-2">
                          <div className={`text-sm font-medium ${getEmotionColor(file.emotionResult.dominant_emotion)}`}>
                            {file.emotionResult.dominant_emotion}
                          </div>
                          <div className="text-xs text-gray-400">
                            ({(file.emotionResult.confidence * 100).toFixed(1)}%)
                          </div>
                        </div>
                      )}
                      {file.status === 'error' && (
                        <span className="text-sm text-red-400">分析失败</span>
                      )}
                    </div>

                    {/* 操作按钮 */}
                    {file.status === 'completed' && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => togglePlay(file.id)}
                          className="p-2 text-gray-400 hover:text-white transition-colors"
                          title="播放/暂停"
                        >
                          {currentPlaying === file.id ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          className="p-2 text-gray-400 hover:text-white transition-colors"
                          title="查看详细分析"
                        >
                          <BarChart3 className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-gray-400 hover:text-white transition-colors"
                          title="下载报告"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    
                    <button
                      onClick={() => deleteFile(file.id)}
                      className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 情绪分析结果详情 */}
                {file.status === 'completed' && file.emotionResult && (
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <div className="grid grid-cols-5 gap-4">
                      {Object.entries(file.emotionResult.emotions).map(([emotion, value]) => (
                        <div key={emotion} className="text-center">
                          <div className="text-xs text-gray-400 mb-1 capitalize">{emotion}</div>
                          <div className="w-full bg-gray-700 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${getEmotionColor(emotion).replace('text-', 'bg-')}`}
                              style={{ width: `${value * 100}%` }}
                            ></div>
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {(value * 100).toFixed(1)}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 空状态 */}
      {files.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mb-4">
            <FileAudio className="w-12 h-12 text-gray-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-400 mb-2">还没有上传任何文件</h3>
          <p className="text-gray-500">上传音频文件开始分析吧！</p>
        </div>
      )}
    </div>
  );
};

export default FileAnalysisPage;