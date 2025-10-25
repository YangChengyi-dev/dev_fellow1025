import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Mic, 
  FileAudio, 
  TrendingUp, 
  Clock, 
  Play,
  Upload,
  Activity
} from 'lucide-react';

interface DashboardStats {
  totalSessions: number;
  totalDuration: string;
  avgEmotionScore: number;
  recentActivity: number;
}

interface RecentSession {
  id: string;
  name: string;
  duration: string;
  emotion: string;
  timestamp: string;
  score: number;
}

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalSessions: 0,
    totalDuration: '0h 0m',
    avgEmotionScore: 0,
    recentActivity: 0
  });

  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 模拟加载数据
    const loadDashboardData = async () => {
      setIsLoading(true);
      
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟数据
      setStats({
        totalSessions: 24,
        totalDuration: '3h 42m',
        avgEmotionScore: 7.8,
        recentActivity: 12
      });

      setRecentSessions([
        {
          id: '1',
          name: '晨间冥想音频',
          duration: '15:32',
          emotion: '平静',
          timestamp: '2小时前',
          score: 8.5
        },
        {
          id: '2',
          name: '工作会议录音',
          duration: '45:18',
          emotion: '专注',
          timestamp: '5小时前',
          score: 7.2
        },
        {
          id: '3',
          name: '音乐欣赏',
          duration: '28:45',
          emotion: '愉悦',
          timestamp: '1天前',
          score: 9.1
        },
        {
          id: '4',
          name: '电话通话',
          duration: '12:30',
          emotion: '紧张',
          timestamp: '2天前',
          score: 4.8
        }
      ]);

      setIsLoading(false);
    };

    loadDashboardData();
  }, []);

  const getEmotionColor = (emotion: string) => {
    const colors: Record<string, string> = {
      '平静': 'text-blue-400 bg-blue-400/20',
      '专注': 'text-green-400 bg-green-400/20',
      '愉悦': 'text-yellow-400 bg-yellow-400/20',
      '紧张': 'text-red-400 bg-red-400/20',
      '兴奋': 'text-purple-400 bg-purple-400/20'
    };
    return colors[emotion] || 'text-gray-400 bg-gray-400/20';
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-400';
    if (score >= 6) return 'text-yellow-400';
    if (score >= 4) return 'text-orange-400';
    return 'text-red-400';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-white text-lg">加载中...</span>
          </div>
        </div>
    );
  }

  return (
    <div className="space-y-8">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">仪表板</h1>
            <p className="text-gray-400">欢迎回到AudioVibe，查看您的音频情绪分析概览</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Mic className="w-4 h-4 mr-2" />
              开始录音
            </button>
            <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              <Upload className="w-4 h-4 mr-2" />
              上传文件
            </button>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-blue-400" />
              </div>
              <span className="text-2xl font-bold text-white">{stats.totalSessions}</span>
            </div>
            <h3 className="text-gray-400 text-sm font-medium">总分析次数</h3>
            <p className="text-green-400 text-xs mt-1">+12% 本周</p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-400" />
              </div>
              <span className="text-2xl font-bold text-white">{stats.totalDuration}</span>
            </div>
            <h3 className="text-gray-400 text-sm font-medium">总分析时长</h3>
            <p className="text-green-400 text-xs mt-1">+8% 本周</p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-2xl font-bold text-white">{stats.avgEmotionScore}</span>
            </div>
            <h3 className="text-gray-400 text-sm font-medium">平均情绪评分</h3>
            <p className="text-green-400 text-xs mt-1">+0.3 本周</p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-orange-400" />
              </div>
              <span className="text-2xl font-bold text-white">{stats.recentActivity}</span>
            </div>
            <h3 className="text-gray-400 text-sm font-medium">近期活动</h3>
            <p className="text-green-400 text-xs mt-1">+5 今天</p>
          </div>
        </div>

        {/* 主要内容区域 */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* 最近分析会话 */}
          <div className="lg:col-span-2">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">最近分析会话</h2>
                <button className="text-blue-400 hover:text-blue-300 text-sm">查看全部</button>
              </div>
              
              <div className="space-y-4">
                {recentSessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                        <FileAudio className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-white font-medium">{session.name}</h3>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-gray-400 text-sm">{session.duration}</span>
                          <span className={`px-2 py-1 rounded-full text-xs ${getEmotionColor(session.emotion)}`}>
                            {session.emotion}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-semibold ${getScoreColor(session.score)}`}>
                        {session.score}
                      </div>
                      <div className="text-gray-400 text-sm">{session.timestamp}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 快速操作 */}
          <div className="space-y-6">
            {/* 快速开始 */}
            <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
              <h2 className="text-xl font-semibold text-white mb-4">快速开始</h2>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all">
                  <Mic className="w-5 h-5 mr-2" />
                  实时录音分析
                </button>
                <button className="w-full flex items-center justify-center px-4 py-3 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all">
                  <Upload className="w-5 h-5 mr-2" />
                  上传音频文件
                </button>
                <button className="w-full flex items-center justify-center px-4 py-3 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all">
                  <Play className="w-5 h-5 mr-2" />
                  查看可视化
                </button>
              </div>
            </div>

            {/* 情绪趋势 */}
            <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
              <h2 className="text-xl font-semibold text-white mb-4">本周情绪趋势</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">愉悦</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-400 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                    <span className="text-yellow-400 text-sm">75%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">平静</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-400 rounded-full" style={{ width: '60%' }}></div>
                    </div>
                    <span className="text-blue-400 text-sm">60%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">专注</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-green-400 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                    <span className="text-green-400 text-sm">45%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">紧张</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-red-400 rounded-full" style={{ width: '20%' }}></div>
                    </div>
                    <span className="text-red-400 text-sm">20%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 系统状态 */}
            <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-6">
              <h2 className="text-xl font-semibold text-white mb-4">系统状态</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">音频处理器</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-green-400 text-sm">正常</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">AI模型</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-green-400 text-sm">就绪</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">WebSocket</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                    <span className="text-yellow-400 text-sm">连接中</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default DashboardPage;