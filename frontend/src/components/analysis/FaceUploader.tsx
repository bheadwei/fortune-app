/**
 * 面相分析 - 照片上傳組件
 */

import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  Alert,
  LinearProgress,
  Chip,
  Stack
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudUpload, Face, CheckCircle, Error as ErrorIcon } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { animations } from '@/styles/theme';

interface FaceUploaderProps {
  onAnalysisComplete: (result: any) => void;
  onError: (error: string) => void;
}

interface UploadState {
  stage: 'input' | 'uploading' | 'analyzing' | 'completed' | 'error';
  progress: number;
  message: string;
}

const FaceUploader: React.FC<FaceUploaderProps> = ({
  onAnalysisComplete,
  onError
}) => {
  const [birthDate, setBirthDate] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>({
    stage: 'input',
    progress: 0,
    message: ''
  });

  // 文件拖拽處理
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      // 驗證文件類型
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        onError('請上傳 JPG、PNG 或 WebP 格式的圖片');
        return;
      }

      // 驗證文件大小 (10MB)
      if (file.size > 10 * 1024 * 1024) {
        onError('圖片文件不能超過 10MB');
        return;
      }

      setUploadedFile(file);

      // 創建預覽
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [onError]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    multiple: false,
    maxSize: 10 * 1024 * 1024
  });

  // 執行分析
  const handleAnalyze = async () => {
    if (!uploadedFile || !birthDate) {
      onError('請上傳照片並填入出生日期');
      return;
    }

    try {
      // 開始分析流程
      setUploadState({
        stage: 'uploading',
        progress: 10,
        message: '正在上傳圖片...'
      });

      // 模擬上傳進度
      await simulateProgress('uploading', [10, 30, 50]);

      setUploadState({
        stage: 'analyzing',
        progress: 60,
        message: 'AI 正在分析您的面相特徵...'
      });

      // 準備 FormData
      const formData = new FormData();
      formData.append('image', uploadedFile);
      formData.append('birth_date', birthDate);

      // 發送 API 請求
      const response = await fetch('/api/analysis/face-analysis', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const statusText = response.statusText || '未知錯誤';
        const errorMessage = `分析失敗: ${statusText}`;
        throw new Error(errorMessage);
      }

      // 模擬分析進度
      await simulateProgress('analyzing', [70, 85, 95]);

      const result = await response.json();

      setUploadState({
        stage: 'completed',
        progress: 100,
        message: '面相分析完成！'
      });

      // 延遲一下再調用回調
      setTimeout(() => {
        onAnalysisComplete(result);
      }, 1000);

    } catch (error) {
      let errorMessage = '分析過程中發生錯誤';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      setUploadState({
        stage: 'error',
        progress: 0,
        message: errorMessage
      });
      onError(errorMessage);
    }
  };

  // 模擬進度更新
  const simulateProgress = async (stage: string, progressPoints: number[]) => {
    for (const point of progressPoints) {
      await new Promise(resolve => setTimeout(resolve, 800));
      setUploadState(prev => ({
        ...prev,
        progress: point
      }));
    }
  };

  // 重置狀態
  const handleReset = () => {
    setUploadedFile(null);
    setPreviewUrl(null);
    setBirthDate('');
    setUploadState({
      stage: 'input',
      progress: 0,
      message: ''
    });
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      <motion.div {...animations.fadeIn}>
        {/* 標題區域 */}
        <Box textAlign="center" mb={4}>
          <Face sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom>
            面相分析
          </Typography>
          <Typography variant="body1" color="text.secondary">
            上傳您的清晰正面照片，AI 將為您分析面相特徵和運勢
          </Typography>
        </Box>

        {/* 分析進行中的狀態 */}
        <AnimatePresence>
          {(uploadState.stage === 'uploading' || uploadState.stage === 'analyzing') && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Paper
                elevation={8}
                sx={{
                  p: 4,
                  mb: 3,
                  background: 'rgba(30, 27, 75, 0.9)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  textAlign: 'center'
                }}
              >
                <Typography variant="h6" gutterBottom>
                  {uploadState.message}
                </Typography>

                <LinearProgress
                  variant="determinate"
                  value={uploadState.progress}
                  sx={{
                    mb: 2,
                    height: 8,
                    borderRadius: 4,
                    '& .MuiLinearProgress-bar': {
                      background: 'linear-gradient(90deg, #8B5CF6, #F59E0B)',
                    }
                  }}
                />

                <Typography variant="body2" color="text.secondary">
                  {uploadState.progress}% 完成
                </Typography>

                {/* 神秘動畫點 */}
                <Stack direction="row" justifyContent="center" spacing={1} mt={2}>
                  {[0, 1, 2].map((index) => (
                    <motion.div
                      key={index}
                      animate={{
                        scale: [1, 1.3, 1],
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
                </Stack>
              </Paper>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 成功狀態 */}
        <AnimatePresence>
          {uploadState.stage === 'completed' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Alert
                severity="success"
                icon={<CheckCircle />}
                sx={{ mb: 3 }}
              >
                {uploadState.message}
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 錯誤狀態 */}
        <AnimatePresence>
          {uploadState.stage === 'error' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Alert
                severity="error"
                icon={<ErrorIcon />}
                action={
                  <Button color="inherit" size="small" onClick={handleReset}>
                    重試
                  </Button>
                }
                sx={{ mb: 3 }}
              >
                {uploadState.message}
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 主要輸入區域 */}
        {uploadState.stage === 'input' && (
          <Paper
            elevation={12}
            sx={{
              p: 4,
              background: 'rgba(30, 27, 75, 0.9)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
            }}
          >
            {/* 文件上傳區域 */}
            <Box
              {...getRootProps()}
              sx={{
                border: '2px dashed',
                borderColor: isDragActive ? 'primary.main' : 'divider',
                borderRadius: 2,
                p: 4,
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                backgroundColor: isDragActive ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                '&:hover': {
                  borderColor: 'primary.main',
                  backgroundColor: 'rgba(139, 92, 246, 0.05)',
                }
              }}
            >
              <input {...getInputProps()} />

              {previewUrl ? (
                <Box>
                  <img
                    src={previewUrl}
                    alt="預覽"
                    style={{
                      maxWidth: '200px',
                      maxHeight: '200px',
                      borderRadius: '8px',
                      marginBottom: '16px'
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {uploadedFile?.name}
                  </Typography>
                  <Button
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUploadedFile(null);
                      setPreviewUrl(null);
                    }}
                    sx={{ mt: 1 }}
                  >
                    重新選擇
                  </Button>
                </Box>
              ) : (
                <Box>
                  <CloudUpload sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    {isDragActive ? '放開以上傳照片' : '點擊或拖拽上傳照片'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    支援 JPG、PNG、WebP 格式，最大 10MB
                  </Typography>

                  {/* 提示標籤 */}
                  <Stack direction="row" spacing={1} justifyContent="center" mt={2}>
                    <Chip label="清晰正面照" size="small" color="primary" variant="outlined" />
                    <Chip label="光線充足" size="small" color="primary" variant="outlined" />
                    <Chip label="無遮擋" size="small" color="primary" variant="outlined" />
                  </Stack>
                </Box>
              )}
            </Box>

            {/* 出生日期輸入 */}
            <TextField
              fullWidth
              label="出生日期"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              margin="normal"
              required
              helperText="請輸入您的出生日期，用於更精確的面相分析"
            />

            {/* 開始分析按鈕 */}
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleAnalyze}
              disabled={!uploadedFile || !birthDate}
              sx={{
                mt: 3,
                py: 1.5,
                background: 'linear-gradient(45deg, #8B5CF6, #F59E0B)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #7C3AED, #D97706)',
                },
                '&:disabled': {
                  background: 'rgba(139, 92, 246, 0.3)',
                }
              }}
            >
              開始面相分析
            </Button>
          </Paper>
        )}

        {/* 使用說明 */}
        {uploadState.stage === 'input' && (
          <Box mt={3} textAlign="center">
            <Typography variant="caption" color="text.disabled">
              本服務僅供娛樂參考，不構成任何專業建議
            </Typography>
          </Box>
        )}
      </motion.div>
    </Box>
  );
};

export default FaceUploader;