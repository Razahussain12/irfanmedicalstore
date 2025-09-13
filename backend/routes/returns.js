const express = require('express');
const { body, validationResult } = require('express-validator');
const Return = require('../models/Return');
const Bill = require('../models/Bill');
const Medicine = require('../models/Medicine');
const { authenticateToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

// Create return bill
router.post('/', authenticateToken, requireAuth, [
  body('originalBill').notEmpty().withMessage('Original bill ID is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.medicine').notEmpty().withMessage('Medicine ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('items.*.reason').isIn(['expired', 'damaged', 'wrong_medicine', 'customer_request', 'other']).withMessage('Valid reason is required')
], async (req, res) => {
  try {
    console.log('Backend: Received return creation request:', JSON.stringify(req.body, null, 2));
    console.log('Backend: User info:', req.user ? { id: req.user._id, role: req.user.role } : 'No user');
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Backend: Validation errors:', JSON.stringify(errors.array(), null, 2));
      return res.status(400).json({ 
        success: false,
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { originalBill, items, customerName, refundMethod = 'cash', notes } = req.body;

    // Verify original bill exists
    const bill = await Bill.findById(originalBill);
    if (!bill) {
      return res.status(404).json({ message: 'Original bill not found' });
    }

    // Process return items
    let totalRefund = 0;
    const processedItems = [];

    for (const item of items) {
      console.log('Backend: Processing item:', item);
      
      const medicine = await Medicine.findById(item.medicine);
      if (!medicine) {
        console.log('Backend: Medicine not found:', item.medicine);
        return res.status(400).json({ message: `Medicine not found: ${item.medicine}` });
      }

      console.log('Backend: Found medicine:', medicine.name);
      console.log('Backend: Bill items:', bill.items.map(i => ({ 
        medicineId: i.medicine._id || i.medicine, 
        unitType: i.unitType 
      })));

      // Find the item in original bill - try multiple matching strategies
      let originalItem = bill.items.find(billItem => 
        (billItem.medicine._id || billItem.medicine).toString() === item.medicine && 
        billItem.unitType === item.unitType
      );
      
      // If not found by medicine ID, try matching by bill item ID or medicine name
      if (!originalItem) {
        originalItem = bill.items.find(billItem => 
          billItem._id.toString() === item.medicine || 
          billItem.medicineName === item.medicineName
        );
      }

      console.log('Backend: Original item found:', originalItem ? 'Yes' : 'No');

      if (!originalItem) {
        return res.status(400).json({ 
          message: `Item not found in original bill: ${medicine.name} with unit type ${item.unitType}` 
        });
      }

      if (item.quantity > originalItem.quantity) {
        return res.status(400).json({ 
          message: `Return quantity cannot exceed original quantity for ${medicine.name}` 
        });
      }

      const refundAmount = originalItem.unitPrice * item.quantity;
      totalRefund += refundAmount;

      processedItems.push({
        medicine: medicine._id,
        medicineName: medicine.name,
        batchNumber: medicine.batchNumber,
        unitType: item.unitType,
        quantity: item.quantity,
        unitPrice: originalItem.unitPrice,
        totalPrice: refundAmount,
        reason: item.reason
      });

      // Add stock back to medicine
      await addStockBack(medicine, item.quantity, item.unitType);
    }

    // Create return record
    const returnBill = new Return({
      originalBill: bill._id,
      originalBillNumber: bill.billNumber,
      items: processedItems,
      totalRefund,
      refundMethod,
      customerName: customerName || bill.customerName,
      processedBy: req.user._id,
      processedByName: req.user.fullName,
      notes
    });

    await returnBill.save();

    // Update original bill
    bill.isReturned = true;
    bill.returnedAmount += totalRefund;
    await bill.save();

    res.status(201).json({
      message: 'Return processed successfully',
      return: returnBill,
      refundAmount: totalRefund
    });
  } catch (error) {
    console.error('Create return error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get returns
router.get('/', authenticateToken, requireAuth, async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      page = 1, 
      limit = 20 
    } = req.query;

    let query = {};

    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    // Salesman can only see returns they processed
    if (req.user.role === 'salesman') {
      query.processedBy = req.user._id;
    }

    const returns = await Return.find(query)
      .populate('originalBill', 'billNumber customerName totalAmount')
      .populate('processedBy', 'fullName username')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Return.countDocuments(query);

    res.json({
      returns,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get returns error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single return
router.get('/:id', authenticateToken, requireAuth, async (req, res) => {
  try {
    let query = { _id: req.params.id };
    
    if (req.user.role === 'salesman') {
      query.processedBy = req.user._id;
    }

    const returnBill = await Return.findOne(query)
      .populate('originalBill')
      .populate('processedBy', 'fullName username');

    if (!returnBill) {
      return res.status(404).json({ message: 'Return not found' });
    }

    res.json(returnBill);
  } catch (error) {
    console.error('Get return error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to add stock back
async function addStockBack(medicine, quantity, unitType) {
  switch (unitType) {
    case 'box':
      medicine.stock.boxes += quantity;
      break;
    case 'strip':
      medicine.stock.strips += quantity;
      break;
    case 'tablet':
      medicine.stock.tablets += quantity;
      break;
  }
  
  await medicine.save(); // This will recalculate totalTablets
}

module.exports = router;
