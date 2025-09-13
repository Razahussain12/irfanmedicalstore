const express = require('express');
const { body, validationResult } = require('express-validator');
const Bill = require('../models/Bill');
const Return = require('../models/Return');
const Medicine = require('../models/Medicine');
const { authenticateToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

// Sync offline data to server
router.post('/upload', authenticateToken, requireAuth, [
  body('bills').optional().isArray(),
  body('returns').optional().isArray(),
  body('medicineUpdates').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { bills = [], returns = [], medicineUpdates = [] } = req.body;
    const syncResults = {
      bills: { success: 0, failed: 0, errors: [] },
      returns: { success: 0, failed: 0, errors: [] },
      medicineUpdates: { success: 0, failed: 0, errors: [] }
    };

    // Sync bills
    for (const billData of bills) {
      try {
        // Check if bill already exists
        const existingBill = await Bill.findOne({ billNumber: billData.billNumber });
        if (existingBill) {
          syncResults.bills.failed++;
          syncResults.bills.errors.push(`Bill ${billData.billNumber} already exists`);
          continue;
        }

        // Validate stock availability
        let stockValid = true;
        for (const item of billData.items) {
          const medicine = await Medicine.findById(item.medicine);
          if (!medicine) {
            stockValid = false;
            break;
          }
          
          const requiredTablets = calculateTabletsNeeded(item.quantity, item.unitType, medicine.packing);
          if (medicine.stock.totalTablets < requiredTablets) {
            stockValid = false;
            break;
          }
        }

        if (!stockValid) {
          syncResults.bills.failed++;
          syncResults.bills.errors.push(`Insufficient stock for bill ${billData.billNumber}`);
          continue;
        }

        // Create bill and update stock
        const bill = new Bill({
          ...billData,
          salesman: req.user._id,
          salesmanName: req.user.fullName,
          syncStatus: 'synced'
        });

        await bill.save();

        // Update medicine stock
        for (const item of billData.items) {
          const medicine = await Medicine.findById(item.medicine);
          const tabletsToDeduct = calculateTabletsNeeded(item.quantity, item.unitType, medicine.packing);
          await deductStock(medicine, tabletsToDeduct);
        }

        syncResults.bills.success++;
      } catch (error) {
        syncResults.bills.failed++;
        syncResults.bills.errors.push(`Error processing bill: ${error.message}`);
      }
    }

    // Sync returns
    for (const returnData of returns) {
      try {
        const existingReturn = await Return.findOne({ returnNumber: returnData.returnNumber });
        if (existingReturn) {
          syncResults.returns.failed++;
          syncResults.returns.errors.push(`Return ${returnData.returnNumber} already exists`);
          continue;
        }

        const returnBill = new Return({
          ...returnData,
          processedBy: req.user._id,
          processedByName: req.user.fullName,
          syncStatus: 'synced'
        });

        await returnBill.save();

        // Add stock back
        for (const item of returnData.items) {
          const medicine = await Medicine.findById(item.medicine);
          if (medicine) {
            await addStockBack(medicine, item.quantity, item.unitType);
          }
        }

        syncResults.returns.success++;
      } catch (error) {
        syncResults.returns.failed++;
        syncResults.returns.errors.push(`Error processing return: ${error.message}`);
      }
    }

    // Sync medicine updates
    for (const update of medicineUpdates) {
      try {
        await Medicine.findByIdAndUpdate(update.medicineId, update.data, { runValidators: true });
        syncResults.medicineUpdates.success++;
      } catch (error) {
        syncResults.medicineUpdates.failed++;
        syncResults.medicineUpdates.errors.push(`Error updating medicine: ${error.message}`);
      }
    }

    res.json({
      message: 'Sync completed',
      results: syncResults
    });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ message: 'Server error during sync' });
  }
});

// Download latest data for offline use
router.get('/download', authenticateToken, requireAuth, async (req, res) => {
  try {
    const { lastSync } = req.query;
    let query = {};
    
    if (lastSync) {
      query.updatedAt = { $gt: new Date(lastSync) };
    }

    // Get updated medicines
    const medicines = await Medicine.find({ ...query, isActive: true });

    // Get recent bills (last 30 days or since lastSync)
    const billQuery = { ...query };
    if (!lastSync) {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      billQuery.createdAt = { $gte: thirtyDaysAgo };
    }

    const bills = await Bill.find(billQuery).populate('items.medicine', 'name');
    const returns = await Return.find(billQuery).populate('originalBill', 'billNumber');

    res.json({
      medicines,
      bills,
      returns,
      syncTimestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Download sync data error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper functions
function calculateTabletsNeeded(quantity, unitType, packing) {
  switch (unitType) {
    case 'box':
      return quantity * packing.totalTabletsPerBox;
    case 'strip':
      return quantity * packing.stripToTablets;
    case 'tablet':
      return quantity;
    default:
      throw new Error('Invalid unit type');
  }
}

async function deductStock(medicine, tabletsToDeduct) {
  let remaining = tabletsToDeduct;
  
  if (remaining > 0 && medicine.stock.tablets > 0) {
    const deductFromTablets = Math.min(remaining, medicine.stock.tablets);
    medicine.stock.tablets -= deductFromTablets;
    remaining -= deductFromTablets;
  }
  
  if (remaining > 0 && medicine.stock.strips > 0) {
    const stripsNeeded = Math.ceil(remaining / medicine.packing.stripToTablets);
    const stripsToDeduct = Math.min(stripsNeeded, medicine.stock.strips);
    medicine.stock.strips -= stripsToDeduct;
    remaining -= stripsToDeduct * medicine.packing.stripToTablets;
    
    if (remaining < 0) {
      medicine.stock.tablets += Math.abs(remaining);
    }
    remaining = Math.max(0, remaining);
  }
  
  if (remaining > 0 && medicine.stock.boxes > 0) {
    const boxesNeeded = Math.ceil(remaining / medicine.packing.totalTabletsPerBox);
    const boxesToDeduct = Math.min(boxesNeeded, medicine.stock.boxes);
    medicine.stock.boxes -= boxesToDeduct;
    remaining -= boxesToDeduct * medicine.packing.totalTabletsPerBox;
    
    if (remaining < 0) {
      const excessTablets = Math.abs(remaining);
      const excessStrips = Math.floor(excessTablets / medicine.packing.stripToTablets);
      medicine.stock.strips += excessStrips;
      medicine.stock.tablets += excessTablets % medicine.packing.stripToTablets;
    }
  }
  
  await medicine.save();
}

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
  
  await medicine.save();
}

module.exports = router;
