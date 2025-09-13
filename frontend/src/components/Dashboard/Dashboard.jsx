import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Button,
  Paper,
  Divider,
  IconButton,
  Avatar,
  CardHeader,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Grid,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Warning,
  Error,
  Schedule,
  Receipt,
  Sync,
  AttachMoney,
  TrendingDown,
  MoreVert,
  ShowChart,
  GetApp,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { fetchNotifications } from '../../store/slices/medicineSlice';
import { syncOfflineData } from '../../store/slices/offlineSlice';
import {
  getDashboardData,
  getWeeklyData,
  getMonthlyTrend,
  getYesterdayData,
  getLastMonthData,
} from '../../services/analyticsService';
import Footer from '../Layout/Footer';

export const Dashboard = () => {
  const containerStyle = {
    width: '100%',
    maxWidth: '100%',
    minHeight: '100vh',
    height: 'auto',
    px: { xs: 1, sm: 2, md: 3 },
    py: 2,
    overflow: 'visible',
    display: 'flex',
    flexDirection: 'column',
  };

  const [dateFilter, setDateFilter] = useState('today');
  const [chartType, setChartType] = useState('revenue');
  const [selectedDate, setSelectedDate] = useState(dayjs());

  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.medicines);
  const { isOnline, pendingBills, pendingReturns, syncInProgress } = useSelector(
    (state) => state.offline
  );

  const [dashboardData, setDashboardData] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [yesterdayData, setYesterdayData] = useState({ revenue: 0, bills: 0 });
  const [lastMonthData, setLastMonthData] = useState({ revenue: 0, bills: 0 });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [dashboard, weekly, monthly, yesterday, lastMonth] = await Promise.all([
        getDashboardData(),
        getWeeklyData(),
        getMonthlyTrend(),
        getYesterdayData(),
        getLastMonthData(),
      ]);

      setDashboardData(dashboard);
      setWeeklyData(weekly);
      setMonthlyTrend(monthly);
      setYesterdayData(yesterday);
      setLastMonthData(lastMonth);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchNotifications());
    fetchDashboardData();
  }, [dispatch, fetchDashboardData]);

  const handleSync = () => {
    if (isOnline) {
      dispatch(syncOfflineData());
    }
  };

  const handleExportPDF = async () => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: html2canvas } = await import('html2canvas');

      const element = document.getElementById('dashboard-container');
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = `dashboard-report-${new Date()
        .toISOString()
        .split('T')[0]}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  const ModernStatCard = ({
    title,
    value,
    icon,
    color = 'primary',
    subtitle,
    trend,
    trendValue,
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
      sx={{
        height: '100%',
        boxShadow: 2,
        background: `linear-gradient(135deg, ${
            color === 'primary'
              ? '#1976d2'
              : color === 'success'
              ? '#2e7d32'
              : color === 'warning'
              ? '#ed6c02'
              : color === 'error'
              ? '#d32f2f'
              : '#9c27b0'
          } 0%, ${
            color === 'primary'
              ? '#42a5f5'
              : color === 'success'
              ? '#66bb6a'
              : color === 'warning'
              ? '#ff9800'
              : color === 'error'
              ? '#f44336'
              : '#ba68c8'
          } 100%)`,
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            width: '100px',
            height: '100px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '50%',
            transform: 'translate(30px, -30px)',
          },
        }}
      >
        <CardContent sx={{ position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              mb: 2,
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="body2"
                sx={{ color: 'rgba(255,255,255,0.8)', mb: 1 }}
              >
                {title}
              </Typography>
              <Typography
                variant="h4"
                component="div"
                sx={{ fontWeight: 'bold', mb: 1 }}
              >
                {typeof value === 'number' &&
                title.toLowerCase().includes('revenue')
                  ? `PKR ${value.toLocaleString()}`
                  : value}
              </Typography>
              {subtitle && (
                <Typography
                  variant="body2"
                  sx={{ color: 'rgba(255,255,255,0.9)' }}
                >
                  {subtitle}
                </Typography>
              )}
              {trend && (
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  {trend === 'up' ? (
                    <TrendingUp sx={{ fontSize: 16, mr: 0.5 }} />
                  ) : (
                    <TrendingDown sx={{ fontSize: 16, mr: 0.5 }} />
                  )}
                  <Typography
                    variant="caption"
                    sx={{ color: 'rgba(255,255,255,0.9)' }}
                  >
                    {trendValue}% from last period
                  </Typography>
                </Box>
              )}
            </Box>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
              {icon}
            </Avatar>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );

  const ModernAlertCard = ({ title, items, icon, color, emptyMessage }) => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', boxShadow: 2 }}>
      <CardHeader
        avatar={<Avatar sx={{ bgcolor: `${color}.main` }}>{icon}</Avatar>}
        title={title}
        action={<Chip label={items.length} color={color} size="small" />}
        titleTypographyProps={{ variant: 'h6' }}
      />
      <Divider />
      <CardContent sx={{ flexGrow: 1, pt: 2 }}>
        {items.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{ fontStyle: 'italic' }}
            >
              {emptyMessage}
            </Typography>
          </Box>
        ) : (
          <List dense>
            {items.slice(0, 5).map((item, index) => (
              <ListItem key={index} sx={{ px: 0, py: 1 }}>
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: `${color}.light` }}>
                    {icon}
                  </Avatar>
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {item.name}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="caption" color="textSecondary">
                      {item.expiryDate
                        ? `Expires: ${new Date(
                            item.expiryDate
                          ).toLocaleDateString()}`
                        : (() => {
                            let totalStock = 0;
                            let unit = 'units';
                            if (
                              item.category === 'Syrup' ||
                              item.category === 'Drops'
                            ) {
                              totalStock = item.stock?.totalBottles || 0;
                              unit = 'bottles';
                            } else if (item.category === 'Cream') {
                              totalStock = item.stock?.totalTubes || 0;
                              unit = 'tubes';
                            } else if (item.category === 'Drip') {
                              totalStock = item.stock?.totalDrips || 0;
                              unit = 'drips';
                            } else if (item.category === 'Injection') {
                              totalStock = item.stock?.totalVials || 0;
                              unit = 'vials';
                            } else {
                              totalStock =
                                item.stock?.totalTablets ||
                                item.stock?.totalCapsules ||
                                item.stock?.totalUnits ||
                                0;
                              unit =
                                item.category === 'Tablet'
                                  ? 'tablets'
                                  : item.category === 'Capsule'
                                  ? 'capsules'
                                  : 'units';
                            }
                            return `Stock: ${totalStock} ${unit}`;
                          })()}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
            {items.length > 5 && (
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Chip
                  label={`+${items.length - 5} more items`}
                  variant="outlined"
                  size="small"
                  color={color}
                />
              </Box>
            )}
          </List>
        )}
      </CardContent>
    </Card>
  );

  const RevenueChart = ({ data, type }) => {
    return (
      <Box sx={{ p: { xs: 2, md: 3 }, height: '100%', width: '100%' }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
            width: '100%',
          }}
        >
          <Typography variant="h6">
            {type === 'revenue' ? 'Weekly Revenue Trend' : 'Weekly Dues Trend'}
          </Typography>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={chartType}
              onChange={(e) => setChartType(e.target.value)}
              displayEmpty
            >
              <MenuItem value="revenue">Revenue</MenuItem>
              <MenuItem value="dues">Dues</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip
              formatter={(value) => [
                `PKR ${value.toLocaleString()}`,
                type === 'revenue' ? 'Revenue' : 'Dues',
              ]}
              labelStyle={{ color: '#666' }}
            />
            <Bar
              dataKey={type}
              fill={type === 'revenue' ? '#1976d2' : '#ed6c02'}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    );
  };

  const TopSellingChart = () => {
    const topMedicines = dashboardData?.topMedicines || [];

    return (
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={topMedicines}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="medicineName" />
          <YAxis />
          <Tooltip
            formatter={(value, name) => [
              name === 'totalQuantity'
                ? `${value} units`
                : `PKR ${value.toLocaleString()}`,
              name === 'totalQuantity' ? 'Units Sold' : 'Revenue',
            ]}
          />
          <Line
            type="monotone"
            dataKey="totalQuantity"
            stroke="#1976d2"
            strokeWidth={3}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const MonthlyTrendChart = () => {
    return (
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={monthlyTrend}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip
            formatter={(value, name) => [
              `PKR ${value.toLocaleString()}`,
              name === 'revenue' ? 'Revenue' : 'Profit',
            ]}
          />
          <Bar dataKey="revenue" fill="#1976d2" radius={[4, 4, 0, 0]} />
          <Bar dataKey="profit" fill="#2e7d32" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  };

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
        <Typography>Loading dashboard data...</Typography>
      </Box>
    );
  }

  return (
    <>
      <Box
        id="dashboard-container"
        className="dashboard-container"
        sx={{
          ...containerStyle,
          pb: 5,
          '& .MuiGrid-container': {
            width: '100% !important',
            margin: '0 !important',
            '& .MuiGrid-item': {
              paddingLeft: '12px !important',
              paddingTop: '12px !important',
            },
          },
        }}
      >
        <Paper
          sx={{
            p: { xs: 1.5, sm: 2, md: 3 },
            mb: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
          }}
          id="dashboard-header"
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', md: 'center' },
              gap: 2,
            }}
          >
            <Box>
              <Typography
                variant={{ xs: 'h5', md: 'h4' }}
                gutterBottom
                sx={{ fontWeight: 'bold' }}
              >
                Welcome back, {user?.fullName}!
              </Typography>
              <Typography variant={{ xs: 'body1', md: 'h6' }} sx={{ opacity: 0.9 }}>
                {user?.role === 'admin'
                  ? 'Admin Dashboard'
                  : 'Salesman Dashboard'}
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: 'center',
                gap: 2,
                width: { xs: '100%', md: 'auto' },
              }}
            >
              <Button
                variant="contained"
                startIcon={<GetApp />}
                onClick={handleExportPDF}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                  mb: { xs: 1, sm: 0 },
                }}
              >
                Export PDF
              </Button>
              <FormControl size="small" sx={{ minWidth: 150, width: { xs: '100%', sm: 'auto' } }}>
                <InputLabel sx={{ color: 'white' }}>Date Filter</InputLabel>
                <Select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  sx={{
                    color: 'white',
                    '.MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(255,255,255,0.5)',
                    },
                  }}
                >
                  <MenuItem value="today">Today</MenuItem>
                  <MenuItem value="week">This Week</MenuItem>
                  <MenuItem value="month">This Month</MenuItem>
                  <MenuItem value="year">This Year</MenuItem>
                </Select>
              </FormControl>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={selectedDate}
                  onChange={(newValue) => setSelectedDate(newValue)}
                  enableAccessibleFieldDOMStructure={false}
                  slotProps={{
                    textField: {
                      size: 'small',
                      sx: { width: { xs: '100%', sm: 'auto' } },
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: 'white !important',
                      '& fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                      '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.7)' },
                      '& input': { color: 'white !important' },
                    },
                    '& .MuiSvgIcon-root': { color: 'white !important' },
                    '& .MuiInputBase-input': { color: 'white !important' },
                    '& .MuiInputLabel-root': { color: 'white !important' },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: 'white !important',
                    },
                  }}
                />
              </LocalizationProvider>
            </Box>
          </Box>
        </Paper>

        {!isOnline && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            You are currently offline. Data will be synced when connection is
            restored.
          </Alert>
        )}

        {(pendingBills.length > 0 || pendingReturns.length > 0) && (
          <Alert
            severity="info"
            sx={{ mb: 3 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={handleSync}
                disabled={!isOnline || syncInProgress}
                startIcon={<Sync />}
              >
                {syncInProgress ? 'Syncing...' : 'Sync Now'}
              </Button>
            }
          >
            {pendingBills.length + pendingReturns.length} transactions pending
            sync
          </Alert>
        )}

        <Grid
          container
          spacing={{ xs: 3, md: 4 }}
          sx={{ mb: 4, width: '100%', margin: 0 }}
          id="stats-cards"
        >
          <Grid item xs={12} sm={6} md={3} sx={{ width: '100%' }}>
            <ModernStatCard
              title="Today's Revenue"
              value={dashboardData?.today?.revenue || 0}
              icon={<AttachMoney />}
              color="success"
              subtitle={`vs yesterday: PKR ${yesterdayData.revenue.toLocaleString()}`}
              trend={dashboardData?.today?.revenue >= yesterdayData.revenue ? 'up' : 'down'}
              trendValue={
                yesterdayData.revenue > 0
                  ? (
                      ((dashboardData?.today?.revenue || 0) -
                        yesterdayData.revenue) /
                      yesterdayData.revenue
                    ).toFixed(1)
                  : 0
              }
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3} sx={{ width: '100%' }}>
            <ModernStatCard
              title="Today's Bills"
              value={dashboardData?.today?.bills || 0}
              icon={<Receipt />}
              color="info"
              subtitle="Bills generated today"
              trend={dashboardData?.today?.bills >= yesterdayData.bills ? 'up' : 'down'}
              trendValue={
                yesterdayData.bills > 0
                  ? (
                      ((dashboardData?.today?.bills || 0) - yesterdayData.bills) /
                      yesterdayData.bills
                    ).toFixed(1)
                  : 0
              }
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3} sx={{ width: '100%' }}>
            <ModernStatCard
              title="Stock Alerts"
              value={
                (dashboardData?.alerts?.lowStock || 0) +
                (dashboardData?.alerts?.expired || 0) +
                (dashboardData?.alerts?.nearExpiry || 0)
              }
              icon={<Warning />}
              color="warning"
              subtitle="Items need attention"
              trend="down"
              trendValue={0}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3} sx={{ width: '100%' }}>
            <ModernStatCard
              title="Monthly Revenue"
              value={dashboardData?.month?.revenue || 0}
              icon={<ShowChart />}
              color="info"
              subtitle={`vs last month: PKR ${lastMonthData.revenue.toLocaleString()}`}
              trend={dashboardData?.month?.revenue >= lastMonthData.revenue ? 'up' : 'down'}
              trendValue={
                lastMonthData.revenue > 0
                  ? (
                      ((dashboardData?.month?.revenue || 0) -
                        lastMonthData.revenue) /
                      lastMonthData.revenue
                    ).toFixed(1)
                  : 0
              }
            />
          </Grid>
        </Grid>

        <Grid
          container
          spacing={{ xs: 3, md: 4 }}
          sx={{ mb: 4, width: '100%', margin: 0, mt: 2 }}
          id="charts-section"
        >
          <Grid item xs={12} sx={{ width: '100%' }}>
            <Card sx={{ width: '100%', height: '100%', boxShadow: 2 }}>
              <CardHeader
                title="Revenue Analytics"
                action={
                  <IconButton>
                    <MoreVert />
                  </IconButton>
                }
              />
              <Divider />
              <RevenueChart data={weeklyData} type={chartType} />
            </Card>
          </Grid>
          <Grid item xs={12} sx={{ width: '100%' }}>
            <Card sx={{ width: '100%', height: '100%', boxShadow: 2 }}>
              <CardHeader title="Top Selling Medicines" />
              <Divider />
              <CardContent sx={{ width: '100%', p: { xs: 2, md: 3 } }}>
                <TopSellingChart />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sx={{ width: '100%' }}>
            <Card sx={{ width: '100%', height: '100%', boxShadow: 2 }}>
              <CardHeader title="Monthly Revenue Trend" />
              <Divider />
              <CardContent sx={{ width: '100%', p: { xs: 2, md: 3 } }}>
                <MonthlyTrendChart />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid
          container
          spacing={{ xs: 3, md: 4 }}
          sx={{ width: '100%', margin: 0 }}
        >
          <Grid item xs={12} md={4} sx={{ width: '100%' }}>
            <ModernAlertCard
              title="Low Stock Alert"
              items={notifications.lowStock || []}
              icon={<Warning />}
              color="warning"
              emptyMessage="All items are well stocked"
            />
          </Grid>
          <Grid item xs={12} md={4} sx={{ width: '100%' }}>
            <ModernAlertCard
              title="Expired Medicines"
              items={notifications.expired || []}
              icon={<Error />}
              color="error"
              emptyMessage="No expired medicines"
            />
          </Grid>
          <Grid item xs={12} md={4} sx={{ width: '100%' }}>
            <ModernAlertCard
              title="Near Expiry (30 days)"
              items={notifications.nearExpiry || []}
              icon={<Schedule />}
              color="warning"
              emptyMessage="No medicines expiring soon"
            />
          </Grid>
        </Grid>
      </Box>
      <Footer />
    </>
  );
};

