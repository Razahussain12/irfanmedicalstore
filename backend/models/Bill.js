const mongoose = require('mongoose');

const billItemSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true
  },
  medicineName: { type: String, required: true },
  batchNumber: { type: String, required: true },
  unitType: {
    type: String,
    enum: ['box', 'strip', 'tablet', 'capsule', 'vial', 'tube', 'pack', 'bottle', 'drip', 'unit'],
    required: true
  },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  expiryDate: { type: Date, required: true }
});

const billSchema = new mongoose.Schema({
  billNumber: {
    type: String,
    unique: true
  },
  items: [billItemSchema],
  subtotal: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  tax: { type: Number, default: 0, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'credit', 'online'],
    default: 'cash'
  },
  customerName: { type: String, default: 'Walk-in Customer' },
  customerPhone: { type: String, default: '' },
  doctorName: { type: String, default: '' },
  roomNumber: { type: String, default: '' },
  patientName: { type: String, default: '' },
  salesman: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  salesmanName: { type: String, required: true },
  isReturned: { type: Boolean, default: false },
  returnedAmount: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  syncStatus: {
    type: String,
    enum: ['synced', 'pending', 'offline'],
    default: 'synced'
  }
}, {
  timestamps: true
});

// Generate bill number before saving
billSchema.pre('save', async function(next) {
  if (!this.billNumber) {
    try {
      const today = new Date();
      const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
      const count = await this.constructor.countDocuments({
        createdAt: {
          $gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
          $lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
        }
      });
      this.billNumber = `IP${dateStr}${String(count + 1).padStart(4, '0')}`;
    } catch (error) {
      console.error('Error generating bill number:', error);
      // Fallback bill number generation
      const timestamp = Date.now();
      this.billNumber = `IP${timestamp}`;
    }
  }
  next();
});

module.exports = mongoose.model('Bill', billSchema);