/**
 * 面相分析 - 簡化版照片上傳組件
 */

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  Alert,
  LinearProgress,
  Stack
} from '@mui/material';

interface FaceUploaderProps {
  onAnalysisComplete: (result: any) => void;
  onError: (error: string) => void;
}

const FaceUploader: React.FC<FaceUploaderProps> = ({ onAnalysisComplete, onError }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [birthDate, setBirthDate] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleAnalysis = async () => {
    if (!selectedFile || !birthDate) {
      onError('請選擇照片並填寫生日');
      return;
    }

    setIsUploading(true);
    setProgress(0);

    try {
      // 模擬上傳過程
      for (let i = 0; i <= 100; i += 10) {
        setProgress(i);
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // 模擬分析結果
      const mockResult = {
        analysis_id: Date.now().toString(),
        analysis_type: 'face',
        result: {
          personality_traits: ['智慧', '樂觀', '堅毅'],
          face_features: {
            face_shape: '瓜子臉',
            eye_type: '丹鳳眼',
            nose_type: '鼻梁挺直'
          },
          fortune_reading: '整體運勢良好，事業有成'
        },
        created_at: new Date().toISOString()
      };

      setIsUploading(false);
      onAnalysisComplete(mockResult);
    } catch (error) {
      setIsUploading(false);
      onError('分析過程中發生錯誤');
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setBirthDate('');
    setProgress(0);
    setIsUploading(false);
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      {/* 標題區域 */}
      <Box textAlign="center" mb={4}>
        <Typography variant="h2" sx={{ fontSize: 60, mb: 2 }}>👤</Typography>
        <Typography variant="h4" gutterBottom>
          面相分析
        </Typography>
        <Typography variant="body1" color="text.secondary">
          上傳您的清晰正面照片，AI 將為您分析面相特徵和運勢
        </Typography>
      </Box>

      {/* 上傳進行中 */}
      {isUploading && (
        <Paper
          elevation={8}
          sx={{
            p: 4,
            mb: 3,
            background: 'rgba(30, 27, 75, 0.9)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" gutterBottom>
            正在分析您的面相...
          </Typography>

          <LinearProgress
            variant="determinate"
            value={progress}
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
            {progress}% 完成
          </Typography>
        </Paper>
      )}

      {/* 文件選擇和預覽 */}
      {!isUploading && (
        <>
          <Paper
            elevation={8}
            sx={{
              p: 4,
              mb: 3,
              background: 'rgba(30, 27, 75, 0.9)',
              border: '2px dashed rgba(139, 92, 246, 0.5)',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                borderColor: 'primary.main',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
              }
            }}
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
              id="file-upload"
            />
            <label htmlFor="file-upload" style={{ cursor: 'pointer', width: '100%', display: 'block' }}>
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
                  <Typography variant="body1">
                    {selectedFile?.name}
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Typography variant="h2" sx={{ mb: 2 }}>📸</Typography>
                  <Typography variant="h6" gutterBottom>
                    點擊選擇照片
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    支援 JPG、PNG 格式，建議正面清晰照片
                  </Typography>
                </Box>
              )}
            </label>
          </Paper>

          {/* 生日輸入 */}
          <Paper
            elevation={8}
            sx={{
              p: 3,
              mb: 3,
              background: 'rgba(30, 27, 75, 0.9)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
            }}
          >
            <Typography variant="h6" gutterBottom>
              基本資訊
            </Typography>
            <TextField
              label="生日"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              fullWidth
              InputLabelProps={{
                shrink: true,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'primary.main',
                  },
                }
              }}
            />
          </Paper>

          {/* 操作按鈕 */}
          <Stack direction="row" spacing={2} justifyContent="center">
            <Button
              variant="contained"
              size="large"
              onClick={handleAnalysis}
              disabled={!selectedFile || !birthDate}
              sx={{
                px: 4,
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
              開始分析
            </Button>

            {selectedFile && (
              <Button
                variant="outlined"
                size="large"
                onClick={handleReset}
                sx={{
                  px: 4,
                  py: 1.5,
                  borderColor: 'rgba(139, 92, 246, 0.5)',
                  color: 'primary.main',
                  '&:hover': {
                    borderColor: 'primary.main',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  }
                }}
              >
                重新選擇
              </Button>
            )}
          </Stack>
        </>
      )}

      {/* 使用提示 */}
      <Alert
        severity="info"
        sx={{
          mt: 3,
          backgroundColor: 'rgba(33, 150, 243, 0.1)',
          border: '1px solid rgba(33, 150, 243, 0.3)',
          color: 'info.main'
        }}
      >
        <Typography variant="body2">
          <strong>拍照建議：</strong> 請確保光線充足，面部清晰可見，避免遮擋物。正面角度效果最佳。
        </Typography>
      </Alert>
    </Box>
  );
};

export default FaceUploader;