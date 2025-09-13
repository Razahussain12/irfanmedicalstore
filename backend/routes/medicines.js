const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireAuth, requireAdmin } = require('../middleware/auth');
const medicineController = require('../controllers/medicineController');
const Medicine = require('../models/Medicine');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

// Get all medicines with search and filters
router.get('/', authenticateToken, requireAuth, medicineController.getAllMedicines);

// Get a single medicine
router.get('/:id', authenticateToken, requireAuth, medicineController.getMedicine);

// Create a new medicine
router.post(
  '/',
  authenticateToken,
  requireAdmin,
  [
    body('name').trim().notEmpty().withMessage('Medicine name is required'),
    body('medicineType').trim().notEmpty().withMessage('Medicine type is required'),
    body('packing').isObject().withMessage('Packing is required'),
    body('packing.hierarchy').isArray({ min: 1 }).withMessage('Packing hierarchy is required'),
    body('packing.conversionFactors').isObject().withMessage('Conversion factors are required'),
    body('packing.baseUnit').trim().notEmpty().withMessage('Base unit is required'),
    body('stock').isObject().withMessage('Stock is required'),
    body('manufacturer').trim().notEmpty().withMessage('Manufacturer is required'),
    body('supplier').trim().notEmpty().withMessage('Supplier is required'),
    body('batchNumber').trim().notEmpty().withMessage('Batch number is required'),
    body('expiryDate').isISO8601().withMessage('Valid expiry date is required'),
    body('purchasePrice').isFloat({ min: 0 }).withMessage('Valid purchase price is required'),
    body('sellingPrice').isFloat({ min: 0 }).withMessage('Valid selling price is required'),
  ],
  validate,
  medicineController.createMedicine
);

// Update a medicine
router.put(
  '/:id',
  authenticateToken,
  requireAdmin,
  [
    body('name').trim().notEmpty().withMessage('Medicine name is required'),
    body('medicineType').trim().notEmpty().withMessage('Medicine type is required'),
    body('packing').isObject().withMessage('Packing is required'),
    body('packing.hierarchy').isArray({ min: 1 }).withMessage('Packing hierarchy is required'),
    body('packing.conversionFactors').isObject().withMessage('Conversion factors are required'),
    body('packing.baseUnit').trim().notEmpty().withMessage('Base unit is required'),
    body('stock').isObject().withMessage('Stock is required'),
    body('manufacturer').trim().notEmpty().withMessage('Manufacturer is required'),
    body('supplier').trim().notEmpty().withMessage('Supplier is required'),
    body('batchNumber').trim().notEmpty().withMessage('Batch number is required'),
    body('expiryDate').isISO8601().withMessage('Valid expiry date is required'),
    body('purchasePrice').isFloat({ min: 0 }).withMessage('Valid purchase price is required'),
    body('sellingPrice').isFloat({ min: 0 }).withMessage('Valid selling price is required'),
  ],
  validate,
  medicineController.updateMedicine
);

// Update medicine stock
router.patch(
  '/:id/stock',
  authenticateToken,
  requireAdmin,
  [
    body('boxes').optional().isInt({ min: 0 }),
    body('strips').optional().isInt({ min: 0 }),
    body('tablets').optional().isInt({ min: 0 }),
    body('capsules').optional().isInt({ min: 0 }),
    body('vials').optional().isInt({ min: 0 }),
    body('tubes').optional().isInt({ min: 0 }),
    body('packs').optional().isInt({ min: 0 }),
    body('bottles').optional().isInt({ min: 0 }),
    body('ml').optional().isInt({ min: 0 }),
    body('units').optional().isInt({ min: 0 }),
    body('drips').optional().isInt({ min: 0 })
  ],
  validate,
  medicineController.updateStock
);

// Delete a medicine (soft delete)
router.delete('/:id', authenticateToken, requireAdmin, medicineController.deleteMedicine);

// Recalculate all medicine totals
router.post('/recalculate-totals', authenticateToken, requireAdmin, medicineController.recalcTotals);

// Get notifications (low stock & expiry alerts)
router.get('/notifications/alerts', authenticateToken, requireAuth, async (req, res) => {
  try {
    const now = new Date();
    const medicines = await Medicine.find({ isActive: true });

    // Fallback-safe filtering in JS
    const lowStock = medicines.filter(med =>
      typeof med.totalBaseStock === 'number' &&
      typeof med.minStockLevel === 'number' &&
      med.totalBaseStock < med.minStockLevel
    );
    const expired = medicines.filter(med =>
      med.expiryDate && new Date(med.expiryDate) <= now
    );
    const nearExpiry = medicines.filter(med =>
      med.expiryDate &&
      new Date(med.expiryDate) > now &&
      new Date(med.expiryDate) <= new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
    );

    res.json({
      lowStock,
      expired,
      nearExpiry,
      counts: {
        lowStock: lowStock.length,
        expired: expired.length,
        nearExpiry: nearExpiry.length,
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch notifications', error: error.message });
  }
});

module.exports = router;