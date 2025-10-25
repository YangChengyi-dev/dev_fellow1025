import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Headphones, 
  Zap, 
  Eye, 
  Brain, 
  ArrowRight, 
  Play,
  Mic,
  FileAudio,
  BarChart3
} from 'lucide-react';

const HomePage: React.FC = () => {
  const features = [
    {
      icon: Mic,
      title: '实时音频分析',
      description: '实时捕获和分析音频信号，即时识别情绪状态',
      color: 'text-blue-500'
    },
    {
      icon: Brain,
      title: 'AI情绪识别',
      description: '基于深度学习的情绪识别算法，准确率高达90%+',
      color: 'text-purple-500'
    },
    {
      icon: Eye,
      title: '3D可视化',
      description: '使用Three.js创建沉浸式的3D情绪可视化效果',
      color: 'text-green-500'
    },
    {
      icon: BarChart3,
      title: '数据分析',
      description: '详细的情绪数据统计和趋势分析报告',
      color: 'text-orange-500'
    }
  ];

  const stats = [
    { label: '情绪识别准确率', value: '92%' },
    { label: '实时处理延迟', value: '<100ms' },
    { label: '支持音频格式', value: '10+' },
    { label: '可视化主题', value: '6种' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* 导航栏 */}
      <nav className="relative z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Headphones className="w-8 h-8 text-blue-400" />
            <span className="text-2xl font-bold text-white">AudioVibe</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              to="/login"
              className="px-4 py-2 text-white hover:text-blue-300 transition-colors"
            >
              登录
            </Link>
            <Link
              to="/register"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              注册
            </Link>
          </div>
        </div>
      </nav>

      {/* 英雄区域 */}
      <section className="relative px-6 py-20">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              音频驱动的
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                情绪可视化
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              使用AI技术实时分析音频情绪，创造令人惊叹的3D可视化体验。
              让声音的情感以前所未有的方式呈现。
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              to="/register"
              className="inline-flex items-center px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-xl hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <Play className="w-5 h-5 mr-2" />
              开始体验
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <button className="inline-flex items-center px-8 py-4 border-2 border-white/20 text-white text-lg font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 backdrop-blur-sm">
              <FileAudio className="w-5 h-5 mr-2" />
              观看演示
            </button>
          </div>

          {/* 统计数据 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-400 text-sm md:text-base">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 背景装饰 */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
      </section>

      {/* 功能特性 */}
      <section className="px-6 py-20 bg-black/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              强大的功能特性
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              AudioVibe 集成了最先进的音频处理和可视化技术，为您提供无与伦比的情绪分析体验
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="group p-8 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300 transform hover:scale-105"
                >
                  <div className={`w-16 h-16 ${feature.color} bg-current/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`w-8 h-8 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 技术亮点 */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-8">
                前沿技术栈
              </h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      深度学习情绪识别
                    </h3>
                    <p className="text-gray-400">
                      基于PyTorch的神经网络模型，支持多种音频特征提取和情绪分类
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-2 h-2 bg-purple-400 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      实时WebSocket通信
                    </h3>
                    <p className="text-gray-400">
                      低延迟的实时音频数据传输和处理，确保流畅的用户体验
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-2 h-2 bg-green-400 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      Three.js 3D渲染
                    </h3>
                    <p className="text-gray-400">
                      高性能的3D粒子系统和动态效果，创造沉浸式的可视化体验
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-3xl p-8 backdrop-blur-sm border border-white/10">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Zap className="w-6 h-6 text-yellow-400" />
                    <span className="text-white font-semibold">实时处理</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-pulse"></div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-6">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-2">
                        <Brain className="w-6 h-6 text-blue-400" />
                      </div>
                      <span className="text-sm text-gray-400">AI分析</span>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-2">
                        <Eye className="w-6 h-6 text-purple-400" />
                      </div>
                      <span className="text-sm text-gray-400">3D渲染</span>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-2">
                        <BarChart3 className="w-6 h-6 text-green-400" />
                      </div>
                      <span className="text-sm text-gray-400">数据分析</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA区域 */}
      <section className="px-6 py-20 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            准备好探索音频的情感世界了吗？
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            立即注册，开始您的音频情绪可视化之旅
          </p>
          <Link
            to="/register"
            className="inline-flex items-center px-10 py-5 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xl font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-2xl"
          >
            <Play className="w-6 h-6 mr-3" />
            立即开始
            <ArrowRight className="w-6 h-6 ml-3" />
          </Link>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="px-6 py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Headphones className="w-6 h-6 text-blue-400" />
            <span className="text-xl font-bold text-white">AudioVibe</span>
          </div>
          <p className="text-gray-400">
            © 2024 AudioVibe. 音频驱动的情绪识别与可视化平台
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;