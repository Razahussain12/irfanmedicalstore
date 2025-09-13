import React from 'react';
import { Box, Typography, CircularProgress, Avatar } from '@mui/material';
import { LocalPharmacy } from '@mui/icons-material';
import { motion } from 'framer-motion';

const SplashScreen = () => {
  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
      }}
    >
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <Avatar
          sx={{
            width: 120,
            height: 120,
            bgcolor: 'rgba(255, 255, 255, 0.2)',
            mb: 3,
            backdropFilter: 'blur(10px)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
          }}
        >
          <LocalPharmacy sx={{ fontSize: 60, color: 'white' }} />
        </Avatar>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <Typography
            variant="h3"
            fontWeight="bold"
            sx={{ mb: 1, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}
          >
            Irfan Pharmacy
          </Typography>
          <Typography
            variant="h6"
            sx={{ mb: 4, opacity: 0.9, textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
          >
            Pharmacy Management System
          </Typography>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <CircularProgress
            size={40}
            thickness={4}
            sx={{
              color: 'rgba(255, 255, 255, 0.8)',
              mb: 2,
            }}
          />
          <Typography variant="body1" sx={{ opacity: 0.8 }}>
            Loading...
          </Typography>
        </motion.div>
      </motion.div>

      <Box
        sx={{
          position: 'absolute',
          bottom: 30,
          textAlign: 'center',
          opacity: 0.7,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
          Powered by Try Unity Solutions
        </Typography>
        <Typography variant="caption" sx={{ display: 'block' }}>
          infotryunity@gmail.com | 03023476605
        </Typography>
      </Box>
    </Box>
  );
};

export default SplashScreen;