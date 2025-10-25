import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState, User, LoginResponse } from '@/types';
import { toast } from 'sonner';

const API_BASE_URL = 'http://localhost:8000/api';

interface AuthStore extends AuthState {
  // 状态
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // 操作
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      user: null,
      isAuthenticated: false,
      isLoading: false,

      // 设置加载状态
      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      // 登录
      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true });
          
          const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || '登录失败');
          }

          const data: LoginResponse = await response.json();
          
          // 构造用户对象
          const user: User = {
            id: data.user_id,
            email: email,
            username: data.username,
            user_type: data.user_type as 'guest' | 'basic' | 'premium',
            created_at: new Date().toISOString(),
          };

          // 保存访问令牌到localStorage
          localStorage.setItem('access_token', data.access_token);

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });

          toast.success('登录成功', {
            description: `欢迎回来，${data.username}！`,
          });

        } catch (error) {
          set({ isLoading: false });
          const message = error instanceof Error ? error.message : '登录失败';
          toast.error('登录失败', {
            description: message,
          });
          throw error;
        }
      },

      // 注册
      register: async (email: string, username: string, password: string) => {
        try {
          set({ isLoading: true });
          
          const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, username, password }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || '注册失败');
          }

          await response.json();
          
          toast.success('注册成功', {
            description: '请使用您的邮箱和密码登录',
          });

          // 注册成功后自动登录
          await get().login(email, password);

        } catch (error) {
          set({ isLoading: false });
          const message = error instanceof Error ? error.message : '注册失败';
          toast.error('注册失败', {
            description: message,
          });
          throw error;
        }
      },

      // 登出
      logout: () => {
        localStorage.removeItem('access_token');
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
        
        toast.info('已退出登录', {
          description: '感谢使用 AudioVibe',
        });
      },

      // 检查认证状态
      checkAuth: () => {
        const token = localStorage.getItem('access_token');
        const { user } = get();
        
        if (token && user) {
          set({ isAuthenticated: true });
        } else {
          set({ 
            user: null, 
            isAuthenticated: false 
          });
          localStorage.removeItem('access_token');
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// 初始化时检查认证状态
useAuthStore.getState().checkAuth();