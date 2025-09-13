import api from './api';

export const getDashboardData = async () => {
  try {
    const response = await api.get('/analytics/dashboard');
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
};

export const getRevenueAnalytics = async (params = {}) => {
  try {
    const response = await api.get('/analytics/revenue', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching revenue analytics:', error);
    throw error;
  }
};

export const getSalesBySalesman = async (params = {}) => {
  try {
    const response = await api.get('/analytics/sales-by-salesman', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching sales by salesman:', error);
    throw error;
  }
};

export const getWeeklyData = async () => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const response = await api.get('/analytics/revenue', {
      params: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        period: 'daily',
      },
    });

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayData = response.data.analytics.find(
        (item) => item.period === dateStr
      );
      weeklyData.push({
        day: days[date.getDay()],
        revenue: dayData?.netRevenue || 0,
        dues: dayData?.returns || 0,
        customers: dayData?.billCount || 0,
        bills: dayData?.billCount || 0,
      });
    }

    return weeklyData;
  } catch (error) {
    console.error('Error fetching weekly data:', error);
    throw error;
  }
};

export const getMonthlyTrend = async () => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 6);

    const response = await api.get('/analytics/revenue', {
      params: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        period: 'monthly',
      },
    });

    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const monthlyData = response.data.analytics.map((item) => {
      const [, month] = item.period.split('-');
      const monthIndex = parseInt(month) - 1;
      return {
        month: months[monthIndex],
        revenue: item.netRevenue,
        profit: Math.round(item.netRevenue * 0.2),
      };
    });

    return monthlyData;
  } catch (error) {
    console.error('Error fetching monthly trend:', error);
    throw error;
  }
};

export const getYesterdayData = async () => {
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const startOfYesterday = new Date(
      yesterday.getFullYear(),
      yesterday.getMonth(),
      yesterday.getDate()
    );
    const endOfYesterday = new Date(
      yesterday.getFullYear(),
      yesterday.getMonth(),
      yesterday.getDate(),
      23,
      59,
      59
    );

    const response = await api.get('/analytics/revenue', {
      params: {
        startDate: startOfYesterday.toISOString(),
        endDate: endOfYesterday.toISOString(),
        period: 'daily',
      },
    });

    const yesterdayData = response.data.analytics[0];
    return {
      revenue: yesterdayData?.netRevenue || 0,
      bills: yesterdayData?.billCount || 0,
    };
  } catch (error) {
    console.error("Error fetching yesterday's data:", error);
    return { revenue: 0, bills: 0 };
  }
};

export const getLastMonthData = async () => {
  try {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const startOfLastMonth = new Date(
      lastMonth.getFullYear(),
      lastMonth.getMonth(),
      1
    );
    const endOfLastMonth = new Date(
      lastMonth.getFullYear(),
      lastMonth.getMonth() + 1,
      0
    );

    const response = await api.get('/analytics/revenue', {
      params: {
        startDate: startOfLastMonth.toISOString(),
        endDate: endOfLastMonth.toISOString(),
        period: 'monthly',
      },
    });

    const lastMonthData = response.data.analytics[0];
    return {
      revenue: lastMonthData?.netRevenue || 0,
      bills: lastMonthData?.billCount || 0,
    };
  } catch (error) {
    console.error("Error fetching last month's data:", error);
    return { revenue: 0, bills: 0 };
  }
};