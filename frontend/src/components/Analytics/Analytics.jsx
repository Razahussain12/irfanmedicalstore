import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
} from '@mui/material';
import { fetchBills } from '../../store/slices/billSlice';
import { fetchMedicines } from '../../store/slices/medicineSlice';
import { fetchStockAdjustmentStats } from '../../store/slices/stockAdjustmentSlice';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, ShoppingCart, AttachMoney, Inventory } from '@mui/icons-material';

const Analytics = () => {
  const dispatch = useDispatch();
  const { bills, loading: billsLoading } = useSelector((state) => state.bills);
  const { medicines, loading: medicinesLoading } = useSelector((state) => state.medicines);
  const { stats: adjustmentStats, loading: adjustmentsLoading } = useSelector(
    (state) => state.stockAdjustments
  );
  const [timeRange, setTimeRange] = useState('7days');
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    dispatch(fetchBills({ page: 1, limit: 1000 }));
    dispatch(fetchMedicines({ limit: 1000 }));
  }, [dispatch]);

  const processAnalyticsData = useCallback(() => {
    const billsData = bills.data || [];

    const now = new Date();
    const filterDate = new Date();

    switch (timeRange) {
      case '7days':
        filterDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        filterDate.setDate(now.getDate() - 30);
        break;
      case '3months':
        filterDate.setMonth(now.getMonth() - 3);
        break;
      case '1year':
        filterDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        break;
    }

    const filteredBills = billsData.filter(
      (bill) => new Date(bill.createdAt) >= filterDate
    );

    const dailySales = {};
    filteredBills.forEach((bill) => {
      const date = new Date(bill.createdAt).toLocaleDateString('en-US', {
        weekday: 'short',
      });
      if (!dailySales[date]) {
        dailySales[date] = { sales: 0, revenue: 0 };
      }
      dailySales[date].sales += bill.items?.length || 0;
      dailySales[date].revenue += bill.totalAmount || 0;
    });

    const salesData = Object.entries(dailySales).map(([name, data]) => ({
      name,
      sales: data.sales,
      revenue: data.revenue,
    }));

    const medicineStats = {};
    filteredBills.forEach((bill) => {
      bill.items?.forEach((item) => {
        const medicineName = item.medicine?.name || 'Unknown';
        if (!medicineStats[medicineName]) {
          medicineStats[medicineName] = 0;
        }
        medicineStats[medicineName] += item.quantity || 0;
      });
    });

    const colors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
    const topMedicines = Object.entries(medicineStats)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, value], index) => ({
        name,
        value,
        color: colors[index],
      }));

    const monthlyStats = {};
    filteredBills.forEach((bill) => {
      const month = new Date(bill.createdAt).toLocaleDateString('en-US', {
        month: 'short',
      });
      if (!monthlyStats[month]) {
        monthlyStats[month] = { revenue: 0, orders: 0 };
      }
      monthlyStats[month].revenue += bill.totalAmount || 0;
      monthlyStats[month].orders += 1;
    });

    const monthlyTrends = Object.entries(monthlyStats).map(([month, data]) => ({
      month,
      revenue: data.revenue,
      orders: data.orders,
    }));

    setAnalyticsData({
      salesData,
      topMedicines,
      monthlyTrends,
      totalRevenue: filteredBills.reduce(
        (sum, bill) => sum + (bill.totalAmount || 0),
        0
      ),
      totalOrders: filteredBills.length,
      totalMedicinesSold: filteredBills.reduce(
        (sum, bill) =>
          sum +
          (bill.items?.reduce(
            (itemSum, item) => itemSum + (item.quantity || 0),
            0
          ) || 0),
        0
      ),
      averageOrder:
        filteredBills.length > 0
          ? filteredBills.reduce(
              (sum, bill) => sum + (bill.totalAmount || 0),
              0
            ) / filteredBills.length
          : 0,
    });
  }, [bills.data, timeRange]);

  useEffect(() => {
    if (bills?.data && medicines?.data) {
      processAnalyticsData();
    }
  }, [bills, medicines, timeRange, processAnalyticsData]);

  useEffect(() => {
    const now = new Date();
    const filterDate = new Date();

    switch (timeRange) {
      case '7days':
        filterDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        filterDate.setDate(now.getDate() - 30);
        break;
      case '3months':
        filterDate.setMonth(now.getMonth() - 3);
        break;
      case '1year':
        filterDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        break;
    }

    dispatch(
      fetchStockAdjustmentStats({
        startDate: filterDate.toISOString().split('T')[0],
        endDate: now.toISOString().split('T')[0],
      })
    );
  }, [dispatch, timeRange]);

  const StatCard = ({ title, value, icon, color = 'primary', subtitle, trend }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: `${color}.light`,
              color: `${color}.main`,
              mr: 2,
            }}
          >
            {icon}
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" component="div" fontWeight="bold">
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
          </Box>
        </Box>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
        {trend && (
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
            <TrendingUp sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
            <Typography variant="body2" color="success.main">
              {trend}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const loading = billsLoading || medicinesLoading || adjustmentsLoading || !analyticsData;

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Analytics & Reports
        </Typography>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>Time Range</InputLabel>
          <Select
            value={timeRange}
            label="Time Range"
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <MenuItem value="7days">Last 7 Days</MenuItem>
            <MenuItem value="30days">Last 30 Days</MenuItem>
            <MenuItem value="3months">Last 3 Months</MenuItem>
            <MenuItem value="1year">Last Year</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          <Grid container item spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Revenue"
                value={`PKR ${analyticsData.totalRevenue.toLocaleString()}`}
                icon={<AttachMoney />}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Orders"
                value={analyticsData.totalOrders.toLocaleString()}
                icon={<ShoppingCart />}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Medicines Sold"
                value={analyticsData.totalMedicinesSold.toLocaleString()}
                icon={<Inventory />}
                color="info"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Average Order"
                value={`PKR ${Math.round(analyticsData.averageOrder).toLocaleString()}`}
                icon={<TrendingUp />}
                color="warning"
              />
            </Grid>
          </Grid>

          <Grid container item spacing={3}>
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" gutterBottom>
                  Daily Sales & Revenue
                </Typography>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="sales" fill="#8884d8" name="Sales (Units)" />
                    <Bar dataKey="revenue" fill="#82ca9d" name="Revenue (PKR)" />
                  </BarChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" gutterBottom>
                  Top Selling Medicines
                </Typography>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsData.topMedicines}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analyticsData.topMedicines.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          </Grid>

          <Grid container item spacing={3}>
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" gutterBottom>
                  Monthly Revenue & Orders Trend
                </Typography>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analyticsData.monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#8884d8"
                      strokeWidth={2}
                      name="Revenue (PKR)"
                    />
                    <Line
                      type="monotone"
                      dataKey="orders"
                      stroke="#82ca9d"
                      strokeWidth={2}
                      name="Orders"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 3, height: 400 }}>
                <Typography variant="h6" gutterBottom>
                  Non-Revenue Stock Adjustments
                </Typography>
                {adjustmentStats ? (
                  <Box>
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Total Adjustments: {adjustmentStats.totalAdjustments}
                      </Typography>
                      <Typography variant="h5" color="error.main">
                        {new Intl.NumberFormat('en-PK', {
                          style: 'currency',
                          currency: 'PKR',
                        }).format(adjustmentStats.totalValue).replace('PKR', 'PKR ')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Total Value Lost
                      </Typography>
                    </Box>

                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Card sx={{ p: 2, bgcolor: 'error.light', color: 'error.contrastText' }}>
                          <Typography variant="h6">
                            {adjustmentStats.stats.damage.count}
                          </Typography>
                          <Typography variant="body2">Damaged Items</Typography>
                          <Typography variant="caption">
                            {new Intl.NumberFormat('en-PK', {
                              style: 'currency',
                              currency: 'PKR',
                            }).format(adjustmentStats.stats.damage.totalValue).replace('PKR', 'PKR ')}
                          </Typography>
                        </Card>
                      </Grid>
                      <Grid item xs={6}>
                        <Card sx={{ p: 2, bgcolor: 'info.light', color: 'info.contrastText' }}>
                          <Typography variant="h6">
                            {adjustmentStats.stats.employee.count}
                          </Typography>
                          <Typography variant="body2">Employee Given</Typography>
                          <Typography variant="caption">
                            {new Intl.NumberFormat('en-PK', {
                              style: 'currency',
                              currency: 'PKR',
                            }).format(adjustmentStats.stats.employee.totalValue).replace('PKR', 'PKR ')}
                          </Typography>
                        </Card>
                      </Grid>
                    </Grid>

                    {adjustmentStats.recentAdjustments &&
                      adjustmentStats.recentAdjustments.length > 0 && (
                        <Box sx={{ mt: 3 }}>
                          <Typography variant="subtitle2" gutterBottom>
                            Recent Adjustments
                          </Typography>
                          {adjustmentStats.recentAdjustments.slice(0, 3).map((adj, index) => (
                            <Box
                              key={index}
                              sx={{
                                mb: 1,
                                p: 1,
                                bgcolor: 'action.hover',
                                borderRadius: 1,
                              }}
                            >
                              <Typography variant="body2" fontWeight="medium">
                                {adj.medicine?.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {adj.adjustmentType === 'damage' ? 'Damaged' : 'Employee'} •{' '}
                                {new Date(adj.createdAt).toLocaleDateString()}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      )}
                  </Box>
                ) : (
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      height: '100%',
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      No adjustment data available
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Analytics;