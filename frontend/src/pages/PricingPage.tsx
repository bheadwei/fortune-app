/**
 * 價格頁面
 */

import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Chip,
  Stack,
  Alert
} from '@mui/material';
import { motion } from 'framer-motion';
import { Star, TrendingUp, LocalOffer } from '@mui/icons-material';

import PricingCard from '@/components/payment/PricingCard';
import PaymentModal from '@/components/payment/PaymentModal';
import { animations } from '@/styles/theme';

interface PricingPlan {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  description: string;
  features: string[];
  popular?: boolean;
  analysisType: 'face' | 'ziwei' | 'tarot';
}

const PricingPage: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  // 價格方案配置
  const pricingPlans: PricingPlan[] = [
    {
      id: 'face',
      title: '面相分析',
      price: 199,
      originalPrice: 299,
      description: 'AI 深度面相解讀，揭示您的性格特質與運勢走向',
      features: [
        '五官精準分析',
        '性格特質解讀',
        '四大運勢評估',
        '個人化建議指引',
        '高清面相報告',
        '專業圖表展示'
      ],
      popular: true,
      analysisType: 'face'
    },
    {
      id: 'ziwei',
      title: '紫微斗數',
      price: 299,
      originalPrice: 399,
      description: '傳統命理學精髓，專業命盤排列與深度解讀',
      features: [
        '精準命盤排列',
        '十二宮位分析',
        '主星副星解讀',
        '大運流年預測',
        '性格命運分析',
        '開運建議指引'
      ],
      analysisType: 'ziwei'
    },
    {
      id: 'tarot',
      title: '塔羅占卜',
      price: 149,
      originalPrice: 199,
      description: '神秘塔羅牌陣，為您指引人生方向與答案',
      features: [
        '多種牌陣選擇',
        '專業牌義解讀',
        '能量狀態分析',
        '未來趨勢預測',
        '問題針對解答',
        '心靈指引建議'
      ],
      analysisType: 'tarot'
    }
  ];

  // 處理方案選擇
  const handlePlanSelect = (plan: PricingPlan) => {
    setSelectedPlan(plan);
    setPaymentModalOpen(true);
  };

  // 處理付款成功
  const handlePaymentSuccess = (paymentData: any) => {
    setPaymentModalOpen(false);
    // 這裡可以導航到對應的分析頁面
    console.log('Payment successful:', paymentData);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div {...animations.fadeIn}>
        {/* 標題區域 */}
        <Box textAlign="center" mb={6}>
          <Typography variant="h2" gutterBottom>
            選擇您的命運解讀
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            專業 AI 算命服務，為您揭示人生奧秘
          </Typography>

          {/* 優惠標籤 */}
          <Stack direction="row" spacing={1} justifyContent="center" mt={3}>
            <Chip
              icon={<LocalOffer />}
              label="限時優惠"
              color="error"
              variant="filled"
            />
            <Chip
              icon={<Star />}
              label="專業準確"
              color="primary"
              variant="outlined"
            />
            <Chip
              icon={<TrendingUp />}
              label="即時生成"
              color="success"
              variant="outlined"
            />
          </Stack>
        </Box>

        {/* 價格卡片 */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          {pricingPlans.map((plan, index) => (
            <Grid item xs={12} md={4} key={plan.id}>
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
              >
                <PricingCard
                  title={plan.title}
                  price={plan.price}
                  originalPrice={plan.originalPrice}
                  description={plan.description}
                  features={plan.features}
                  popular={plan.popular}
                  onSelect={() => handlePlanSelect(plan)}
                />
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* 特色說明 */}
        <Paper
          elevation={8}
          sx={{
            p: 4,
            background: 'rgba(30, 27, 75, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            mb: 4
          }}
        >
          <Typography variant="h5" gutterBottom textAlign="center">
            為什麼選擇我們？
          </Typography>

          <Grid container spacing={3} mt={2}>
            <Grid item xs={12} md={4}>
              <Box textAlign="center">
                <Star sx={{ fontSize: 50, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  AI 技術驅動
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  結合傳統命理學與現代 AI 技術，提供更精準的分析結果
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box textAlign="center">
                <TrendingUp sx={{ fontSize: 50, color: 'success.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  即時生成報告
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  無需等待，付款後立即獲得詳細的個人化分析報告
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box textAlign="center">
                <LocalOffer sx={{ fontSize: 50, color: 'warning.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  超值優惠價格
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  限時優惠價格，享受專業算命師級別的服務品質
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* 免責聲明 */}
        <Alert severity="info" sx={{ mt: 4 }}>
          <Typography variant="body2">
            <strong>服務說明：</strong>
            本服務基於傳統命理學原理結合現代 AI 技術，分析結果僅供娛樂參考，
            不構成任何專業建議。重要決定請謹慎考慮多方因素。
          </Typography>
        </Alert>

        {/* 付款模態框 */}
        {selectedPlan && (
          <PaymentModal
            open={paymentModalOpen}
            onClose={() => setPaymentModalOpen(false)}
            analysisType={selectedPlan.analysisType}
            onPaymentSuccess={handlePaymentSuccess}
          />
        )}
      </motion.div>
    </Container>
  );
};

export default PricingPage;