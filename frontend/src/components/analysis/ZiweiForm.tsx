/**
 * 紫微斗數分析 - 生辰資料輸入組件
 */

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  MenuItem,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  Stack,
  Chip,
  Alert
} from '@mui/material';
import { motion } from 'framer-motion';
import { Star, Schedule, Person } from '@mui/icons-material';
import { animations } from '@/styles/theme';

interface ZiweiFormProps {
  onAnalysisStart: (data: ZiweiData) => void;
  onError: (error: string) => void;
  isLoading?: boolean;
}

interface ZiweiData {
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  birthHour: number;
  gender: 'male' | 'female';
}

const ZiweiForm: React.FC<ZiweiFormProps> = ({
  onAnalysisStart,
  onError,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<ZiweiData>({
    birthYear: new Date().getFullYear() - 25,
    birthMonth: 1,
    birthDay: 1,
    birthHour: 12,
    gender: 'male'
  });

  const [errors, setErrors] = useState<Partial<ZiweiData>>({});

  // 生成年份選項 (1950-2024)
  const yearOptions = Array.from({ length: 75 }, (_, i) => 2024 - i);

  // 生成月份選項
  const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);

  // 生成日期選項 (根據月份動態調整)
  const getDayOptions = (year: number, month: number) => {
    const daysInMonth = new Date(year, month, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  };

  // 時辰對照表
  const hourOptions = [
    { value: 0, label: '子時 (23:00-01:00)', traditional: '子' },
    { value: 1, label: '丑時 (01:00-03:00)', traditional: '丑' },
    { value: 3, label: '寅時 (03:00-05:00)', traditional: '寅' },
    { value: 5, label: '卯時 (05:00-07:00)', traditional: '卯' },
    { value: 7, label: '辰時 (07:00-09:00)', traditional: '辰' },
    { value: 9, label: '巳時 (09:00-11:00)', traditional: '巳' },
    { value: 11, label: '午時 (11:00-13:00)', traditional: '午' },
    { value: 13, label: '未時 (13:00-15:00)', traditional: '未' },
    { value: 15, label: '申時 (15:00-17:00)', traditional: '申' },
    { value: 17, label: '酉時 (17:00-19:00)', traditional: '酉' },
    { value: 19, label: '戌時 (19:00-21:00)', traditional: '戌' },
    { value: 21, label: '亥時 (21:00-23:00)', traditional: '亥' }
  ];

  // 表單驗證
  const validateForm = (): boolean => {
    const newErrors: Partial<ZiweiData> = {};

    // 驗證年份
    if (formData.birthYear < 1900 || formData.birthYear > 2024) {
      newErrors.birthYear = formData.birthYear;
    }

    // 驗證月份
    if (formData.birthMonth < 1 || formData.birthMonth > 12) {
      newErrors.birthMonth = formData.birthMonth;
    }

    // 驗證日期
    const daysInMonth = new Date(formData.birthYear, formData.birthMonth, 0).getDate();
    if (formData.birthDay < 1 || formData.birthDay > daysInMonth) {
      newErrors.birthDay = formData.birthDay;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 處理表單提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      onError('請檢查輸入的日期是否正確');
      return;
    }

    onAnalysisStart(formData);
  };

  // 處理表單數據變化
  const handleChange = (field: keyof ZiweiData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // 清除對應的錯誤
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  // 當年份或月份改變時，調整日期
  React.useEffect(() => {
    const maxDay = new Date(formData.birthYear, formData.birthMonth, 0).getDate();
    if (formData.birthDay > maxDay) {
      handleChange('birthDay', maxDay);
    }
  }, [formData.birthYear, formData.birthMonth]);

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      <motion.div {...animations.fadeIn}>
        {/* 標題區域 */}
        <Box textAlign="center" mb={4}>
          <Star sx={{ fontSize: 60, color: 'secondary.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom>
            紫微斗數排盤
          </Typography>
          <Typography variant="body1" color="text.secondary">
            請提供準確的出生年月日時，為您進行專業的紫微斗數分析
          </Typography>
        </Box>

        <Paper
          elevation={12}
          sx={{
            p: 4,
            background: 'rgba(30, 27, 75, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
          }}
        >
          <form onSubmit={handleSubmit}>
            {/* 生辰資料輸入 */}
            <Grid container spacing={3}>
              {/* 出生年份 */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>出生年份</InputLabel>
                  <Select
                    value={formData.birthYear}
                    label="出生年份"
                    onChange={(e) => handleChange('birthYear', e.target.value)}
                    error={!!errors.birthYear}
                  >
                    {yearOptions.map(year => (
                      <MenuItem key={year} value={year}>
                        {year}年
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* 出生月份 */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>出生月份</InputLabel>
                  <Select
                    value={formData.birthMonth}
                    label="出生月份"
                    onChange={(e) => handleChange('birthMonth', e.target.value)}
                    error={!!errors.birthMonth}
                  >
                    {monthOptions.map(month => (
                      <MenuItem key={month} value={month}>
                        {month}月
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* 出生日期 */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>出生日期</InputLabel>
                  <Select
                    value={formData.birthDay}
                    label="出生日期"
                    onChange={(e) => handleChange('birthDay', e.target.value)}
                    error={!!errors.birthDay}
                  >
                    {getDayOptions(formData.birthYear, formData.birthMonth).map(day => (
                      <MenuItem key={day} value={day}>
                        {day}日
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* 性別 */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>性別</InputLabel>
                  <Select
                    value={formData.gender}
                    label="性別"
                    onChange={(e) => handleChange('gender', e.target.value)}
                  >
                    <MenuItem value="male">
                      <Box display="flex" alignItems="center" gap={1}>
                        <Person />
                        男性
                      </Box>
                    </MenuItem>
                    <MenuItem value="female">
                      <Box display="flex" alignItems="center" gap={1}>
                        <Person />
                        女性
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* 出生時辰 */}
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>出生時辰</InputLabel>
                  <Select
                    value={formData.birthHour}
                    label="出生時辰"
                    onChange={(e) => handleChange('birthHour', e.target.value)}
                  >
                    {hourOptions.map(hour => (
                      <MenuItem key={hour.value} value={hour.value}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Schedule />
                          {hour.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* 重要提示 */}
            <Alert severity="info" sx={{ mt: 3, mb: 3 }}>
              <Typography variant="body2">
                <strong>重要提示：</strong>
                出生時辰對紫微斗數排盤非常重要，請盡量提供準確的出生時間。
                如不確定具體時辰，可選擇最接近的時段。
              </Typography>
            </Alert>

            {/* 當前選擇預覽 */}
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                mb: 3
              }}
            >
              <Typography variant="subtitle2" gutterBottom color="secondary.main">
                您的生辰資料：
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  label={`${formData.birthYear}年`}
                  size="small"
                  color="secondary"
                  variant="outlined"
                />
                <Chip
                  label={`${formData.birthMonth}月${formData.birthDay}日`}
                  size="small"
                  color="secondary"
                  variant="outlined"
                />
                <Chip
                  label={hourOptions.find(h => h.value === formData.birthHour)?.traditional || '未知時'}
                  size="small"
                  color="secondary"
                  variant="outlined"
                />
                <Chip
                  label={formData.gender === 'male' ? '男性' : '女性'}
                  size="small"
                  color="secondary"
                  variant="outlined"
                />
              </Stack>
            </Box>

            {/* 開始排盤按鈕 */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={isLoading}
              sx={{
                py: 1.5,
                background: 'linear-gradient(45deg, #F59E0B, #FBBF24)',
                color: 'black',
                fontWeight: 600,
                '&:hover': {
                  background: 'linear-gradient(45deg, #D97706, #F59E0B)',
                },
                '&:disabled': {
                  background: 'rgba(245, 158, 11, 0.3)',
                }
              }}
            >
              {isLoading ? '正在排盤中...' : '開始紫微斗數排盤'}
            </Button>
          </form>
        </Paper>

        {/* 使用說明 */}
        <Box mt={3} textAlign="center">
          <Typography variant="caption" color="text.disabled">
            紫微斗數為傳統命理學，分析結果僅供參考娛樂
          </Typography>
        </Box>
      </motion.div>
    </Box>
  );
};

export default ZiweiForm;