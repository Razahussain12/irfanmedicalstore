import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Chip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Inventory,
  Receipt,
  Assignment,
  Analytics,
  People,
  Notifications,
  AccountCircle,
  Logout,
  CloudOff,
  CloudDone,
  BrokenImage as DamageIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';

const drawerWidth = 280;

const Layout = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { isOnline, pendingBills, pendingReturns } = useSelector(
    (state) => state.offline
  );
  const { notifications } = useSelector((state) => state.medicines);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseProfileMenu = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    handleCloseProfileMenu();
  };

  const menuItems = [
    {
      text: 'Dashboard',
      icon: <Dashboard />,
      path: '/dashboard',
      roles: ['admin', 'salesman'],
    },
    {
      text: 'Inventory',
      icon: <Inventory />,
      path: '/inventory',
      roles: ['admin', 'salesman'],
    },
    {
      text: 'Billing',
      icon: <Receipt />,
      path: '/billing',
      roles: ['admin', 'salesman'],
    },
    {
      text: 'Returns',
      icon: <Assignment />,
      path: '/returns',
      roles: ['admin', 'salesman'],
    },
    {
      text: 'Stock Adjustments',
      icon: <DamageIcon />,
      path: '/stock-adjustments',
      roles: ['admin', 'salesman'],
    },
    { text: 'Analytics', icon: <Analytics />, path: '/analytics', roles: ['admin'] },
    { text: 'Users', icon: <People />, path: '/users', roles: ['admin'] },
  ];

  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  const totalAlerts =
    (notifications.counts?.lowStock || 0) +
    (notifications.counts?.expired || 0) +
    (notifications.counts?.nearExpiry || 0);
  const pendingSync = (pendingBills?.length || 0) + (pendingReturns?.length || 0);

  const drawer = (
    <div>
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>IP</Avatar>
          <Typography variant="h6" noWrap component="div">
            Irfan Pharmacy
          </Typography>
        </Box>
      </Toolbar>
      <Divider />

      <Box sx={{ p: 2 }}>
        <Chip
          icon={isOnline ? <CloudDone /> : <CloudOff />}
          label={isOnline ? 'Online' : 'Offline'}
          color={isOnline ? 'success' : 'error'}
          size="small"
          sx={{ mb: 1 }}
        />
        {pendingSync > 0 && (
          <Chip
            label={`${pendingSync} pending sync`}
            color="warning"
            size="small"
            sx={{ ml: 1 }}
          />
        )}
      </Box>

      <List>
        {filteredMenuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: 'primary.light',
                  color: 'primary.contrastText',
                  '&:hover': {
                    background:
                      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color:
                    location.pathname === item.path ? 'inherit' : 'action.active',
                }}
              >
                {item.text === 'Dashboard' && totalAlerts > 0 ? (
                  <Badge badgeContent={totalAlerts} color="error">
                    {item.icon}
                  </Badge>
                ) : (
                  item.icon
                )}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </div>
  );

  return (
    <Box sx={{ display: 'flex', height: 'auto', minHeight: '100vh', overflow: 'visible' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { xs: '100%', sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {menuItems.find((item) => item.path === location.pathname)?.text ||
              'Dashboard'}
          </Typography>

          <IconButton
            color="inherit"
            sx={{ mr: 1 }}
            onClick={() => navigate('/notifications')}
            title="View Notifications"
          >
            <Badge badgeContent={totalAlerts} color="error">
              <Notifications />
            </Badge>
          </IconButton>

          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleProfileMenu}
            color="inherit"
          >
            <AccountCircle />
          </IconButton>

          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleCloseProfileMenu}
          >
            <MenuItem disabled>
              <Typography variant="body2">
                {user?.fullName} ({user?.role})
              </Typography>
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
        aria-label="mailbox folders"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          width: { xs: '100%', sm: `calc(100% - ${drawerWidth}px)` },
          maxWidth: { xs: '100%', sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
          height: 'auto',
          minHeight: 'calc(100vh - 64px)',
          overflowY: 'visible',
          overflowX: 'hidden',
          boxSizing: 'border-box',
          pb: 10,
          position: 'relative',
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Layout;