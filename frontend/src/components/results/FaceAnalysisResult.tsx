/**
 * 面相分析結果組件
 */

import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  Divider,
  Avatar
} from '@mui/material';
import {
  Face,
  Star,
  TrendingUp,
  Psychology,
  FavoriteOutlined,
  WorkOutline,
  AccountBalanceWallet,
  HealthAndSafety
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface FaceAnalysisData {
  overall_score: number;
  features: {
    眉毛: { score: number; description: string };
    眼睛: { score: number; description: string };
    鼻子: { score: number; description: string };
    嘴巴: { score: number; description: string };
    臉型: { score: number; description: string };
  };
  fortune_aspects: {
    事業運: number;
    財運: number;
    感情運: number;
    健康運: number;
  };
  personality_traits: string[];
  suggestions: string[];
  analysis_text: string;
}

interface FaceAnalysisResultProps {
  data: FaceAnalysisData;
}

const FaceAnalysisResult: React.FC<FaceAnalysisResultProps> = ({ data }) => {
  // 準備雷達圖數據
  const radarData = Object.entries(data.fortune_aspects).map(([key, value]) => ({
    aspect: key,
    score: value,
    fullMark: 100
  }));

  // 準備長條圖數據
  const barData = Object.entries(data.features).map(([feature, info]) => ({
    feature,
    score: info.score
  }));

  // 顏色配置
  const COLORS = ['#8B5CF6', '#F59E0B', '#EF4444', '#10B981', '#3B82F6'];
  const aspectIcons = {
    事業運: <WorkOutline />,
    財運: <AccountBalanceWallet />,
    感情運: <FavoriteOutlined />,
    健康運: <HealthAndSafety />
  };

  const renderDetailText = () => {
    if (!data?.analysis_text) {
      return null;
    }

    const raw = String(data.analysis_text);

    // 1) 解析內部任何一段 ```json ... ``` 或 ``` ... ``` 區塊
    const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/i;
    const fenceMatch = raw.match(fenceRegex);
    const preface = fenceMatch ? raw.slice(0, fenceMatch.index).trim() : '';

    const escapeHtml = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const syntaxHighlight = (jsonString: string) => {
      // 極輕量的 JSON 語法上色
      const escaped = escapeHtml(jsonString);
      return escaped
        .replace(/\n/g, '<br/>')
        .replace(/\s/g, '&nbsp;')
        .replace(/(&quot;.*?&quot;)(?=\s*:)/g, '<span style="color:#93C5FD">$1</span>') // key
        .replace(/:&nbsp;(&quot;.*?&quot;)/g, ':&nbsp;<span style="color:#FCA5A5">$1</span>') // string value
        .replace(/:\s*(-?\d+(?:\.\d+)?)/g, ':&nbsp;<span style="color:#FDE68A">$1</span>') // number value
        .replace(/:\s*(true|false|null)/g, ':&nbsp;<span style="color:#86EFAC">$1</span>'); // bool/null
    };

    const tryRenderJson = (jsonText: string | null | undefined) => {
      if (!jsonText) return null;
      const cleanedInner = jsonText.trim();
      try {
        const obj = JSON.parse(cleanedInner);
        const formatted = JSON.stringify(obj, null, 2).replace(/\\n/g, '\n');
        const highlighted = syntaxHighlight(formatted.replace(/\"/g, '"'));
        return (
          <Box
            component="pre"
            sx={{
              p: 2,
              borderRadius: 1,
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(139, 92, 246, 0.25)',
              color: '#E2E8F0',
              overflow: 'auto',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              fontSize: 14,
              lineHeight: 1.6,
              whiteSpace: 'pre'
            }}
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        );
      } catch {
        return null;
      }
    };

    let jsonRendered: React.ReactNode | null = null;
    if (fenceMatch) {
      jsonRendered = tryRenderJson(fenceMatch[1]);
    }

    // 2) 若沒找到 fence 或解析失敗，嘗試擷取第一段大括號 JSON 片段
    if (!jsonRendered) {
      const firstBrace = raw.indexOf('{');
      const lastBrace = raw.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonRendered = tryRenderJson(raw.slice(firstBrace, lastBrace + 1));
      }
    }

    // 3) 一併顯示前言文字（若有）與 JSON / 純文字
    return (
      <>
        {preface && (
          <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.8, whiteSpace: 'pre-line' }}>
            {preface}
          </Typography>
        )}
        {jsonRendered ? (
          jsonRendered
        ) : (
          <Typography variant="body1" sx={{ lineHeight: 1.8, whiteSpace: 'pre-line' }}>
            {raw}
          </Typography>
        )}
      </>
    );
  };

  return (
    <Box>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* 標題區域 */}
        <Box textAlign="center" mb={4}>
          <Face sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
          <Typography variant="h3" gutterBottom>
            面相分析報告
          </Typography>
          <Typography variant="h6" color="text.secondary">
            AI 深度面相解讀
          </Typography>
        </Box>

        {/* 整體評分 */}
        <Paper
          elevation={12}
          sx={{
            p: 4,
            mb: 4,
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(245, 158, 11, 0.1))',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            textAlign: 'center'
          }}
        >
          <Typography variant="h5" gutterBottom>
            整體面相評分
          </Typography>
          <Box position="relative" display="inline-flex" mb={2}>
            <Avatar
              sx={{
                width: 120,
                height: 120,
                background: 'linear-gradient(45deg, #8B5CF6, #F59E0B)',
                fontSize: '2rem',
                fontWeight: 'bold'
              }}
            >
              {data.overall_score}
            </Avatar>
          </Box>
          <Typography variant="body1" color="text.secondary">
            您的面相整體呈現良好的運勢格局
          </Typography>
        </Paper>

        <Grid container spacing={4}>
          {/* 五官分析 */}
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
                <Psychology />
                五官特徵分析
              </Typography>

              <Box height={300} mb={2}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(139, 92, 246, 0.3)" />
                    <XAxis dataKey="feature" stroke="#8B5CF6" />
                    <YAxis stroke="#8B5CF6" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(30, 27, 75, 0.9)',
                        border: '1px solid rgba(139, 92, 246, 0.5)',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Bar dataKey="score" fill="url(#colorGradient)" />
                    <defs>
                      <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.8}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </Box>

              <Stack spacing={2}>
                {Object.entries(data.features).map(([feature, info]) => (
                  <Box key={feature}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2">{feature}</Typography>
                      <Chip
                        label={`${info.score}分`}
                        size="small"
                        color={info.score >= 80 ? 'success' : info.score >= 60 ? 'warning' : 'error'}
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" mb={1}>
                      {info.description}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={info.score}
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        '& .MuiLinearProgress-bar': {
                          background: 'linear-gradient(90deg, #8B5CF6, #F59E0B)',
                        }
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            </Paper>
          </Grid>

          {/* 運勢雷達圖 */}
          <Grid item xs={12} md={6}>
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
                運勢分析
              </Typography>

              <Box height={250} mb={2}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(245, 158, 11, 0.3)" />
                    <PolarAngleAxis dataKey="aspect" tick={{ fill: '#F59E0B', fontSize: 12 }} />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      tick={{ fill: '#F59E0B', fontSize: 10 }}
                    />
                    <Radar
                      name="運勢"
                      dataKey="score"
                      stroke="#F59E0B"
                      fill="rgba(245, 158, 11, 0.3)"
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </Box>

              <Grid container spacing={2}>
                {Object.entries(data.fortune_aspects).map(([aspect, score], index) => (
                  <Grid item xs={6} key={aspect}>
                    <Card
                      sx={{
                        background: 'rgba(245, 158, 11, 0.1)',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                      }}
                    >
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                          {aspectIcons[aspect as keyof typeof aspectIcons]}
                          <Typography variant="subtitle2">{aspect}</Typography>
                        </Box>
                        <Typography variant="h6" color="secondary.main">
                          {score}分
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          {/* 性格特質 */}
          <Grid item xs={12} md={6}>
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
                <TrendingUp />
                性格特質
              </Typography>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {data.personality_traits.map((trait, index) => (
                  <motion.div
                    key={trait}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Chip
                      label={trait}
                      variant="outlined"
                      color="success"
                      sx={{
                        mb: 1,
                        '&:hover': {
                          backgroundColor: 'rgba(16, 185, 129, 0.1)',
                          borderColor: 'success.main',
                        }
                      }}
                    />
                  </motion.div>
                ))}
              </Stack>
            </Paper>
          </Grid>

          {/* 建議與指引 */}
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
                <Star />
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
                        borderColor: 'error.main',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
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

          {/* 詳細分析 */}
          <Grid item xs={12}>
            <Paper
              elevation={8}
              sx={{
                p: 4,
                background: 'rgba(30, 27, 75, 0.9)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(139, 92, 246, 0.2)',
              }}
            >
              <Typography variant="h6" gutterBottom>
                詳細分析報告
              </Typography>
              <Divider sx={{ mb: 3, borderColor: 'primary.main' }} />
              {renderDetailText()}
            </Paper>
          </Grid>
        </Grid>
      </motion.div>
    </Box>
  );
};

export default FaceAnalysisResult;