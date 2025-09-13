const mongoose = require('mongoose');

const returnItemSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true
  },
  medicineName: { type: String, required: true },
  batchNumber: { type: String, required: true },
  unitType: {
    type: String,
    enum: ['box', 'strip', 'tablet'],
    required: true
  },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  reason: {
    type: String,
    enum: ['expired', 'damaged', 'wrong_medicine', 'customer_request', 'other'],
    required: true
  }
});

const returnSchema = new mongoose.Schema({
  returnNumber: {
    type: String,
    required: true,
    unique: true
  },
  originalBill: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bill',
    required: true
  },
  originalBillNumber: { type: String, required: true },
  items: [returnItemSchema],
  totalRefund: { type: Number, required: true, min: 0 },
  refundMethod: {
    type: String,
    enum: ['cash', 'card', 'credit'],
    default: 'cash'
  },
  customerName: String,
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  processedByName: { type: String, required: true },
  notes: String,
  syncStatus: {
    type: String,
    enum: ['synced', 'pending', 'offline'],
    default: 'synced'
  }
}, {
  timestamps: true
});

// Generate return number before saving
returnSchema.pre('save', async function(next) {
  if (!this.returnNumber) {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.constructor.countDocuments({
      createdAt: {
        $gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        $lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
      }
    });
    this.returnNumber = `RT${dateStr}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Return', returnSchema);
