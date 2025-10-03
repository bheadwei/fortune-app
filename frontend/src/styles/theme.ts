/**
 * 暗黑神秘主題設計
 */

import { createTheme } from '@mui/material/styles';

// 暗黑神秘色彩調色盤
const palette = {
  primary: {
    main: '#8B5CF6', // 神秘紫色
    light: '#A78BFA',
    dark: '#7C3AED',
    contrastText: '#FFFFFF',
  },
  secondary: {
    main: '#F59E0B', // 神秘金色
    light: '#FBBF24',
    dark: '#D97706',
    contrastText: '#000000',
  },
  background: {
    default: '#0F0F23', // 深藍黑色背景
    paper: '#1E1B4B', // 卡片背景
  },
  surface: {
    main: '#312E81', // 表面顏色
    light: '#3730A3',
    dark: '#1E1B4B',
  },
  text: {
    primary: '#F8FAFC', // 主要文字 (白色)
    secondary: '#CBD5E1', // 次要文字 (灰白)
    disabled: '#64748B', // 禁用文字
  },
  divider: '#334155', // 分隔線
  error: {
    main: '#EF4444',
    light: '#F87171',
    dark: '#DC2626',
  },
  warning: {
    main: '#F59E0B',
    light: '#FBBF24',
    dark: '#D97706',
  },
  info: {
    main: '#3B82F6',
    light: '#60A5FA',
    dark: '#2563EB',
  },
  success: {
    main: '#10B981',
    light: '#34D399',
    dark: '#059669',
  },
};

// 創建暗黑神秘主題
export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    ...palette,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '3rem',
      fontWeight: 700,
      color: palette.text.primary,
      textShadow: '0 0 20px rgba(139, 92, 246, 0.3)',
    },
    h2: {
      fontSize: '2.25rem',
      fontWeight: 600,
      color: palette.text.primary,
      textShadow: '0 0 15px rgba(139, 92, 246, 0.2)',
    },
    h3: {
      fontSize: '1.875rem',
      fontWeight: 600,
      color: palette.text.primary,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500,
      color: palette.text.primary,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
      color: palette.text.primary,
    },
    h6: {
      fontSize: '1.125rem',
      fontWeight: 500,
      color: palette.text.primary,
    },
    body1: {
      fontSize: '1rem',
      color: palette.text.primary,
    },
    body2: {
      fontSize: '0.875rem',
      color: palette.text.secondary,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: `linear-gradient(135deg, ${palette.background.default} 0%, #1E1B4B 50%, #312E81 100%)`,
          minHeight: '100vh',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: '8px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)',
          },
        },
        contained: {
          background: `linear-gradient(45deg, ${palette.primary.main}, ${palette.primary.light})`,
          '&:hover': {
            background: `linear-gradient(45deg, ${palette.primary.dark}, ${palette.primary.main})`,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: palette.background.paper,
          backgroundImage: 'none',
          boxShadow: '0 0 30px rgba(0, 0, 0, 0.3)',
          border: `1px solid ${palette.divider}`,
          '&:hover': {
            boxShadow: '0 0 40px rgba(139, 92, 246, 0.1)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(30, 27, 75, 0.5)',
            '& fieldset': {
              borderColor: palette.divider,
            },
            '&:hover fieldset': {
              borderColor: palette.primary.main,
            },
            '&.Mui-focused fieldset': {
              borderColor: palette.primary.main,
              boxShadow: `0 0 10px rgba(139, 92, 246, 0.2)`,
            },
          },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          backgroundColor: palette.divider,
          '& .MuiLinearProgress-bar': {
            background: `linear-gradient(90deg, ${palette.primary.main}, ${palette.secondary.main})`,
          },
        },
      },
    },
  },
});

// 動畫配置
export const animations = {
  fadeIn: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3 }
  },
  slideUp: {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: 'easeOut' }
  },
  mysticalGlow: {
    animate: {
      boxShadow: [
        '0 0 20px rgba(139, 92, 246, 0.3)',
        '0 0 30px rgba(139, 92, 246, 0.5)',
        '0 0 20px rgba(139, 92, 246, 0.3)',
      ],
    },
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    }
  }
};