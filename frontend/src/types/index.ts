// AudioVibe 类型定义

export interface User {
  id: string;
  email: string;
  username: string;
  user_type: 'guest' | 'basic' | 'premium';
  created_at: string;
}

export interface EmotionData {
  happy: number;
  sad: number;
  angry: number;
  fear: number;
  surprise: number;
  disgust: number;
  neutral: number;
}

export type EmotionType = keyof EmotionData;

export interface AudioFeatures {
  mfcc: number[];
  mfcc_mean: number;
  spectral_centroid: number;
  spectral_rolloff: number;
  zero_crossing_rate: number;
  tempo: number;
  chroma: number[];
  chroma_mean: number;
  spectral_contrast: number[];
  mel_spectrogram: number[];
  rms_energy: number;
  duration: number;
}

export interface VisualizationData {
  spectrum: number[];
  waveform: number[];
  frequency_bands: {
    low: number;
    mid: number;
    high: number;
  };
  rms: number;
  peak: number;
}

export interface EmotionResult {
  emotions: EmotionData;
  confidence: number;
  timestamp: string;
  features?: AudioFeatures;
  visualization?: VisualizationData;
  processing_time?: number;
}

export interface AudioFile {
  id: string;
  user_id: string;
  filename: string;
  file_path: string;
  duration: number;
  format: string;
  file_size: number;
  uploaded_at: string;
}

export interface AnalysisSession {
  id: string;
  user_id: string;
  session_type: 'realtime' | 'file_analysis' | 'batch_processing';
  start_time: string;
  end_time?: string;
  metadata?: Record<string, any>;
}

export interface UserPreferences {
  visualization_theme?: {
    theme: string;
    particle_count: number;
    color_scheme: string;
  };
  audio_settings?: {
    sample_rate: number;
    buffer_size: number;
    noise_reduction: boolean;
  };
  ui_preferences?: {
    dark_mode: boolean;
    language: string;
    auto_start: boolean;
  };
}

export interface WebSocketMessage {
  type: 'emotion_result' | 'error' | 'status' | 'connection';
  data: any;
}

export interface AudioProcessorStatus {
  status: 'running' | 'stopped' | 'error';
  buffer_info: {
    buffer_length: number;
    buffer_duration: number;
    max_duration: number;
  };
  supported_emotions: string[];
}

// API 响应类型
export interface ApiResponse<T = any> {
  message?: string;
  data?: T;
  error?: string;
  timestamp?: string;
}

export interface LoginResponse {
  message: string;
  access_token: string;
  user_id: string;
  username: string;
  user_type: string;
}

export interface RegisterResponse {
  message: string;
  user_id: string;
  username: string;
}

export interface UploadResponse {
  message: string;
  file_id: string;
  filename: string;
  duration: number;
  size: number;
  analysis: EmotionResult;
}

// 组件 Props 类型
export interface EmotionVisualizerProps {
  emotionData: EmotionData;
  confidence: number;
  isRealtime?: boolean;
  className?: string;
}

export interface AudioWaveformProps {
  waveformData: number[];
  isPlaying?: boolean;
  className?: string;
}

export interface ParticleSystemProps {
  emotionData: EmotionData;
  visualizationData?: VisualizationData;
  theme?: string;
  className?: string;
}

export interface AudioControlsProps {
  isRecording: boolean;
  isConnected: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onFileUpload: (file: File) => void;
  className?: string;
}

// 状态管理类型
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
}

export interface AudioState {
  isRecording: boolean;
  isProcessing: boolean;
  emotionData: EmotionData | null;
  audioFeatures: AudioFeatures | null;
  audioData: number[];
  volume: number;
  error: string | null;
}

export interface UIState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  currentPage: string;
  notifications: Notification[];
  setTheme: (theme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
  setCurrentPage: (page: string) => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}



export type ThemeColor = 
  | 'primary' 
  | 'secondary' 
  | 'accent' 
  | 'emotion-happy' 
  | 'emotion-sad' 
  | 'emotion-angry' 
  | 'emotion-fear' 
  | 'emotion-surprise' 
  | 'emotion-disgust' 
  | 'emotion-neutral';

export type VisualizationTheme = 
  | 'neon_blue' 
  | 'warm_sunset' 
  | 'cool_ocean' 
  | 'forest_green' 
  | 'cosmic_purple' 
  | 'fire_red';

// 常量
export const EMOTION_COLORS: Record<EmotionType, string> = {
  happy: '#fbbf24',
  sad: '#3b82f6',
  angry: '#ef4444',
  fear: '#8b5cf6',
  surprise: '#f59e0b',
  disgust: '#10b981',
  neutral: '#6b7280',
};

export const EMOTION_LABELS: Record<EmotionType, string> = {
  happy: '快乐',
  sad: '悲伤',
  angry: '愤怒',
  fear: '恐惧',
  surprise: '惊讶',
  disgust: '厌恶',
  neutral: '中性',
};

export const VISUALIZATION_THEMES: Record<VisualizationTheme, any> = {
  neon_blue: {
    primary: '#00d4ff',
    secondary: '#0099cc',
    accent: '#66e0ff',
    background: '#001122',
  },
  warm_sunset: {
    primary: '#ff6b35',
    secondary: '#f7931e',
    accent: '#ffb347',
    background: '#2d1b69',
  },
  cool_ocean: {
    primary: '#4ecdc4',
    secondary: '#44a08d',
    accent: '#96ceb4',
    background: '#093637',
  },
  forest_green: {
    primary: '#27ae60',
    secondary: '#2ecc71',
    accent: '#58d68d',
    background: '#0e3b0e',
  },
  cosmic_purple: {
    primary: '#9b59b6',
    secondary: '#8e44ad',
    accent: '#bb8fce',
    background: '#2c1810',
  },
  fire_red: {
    primary: '#e74c3c',
    secondary: '#c0392b',
    accent: '#f1948a',
    background: '#3d0000',
  },
};