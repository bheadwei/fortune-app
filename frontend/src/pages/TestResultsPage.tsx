/**
 * 測試結果頁面 - 用於預覽所有結果組件
 */

import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Tabs,
  Tab,
  Paper
} from '@mui/material';
import { motion } from 'framer-motion';
import { Face, Star, Casino } from '@mui/icons-material';

// 導入結果組件
import FaceAnalysisResult from '@/components/results/FaceAnalysisResult';
import ZiweiAnalysisResult from '@/components/results/ZiweiAnalysisResult';
import TarotAnalysisResult from '@/components/results/TarotAnalysisResult';

// 導入模擬數據
import { mockFaceAnalysisData, mockZiweiAnalysisData, mockTarotAnalysisData } from '@/utils/mockData';
import { animations } from '@/styles/theme';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`result-tabpanel-${index}`}
      aria-labelledby={`result-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const TestResultsPage: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div {...animations.fadeIn}>
        {/* 標題 */}
        <Box textAlign="center" mb={4}>
          <Typography variant="h3" gutterBottom>
            結果展示測試
          </Typography>
          <Typography variant="h6" color="text.secondary">
            預覽所有分析結果組件
          </Typography>
        </Box>

        {/* 標籤頁 */}
        <Paper
          elevation={8}
          sx={{
            background: 'rgba(30, 27, 75, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }}
        >
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={selectedTab}
              onChange={handleTabChange}
              centered
              sx={{
                '& .MuiTab-root': {
                  minWidth: 120,
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 500,
                },
                '& .Mui-selected': {
                  color: 'primary.main',
                },
                '& .MuiTabs-indicator': {
                  backgroundColor: 'primary.main',
                  height: 3,
                },
              }}
            >
              <Tab
                icon={<Face />}
                label="面相分析"
                sx={{ gap: 1 }}
              />
              <Tab
                icon={<Star />}
                label="紫微斗數"
                sx={{ gap: 1 }}
              />
              <Tab
                icon={<Casino />}
                label="塔羅占卜"
                sx={{ gap: 1 }}
              />
            </Tabs>
          </Box>

          {/* 內容區域 */}
          <Box sx={{ p: 2 }}>
            <TabPanel value={selectedTab} index={0}>
              <FaceAnalysisResult data={mockFaceAnalysisData} />
            </TabPanel>

            <TabPanel value={selectedTab} index={1}>
              <ZiweiAnalysisResult data={mockZiweiAnalysisData} />
            </TabPanel>

            <TabPanel value={selectedTab} index={2}>
              <TarotAnalysisResult data={mockTarotAnalysisData} />
            </TabPanel>
          </Box>
        </Paper>

        {/* 說明 */}
        <Box mt={4} textAlign="center">
          <Typography variant="body2" color="text.secondary">
            此頁面僅用於開發測試，展示所有結果組件的樣式和功能
          </Typography>
        </Box>
      </motion.div>
    </Container>
  );
};

export default TestResultsPage;