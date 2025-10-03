/**
 * 進度條組件 - 顯示分析進度
 */

import React from 'react';
import {
  Box,
  LinearProgress,
  Typography,
  Paper
} from '@mui/material';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number; // 0-100
  message?: string;
  showPercentage?: boolean;
  variant?: 'determinate' | 'indeterminate';
  color?: 'primary' | 'secondary';
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  message = '正在分析中...',
  showPercentage = true,
  variant = 'determinate',
  color = 'primary'
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 3,
          background: 'rgba(30, 27, 75, 0.8)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: 2,
          textAlign: 'center',
        }}
      >
        {/* 進度訊息 */}
        <Typography variant="h6" gutterBottom color="text.primary">
          {message}
        </Typography>

        {/* 進度條 */}
        <Box sx={{ mt: 2, mb: 2 }}>
          <LinearProgress
            variant={variant}
            value={variant === 'determinate' ? progress : undefined}
            color={color}
            sx={{
              height: 8,
              borderRadius: 4,
              '& .MuiLinearProgress-bar': {
                borderRadius: 4,
                background: 'linear-gradient(90deg, #8B5CF6, #F59E0B)',
              }
            }}
          />
        </Box>

        {/* 百分比顯示 */}
        {showPercentage && variant === 'determinate' && (
          <Typography variant="body2" color="text.secondary">
            {Math.round(progress)}% 完成
          </Typography>
        )}

        {/* 神秘動畫效果 */}
        <Box
          sx={{
            mt: 2,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {[0, 1, 2].map((index) => (
            <motion.div
              key={index}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.4, 1, 0.4],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: index * 0.2,
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'primary.main',
                  boxShadow: '0 0 10px rgba(139, 92, 246, 0.5)',
                }}
              />
            </motion.div>
          ))}
        </Box>

        {/* 預計時間 */}
        <Typography variant="caption" color="text.disabled" sx={{ mt: 1, display: 'block' }}>
          預計完成時間: 5-10 秒
        </Typography>
      </Paper>
    </motion.div>
  );
};

export default ProgressBar;