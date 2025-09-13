const express = require('express');
const router = express.Router();
const StockAdjustment = require('../models/StockAdjustment');
const Medicine = require('../models/Medicine');
const { authenticateToken, requireAuth } = require('../middleware/auth');

// Create new stock adjustment
router.post('/', authenticateToken, requireAuth, async (req, res) => {
  try {
    const {
      medicineId,
      adjustmentType,
      quantity,
      unit,
      reason,
      employeeName,
      damageDescription,
      notes
    } = req.body;

    // Validate required fields
    if (!medicineId || !adjustmentType || !quantity || !unit || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate adjustment type specific fields
    if (adjustmentType === 'employee' && !employeeName) {
      return res.status(400).json({
        success: false,
        message: 'Employee name is required for employee adjustments'
      });
    }

    if (adjustmentType === 'damage' && !damageDescription) {
      return res.status(400).json({
        success: false,
        message: 'Damage description is required for damage adjustments'
      });
    }

    // Find the medicine
    const medicine = await Medicine.findById(medicineId);
    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found'
      });
    }

    // Calculate total value based on unit
    let totalValue = 0;
    let stockToDeduct = 0;
    const basePrice = medicine.sellingPrice || 0;

    switch (unit) {
      case 'tablets':
        totalValue = quantity * basePrice;
        stockToDeduct = quantity;
        break;
      case 'strips':
        totalValue = quantity * basePrice * (medicine.packing?.stripToTablets || 1);
        stockToDeduct = quantity * (medicine.packing?.stripToTablets || 1);
        break;
      case 'boxes':
        const tabletsPerBox = medicine.packing?.totalTabletsPerBox || 
                             (medicine.packing?.boxToStrips * medicine.packing?.stripToTablets) || 1;
        totalValue = quantity * basePrice * tabletsPerBox;
        stockToDeduct = quantity * tabletsPerBox;
        break;
      case 'bottles':
      case 'pieces':
      case 'tubes':
      case 'bags':
        totalValue = quantity * basePrice;
        stockToDeduct = quantity;
        break;
      case 'dozens':
        totalValue = quantity * basePrice * 12;
        stockToDeduct = quantity * 12;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid unit specified'
        });
    }

    // Ensure totalValue is a valid number
    if (isNaN(totalValue) || totalValue < 0) {
      totalValue = 0;
    }

    // Check if sufficient stock is available
    const currentStock = medicine.stock?.totalTablets || 0;
    if (currentStock < stockToDeduct) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${currentStock} tablets, Required: ${stockToDeduct} tablets`
      });
    }

    // Create stock adjustment record
    const stockAdjustment = new StockAdjustment({
      medicine: medicineId,
      adjustmentType,
      quantity,
      unit,
      reason,
      employeeName: adjustmentType === 'employee' ? employeeName : undefined,
      damageDescription: adjustmentType === 'damage' ? damageDescription : undefined,
      adjustedBy: req.user.id,
      adjustedByName: req.user.username,
      totalValue,
      notes
    });

    await stockAdjustment.save();

    // Update medicine stock
    medicine.currentStock -= stockToDeduct;
    await medicine.save();

    // Populate medicine details for response
    await stockAdjustment.populate('medicine', 'name category manufacturer');
    await stockAdjustment.populate('adjustedBy', 'username role');

    res.status(201).json({
      success: true,
      message: 'Stock adjustment created successfully',
      data: stockAdjustment
    });

  } catch (error) {
    console.error('Error creating stock adjustment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create stock adjustment',
      error: error.message
    });
  }
});

// Get all stock adjustments with filters
router.get('/', authenticateToken, requireAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      adjustmentType,
      medicineId,
      startDate,
      endDate,
      adjustedBy,
      search
    } = req.query;

    // Build filter object
    const filter = { isActive: true };

    if (adjustmentType) {
      filter.adjustmentType = adjustmentType;
    }

    if (medicineId) {
      filter.medicine = medicineId;
    }

    if (adjustedBy) {
      filter.adjustedBy = adjustedBy;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    // Search functionality
    let searchFilter = {};
    if (search) {
      searchFilter = {
        $or: [
          { reason: { $regex: search, $options: 'i' } },
          { employeeName: { $regex: search, $options: 'i' } },
          { damageDescription: { $regex: search, $options: 'i' } },
          { adjustedByName: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const finalFilter = search ? { ...filter, ...searchFilter } : filter;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get total count
    const total = await StockAdjustment.countDocuments(finalFilter);

    // Get adjustments with pagination
    const adjustments = await StockAdjustment.find(finalFilter)
      .populate('medicine', 'name category manufacturer')
      .populate('adjustedBy', 'username role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: adjustments,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching stock adjustments:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stock adjustments',
      error: error.message
    });
  }
});

// Get stock adjustment by ID
router.get('/:id', authenticateToken, requireAuth, async (req, res) => {
  try {
    const adjustment = await StockAdjustment.findById(req.params.id)
      .populate('medicine', 'name category manufacturer')
      .populate('adjustedBy', 'username role');

    if (!adjustment) {
      return res.status(404).json({
        success: false,
        message: 'Stock adjustment not found'
      });
    }

    res.json({
      success: true,
      data: adjustment
    });

  } catch (error) {
    console.error('Error fetching stock adjustment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stock adjustment',
      error: error.message
    });
  }
});

// Get stock adjustment statistics
router.get('/stats/summary', authenticateToken, requireAuth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Build date filter
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) {
        dateFilter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        dateFilter.createdAt.$lte = new Date(endDate);
      }
    }

    // Get statistics
    const stats = await StockAdjustment.aggregate([
      { $match: { isActive: true, ...dateFilter } },
      {
        $group: {
          _id: '$adjustmentType',
          count: { $sum: 1 },
          totalValue: { $sum: '$totalValue' },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ]);

    // Get recent adjustments
    const recentAdjustments = await StockAdjustment.find({ isActive: true, ...dateFilter })
      .populate('medicine', 'name')
      .populate('adjustedBy', 'username')
      .sort({ createdAt: -1 })
      .limit(5);

    // Format stats
    const formattedStats = {
      damage: { count: 0, totalValue: 0, totalQuantity: 0 },
      employee: { count: 0, totalValue: 0, totalQuantity: 0 }
    };

    stats.forEach(stat => {
      formattedStats[stat._id] = {
        count: stat.count,
        totalValue: stat.totalValue,
        totalQuantity: stat.totalQuantity
      };
    });

    res.json({
      success: true,
      data: {
        stats: formattedStats,
        recentAdjustments,
        totalAdjustments: formattedStats.damage.count + formattedStats.employee.count,
        totalValue: formattedStats.damage.totalValue + formattedStats.employee.totalValue
      }
    });

  } catch (error) {
    console.error('Error fetching stock adjustment stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stock adjustment statistics',
      error: error.message
    });
  }
});

// Update stock adjustment (soft delete only)
router.delete('/:id', authenticateToken, requireAuth, async (req, res) => {
  try {
    const adjustment = await StockAdjustment.findById(req.params.id);

    if (!adjustment) {
      return res.status(404).json({
        success: false,
        message: 'Stock adjustment not found'
      });
    }

    // Soft delete
    adjustment.isActive = false;
    await adjustment.save();

    res.json({
      success: true,
      message: 'Stock adjustment deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting stock adjustment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete stock adjustment',
      error: error.message
    });
  }
});

module.exports = router;
