/**
 * Fortune App - 簡化版 MVP
 */

import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, Typography, Box, Paper, Button, Grid, Alert } from '@mui/material';
import { motion } from 'framer-motion';

// 創建暗色主題
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#8B5CF6',
    },
    secondary: {
      main: '#F59E0B',
    },
    background: {
      default: '#0F0F23',
      paper: 'rgba(30, 27, 75, 0.9)',
    },
  },
});

import AnalysisPage from '@/pages/AnalysisPage';
import ResultPage from '@/pages/ResultPage';

// 面相分析頁面組件（簡化版不再使用，改走 AnalysisPage 真實 API）
const FaceAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const handleAnalysisComplete = (result: any) => {
    setAnalysisResult(result);
    // 可以導航到結果頁面或在當前頁面顯示結果
  };

  const handleError = (error: string) => {
    console.error('Analysis error:', error);
  };

  if (analysisResult) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Paper
            elevation={8}
            sx={{
              p: 4,
              background: 'rgba(30, 27, 75, 0.9)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
            }}
          >
            <Typography variant="h4" gutterBottom color="primary" textAlign="center">
              🔮 面相分析結果
            </Typography>

            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" gutterBottom>
                性格特質：
              </Typography>
              <Grid container spacing={1} sx={{ mb: 3 }}>
                {analysisResult.result?.personality_traits?.map((trait: string, index: number) => (
                  <Grid item key={index}>
                    <Paper
                      sx={{
                        px: 2,
                        py: 1,
                        background: 'linear-gradient(45deg, #8B5CF6, #F59E0B)',
                        color: 'white',
                        fontSize: '0.9rem'
                      }}
                    >
                      {trait}
                    </Paper>
                  </Grid>
                ))}
              </Grid>

              <Typography variant="h6" gutterBottom>
                面相特徵：
              </Typography>
              <Box sx={{ mb: 3 }}>
                <Typography variant="body1" color="text.secondary">
                  臉型：{analysisResult.result?.face_features?.face_shape || 'N/A'}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  眼型：{analysisResult.result?.face_features?.eye_type || 'N/A'}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  鼻型：{analysisResult.result?.face_features?.nose_type || 'N/A'}
                </Typography>
              </Box>

              <Typography variant="h6" gutterBottom>
                運勢解讀：
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                {analysisResult.result?.fortune_reading || '運勢解讀暫時無法提供'}
              </Typography>

              <Box textAlign="center">
                <Button
                  variant="contained"
                  onClick={() => {
                    setAnalysisResult(null);
                    navigate('/');
                  }}
                  sx={{
                    background: 'linear-gradient(45deg, #8B5CF6, #F59E0B)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #7C3AED, #D97706)',
                    }
                  }}
                >
                  返回首頁
                </Button>
              </Box>
            </Box>
          </Paper>
        </motion.div>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* 改用完整 AnalysisPage 流程 */}
        <AnalysisPage type="face" />
      </motion.div>
    </Container>
  );
};

// 移除內嵌暫時頁面，改用真正的結果頁面 pages/ResultPage

// 開發中頁面組件
const ComingSoonPage: React.FC<{ title?: string }> = ({ title = "功能開發中" }) => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <Box textAlign="center">
        <Typography variant="h4" color="primary" gutterBottom>
          🚧 {title}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          這個功能正在開發中，敬請期待！
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate('/')}
          sx={{
            background: 'linear-gradient(45deg, #8B5CF6, #F59E0B)',
            '&:hover': {
              background: 'linear-gradient(45deg, #7C3AED, #D97706)',
            }
          }}
        >
          返回首頁
        </Button>
      </Box>
    </Container>
  );
};

// 簡化的面相上傳組件
const FaceUploaderSimple: React.FC<{
  onAnalysisComplete: (result: any) => void;
  onError: (error: string) => void;
}> = ({ onAnalysisComplete, onError }) => {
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
          personality_traits: ['智慧', '樂觀', '堅毅', '善良', '創新'],
          face_features: {
            face_shape: '瓜子臉',
            eye_type: '丹鳳眼',
            nose_type: '鼻梁挺直'
          },
          fortune_reading: '您擁有智慧的面相，事業運勢良好，人際關係和諧。建議多關注健康，保持樂觀心態。'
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

          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                width: '100%',
                height: 8,
                borderRadius: 4,
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <Box
                sx={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #8B5CF6, #F59E0B)',
                  borderRadius: 4,
                  transition: 'width 0.3s ease'
                }}
              />
            </Box>
          </Box>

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
                borderColor: '#8B5CF6',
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
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '4px',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                backgroundColor: 'transparent',
                color: '#fff',
                fontSize: '16px',
                fontFamily: 'inherit'
              }}
            />
          </Paper>

          {/* 操作按鈕 */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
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
                  color: '#8B5CF6',
                  '&:hover': {
                    borderColor: '#8B5CF6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  }
                }}
              >
                重新選擇
              </Button>
            )}
          </Box>
        </>
      )}

      {/* 使用提示 */}
      <Alert
        severity="info"
        sx={{
          mt: 3,
          backgroundColor: 'rgba(33, 150, 243, 0.1)',
          border: '1px solid rgba(33, 150, 243, 0.3)',
          color: '#2196F3'
        }}
      >
        <Typography variant="body2">
          <strong>拍照建議：</strong> 請確保光線充足，面部清晰可見，避免遮擋物。正面角度效果最佳。
        </Typography>
      </Alert>
    </Box>
  );
};

// 首頁組件
const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Box textAlign="center" mb={6}>
          <Typography variant="h2" gutterBottom color="primary">
            🔮 Fortune App
          </Typography>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            AI 驅動的算命系統
          </Typography>
          <Typography variant="body1" color="text.secondary">
            專業面相分析 • 紫微斗數 • 塔羅占卜
          </Typography>
        </Box>

        <Grid container spacing={4} justifyContent="center">
          <Grid item xs={12} md={4}>
            <Paper
              elevation={8}
              sx={{
                p: 4,
                textAlign: 'center',
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(30, 27, 75, 0.9))',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 20px 40px rgba(139, 92, 246, 0.3)',
                }
              }}
            >
              <Typography variant="h4" sx={{ mb: 2 }}>👤</Typography>
              <Typography variant="h6" gutterBottom>面相分析</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                AI 深度面相解讀，揭示性格特質與運勢
              </Typography>
              <Button 
                variant="contained" 
                fullWidth
                onClick={() => navigate('/analysis/face')}
              >
                開始分析
              </Button>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper
              elevation={8}
              sx={{
                p: 4,
                textAlign: 'center',
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(30, 27, 75, 0.9))',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 20px 40px rgba(245, 158, 11, 0.3)',
                }
              }}
            >
              <Typography variant="h4" sx={{ mb: 2 }}>⭐</Typography>
              <Typography variant="h6" gutterBottom>紫微斗數</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                傳統命理學精髓，專業命盤排列
              </Typography>
              <Button 
                variant="contained" 
                color="secondary" 
                fullWidth
                onClick={() => navigate('/analysis/ziwei')}
              >
                開始排盤
              </Button>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper
              elevation={8}
              sx={{
                p: 4,
                textAlign: 'center',
                background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(30, 27, 75, 0.9))',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: '0 20px 40px rgba(239, 68, 68, 0.3)',
                }
              }}
            >
              <Typography variant="h4" sx={{ mb: 2 }}>🃏</Typography>
              <Typography variant="h6" gutterBottom>塔羅占卜</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                神秘塔羅牌陣，指引人生方向
              </Typography>
              <Button 
                variant="contained" 
                sx={{ bgcolor: '#EF4444' }} 
                fullWidth
                onClick={() => navigate('/analysis/tarot')}
              >
                開始占卜
              </Button>
            </Paper>
          </Grid>
        </Grid>

        <Box mt={6} textAlign="center">
          <Typography variant="body2" color="text.secondary">
            使用最新 AI 技術，結合傳統命理學智慧
          </Typography>
        </Box>
      </motion.div>
    </Container>
  );
};

// 佈局組件
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0F0F23 0%, #1E1B4B 50%, #312E81 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(ellipse at top center, rgba(139, 92, 246, 0.1) 0%, transparent 50%)',
          pointerEvents: 'none',
        }
      }}
    >
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        {children}
      </Container>
    </Box>
  );
};

// 主應用組件
function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/analysis/face" element={<AnalysisPage type="face" />} />
            <Route path="/analysis/ziwei" element={<AnalysisPage type="ziwei" />} />
            <Route path="/analysis/tarot" element={<AnalysisPage type="tarot" />} />
            <Route path="/result/:id" element={<ResultPage />} />
            <Route path="*" element={<ComingSoonPage title="頁面不存在" />} />
          </Routes>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}

export default App;