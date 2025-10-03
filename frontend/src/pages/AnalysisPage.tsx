/**
 * 分析頁面 - 根據類型顯示不同的分析界面
 */

import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Container, Alert, Snackbar } from '@mui/material';
import { motion } from 'framer-motion';

import FaceUploader from '@/components/analysis/FaceUploader';
import ZiweiForm from '@/components/analysis/ZiweiForm';
import TarotCards from '@/components/analysis/TarotCards';
import ProgressBar from '@/components/common/ProgressBar';
import PaymentModal from '@/components/payment/PaymentModal';
import { animations } from '@/styles/theme';

interface AnalysisPageProps {
  type?: 'face' | 'ziwei' | 'tarot';
}

const AnalysisPage: React.FC<AnalysisPageProps> = ({ type: propType }) => {
  const { type: paramType } = useParams<{ type: string }>();
  const navigate = useNavigate();

  const analysisType = propType || paramType as ('face' | 'ziwei' | 'tarot');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [pendingAnalysisData, setPendingAnalysisData] = useState<any>(null);

  // 處理分析完成
  const handleAnalysisComplete = (result: any) => {
    console.log('Analysis result:', result);

    // 導航到結果頁面
    if (result.analysis_id) {
      navigate(`/result/${result.analysis_id}`);
    } else {
      // 如果沒有 analysis_id，使用臨時 ID
      const tempId = Date.now().toString();
      sessionStorage.setItem(`temp_result_${tempId}`, JSON.stringify(result));
      navigate(`/result/${tempId}`);
    }
  };

  // 處理面相分析開始 - 先顯示付費模態框
  const handleFaceAnalysisStart = async (result: any) => {
    setPendingAnalysisData(result);
    setShowPayment(true);
  };

  // 實際執行面相分析
  const executeAnalysis = async (analysisData: any) => {
    setIsAnalyzing(true);
    setProgress(0);
    setProgressMessage('正在處理您的面相分析...');

    try {
      // 模擬分析過程
      for (let i = 0; i <= 100; i += 10) {
        setProgress(i);
        if (i === 30) setProgressMessage('正在上傳圖片...');
        if (i === 60) setProgressMessage('AI 正在分析面相特徵...');
        if (i === 90) setProgressMessage('正在生成分析報告...');
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      handleAnalysisComplete(analysisData);
    } catch (error) {
      setError('面相分析過程中發生錯誤');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 處理紫微斗數開始 - 先顯示付費模態框
  const handleZiweiAnalysisStart = async (data: any) => {
    setPendingAnalysisData(data);
    setShowPayment(true);
  };

  // 處理塔羅占卜開始 - 先顯示付費模態框
  const handleTarotReadingStart = async (data: any) => {
    setPendingAnalysisData(data);
    setShowPayment(true);
  };

  // 處理錯誤
  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setIsAnalyzing(false);
  };

  // 清除錯誤
  const handleCloseError = () => {
    setError(null);
  };

  // 處理付款成功
  const handlePaymentSuccess = async (paymentData: any) => {
    setShowPayment(false);

    // 根據分析類型執行相應的分析
    if (analysisType === 'face') {
      await executeAnalysis(pendingAnalysisData);
    } else if (analysisType === 'ziwei') {
      await executeZiweiAnalysis(pendingAnalysisData);
    } else if (analysisType === 'tarot') {
      await executeTarotReading(pendingAnalysisData);
    }
  };

  // 執行紫微斗數分析
  const executeZiweiAnalysis = async (data: any) => {
    setIsAnalyzing(true);
    setProgress(0);
    setProgressMessage('正在進行紫微斗數排盤...');

    try {
      // 發送 API 請求
      const response = await fetch('/api/analysis/ziwei-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error('紫微斗數分析失敗');
      }

      const result = await response.json();

      // 模擬處理進度
      for (let i = 0; i <= 100; i += 20) {
        setProgress(i);
        if (i === 20) setProgressMessage('正在計算生辰八字...');
        if (i === 40) setProgressMessage('正在排列十二宮位...');
        if (i === 60) setProgressMessage('正在分析主星副星...');
        if (i === 80) setProgressMessage('正在生成命盤解讀...');
        await new Promise(resolve => setTimeout(resolve, 400));
      }

      handleAnalysisComplete(result);
    } catch (error) {
      setError(error instanceof Error ? error.message : '紫微斗數分析失敗');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 執行塔羅占卜
  const executeTarotReading = async (data: any) => {
    setIsAnalyzing(true);
    setProgress(0);
    setProgressMessage('正在進行塔羅占卜...');

    try {
      // 發送 API 請求
      const response = await fetch('/api/analysis/tarot-reading', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error('塔羅占卜失敗');
      }

      const result = await response.json();

      // 模擬占卜過程
      for (let i = 0; i <= 100; i += 15) {
        setProgress(i);
        if (i === 15) setProgressMessage('牌靈正在選擇適合的牌...');
        if (i === 30) setProgressMessage('正在抽取塔羅牌...');
        if (i === 60) setProgressMessage('正在解讀牌義...');
        if (i === 85) setProgressMessage('正在生成占卜指引...');
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      handleAnalysisComplete(result);
    } catch (error) {
      setError(error instanceof Error ? error.message : '塔羅占卜失敗');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 渲染對應的分析組件
  const renderAnalysisComponent = () => {
    if (isAnalyzing) {
      return (
        <ProgressBar
          progress={progress}
          message={progressMessage}
          showPercentage={true}
          variant="determinate"
        />
      );
    }

    switch (analysisType) {
      case 'face':
        return (
          <FaceUploader
            onAnalysisComplete={handleFaceAnalysisStart}
            onError={handleError}
          />
        );

      case 'ziwei':
        return (
          <ZiweiForm
            onAnalysisStart={handleZiweiAnalysisStart}
            onError={handleError}
            isLoading={isAnalyzing}
          />
        );

      case 'tarot':
        return (
          <TarotCards
            onReadingStart={handleTarotReadingStart}
            onError={handleError}
            isLoading={isAnalyzing}
          />
        );

      default:
        return (
          <Alert severity="error">
            未知的分析類型: {analysisType}
          </Alert>
        );
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div {...animations.fadeIn}>
        {renderAnalysisComponent()}
      </motion.div>

      {/* 錯誤提示 */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseError}
          severity="error"
          variant="filled"
          sx={{ width: '100%' }}
        >
          {error}
        </Alert>
      </Snackbar>

      {/* 付款模態框 */}
      {analysisType && (
        <PaymentModal
          open={showPayment}
          onClose={() => setShowPayment(false)}
          analysisType={analysisType}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </Container>
  );
};

export default AnalysisPage;