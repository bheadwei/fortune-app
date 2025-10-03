/**
 * 首頁 - 算命類型選擇
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  Box,
  Chip
} from '@mui/material';
import { motion } from 'framer-motion';
import { Face, Star, Casino } from '@mui/icons-material';
import { animations } from '@/styles/theme';

interface FortuneType {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  features: string[];
  path: string;
}

const fortuneTypes: FortuneType[] = [
  {
    id: 'face',
    title: '面相分析',
    description: '上傳您的照片，AI 智能分析面相特徵，解讀您的性格與運勢',
    icon: <Face sx={{ fontSize: 60 }} />,
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)',
    features: ['個性分析', '運勢預測', '面相特徵解讀'],
    path: '/analysis/face'
  },
  {
    id: 'ziwei',
    title: '紫微斗數',
    description: '基於生辰八字的古老命理學，深度解析您的命運格局',
    icon: <Star sx={{ fontSize: 60 }} />,
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
    features: ['命宮分析', '十二宮詳解', '流年運勢'],
    path: '/analysis/ziwei'
  },
  {
    id: 'tarot',
    title: '塔羅占卜',
    description: '神秘的塔羅牌為您指引方向，解答心中的疑惑',
    icon: <Casino sx={{ fontSize: 60 }} />,
    gradient: 'linear-gradient(135deg, #EF4444 0%, #F87171 100%)',
    features: ['愛情占卜', '事業指引', '人生建議'],
    path: '/analysis/tarot'
  }
];

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const handleFortuneSelect = (path: string) => {
    navigate(path);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* 標題區域 */}
      <motion.div {...animations.fadeIn}>
        <Box textAlign="center" mb={6}>
          <Typography variant="h1" gutterBottom>
            面相算命系統
          </Typography>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            AI 驅動的智能算命體驗
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 2, maxWidth: 600, mx: 'auto' }}>
            結合傳統命理智慧與現代AI技術，為您提供準確、便捷的算命服務
          </Typography>
        </Box>
      </motion.div>

      {/* 服務類型選擇 */}
      <Grid container spacing={4}>
        {fortuneTypes.map((fortune, index) => (
          <Grid item xs={12} md={4} key={fortune.id}>
            <motion.div
              {...animations.fadeIn}
              transition={{ delay: index * 0.2 }}
            >
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 0 50px rgba(139, 92, 246, 0.2)',
                  }
                }}
              >
                <CardActionArea
                  onClick={() => handleFortuneSelect(fortune.path)}
                  sx={{ height: '100%' }}
                >
                  {/* 圖標區域 */}
                  <Box
                    sx={{
                      background: fortune.gradient,
                      height: 200,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      position: 'relative',
                      overflow: 'hidden',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 70%)',
                      }
                    }}
                  >
                    <motion.div
                      {...animations.mysticalGlow}
                      style={{ zIndex: 1 }}
                    >
                      {fortune.icon}
                    </motion.div>
                  </Box>

                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Typography variant="h4" gutterBottom>
                      {fortune.title}
                    </Typography>

                    <Typography variant="body2" color="text.secondary" paragraph>
                      {fortune.description}
                    </Typography>

                    {/* 特色標籤 */}
                    <Box display="flex" flexWrap="wrap" gap={1} mt={2}>
                      {fortune.features.map((feature) => (
                        <Chip
                          key={feature}
                          label={feature}
                          size="small"
                          sx={{
                            background: 'rgba(139, 92, 246, 0.1)',
                            color: 'primary.main',
                            border: '1px solid rgba(139, 92, 246, 0.3)',
                          }}
                        />
                      ))}
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* 底部說明 */}
      <motion.div
        {...animations.fadeIn}
        transition={{ delay: 0.8 }}
      >
        <Box textAlign="center" mt={8}>
          <Typography variant="body2" color="text.secondary">
            ⚡ 10秒內完成分析 • 💰 按次付費 • 🔒 隱私安全
          </Typography>
          <Typography variant="caption" color="text.disabled" sx={{ mt: 1, display: 'block' }}>
            本服務僅供娛樂參考，不構成任何專業建議
          </Typography>
        </Box>
      </motion.div>
    </Container>
  );
};

export default HomePage;