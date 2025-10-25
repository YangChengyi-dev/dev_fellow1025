import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { EmotionData, EmotionType } from '../types';

interface EmotionVisualizerProps {
  emotionData: EmotionData;
  confidence: number;
  isRealtime: boolean;
  className?: string;
}

const EmotionVisualizer: React.FC<EmotionVisualizerProps> = ({
  emotionData,
  confidence,
  isRealtime = false,
  className = ''
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const particlesRef = useRef<THREE.Points>();
  const animationIdRef = useRef<number>();
  const [isInitialized, setIsInitialized] = useState(false);

  // 情绪颜色映射
  const emotionColors: Record<EmotionType, THREE.Color> = {
    happy: new THREE.Color(0xffeb3b),
    sad: new THREE.Color(0x2196f3),
    angry: new THREE.Color(0xf44336),
    fear: new THREE.Color(0x8b5cf6),
    surprise: new THREE.Color(0xf59e0b),
    disgust: new THREE.Color(0x10b981),
    neutral: new THREE.Color(0x9e9e9e)
  };

  // 初始化Three.js场景
  useEffect(() => {
    if (!mountRef.current || isInitialized) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 创建场景
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    sceneRef.current = scene;

    // 创建相机
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 50;
    cameraRef.current = camera;

    // 创建渲染器
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    rendererRef.current = renderer;

    mountRef.current.appendChild(renderer.domElement);

    // 创建粒子系统
    createParticleSystem();

    // 添加环境光
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);

    // 添加点光源
    const pointLight = new THREE.PointLight(0xffffff, 1, 100);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);

    setIsInitialized(true);

    // 开始动画循环
    animate();

    // 处理窗口大小变化
    const handleResize = () => {
      if (!mountRef.current || !camera || !renderer) return;
      
      const newWidth = mountRef.current.clientWidth;
      const newHeight = mountRef.current.clientHeight;
      
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // 创建粒子系统
  const createParticleSystem = () => {
    if (!sceneRef.current) return;

    const particleCount = 2000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    // 初始化粒子位置、颜色和大小
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // 位置 - 创建球形分布
      const radius = 2 + Math.random() * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      
      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);
      
      // 颜色 - 初始为中性色
      const color = emotionColors.neutral;
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      // 大小
      sizes[i] = Math.random() * 2 + 1;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // 创建粒子材质
    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        intensity: { value: 1.0 }
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        uniform float time;
        uniform float intensity;
        
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          
          // 添加波动效果
          float wave = sin(time * 2.0 + position.x * 0.1) * intensity;
          mvPosition.xyz += normal * wave * 2.0;
          
          gl_PointSize = size * (300.0 / -mvPosition.z) * intensity;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        
        void main() {
          float distance = length(gl_PointCoord - vec2(0.5));
          if (distance > 0.5) discard;
          
          float alpha = 1.0 - distance * 2.0;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(geometry, material);
    sceneRef.current.add(particles);
    particlesRef.current = particles;
  };

  // 更新粒子颜色和动画
  useEffect(() => {
    if (!particlesRef.current || !emotionData) return;

    const geometry = particlesRef.current.geometry as THREE.BufferGeometry;
    const colors = geometry.attributes.color as THREE.BufferAttribute;
    const material = particlesRef.current.material as THREE.ShaderMaterial;

    // 根据情绪数据更新颜色
    const dominantEmotion = Object.keys(emotionData).reduce((a, b) => 
      emotionData[a as keyof EmotionData] > emotionData[b as keyof EmotionData] ? a : b
    );
    const intensity = confidence;
    const targetColor = emotionColors[dominantEmotion as EmotionType] || emotionColors.neutral;

    // 更新粒子颜色
    for (let i = 0; i < colors.count; i++) {
      // 添加一些随机性和渐变效果
      const randomFactor = Math.random() * 0.3 + 0.7;
      colors.setXYZ(
        i,
        targetColor.r * randomFactor,
        targetColor.g * randomFactor,
        targetColor.b * randomFactor
      );
    }

    colors.needsUpdate = true;

    // 更新材质强度
    if (material.uniforms.intensity) {
      material.uniforms.intensity.value = intensity;
    }
  }, [emotionData]);

  // 动画循环
  const animate = () => {
    if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return;

    animationIdRef.current = requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    // 更新粒子系统
    if (particlesRef.current) {
      const material = particlesRef.current.material as THREE.ShaderMaterial;
      if (material.uniforms.time) {
        material.uniforms.time.value = time;
      }

      // 旋转粒子系统
      if (isRealtime) {
        particlesRef.current.rotation.y += 0.005;
        particlesRef.current.rotation.x += 0.002;
      }
    }

    // 相机轻微摆动
    if (isRealtime) {
      cameraRef.current.position.x = Math.sin(time * 0.5) * 2;
      cameraRef.current.position.y = Math.cos(time * 0.3) * 1;
      cameraRef.current.lookAt(0, 0, 0);
    }

    rendererRef.current.render(sceneRef.current, cameraRef.current);
  };

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div
        ref={mountRef}
        className="w-full h-full rounded-lg overflow-hidden"
        style={{ minHeight: '400px' }}
      />
      
      {/* 覆盖层信息 */}
      {emotionData && (
        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg p-4 text-white">
          <div className="text-sm text-gray-300 mb-1">当前情绪</div>
          <div className="text-lg font-semibold capitalize mb-2">
            {Object.keys(emotionData).reduce((a, b) => 
              emotionData[a as keyof EmotionData] > emotionData[b as keyof EmotionData] ? a : b
            )}
          </div>
          <div className="text-sm text-gray-300 mb-1">置信度</div>
          <div className="flex items-center space-x-2">
            <div className="w-20 h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-400 rounded-full transition-all duration-300"
                style={{ width: `${confidence * 100}%` }}
              />
            </div>
            <span className="text-sm">{(confidence * 100).toFixed(1)}%</span>
          </div>
        </div>
      )}

      {/* 控制面板 */}
      <div className="absolute bottom-4 right-4 flex space-x-2">
        <button
          className={`px-3 py-2 rounded-lg text-sm transition-all ${
            isRealtime 
              ? 'bg-blue-600 text-white' 
              : 'bg-white/20 text-gray-300 hover:bg-white/30'
          }`}
          onClick={() => {/* 切换激活状态的逻辑 */}}
        >
          {isRealtime ? '暂停' : '播放'}
        </button>
        <button className="px-3 py-2 bg-white/20 text-gray-300 hover:bg-white/30 rounded-lg text-sm transition-all">
          重置
        </button>
      </div>

      {/* 加载状态 */}
      {!isInitialized && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-lg">
          <div className="flex items-center space-x-3 text-white">
            <div className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <span>初始化可视化...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmotionVisualizer;