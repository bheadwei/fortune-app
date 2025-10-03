/**
 * 結果頁面 - 顯示分析結果
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  CircularProgress,
  Alert,
  Button,
  Fab,
  Stack
} from '@mui/material';
import { motion } from 'framer-motion';
import { ArrowBack, Share, Download } from '@mui/icons-material';
import { animations } from '@/styles/theme';

// 導入結果組件
import FaceAnalysisResult from '@/components/results/FaceAnalysisResult';
import ZiweiAnalysisResult from '@/components/results/ZiweiAnalysisResult';
import TarotAnalysisResult from '@/components/results/TarotAnalysisResult';

interface AnalysisResult {
  analysis_id: string;
  analysis_type: 'face' | 'ziwei' | 'tarot';
  result_data: any;
  created_at: string;
}

const ResultPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  // 將後端面相分析結果轉為 FaceAnalysisResult 需要的資料結構
  const adaptFaceData = (raw: any) => {
    const root = raw || {};
    const analysis = root.analysis || root.result || root; // 後端可能包在 result.analysis

    // 嘗試從 analysis_text 萃取結構化 JSON 並合併
    const extractJsonFromText = (text: string | undefined) => {
      if (!text) return { obj: null as any, preface: '' };
      const rawText = String(text);
      const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/i;
      const fenceMatch = rawText.match(fenceRegex);
      const preface = fenceMatch ? rawText.slice(0, fenceMatch.index).trim() : '';
      const tryParse = (s?: string | null) => {
        if (!s) return null;
        try {
          return JSON.parse(s.trim());
        } catch {
          return null;
        }
      };
      let obj = fenceMatch ? tryParse(fenceMatch[1]) : null;
      if (!obj) {
        const first = rawText.indexOf('{');
        const last = rawText.lastIndexOf('}');
        if (first !== -1 && last > first) {
          obj = tryParse(rawText.slice(first, last + 1));
        }
      }
      return { obj, preface };
    };

    const { obj: embeddedJson } = extractJsonFromText(analysis.analysis_text || analysis.raw_response);
    const merged = embeddedJson ? { ...analysis, ...embeddedJson } : analysis;

    const facial = merged.facial_features || {};
    const scores = merged.personality_scores || {};
    const prediction = merged.fortune_prediction || {};
    const lifeAdvice = (merged.life_advice || {}) as any;

    const avg = (arr: number[]) => {
      const v = arr.filter((n) => typeof n === 'number');
      if (!v.length) return 75;
      return Math.round(v.reduce((a, b) => a + b, 0) / v.length);
    };

    const featureText = (key: string, fallback: string) =>
      (typeof facial[key] === 'string' && facial[key]) || fallback;

    const overallScore = avg(Object.values(scores) as number[]);

    return {
      overall_score: overallScore,
      features: {
        眉毛: { score: scores.communication ?? 75, description: featureText('overall', '眉形端正、眉色清潤，心思細膩且人緣佳。') },
        眼睛: { score: scores.communication ?? 80, description: featureText('eyes', '眼神清澈有神，性格正直坦率。') },
        鼻子: { score: scores.wealth_potential ?? 78, description: featureText('nose', '鼻樑端正有勢，財運穩健可期。') },
        嘴巴: { score: scores.relationship ?? 76, description: featureText('mouth', '嘴角上揚，善於表達，人緣良好。') },
        臉型: { score: overallScore, description: featureText('overall', '五官協調，精神飽滿，運勢均衡。') },
      },
      fortune_aspects: {
        事業運: scores.leadership ?? overallScore,
        財運: scores.wealth_potential ?? overallScore,
        感情運: scores.relationship ?? overallScore,
        健康運: 70,
      },
      personality_traits: Object.keys(scores).length
        ? Object.entries(scores)
            .sort((a: any, b: any) => (b[1] as number) - (a[1] as number))
            .slice(0, 5)
            .map(([k]) =>
              ({ leadership: '領導能力', creativity: '創造力', communication: '溝通能力', wealth_potential: '財運潛力', relationship: '人際關係' } as any)[k] || k,
            )
        : ['穩重', '樂觀', '善溝通'],
      suggestions: Array.isArray(lifeAdvice?.career_direction)
        ? (lifeAdvice.career_direction as string[])
        : [lifeAdvice?.development_suggestions || '保持學習精進，穩中求進。', lifeAdvice?.precautions || '作息規律，注意身心平衡。'],
      analysis_text:
        (embeddedJson ? JSON.stringify(embeddedJson, null, 2) : null) ||
        merged.raw_response ||
        prediction.overall ||
        [prediction.career, prediction.wealth, prediction.relationship, prediction.health]
          .filter(Boolean)
          .join('\n\n') ||
        (merged.preview || '綜合評估您的面相，整體運勢良好，事業與人際皆具發展潛力。'),
    };
  };

  useEffect(() => {
    const fetchResult = async () => {
      if (!id) {
        setError('無效的分析 ID');
        setLoading(false);
        return;
      }

      try {
        // 先檢查是否為臨時結果（從 sessionStorage）
        const tempResult = sessionStorage.getItem(`temp_result_${id}`);
        if (tempResult) {
          const parsedResult = JSON.parse(tempResult);
          setResult({
            analysis_id: id,
            analysis_type: parsedResult.analysis_type,
            result_data: parsedResult,
            created_at: new Date().toISOString()
          });
          setLoading(false);
          return;
        }

        // 從 API 獲取結果
        const response = await fetch(`/api/analysis/result/${id}`);
        if (!response.ok) {
          throw new Error('無法獲取分析結果');
        }

        const data = await response.json();
        // 後端回傳格式整形為前端組件所需
        const normalized: AnalysisResult = {
          analysis_id: String(data.analysis_id ?? data.id ?? ''),
          analysis_type: (data.type === 'face_analysis' ? 'face'
            : data.type === 'ziwei_analysis' ? 'ziwei'
            : data.type === 'tarot_reading' ? 'tarot' : data.type) as any,
          result_data: data.result ?? data.result_data ?? data,
          created_at: data.created_at ?? new Date().toISOString()
        };
        setResult(normalized);
      } catch (error) {
        console.error('Error fetching result:', error);
        setError(error instanceof Error ? error.message : '獲取結果時發生錯誤');
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [id]);

  // 處理分享
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '我的算命結果',
          text: '來看看我的專業算命分析結果！',
          url: window.location.href,
        });
      } catch (error) {
        console.log('分享失敗:', error);
      }
    } else {
      // 複製鏈接到剪貼板
      navigator.clipboard.writeText(window.location.href);
      // 這裡可以添加一個提示
    }
  };

  // 處理下載
  const handleDownload = () => {
    if (!result) return;

    const dataStr = JSON.stringify(result, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = `fortune_result_${id}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // 渲染對應的結果組件
  const renderResultComponent = () => {
    if (!result) return null;

    switch (result.analysis_type) {
      case 'face':
        return <FaceAnalysisResult data={adaptFaceData(result.result_data)} />;
      case 'ziwei':
        return <ZiweiAnalysisResult data={result.result_data} />;
      case 'tarot':
        return <TarotAnalysisResult data={result.result_data} />;
      default:
        return (
          <Alert severity="error">
            未知的分析類型: {result.analysis_type}
          </Alert>
        );
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <motion.div {...animations.fadeIn}>
          <Box textAlign="center">
            <CircularProgress size={60} sx={{ mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              正在加載您的分析結果...
            </Typography>
          </Box>
        </motion.div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <motion.div {...animations.fadeIn}>
          <Box textAlign="center">
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
            <Button
              variant="contained"
              onClick={() => navigate('/')}
              startIcon={<ArrowBack />}
            >
              返回首頁
            </Button>
          </Box>
        </motion.div>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div {...animations.fadeIn}>
        {/* 操作按鈕 */}
        <Box sx={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000 }}>
          <Stack direction="column" spacing={2}>
            <Fab
              color="primary"
              size="small"
              onClick={() => navigate(-1)}
              title="返回"
            >
              <ArrowBack />
            </Fab>
            <Fab
              color="secondary"
              size="small"
              onClick={handleShare}
              title="分享"
            >
              <Share />
            </Fab>
            <Fab
              color="success"
              size="small"
              onClick={handleDownload}
              title="下載"
            >
              <Download />
            </Fab>
          </Stack>
        </Box>

        {/* 結果內容 */}
        {renderResultComponent()}

        {/* 免責聲明 */}
        <Box mt={6} textAlign="center">
          <Paper
            elevation={4}
            sx={{
              p: 3,
              background: 'rgba(30, 27, 75, 0.5)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
              免責聲明
            </Typography>
            <Typography variant="body2" color="text.secondary">
              本分析結果僅供娛樂參考，不構成任何專業建議。
              請理性看待占卜結果，重要決定請謹慎考慮。
            </Typography>
          </Paper>
        </Box>
      </motion.div>
    </Container>
  );
};

export default ResultPage;