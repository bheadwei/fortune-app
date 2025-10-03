/**
 * 身份驗證 Hook
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: number;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 檢查本地存儲的 token
    const token = localStorage.getItem('token');
    if (token) {
      // TODO: 驗證 token 並取得用戶資訊
      // 模擬用戶資料
      setUser({ id: 1, email: 'user@example.com' });
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // TODO: 實現登入 API 請求
      console.log('Login:', { email, password });

      // 模擬 API 回應
      const mockUser = { id: 1, email };
      const mockToken = 'mock-jwt-token';

      localStorage.setItem('token', mockToken);
      setUser(mockUser);
    } catch (error) {
      throw new Error('登入失敗');
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // TODO: 實現註冊 API 請求
      console.log('Register:', { email, password });

      // 模擬註冊成功
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      throw new Error('註冊失敗');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};