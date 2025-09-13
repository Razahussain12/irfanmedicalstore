import React from 'react';
import { Box, Typography, CircularProgress, LinearProgress } from '@mui/material';
import { CloudOff, CloudDone, Storage } from '@mui/icons-material';
import { motion } from 'framer-motion';

const LoadingScreen = ({
  message = 'Connecting to server...',
  isConnecting = true,
  progress = null,
  showOfflineMode = false,
}) => {
  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        zIndex: 9999,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          maxWidth: 400,
          padding: '0 20px',
        }}
      >
        <Box sx={{ mb: 3 }}>
          {isConnecting ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Storage sx={{ fontSize: 60, opacity: 0.8 }} />
            </motion.div>
          ) : showOfflineMode ? (
            <CloudOff sx={{ fontSize: 60, color: '#ff9800' }} />
          ) : (
            <CloudDone sx={{ fontSize: 60, color: '#4caf50' }} />
          )}
        </Box>

        {isConnecting && (
          <CircularProgress
            size={50}
            thickness={4}
            sx={{
              color: 'rgba(255, 255, 255, 0.8)',
              mb: 3,
            }}
          />
        )}

        <Typography
          variant="h6"
          sx={{
            mb: 2,
            fontWeight: 500,
            textShadow: '0 1px 2px rgba(0,0,0,0.3)',
          }}
        >
          {message}
        </Typography>

        {progress !== null && (
          <Box sx={{ width: '100%', mb: 2 }}>
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  borderRadius: 4,
                },
              }}
            />
            <Typography variant="body2" sx={{ mt: 1, opacity: 0.8 }}>
              {Math.round(progress)}% Complete
            </Typography>
          </Box>
        )}

        <Box sx={{ textAlign: 'center', opacity: 0.8 }}>
          {isConnecting && (
            <Typography variant="body2">
              Please wait while we establish connection...
            </Typography>
          )}
          {showOfflineMode && (
            <Typography variant="body2" sx={{ color: '#ff9800' }}>
              Working in offline mode
            </Typography>
          )}
        </Box>
      </motion.div>

      <Box
        sx={{
          position: 'absolute',
          bottom: 30,
          textAlign: 'center',
          opacity: 0.6,
        }}
      >
        <Typography
          variant="caption"
          sx={{ fontWeight: 'bold', display: 'block', mb: 0.5 }}
        >
          Powered by Try Unity Solutions
        </Typography>
        <Typography variant="caption">
          infotryunity@gmail.com | 03023476605
        </Typography>
      </Box>
    </Box>
  );
};

export default LoadingScreen;