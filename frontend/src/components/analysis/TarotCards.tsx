/**
 * 塔羅占卜 - 互動式卡牌組件
 */

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Slider,
  Stack,
  Chip,
  Alert,
  Zoom,
  Fade
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { Casino, Psychology, Shuffle } from '@mui/icons-material';
import { animations } from '@/styles/theme';

interface TarotCardsProps {
  onReadingStart: (data: TarotData) => void;
  onError: (error: string) => void;
  isLoading?: boolean;
}

interface TarotData {
  question: string;
  cardCount: number;
}

const TarotCards: React.FC<TarotCardsProps> = ({
  onReadingStart,
  onError,
  isLoading = false
}) => {
  const [question, setQuestion] = useState('');
  const [cardCount, setCardCount] = useState(3);
  const [selectedSpread, setSelectedSpread] = useState('three-card');
  const [isShuffling, setIsShuffling] = useState(false);

  // 牌陣選項
  const spreadOptions = [
    {
      id: 'single',
      name: '單張指引',
      cards: 1,
      description: '簡單直接的指引',
      icon: '🔮'
    },
    {
      id: 'three-card',
      name: '三張時間流',
      cards: 3,
      description: '過去 - 現在 - 未來',
      icon: '⏳'
    },
    {
      id: 'five-star',
      name: '五芒星陣',
      cards: 5,
      description: '全面深度分析',
      icon: '⭐'
    },
    {
      id: 'seven-chakra',
      name: '七星指引',
      cards: 7,
      description: '靈性成長指引',
      icon: '🌟'
    }
  ];

  // 問題類型建議
  const questionSuggestions = [
    '我的事業發展如何？',
    '我的感情運勢怎樣？',
    '我該如何做出重要決定？',
    '我的人際關係狀況如何？',
    '我需要注意什麼？',
    '我的未來方向在哪裡？'
  ];

  // 處理洗牌動畫
  const handleShuffle = async () => {
    setIsShuffling(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsShuffling(false);
  };

  // 處理牌陣選擇
  const handleSpreadSelect = (spread: any) => {
    setSelectedSpread(spread.id);
    setCardCount(spread.cards);
  };

  // 處理占卜開始
  const handleStartReading = () => {
    if (!question.trim()) {
      onError('請輸入您想要占卜的問題');
      return;
    }

    if (question.length < 5) {
      onError('問題長度至少需要 5 個字元');
      return;
    }

    if (question.length > 200) {
      onError('問題長度不能超過 200 個字元');
      return;
    }

    onReadingStart({
      question: question.trim(),
      cardCount
    });
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <motion.div {...animations.fadeIn}>
        {/* 標題區域 */}
        <Box textAlign="center" mb={4}>
          <Casino sx={{ fontSize: 60, color: 'error.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom>
            塔羅占卜
          </Typography>
          <Typography variant="body1" color="text.secondary">
            專注於您的問題，讓神秘的塔羅牌為您指引方向
          </Typography>
        </Box>

        <Paper
          elevation={12}
          sx={{
            p: 4,
            background: 'rgba(30, 27, 75, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }}
        >
          {/* 問題輸入區域 */}
          <Box mb={4}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Psychology />
              您的問題
            </Typography>

            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="請輸入您想要占卜的問題..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              sx={{ mb: 2 }}
              helperText={`${question.length}/200 字元`}
            />

            {/* 問題建議 */}
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                問題建議：
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {questionSuggestions.map((suggestion, index) => (
                  <Chip
                    key={index}
                    label={suggestion}
                    size="small"
                    variant="outlined"
                    clickable
                    onClick={() => setQuestion(suggestion)}
                    sx={{
                      '&:hover': {
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderColor: 'error.main',
                      }
                    }}
                  />
                ))}
              </Stack>
            </Box>
          </Box>

          {/* 牌陣選擇 */}
          <Box mb={4}>
            <Typography variant="h6" gutterBottom>
              選擇牌陣
            </Typography>

            <Grid container spacing={2}>
              {spreadOptions.map((spread) => (
                <Grid item xs={12} sm={6} md={3} key={spread.id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      border: selectedSpread === spread.id ? '2px solid' : '1px solid',
                      borderColor: selectedSpread === spread.id ? 'error.main' : 'divider',
                      backgroundColor: selectedSpread === spread.id
                        ? 'rgba(239, 68, 68, 0.1)'
                        : 'transparent',
                      '&:hover': {
                        borderColor: 'error.main',
                        backgroundColor: 'rgba(239, 68, 68, 0.05)',
                        transform: 'translateY(-2px)',
                      }
                    }}
                    onClick={() => handleSpreadSelect(spread)}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" sx={{ mb: 1 }}>
                        {spread.icon}
                      </Typography>
                      <Typography variant="subtitle2" gutterBottom>
                        {spread.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {spread.cards} 張牌
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {spread.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* 洗牌區域 */}
          <Box mb={4} textAlign="center">
            <Typography variant="h6" gutterBottom>
              洗牌準備
            </Typography>

            <motion.div
              animate={isShuffling ? {
                rotate: [0, 5, -5, 5, -5, 0],
                scale: [1, 1.05, 1],
              } : {}}
              transition={{ duration: 0.5, repeat: isShuffling ? Infinity : 0 }}
            >
              <Paper
                elevation={8}
                sx={{
                  p: 3,
                  display: 'inline-block',
                  background: 'linear-gradient(45deg, #7C2D12, #DC2626)',
                  color: 'white',
                  borderRadius: 2,
                  cursor: 'pointer',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #991B1B, #EF4444)',
                  }
                }}
                onClick={handleShuffle}
              >
                <Shuffle sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="body2">
                  {isShuffling ? '正在洗牌...' : '點擊洗牌'}
                </Typography>
              </Paper>
            </motion.div>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {isShuffling
                ? '牌靈正在為您準備最適合的指引...'
                : '專注於您的問題，點擊洗牌以連接牌靈'
              }
            </Typography>
          </Box>

          {/* 當前選擇預覽 */}
          <Box
            sx={{
              p: 3,
              borderRadius: 2,
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              mb: 3
            }}
          >
            <Typography variant="subtitle2" gutterBottom color="error.main">
              占卜設置：
            </Typography>
            <Stack spacing={1}>
              <Typography variant="body2">
                <strong>問題：</strong>{question || '尚未輸入問題'}
              </Typography>
              <Typography variant="body2">
                <strong>牌陣：</strong>
                {spreadOptions.find(s => s.id === selectedSpread)?.name}
                ({cardCount} 張牌)
              </Typography>
              <Typography variant="body2">
                <strong>狀態：</strong>
                {isShuffling ? '洗牌中...' : '準備就緒'}
              </Typography>
            </Stack>
          </Box>

          {/* 開始占卜按鈕 */}
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleStartReading}
            disabled={isLoading || !question.trim() || isShuffling}
            sx={{
              py: 1.5,
              background: 'linear-gradient(45deg, #DC2626, #F87171)',
              '&:hover': {
                background: 'linear-gradient(45deg, #B91C1C, #DC2626)',
              },
              '&:disabled': {
                background: 'rgba(239, 68, 68, 0.3)',
              }
            }}
          >
            {isLoading ? '正在占卜中...' : '開始塔羅占卜'}
          </Button>

          {/* 重要提醒 */}
          <Alert severity="info" sx={{ mt: 3 }}>
            <Typography variant="body2">
              <strong>占卜提醒：</strong>
              塔羅占卜需要您保持專注和開放的心態。請在安靜的環境中進行，
              將注意力集中在您的問題上，相信直覺的指引。
            </Typography>
          </Alert>
        </Paper>

        {/* 使用說明 */}
        <Box mt={3} textAlign="center">
          <Typography variant="caption" color="text.disabled">
            塔羅占卜僅供娛樂參考，請理性看待占卜結果
          </Typography>
        </Box>
      </motion.div>
    </Box>
  );
};

export default TarotCards;