const express = require('express');
const Bill = require('../models/Bill');
const Return = require('../models/Return');
const Medicine = require('../models/Medicine');
const { authenticateToken, requireAuth, requireAdmin } = require('../middleware/auth');
const moment = require('moment');

const router = express.Router();

// Revenue analytics
router.get('/revenue', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate, period = 'daily' } = req.query;
    
    let matchQuery = {};
    
    // Date range filter
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchQuery.createdAt.$lte = end;
      }
    }

    // Group by period
    let groupFormat;
    switch (period) {
      case 'daily':
        groupFormat = '%Y-%m-%d';
        break;
      case 'weekly':
        groupFormat = '%Y-%U';
        break;
      case 'monthly':
        groupFormat = '%Y-%m';
        break;
      case 'yearly':
        groupFormat = '%Y';
        break;
      default:
        groupFormat = '%Y-%m-%d';
    }

    const revenueData = await Bill.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
          totalRevenue: { $sum: '$totalAmount' },
          totalBills: { $sum: 1 },
          averageBillAmount: { $avg: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get return data for the same period
    const returnData = await Return.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
          totalReturns: { $sum: '$totalRefund' },
          returnCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Combine revenue and return data
    const analytics = revenueData.map(revenue => {
      const returns = returnData.find(ret => ret._id === revenue._id) || { totalReturns: 0, returnCount: 0 };
      return {
        period: revenue._id,
        revenue: revenue.totalRevenue,
        returns: returns.totalReturns,
        netRevenue: revenue.totalRevenue - returns.totalReturns,
        billCount: revenue.totalBills,
        returnCount: returns.returnCount,
        averageBillAmount: revenue.averageBillAmount
      };
    });

    res.json({ analytics });
  } catch (error) {
    console.error('Revenue analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Dashboard summary
router.get('/dashboard', authenticateToken, requireAuth, async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Today's sales
    const todaySales = await Bill.aggregate([
      { $match: { createdAt: { $gte: startOfDay } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalBills: { $sum: 1 }
        }
      }
    ]);

    // This month's sales
    const monthSales = await Bill.aggregate([
      { $match: { createdAt: { $gte: startOfMonth } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalBills: { $sum: 1 }
        }
      }
    ]);

    // Stock alerts
    const lowStockCount = await Medicine.countDocuments({
      isActive: true,
      $expr: { $lt: ['$stock.totalTablets', '$minStockLevel'] }
    });

    const expiredCount = await Medicine.countDocuments({
      isActive: true,
      expiryDate: { $lt: new Date() }
    });

    const nearExpiryCount = await Medicine.countDocuments({
      isActive: true,
      expiryDate: { 
        $lt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        $gte: new Date()
      }
    });

    // Top selling medicines (this month)
    const topMedicines = await Bill.aggregate([
      { $match: { createdAt: { $gte: startOfMonth } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.medicine',
          medicineName: { $first: '$items.medicineName' },
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.totalPrice' }
        }
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      today: {
        revenue: todaySales[0]?.totalRevenue || 0,
        bills: todaySales[0]?.totalBills || 0
      },
      month: {
        revenue: monthSales[0]?.totalRevenue || 0,
        bills: monthSales[0]?.totalBills || 0
      },
      alerts: {
        lowStock: lowStockCount,
        expired: expiredCount,
        nearExpiry: nearExpiryCount
      },
      topMedicines
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Sales by salesman
router.get('/sales-by-salesman', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let matchQuery = {};
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchQuery.createdAt.$lte = end;
      }
    }

    const salesData = await Bill.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$salesman',
          salesmanName: { $first: '$salesmanName' },
          totalRevenue: { $sum: '$totalAmount' },
          totalBills: { $sum: 1 },
          averageBillAmount: { $avg: '$totalAmount' }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    res.json({ salesData });
  } catch (error) {
    console.error('Sales by salesman error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
