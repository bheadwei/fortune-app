/**
 * Fortune App - 面相算命系統主應用程式
 * 作者: bheadwei
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import { darkTheme } from '@/styles/theme';
import { AuthProvider } from '@/hooks/useAuth';
import Layout from '@/components/layout/Layout';
import HomePage from '@/pages/HomePage';
import AnalysisPage from '@/pages/AnalysisPage';
import ResultPage from '@/pages/ResultPage';
import PricingPage from '@/pages/PricingPage';
import TestResultsPage from '@/pages/TestResultsPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';

// 創建 React Query 客戶端
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 分鐘
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={darkTheme}>
        <CssBaseline />
        <AuthProvider>
          <Router>
            <Layout>
              <Routes>
                {/* 首頁 - 選擇算命類型 */}
                <Route path="/" element={<HomePage />} />

                {/* 認證頁面 */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* 價格頁面 */}
                <Route path="/pricing" element={<PricingPage />} />

                {/* 分析流程頁面 */}
                <Route path="/analysis/face" element={<AnalysisPage type="face" />} />
                <Route path="/analysis/ziwei" element={<AnalysisPage type="ziwei" />} />
                <Route path="/analysis/tarot" element={<AnalysisPage type="tarot" />} />

                {/* 結果頁面 */}
                <Route path="/result/:analysisId" element={<ResultPage />} />

                {/* 測試頁面 (開發用) */}
                <Route path="/test-results" element={<TestResultsPage />} />

                {/* 404 頁面 */}
                <Route path="*" element={
                  <div style={{
                    textAlign: 'center',
                    padding: '50px',
                    color: '#fff'
                  }}>
                    <h2>頁面不存在</h2>
                    <p>請回到首頁重新開始</p>
                  </div>
                } />
              </Routes>
            </Layout>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;