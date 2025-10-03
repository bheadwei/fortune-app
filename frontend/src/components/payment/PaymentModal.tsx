/**
 * 付費模態框組件
 */

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Stack,
  Divider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Alert
} from '@mui/material';
import {
  Close,
  Payment,
  CreditCard,
  AccountBalanceWallet,
  Phone,
  Star,
  CheckCircle
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  analysisType: 'face' | 'ziwei' | 'tarot';
  onPaymentSuccess: (paymentData: any) => void;
}

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  processingTime: string;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  open,
  onClose,
  analysisType,
  onPaymentSuccess
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [step, setStep] = useState<'select' | 'form' | 'processing' | 'success'>('select');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 支付方式配置
  const paymentMethods: PaymentMethod[] = [
    {
      id: 'credit_card',
      name: '信用卡付款',
      icon: <CreditCard />,
      description: '支援 Visa、MasterCard、JCB',
      processingTime: '即時到帳'
    },
    {
      id: 'line_pay',
      name: 'LINE Pay',
      icon: <Phone />,
      description: '使用 LINE Pay 快速付款',
      processingTime: '即時到帳'
    },
    {
      id: 'apple_pay',
      name: 'Apple Pay',
      icon: <AccountBalanceWallet />,
      description: '安全便捷的 Apple Pay',
      processingTime: '即時到帳'
    }
  ];

  // 分析類型對應的價格和標題
  const analysisConfig = {
    face: { title: '面相分析', price: 199, description: 'AI 深度面相解讀 + 運勢分析' },
    ziwei: { title: '紫微斗數', price: 299, description: '專業命盤排列 + 流年運勢' },
    tarot: { title: '塔羅占卜', price: 149, description: '神秘塔羅指引 + 能量解讀' }
  };

  const currentAnalysis = analysisConfig[analysisType];

  // 處理支付方式選擇
  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    setStep('form');
  };

  // 處理支付提交
  const handlePaymentSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      // 模擬支付處理
      setStep('processing');
      await new Promise(resolve => setTimeout(resolve, 3000));

      // 模擬成功
      setStep('success');

      // 延遲後調用成功回調
      setTimeout(() => {
        onPaymentSuccess({
          payment_id: `pay_${Date.now()}`,
          analysis_type: analysisType,
          amount: currentAnalysis.price,
          method: selectedMethod
        });
      }, 2000);

    } catch (error) {
      setError('支付處理失敗，請稍後重試');
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  // 重置狀態
  const handleClose = () => {
    setStep('select');
    setSelectedMethod('');
    setError(null);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          background: 'rgba(30, 27, 75, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(139, 92, 246, 0.3)',
        }
      }}
    >
      <DialogTitle sx={{ pb: 2 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <Payment color="primary" />
            <Typography variant="h6">付費解鎖</Typography>
          </Box>
          <IconButton onClick={handleClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3 }}>
        <AnimatePresence mode="wait">
          {/* 步驟1: 選擇支付方式 */}
          {step === 'select' && (
            <motion.div
              key="select"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {/* 商品信息 */}
              <Card sx={{ mb: 3, background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" color="primary.main">
                      {currentAnalysis.title}
                    </Typography>
                    <Typography variant="h5" color="primary.main" fontWeight="bold">
                      NT$ {currentAnalysis.price}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {currentAnalysis.description}
                  </Typography>
                  <Stack direction="row" spacing={1} mt={2}>
                    <Chip label="AI 驅動" size="small" color="primary" variant="outlined" />
                    <Chip label="專業解讀" size="small" color="secondary" variant="outlined" />
                    <Chip label="即時生成" size="small" color="success" variant="outlined" />
                  </Stack>
                </CardContent>
              </Card>

              {/* 支付方式選擇 */}
              <Typography variant="h6" gutterBottom>
                選擇支付方式
              </Typography>

              <Grid container spacing={2}>
                {paymentMethods.map((method) => (
                  <Grid item xs={12} key={method.id}>
                    <Card
                      sx={{
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        border: '1px solid',
                        borderColor: 'divider',
                        '&:hover': {
                          borderColor: 'primary.main',
                          backgroundColor: 'rgba(139, 92, 246, 0.1)',
                          transform: 'translateY(-2px)',
                        }
                      }}
                      onClick={() => handleMethodSelect(method.id)}
                    >
                      <CardContent sx={{ p: 2 }}>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Box color="primary.main">
                            {method.icon}
                          </Box>
                          <Box flex={1}>
                            <Typography variant="subtitle1" gutterBottom>
                              {method.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {method.description}
                            </Typography>
                          </Box>
                          <Chip
                            label={method.processingTime}
                            size="small"
                            color="success"
                            variant="outlined"
                          />
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </motion.div>
          )}

          {/* 步驟2: 填寫付款信息 */}
          {step === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Box mb={3}>
                <Typography variant="h6" gutterBottom>
                  付款資訊
                </Typography>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <Typography variant="body2">選擇的支付方式:</Typography>
                  <Chip
                    label={paymentMethods.find(m => m.id === selectedMethod)?.name}
                    size="small"
                    color="primary"
                  />
                </Box>
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              {/* 支付表單 */}
              {selectedMethod === 'credit_card' && (
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="卡號"
                    placeholder="1234 5678 9012 3456"
                    InputProps={{
                      startAdornment: <CreditCard sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        label="有效期限"
                        placeholder="MM/YY"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        label="安全碼"
                        placeholder="123"
                        type="password"
                      />
                    </Grid>
                  </Grid>
                  <TextField
                    fullWidth
                    label="持卡人姓名"
                    placeholder="請輸入持卡人姓名"
                  />
                </Stack>
              )}

              {selectedMethod === 'line_pay' && (
                <Box textAlign="center" py={4}>
                  <Phone sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    LINE Pay 付款
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    點擊確認付款後將跳轉至 LINE Pay 頁面
                  </Typography>
                </Box>
              )}

              {selectedMethod === 'apple_pay' && (
                <Box textAlign="center" py={4}>
                  <AccountBalanceWallet sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Apple Pay 付款
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    請確認您的設備支援 Apple Pay
                  </Typography>
                </Box>
              )}

              <Divider sx={{ my: 3 }} />

              {/* 價格摘要 */}
              <Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2">{currentAnalysis.title}</Typography>
                  <Typography variant="body2">NT$ {currentAnalysis.price}</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2">手續費</Typography>
                  <Typography variant="body2">NT$ 0</Typography>
                </Box>
                <Divider sx={{ my: 1 }} />
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="h6">總計</Typography>
                  <Typography variant="h6" color="primary.main">
                    NT$ {currentAnalysis.price}
                  </Typography>
                </Box>
              </Box>
            </motion.div>
          )}

          {/* 步驟3: 處理中 */}
          {step === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Box textAlign="center" py={4}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Payment sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                </motion.div>
                <Typography variant="h6" gutterBottom>
                  正在處理付款...
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  請稍候，不要關閉此視窗
                </Typography>
              </Box>
            </motion.div>
          )}

          {/* 步驟4: 成功 */}
          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <Box textAlign="center" py={4}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                >
                  <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
                </motion.div>
                <Typography variant="h5" gutterBottom color="success.main">
                  付款成功！
                </Typography>
                <Typography variant="body1" gutterBottom>
                  感謝您的付款，正在為您生成分析結果
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  頁面將自動跳轉...
                </Typography>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        {step === 'select' && (
          <Button onClick={handleClose} variant="outlined">
            取消
          </Button>
        )}

        {step === 'form' && (
          <>
            <Button onClick={() => setStep('select')} variant="outlined">
              返回
            </Button>
            <Button
              onClick={handlePaymentSubmit}
              variant="contained"
              disabled={loading}
              startIcon={<Payment />}
            >
              確認付款 NT$ {currentAnalysis.price}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default PaymentModal;