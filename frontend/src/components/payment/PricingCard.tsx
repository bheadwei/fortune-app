/**
 * 價格卡片組件
 */

import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  CheckCircle,
  Star,
  TrendingUp,
  Speed,
  Security,
  Support
} from '@mui/icons-material';
import { motion } from 'framer-motion';

interface PricingCardProps {
  title: string;
  price: number;
  originalPrice?: number;
  description: string;
  features: string[];
  popular?: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

const PricingCard: React.FC<PricingCardProps> = ({
  title,
  price,
  originalPrice,
  description,
  features,
  popular = false,
  onSelect,
  disabled = false
}) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          background: popular
            ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(245, 158, 11, 0.15))'
            : 'rgba(30, 27, 75, 0.9)',
          backdropFilter: 'blur(20px)',
          border: popular
            ? '2px solid'
            : '1px solid',
          borderColor: popular
            ? 'primary.main'
            : 'rgba(139, 92, 246, 0.2)',
          transition: 'all 0.3s ease',
          '&:hover': {
            borderColor: 'primary.main',
            boxShadow: popular
              ? '0 20px 40px rgba(139, 92, 246, 0.3)'
              : '0 15px 30px rgba(139, 92, 246, 0.2)',
          }
        }}
      >
        {/* 熱門標籤 */}
        {popular && (
          <Box
            sx={{
              position: 'absolute',
              top: -10,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 1
            }}
          >
            <Chip
              label="最受歡迎"
              color="primary"
              size="small"
              icon={<Star />}
              sx={{
                fontWeight: 'bold',
                px: 2,
                background: 'linear-gradient(45deg, #8B5CF6, #F59E0B)',
                color: 'white',
                '& .MuiChip-icon': {
                  color: 'white'
                }
              }}
            />
          </Box>
        )}

        <CardContent sx={{ flexGrow: 1, p: 3, pt: popular ? 4 : 3 }}>
          {/* 標題 */}
          <Typography
            variant="h5"
            component="h3"
            gutterBottom
            textAlign="center"
            color={popular ? 'primary.main' : 'text.primary'}
            fontWeight="bold"
          >
            {title}
          </Typography>

          {/* 價格 */}
          <Box textAlign="center" mb={2}>
            <Box display="flex" alignItems="baseline" justifyContent="center" gap={1}>
              <Typography
                variant="h3"
                component="span"
                color="primary.main"
                fontWeight="bold"
              >
                NT$ {price}
              </Typography>
              {originalPrice && (
                <Typography
                  variant="h6"
                  component="span"
                  color="text.secondary"
                  sx={{ textDecoration: 'line-through' }}
                >
                  NT$ {originalPrice}
                </Typography>
              )}
            </Box>
            {originalPrice && (
              <Chip
                label={`省 NT$ ${originalPrice - price}`}
                size="small"
                color="success"
                variant="outlined"
                sx={{ mt: 1 }}
              />
            )}
          </Box>

          {/* 描述 */}
          <Typography
            variant="body1"
            color="text.secondary"
            textAlign="center"
            gutterBottom
            sx={{ mb: 3 }}
          >
            {description}
          </Typography>

          <Divider sx={{ mb: 2 }} />

          {/* 功能列表 */}
          <List dense sx={{ py: 0 }}>
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <CheckCircle
                      sx={{
                        color: popular ? 'primary.main' : 'success.main',
                        fontSize: 20
                      }}
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={feature}
                    primaryTypographyProps={{
                      variant: 'body2',
                      color: 'text.primary'
                    }}
                  />
                </ListItem>
              </motion.div>
            ))}
          </List>

          {/* 額外賣點 */}
          <Box mt={2}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Speed sx={{ fontSize: 16, color: 'success.main' }} />
              <Typography variant="caption" color="success.main">
                即時生成結果
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Security sx={{ fontSize: 16, color: 'info.main' }} />
              <Typography variant="caption" color="info.main">
                隱私安全保護
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Support sx={{ fontSize: 16, color: 'warning.main' }} />
              <Typography variant="caption" color="warning.main">
                專業客服支援
              </Typography>
            </Box>
          </Box>
        </CardContent>

        <CardActions sx={{ p: 3, pt: 0 }}>
          <Button
            fullWidth
            variant={popular ? "contained" : "outlined"}
            size="large"
            onClick={onSelect}
            disabled={disabled}
            sx={{
              py: 1.5,
              fontWeight: 'bold',
              fontSize: '1rem',
              background: popular
                ? 'linear-gradient(45deg, #8B5CF6, #F59E0B)'
                : undefined,
              '&:hover': {
                background: popular
                  ? 'linear-gradient(45deg, #7C3AED, #D97706)'
                  : undefined,
              }
            }}
          >
            {disabled ? '即將推出' : '立即選擇'}
          </Button>
        </CardActions>
      </Card>
    </motion.div>
  );
};

export default PricingCard;