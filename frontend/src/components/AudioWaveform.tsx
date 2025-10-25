import React, { useRef, useEffect, useState } from 'react';

interface AudioWaveformProps {
  waveformData: number[];
  isPlaying: boolean;
  className?: string;
}

const AudioWaveform: React.FC<AudioWaveformProps> = ({
  waveformData,
  isPlaying,
  className = ''
}) => {
  const height = 200;
  const color = '#3b82f6';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationIdRef = useRef<number>();
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    setIsActive(isPlaying);
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const animate = () => {
      if (!ctx || !canvas) return;

      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      // 清除画布
      ctx.clearRect(0, 0, width, height);

      if (waveformData && waveformData.length > 0) {
        // 绘制实际音频数据
        drawWaveform(ctx, waveformData, width, height, color);
      } else if (isActive) {
        // 绘制模拟波形
        drawSimulatedWaveform(ctx, width, height, color);
      } else {
        // 绘制静态线条
        drawStaticLine(ctx, width, height, color);
      }

      animationIdRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [waveformData, isActive, color]);

  const drawWaveform = (
    ctx: CanvasRenderingContext2D,
    data: number[],
    width: number,
    height: number,
    color: string
  ) => {
    const centerY = height / 2;
    const sliceWidth = width / data.length;

    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.beginPath();

    let x = 0;
    for (let i = 0; i < data.length; i++) {
      const amplitude = data[i] * (height / 2);
      const y = centerY + amplitude;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      x += sliceWidth;
    }

    ctx.stroke();

    // 添加发光效果
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;
  };

  const drawSimulatedWaveform = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    color: string
  ) => {
    const centerY = height / 2;
    const time = Date.now() * 0.005;
    const points = 100;

    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.beginPath();

    for (let i = 0; i < points; i++) {
      const x = (i / points) * width;
      const frequency1 = Math.sin(time + i * 0.1) * 0.3;
      const frequency2 = Math.sin(time * 1.5 + i * 0.05) * 0.2;
      const frequency3 = Math.sin(time * 2 + i * 0.02) * 0.1;
      
      const amplitude = (frequency1 + frequency2 + frequency3) * (height * 0.3);
      const y = centerY + amplitude;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.stroke();

    // 添加发光效果
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 添加粒子效果
    drawParticles(ctx, width, height, color, time);
  };

  const drawStaticLine = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    color: string
  ) => {
    const centerY = height / 2;
    
    ctx.lineWidth = 1;
    ctx.strokeStyle = color + '40'; // 40% 透明度
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
  };

  const drawParticles = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    color: string,
    time: number
  ) => {
    const particleCount = 20;
    
    ctx.fillStyle = color + '80'; // 50% 透明度
    
    for (let i = 0; i < particleCount; i++) {
      const x = (Math.sin(time + i) * 0.5 + 0.5) * width;
      const y = (Math.cos(time * 1.3 + i * 0.7) * 0.3 + 0.5) * height;
      const size = Math.sin(time * 2 + i) * 2 + 3;
      
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  return (
    <div className={`relative w-full bg-black/20 rounded-lg border border-white/10 overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full"
        style={{ height: `${height}px` }}
      />
      
      {/* 状态指示器 */}
      <div className="absolute top-3 left-3 flex items-center space-x-2">
        <div className={`w-2 h-2 rounded-full ${
          isActive ? 'bg-red-500 animate-pulse' : 'bg-gray-500'
        }`} />
        <span className="text-xs text-gray-400">
          {isActive ? '录音中' : '待机'}
        </span>
      </div>

      {/* 频率显示 */}
      {waveformData && waveformData.length > 0 && (
        <div className="absolute top-3 right-3 text-xs text-gray-400">
          采样: {waveformData.length} 点
        </div>
      )}

      {/* 音量指示器 */}
      <div className="absolute bottom-3 left-3 right-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-400 w-8">音量</span>
          <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-100 ${
                isActive ? 'bg-gradient-to-r from-green-500 to-red-500' : 'bg-gray-600'
              }`}
              style={{ 
                width: isActive 
                  ? `${Math.random() * 80 + 20}%` 
                  : '0%' 
              }}
            />
          </div>
        </div>
      </div>

      {/* 网格背景 */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <svg className="w-full h-full">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>
    </div>
  );
};

export default AudioWaveform;