import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert,
  Badge,
  Avatar,
  Grid,
  Paper,
} from '@mui/material';
import {
  Warning,
  Error,
  Info,
  CheckCircle,
  Schedule,
  Inventory,
  Visibility,
  Close,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { fetchNotifications } from '../../store/slices/medicineSlice';

const NotificationsList = () => {
  const dispatch = useDispatch();
  const { notifications, loading } = useSelector((state) => state.medicines);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const getPriorityText = (priority) => {
    switch (priority) {
      case 1:
        return 'Critical';
      case 2:
        return 'High';
      case 3:
        return 'Medium';
      case 4:
        return 'Low';
      default:
        return 'Medium';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 1:
        return 'error';
      case 2:
        return 'warning';
      case 3:
        return 'info';
      case 4:
        return 'default';
      default:
        return 'info';
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'low_stock':
        return <Warning />;
      case 'expired':
        return <Error />;
      case 'near_expiry':
        return <Schedule />;
      default:
        return <Info />;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'low_stock':
        return 'warning';
      case 'expired':
        return 'error';
      case 'near_expiry':
        return 'warning';
      default:
        return 'info';
    }
  };

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleViewNotification = (notification) => {
    setSelectedNotification(notification);
    setViewDialogOpen(true);
  };

  const formatNotificationMessage = (notification) => {
    switch (notification.type) {
      case 'lowStock':
        return `${notification.medicine?.name || 'Medicine'} is running low on stock. Current stock: ${notification.medicine?.stock?.totalTablets || 0} tablets. Minimum required: ${notification.medicine?.minStockLevel || 0} tablets.`;
      case 'expired':
        return `${notification.medicine?.name || 'Medicine'} has expired on ${new Date(notification.medicine?.expiryDate).toLocaleDateString()}. Please remove from inventory immediately.`;
      case 'nearExpiry':
        return `${notification.medicine?.name || 'Medicine'} will expire on ${new Date(notification.medicine?.expiryDate).toLocaleDateString()}. Consider offering discounts or promotions.`;
      default:
        return notification.message || 'No additional details available.';
    }
  };

  const allNotifications = [
    ...(notifications.lowStock || []).map((medicine) => ({
      id: `low-${medicine._id}`,
      type: 'lowStock',
      title: 'Low Stock Alert',
      message: `${medicine.name} is running low`,
      medicine: medicine,
      createdAt: new Date(),
      priority: 'high',
    })),
    ...(notifications.expired || []).map((medicine) => ({
      id: `exp-${medicine._id}`,
      type: 'expired',
      title: 'Expired Medicine',
      message: `${medicine.name} has expired`,
      medicine: medicine,
      createdAt: new Date(medicine.expiryDate),
      priority: 'critical',
    })),
    ...(notifications.nearExpiry || []).map((medicine) => ({
      id: `near-${medicine._id}`,
      type: 'nearExpiry',
      title: 'Near Expiry Warning',
      message: `${medicine.name} expires soon`,
      medicine: medicine,
      createdAt: new Date(),
      priority: 'medium',
    })),
  ].sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const getStats = () => {
    return {
      total: allNotifications.length,
      critical: allNotifications.filter((n) => n.priority === 'critical').length,
      high: allNotifications.filter((n) => n.priority === 'high').length,
      medium: allNotifications.filter((n) => n.priority === 'medium').length,
    };
  };

  const stats = getStats();

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '50vh',
        }}
      >
        <Typography>Loading notifications...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Notifications
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <Inventory />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats.total}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    Total Notifications
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'error.main' }}>
                  <Error />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats.critical}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    Critical Alerts
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <Warning />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats.high}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    High Priority
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main' }}>
                  <Info />
                </Avatar>
                <Box>
                  <Typography variant="h6">{stats.medium}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    Medium Priority
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            All Notifications
          </Typography>

          {allNotifications.length === 0 ? (
            <Alert severity="success" sx={{ mt: 2 }}>
              <Typography>
                No notifications at this time. All systems are running smoothly!
              </Typography>
            </Alert>
          ) : (
            <List>
              {allNotifications.map((notification, index) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <ListItem
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                      mb: 1,
                      '&:hover': {
                        bgcolor: 'action.hover',
                        cursor: 'pointer',
                      },
                    }}
                    onClick={() => handleViewNotification(notification)}
                  >
                    <ListItemIcon>
                      <Badge
                        variant="dot"
                        color={getNotificationColor(notification.type)}
                        sx={{ '& .MuiBadge-dot': { width: 8, height: 8 } }}
                      >
                        {getNotificationIcon(notification.type)}
                      </Badge>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                            {notification.title}
                          </Typography>
                          <Chip
                            label={getPriorityText(notification.priority)}
                            color={getPriorityColor(notification.priority)}
                            size="small"
                            sx={{ mt: 0.5 }}
                          />
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography
                            variant="body2"
                            color="textSecondary"
                            component="span"
                          >
                            {notification.message}
                          </Typography>
                          <br />
                          <Typography
                            variant="caption"
                            color="textSecondary"
                            component="span"
                            sx={{ mt: 0.5 }}
                          >
                            {new Date(notification.createdAt).toLocaleString()}
                          </Typography>
                        </>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        edge="end"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewNotification(notification);
                        }}
                      >
                        <Visibility />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < allNotifications.length - 1 && <Divider />}
                </motion.div>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {selectedNotification && getNotificationIcon(selectedNotification.type)}
            <Typography variant="h6">{selectedNotification?.title}</Typography>
            <Chip
              label={selectedNotification?.priority?.toUpperCase()}
              size="small"
              color={
                selectedNotification
                  ? getNotificationColor(selectedNotification.type)
                  : 'default'
              }
            />
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedNotification && (
            <Box>
              <Alert
                severity={getNotificationColor(selectedNotification.type)}
                sx={{ mb: 2 }}
              >
                <Typography variant="body1">
                  {formatNotificationMessage(selectedNotification)}
                </Typography>
              </Alert>

              {selectedNotification.medicine && (
                <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Medicine Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="textSecondary">
                        Name
                      </Typography>
                      <Typography variant="body1">
                        {selectedNotification.medicine.name}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="textSecondary">
                        Category
                      </Typography>
                      <Typography variant="body1">
                        {selectedNotification.medicine.category}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="textSecondary">
                        Manufacturer
                      </Typography>
                      <Typography variant="body1">
                        {selectedNotification.medicine.manufacturer}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="textSecondary">
                        Batch Number
                      </Typography>
                      <Typography variant="body1">
                        {selectedNotification.medicine.batchNumber}
                      </Typography>
                    </Grid>
                    {selectedNotification.type === 'lowStock' && (
                      <>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="body2" color="textSecondary">
                            Current Stock
                          </Typography>
                          <Typography variant="body1" color="error.main">
                            {selectedNotification.medicine.stock?.totalTablets || 0}{' '}
                            tablets
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="body2" color="textSecondary">
                            Minimum Required
                          </Typography>
                          <Typography variant="body1">
                            {selectedNotification.medicine.minStockLevel || 0}{' '}
                            tablets
                          </Typography>
                        </Grid>
                      </>
                    )}
                    {(selectedNotification.type === 'expired' ||
                      selectedNotification.type === 'nearExpiry') && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="textSecondary">
                          Expiry Date
                        </Typography>
                        <Typography variant="body1" color="error.main">
                          {new Date(
                            selectedNotification.medicine.expiryDate
                          ).toLocaleDateString()}
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                </Paper>
              )}

              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  Notification Time:{ ' '}
                  {selectedNotification.createdAt.toLocaleString()}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)} startIcon={<Close />}>
            Close
          </Button>
          <Button variant="contained" startIcon={<CheckCircle />}>
            Mark as Read
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NotificationsList;