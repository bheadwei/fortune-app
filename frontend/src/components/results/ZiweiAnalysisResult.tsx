/**
 * 紫微斗數分析結果組件
 */

import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Stack,
  Divider,
  Avatar
} from '@mui/material';
import {
  Star,
  AutoAwesome,
  Schedule,
  Place,
  Psychology,
  TrendingUp,
  Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface ZiweiAnalysisData {
  basic_info: {
    birth_year: number;
    birth_month: number;
    birth_day: number;
    birth_hour: number;
    gender: string;
    lunar_date: string;
    zodiac: string;
  };
  main_stars: {
    命宮: string[];
    財帛宮: string[];
    遷移宮: string[];
    官祿宮: string[];
    田宅宮: string[];
    福德宮: string[];
  };
  life_aspects: {
    性格特質: number;
    事業運勢: number;
    財富運勢: number;
    感情運勢: number;
    健康運勢: number;
    人際關係: number;
  };
  fortune_timeline: {
    age: number;
    fortune: number;
    description: string;
  }[];
  analysis_text: string;
  suggestions: string[];
  warnings: string[];
}

interface ZiweiAnalysisResultProps {
  data: ZiweiAnalysisData;
}

const ZiweiAnalysisResult: React.FC<ZiweiAnalysisResultProps> = ({ data }) => {
  // 準備圓餅圖數據
  const pieData = Object.entries(data.life_aspects).map(([aspect, score]) => ({
    name: aspect,
    value: score
  }));

  // 顏色配置
  const COLORS = ['#8B5CF6', '#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#F97316'];

  return (
    <Box>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* 標題區域 */}
        <Box textAlign="center" mb={4}>
          <Star sx={{ fontSize: 80, color: 'secondary.main', mb: 2 }} />
          <Typography variant="h3" gutterBottom>
            紫微斗數命盤
          </Typography>
          <Typography variant="h6" color="text.secondary">
            古法排盤 • 現代解讀
          </Typography>
        </Box>

        {/* 基本資訊卡片 */}
        <Paper
          elevation={12}
          sx={{
            p: 4,
            mb: 4,
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(139, 92, 246, 0.1))',
            border: '1px solid rgba(245, 158, 11, 0.3)',
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3} textAlign="center">
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  background: 'linear-gradient(45deg, #F59E0B, #8B5CF6)',
                  fontSize: '2rem',
                  mx: 'auto',
                  mb: 2
                }}
              >
                {data.basic_info.zodiac}
              </Avatar>
              <Typography variant="h6">{data.basic_info.zodiac}年生</Typography>
            </Grid>

            <Grid item xs={12} md={9}>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Box textAlign="center">
                    <Schedule sx={{ color: 'secondary.main', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">出生時間</Typography>
                    <Typography variant="body1">
                      {data.basic_info.birth_year}年{data.basic_info.birth_month}月{data.basic_info.birth_day}日
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box textAlign="center">
                    <AutoAwesome sx={{ color: 'secondary.main', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">農曆日期</Typography>
                    <Typography variant="body1">{data.basic_info.lunar_date}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box textAlign="center">
                    <Place sx={{ color: 'secondary.main', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">性別</Typography>
                    <Typography variant="body1">
                      {data.basic_info.gender === 'male' ? '男性' : '女性'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box textAlign="center">
                    <Psychology sx={{ color: 'secondary.main', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">時辰</Typography>
                    <Typography variant="body1">{data.basic_info.birth_hour}時</Typography>
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Paper>

        <Grid container spacing={4}>
          {/* 主星分佈 */}
          <Grid item xs={12} md={8}>
            <Paper
              elevation={8}
              sx={{
                p: 3,
                background: 'rgba(30, 27, 75, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(245, 158, 11, 0.2)',
                height: '100%'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Star />
                十二宮主星分佈
              </Typography>

              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: 'secondary.main', fontWeight: 'bold' }}>宮位</TableCell>
                      <TableCell sx={{ color: 'secondary.main', fontWeight: 'bold' }}>主星</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(data.main_stars).map(([palace, stars]) => (
                      <TableRow key={palace} hover>
                        <TableCell sx={{ fontWeight: 'medium' }}>{palace}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                            {stars.map((star, index) => (
                              <Chip
                                key={index}
                                label={star}
                                size="small"
                                variant="outlined"
                                color="secondary"
                                sx={{ fontSize: '0.75rem' }}
                              />
                            ))}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>

          {/* 運勢圓餅圖 */}
          <Grid item xs={12} md={4}>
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
                <TrendingUp />
                運勢分析
              </Typography>

              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={false}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(30, 27, 75, 0.9)',
                        border: '1px solid rgba(139, 92, 246, 0.5)',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>

          {/* 大運走勢 */}
          <Grid item xs={12}>
            <Paper
              elevation={8}
              sx={{
                p: 3,
                background: 'rgba(30, 27, 75, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Schedule />
                大運流年走勢
              </Typography>

              <Box height={300} mb={3}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.fortune_timeline} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(16, 185, 129, 0.3)" />
                    <XAxis dataKey="age" stroke="#10B981" />
                    <YAxis stroke="#10B981" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(30, 27, 75, 0.9)',
                        border: '1px solid rgba(16, 185, 129, 0.5)',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="fortune"
                      stroke="#10B981"
                      strokeWidth={3}
                      dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, fill: '#F59E0B' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>

              <Grid container spacing={2}>
                {data.fortune_timeline.slice(0, 6).map((period, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card
                        sx={{
                          background: 'rgba(16, 185, 129, 0.1)',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                        }}
                      >
                        <CardContent sx={{ p: 2 }}>
                          <Typography variant="subtitle2" color="success.main" gutterBottom>
                            {period.age}歲
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                            {period.description}
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          {/* 開運建議 */}
          <Grid item xs={12} md={6}>
            <Paper
              elevation={8}
              sx={{
                p: 3,
                background: 'rgba(30, 27, 75, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(245, 158, 11, 0.2)',
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AutoAwesome />
                開運建議
              </Typography>

              <Stack spacing={2}>
                {data.suggestions.map((suggestion, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                  >
                    <Box
                      sx={{
                        p: 2,
                        borderLeft: '4px solid',
                        borderColor: 'secondary.main',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        borderRadius: 1
                      }}
                    >
                      <Typography variant="body2">{suggestion}</Typography>
                    </Box>
                  </motion.div>
                ))}
              </Stack>
            </Paper>
          </Grid>

          {/* 注意事項 */}
          <Grid item xs={12} md={6}>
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
                <Warning />
                注意事項
              </Typography>

              <Stack spacing={2}>
                {data.warnings.map((warning, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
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
                ))}
              </Stack>
            </Paper>
          </Grid>

          {/* 詳細分析 */}
          <Grid item xs={12}>
            <Paper
              elevation={8}
              sx={{
                p: 4,
                background: 'rgba(30, 27, 75, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(245, 158, 11, 0.2)',
              }}
            >
              <Typography variant="h6" gutterBottom>
                命盤詳細解讀
              </Typography>
              <Divider sx={{ mb: 3, borderColor: 'secondary.main' }} />
              <Typography variant="body1" sx={{ lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                {data.analysis_text}
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </motion.div>
    </Box>
  );
};

export default ZiweiAnalysisResult;