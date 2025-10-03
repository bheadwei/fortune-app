/**
 * 塔羅占卜結果組件
 */

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Stack,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fade,
  Zoom
} from '@mui/material';
import {
  Casino,
  Psychology,
  AutoAwesome,
  Visibility,
  Star,
  TrendingUp
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

interface TarotCard {
  name: string;
  meaning: string;
  reversed: boolean;
  position: string;
  image_url: string;
  keywords: string[];
  detailed_meaning: string;
}

interface TarotAnalysisData {
  question: string;
  spread_type: string;
  cards: TarotCard[];
  overall_message: string;
  advice: string[];
  warnings: string[];
  energy_reading: {
    現在能量: string;
    阻礙因素: string;
    解決方案: string;
    最終結果: string;
  };
  analysis_text: string;
}

interface TarotAnalysisResultProps {
  data: TarotAnalysisData;
}

const TarotAnalysisResult: React.FC<TarotAnalysisResultProps> = ({ data }) => {
  const [selectedCard, setSelectedCard] = useState<TarotCard | null>(null);
  const [openDialog, setOpenDialog] = useState(false);

  const handleCardClick = (card: TarotCard) => {
    setSelectedCard(card);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedCard(null);
  };

  // 牌陣佈局配置
  const getSpreadLayout = () => {
    switch (data.spread_type) {
      case 'single':
        return { cols: 1, title: '單張指引' };
      case 'three-card':
        return { cols: 3, title: '三張時間流' };
      case 'five-star':
        return { cols: 5, title: '五芒星陣' };
      case 'seven-chakra':
        return { cols: 7, title: '七星指引' };
      default:
        return { cols: 3, title: '塔羅占卜' };
    }
  };

  const spreadLayout = getSpreadLayout();

  return (
    <Box>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* 標題區域 */}
        <Box textAlign="center" mb={4}>
          <Casino sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
          <Typography variant="h3" gutterBottom>
            塔羅占卜結果
          </Typography>
          <Typography variant="h6" color="text.secondary">
            {spreadLayout.title} • 神秘指引
          </Typography>
        </Box>

        {/* 問題卡片 */}
        <Paper
          elevation={12}
          sx={{
            p: 4,
            mb: 4,
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(139, 92, 246, 0.1))',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            textAlign: 'center'
          }}
        >
          <Psychology sx={{ fontSize: 40, color: 'error.main', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            您的問題
          </Typography>
          <Typography variant="body1" sx={{ fontStyle: 'italic', fontSize: '1.1rem' }}>
            "{data.question}"
          </Typography>
        </Paper>

        {/* 塔羅牌陣 */}
        <Paper
          elevation={8}
          sx={{
            p: 4,
            mb: 4,
            background: 'rgba(30, 27, 75, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }}
        >
          <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
            神秘牌陣
          </Typography>

          <Grid container spacing={3} justifyContent="center">
            {data.cards.map((card, index) => (
              <Grid item xs={12} sm={6} md={12/Math.min(spreadLayout.cols, 4)} key={index}>
                <motion.div
                  initial={{ opacity: 0, y: 50, rotateY: 180 }}
                  animate={{ opacity: 1, y: 0, rotateY: 0 }}
                  transition={{ delay: index * 0.3, duration: 0.8 }}
                >
                  <Card
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      transform: card.reversed ? 'rotate(180deg)' : 'none',
                      '&:hover': {
                        transform: `${card.reversed ? 'rotate(180deg)' : ''} scale(1.05)`,
                        boxShadow: '0 8px 25px rgba(239, 68, 68, 0.3)',
                      }
                    }}
                    onClick={() => handleCardClick(card)}
                  >
                    <CardMedia
                      component="img"
                      height="200"
                      image={card.image_url || '/api/placeholder/150/250'}
                      alt={card.name}
                      sx={{ objectFit: 'cover' }}
                    />
                    <CardContent sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="subtitle1" gutterBottom>
                        {card.position}
                      </Typography>
                      <Typography variant="h6" color="error.main" gutterBottom>
                        {card.name}
                      </Typography>
                      {card.reversed && (
                        <Chip
                          label="逆位"
                          size="small"
                          color="warning"
                          variant="outlined"
                        />
                      )}
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        點擊查看詳情
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Paper>

        <Grid container spacing={4}>
          {/* 能量解讀 */}
          <Grid item xs={12} md={6}>
            <Paper
              elevation={8}
              sx={{
                p: 3,
                background: 'rgba(30, 27, 75, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                height: '100%'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AutoAwesome />
                能量解讀
              </Typography>

              <Stack spacing={3}>
                {Object.entries(data.energy_reading).map(([aspect, reading], index) => (
                  <motion.div
                    key={aspect}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                  >
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        background: 'linear-gradient(45deg, rgba(139, 92, 246, 0.1), rgba(239, 68, 68, 0.1))',
                        border: '1px solid rgba(139, 92, 246, 0.3)',
                      }}
                    >
                      <Typography variant="subtitle2" color="primary.main" gutterBottom>
                        {aspect}
                      </Typography>
                      <Typography variant="body2">{reading}</Typography>
                    </Box>
                  </motion.div>
                ))}
              </Stack>
            </Paper>
          </Grid>

          {/* 指引建議 */}
          <Grid item xs={12} md={6}>
            <Paper
              elevation={8}
              sx={{
                p: 3,
                background: 'rgba(30, 27, 75, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                height: '100%'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Star />
                指引建議
              </Typography>

              <Stack spacing={2}>
                {data.advice.map((advice, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Box
                      sx={{
                        p: 2,
                        borderLeft: '4px solid',
                        borderColor: 'success.main',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderRadius: 1
                      }}
                    >
                      <Typography variant="body2">{advice}</Typography>
                    </Box>
                  </motion.div>
                ))}
              </Stack>
            </Paper>
          </Grid>

          {/* 注意警示 */}
          {data.warnings.length > 0 && (
            <Grid item xs={12}>
              <Paper
                elevation={8}
                sx={{
                  p: 3,
                  background: 'rgba(30, 27, 75, 0.9)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUp />
                  注意警示
                </Typography>

                <Grid container spacing={2}>
                  {data.warnings.map((warning, index) => (
                    <Grid item xs={12} md={6} key={index}>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.2 }}
                      >
                        <Box
                          sx={{
                            p: 2,
                            borderLeft: '4px solid',
                            borderColor: 'error.main',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            borderRadius: 1
                          }}
                        >
                          <Typography variant="body2">{warning}</Typography>
                        </Box>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </Grid>
          )}

          {/* 整體訊息 */}
          <Grid item xs={12}>
            <Paper
              elevation={8}
              sx={{
                p: 4,
                background: 'rgba(30, 27, 75, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
              }}
            >
              <Typography variant="h6" gutterBottom>
                整體訊息
              </Typography>
              <Divider sx={{ mb: 3, borderColor: 'error.main' }} />
              <Typography variant="h6" color="error.main" gutterBottom sx={{ fontStyle: 'italic' }}>
                {data.overall_message}
              </Typography>
              <Typography variant="body1" sx={{ lineHeight: 1.8, whiteSpace: 'pre-line', mt: 2 }}>
                {data.analysis_text}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* 卡片詳情對話框 */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
          TransitionComponent={Fade}
        >
          {selectedCard && (
            <>
              <DialogTitle sx={{ textAlign: 'center', pb: 2 }}>
                <Typography variant="h5" color="error.main">
                  {selectedCard.name}
                </Typography>
                <Typography variant="subtitle2" color="text.secondary">
                  {selectedCard.position}
                </Typography>
                {selectedCard.reversed && (
                  <Chip
                    label="逆位"
                    size="small"
                    color="warning"
                    variant="outlined"
                    sx={{ mt: 1 }}
                  />
                )}
              </DialogTitle>

              <DialogContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={5}>
                    <Zoom in={openDialog}>
                      <Box
                        component="img"
                        src={selectedCard.image_url || '/api/placeholder/150/250'}
                        alt={selectedCard.name}
                        sx={{
                          width: '100%',
                          borderRadius: 2,
                          transform: selectedCard.reversed ? 'rotate(180deg)' : 'none',
                        }}
                      />
                    </Zoom>
                  </Grid>

                  <Grid item xs={12} sm={7}>
                    <Typography variant="h6" gutterBottom>
                      牌義解讀
                    </Typography>
                    <Typography variant="body1" paragraph>
                      {selectedCard.meaning}
                    </Typography>

                    <Typography variant="h6" gutterBottom>
                      關鍵詞
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={2}>
                      {selectedCard.keywords.map((keyword, index) => (
                        <Chip
                          key={index}
                          label={keyword}
                          size="small"
                          variant="outlined"
                          color="error"
                        />
                      ))}
                    </Stack>

                    <Typography variant="h6" gutterBottom>
                      詳細含義
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedCard.detailed_meaning}
                    </Typography>
                  </Grid>
                </Grid>
              </DialogContent>

              <DialogActions>
                <Button onClick={handleCloseDialog} color="primary">
                  關閉
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </motion.div>
    </Box>
  );
};

export default TarotAnalysisResult;