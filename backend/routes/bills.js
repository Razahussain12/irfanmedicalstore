const express = require('express');
const router = express.Router();

const { body, validationResult } = require('express-validator');
const Bill = require('../models/Bill');
const Medicine = require('../models/Medicine');
const { authenticateToken, requireAuth } = require('../middleware/auth');

// Helper: Get available stock for the requested unit type (Box, Strip, Tablet, etc.)
function getAvailableStock(medicine, unitType) {
  if (!medicine || !medicine.stock) return 0;
  if (medicine.packing && medicine.packing.hierarchy) {
    const hierarchy = medicine.packing.hierarchy;
    const key = hierarchy.find(h => h.toLowerCase() === unitType.toLowerCase());
    if (key && medicine.stock[key] !== undefined) return medicine.stock[key];
  }
  let key = unitType.charAt(0).toUpperCase() + unitType.slice(1).toLowerCase();
  if (medicine.stock[key] !== undefined) return medicine.stock[key];
  if (medicine.stock[unitType.toLowerCase()] !== undefined) return medicine.stock[unitType.toLowerCase()];
  if (medicine.totalBaseStock !== undefined) return medicine.totalBaseStock;
  return 0;
}

// Sync lower units and totalBaseStock after any update/deduction
function syncPackingStock(medicine) {
  if (!medicine.packing || !medicine.packing.hierarchy || !medicine.packing.conversionFactors) return;
  const hierarchy = medicine.packing.hierarchy;
  const conversionFactors = medicine.packing.conversionFactors;
  let stock = medicine.stock || {};

  // Recalculate lower units from higher
  for (let i = 0; i < hierarchy.length - 1; i++) {
    const upper = hierarchy[i];
    const lower = hierarchy[i + 1];
    stock[lower] = (stock[upper] || 0) * (conversionFactors[upper] || 1);
  }

  // Calculate total base stock
  let total = 0;
  for (let i = 0; i < hierarchy.length; i++) {
    let multiplier = 1;
    for (let j = i; j < hierarchy.length - 1; j++) {
      multiplier *= conversionFactors[hierarchy[j]] || 1;
    }
    total += (stock[hierarchy[i]] || 0) * multiplier;
  }
  medicine.totalBaseStock = total;
  medicine.stock = stock;
}

/**
 * Deduct the correct stock for the correct unit type.
 * For example, if selling 10 strips, decrease strips by 10.
 * After deduction, recalculate all lower units from higher.
 */
function deductStock(medicine, unitType, qty) {
  if (!medicine.packing || !medicine.packing.hierarchy) return false;
  const hierarchy = medicine.packing.hierarchy;
  const key = hierarchy.find(h => h.toLowerCase() === unitType.toLowerCase());
  if (!key || medicine.stock[key] === undefined) return false;

  // Deduct only from the purchased unit
  medicine.stock[key] = Math.max(0, medicine.stock[key] - qty);

  // Now recalculate all lower units from higher units
  for (let i = 0; i < hierarchy.length - 1; i++) {
    const upper = hierarchy[i];
    const lower = hierarchy[i + 1];
    medicine.stock[lower] = (medicine.stock[upper] || 0) * (medicine.packing.conversionFactors[upper] || 1);
  }

  // Calculate total base stock
  let total = 0;
  for (let i = 0; i < hierarchy.length; i++) {
    let multiplier = 1;
    for (let j = i; j < hierarchy.length - 1; j++) {
      multiplier *= medicine.packing.conversionFactors[hierarchy[j]] || 1;
    }
    total += (medicine.stock[hierarchy[i]] || 0) * multiplier;
  }
  medicine.totalBaseStock = total;

  return true;
}

// --- ROUTES ---

// CREATE BILL
router.post('/', authenticateToken, requireAuth, [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.medicine').notEmpty().withMessage('Medicine ID is required'),
  body('items.*.unitType').notEmpty().withMessage('Unit type is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('totalAmount').isFloat({ min: 0 }).withMessage('Valid total amount is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0]?.msg || 'Validation error', errors: errors.array() });
    }

    const {
      items,
      customerName = 'Walk-in Customer',
      customerPhone = '',
      doctorName = '',
      roomNumber = '',
      patientName = '',
      paymentMethod = 'cash',
      discount = 0,
      tax = 0,
      notes = ''
    } = req.body;

    let subtotal = 0;
    const processedItems = [];

    for (const item of items) {
      const medicine = await Medicine.findById(item.medicine);
      if (!medicine || !medicine.isActive) {
        return res.status(400).json({ message: `Medicine not found: ${item.medicine}` });
      }

      let unitTypeKey = medicine.packing.hierarchy.find(h => h.toLowerCase() === item.unitType.toLowerCase()) || item.unitType.charAt(0).toUpperCase() + item.unitType.slice(1).toLowerCase();
      let availableStock = getAvailableStock(medicine, unitTypeKey);

      if (availableStock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${medicine.name}. Available: ${availableStock}, Required: ${item.quantity}`
        });
      }

      // Deduct stock from correct unit and sync
      deductStock(medicine, item.unitType, item.quantity);
      await medicine.save();

      // Calculate prices (unitPrice can be actual sale price, adjust logic as needed)
      const unitPrice = medicine.sellingPrice;
      const totalPrice = unitPrice * item.quantity;

      processedItems.push({
        medicine: medicine._id,
        medicineName: medicine.name,
        batchNumber: medicine.batchNumber,
        unitType: item.unitType,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        expiryDate: medicine.expiryDate
      });

      subtotal += totalPrice;
    }

    const totalAmount = subtotal - discount + tax;

    // Ensure salesman and salesmanName are present
    const salesmanId = req.user?._id;
    const salesmanName = req.user?.fullName || req.user?.username || 'Salesman';

    if (!salesmanId || !salesmanName) {
      return res.status(400).json({ message: 'Salesman information is required for billing.' });
    }

    const bill = new Bill({
      items: processedItems,
      subtotal,
      discount,
      tax,
      totalAmount,
      paymentMethod,
      customerName,
      customerPhone,
      doctorName,
      roomNumber,
      patientName,
      salesman: salesmanId,
      salesmanName,
      notes
    });

    await bill.save();
    await bill.populate('items.medicine', 'name medicineType manufacturer');

    res.status(201).json({
      message: 'Bill created successfully',
      bill
    });
  } catch (error) {
    console.error('Create bill error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET BILL LIST (history, search, filter, pagination)
router.get('/', authenticateToken, requireAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      startDate,
      endDate,
      paymentMethod,
    } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { customerName: { $regex: search, $options: 'i' } },
        { billNumber: { $regex: search, $options: 'i' } },
        { customerPhone: { $regex: search, $options: 'i' } },
        { patientName: { $regex: search, $options: 'i' } },
        { doctorName: { $regex: search, $options: 'i' } },
        { salesmanName: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }

    if (paymentMethod) {
      query.paymentMethod = paymentMethod;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const skip = (Number(page) - 1) * Number(limit);

    const total = await Bill.countDocuments(query);

    const bills = await Bill.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('items.medicine', 'name medicineType manufacturer');

    res.json({
      bills,
      total,
      currentPage: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    console.error('Fetch bills error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET BILL BY ID
router.get('/:id', authenticateToken, requireAuth, async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('items.medicine', 'name medicineType manufacturer');
    if (!bill) return res.status(404).json({ message: 'Bill not found' });
    res.json(bill);
  } catch (error) {
    console.error('Fetch bill by ID error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;