import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { Email, Phone } from '@mui/icons-material';

const Footer = () => {
  return (
    <Box
      sx={{
        mt: 'auto',
        py: 2,
        px: 3,
        backgroundColor: 'primary.main',
        color: 'primary.contrastText',
        borderTop: '1px solid',
        borderColor: 'divider',
        width: '100%',
        position: 'relative',
        bottom: 'auto',
        left: 'auto',
        zIndex: 1,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'center',
          alignItems: 'center',
          gap: { xs: 1, sm: 3 },
          textAlign: 'center',
        }}
      >
        <Typography
          variant="body2"
          sx={{
            color: 'inherit',
            fontWeight: 'bold',
            fontSize: '0.9rem',
          }}
        >
          Powered by Try Unity Solutions
        </Typography>

        <Divider
          orientation="vertical"
          flexItem
          sx={{
            display: { xs: 'none', sm: 'block' },
            borderColor: 'rgba(255, 255, 255, 0.3)',
          }}
        />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1, sm: 3 },
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            <Email sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.8)' }} />
            <Typography
              variant="body2"
              sx={{
                color: 'inherit',
                fontSize: '0.85rem',
              }}
            >
              infotryunity@gmail.com
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            <Phone sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.8)' }} />
            <Typography
              variant="body2"
              sx={{
                color: 'inherit',
                fontSize: '0.85rem',
              }}
            >
              03023476605
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Footer;