const mongoose = require('mongoose');

const stockAdjustmentSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true
  },
  adjustmentType: {
    type: String,
    enum: ['damage', 'employee'],
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unit: {
    type: String,
    enum: ['tablets', 'strips', 'boxes', 'bottles', 'pieces', 'dozens', 'tubes', 'bags'],
    required: true
  },
  reason: {
    type: String,
    required: true,
    maxlength: 500
  },
  employeeName: {
    type: String,
    required: function() {
      return this.adjustmentType === 'employee';
    }
  },
  damageDescription: {
    type: String,
    required: function() {
      return this.adjustmentType === 'damage';
    }
  },
  adjustedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  adjustedByName: {
    type: String,
    required: true
  },
  totalValue: {
    type: Number,
    required: true,
    min: 0
  },
  notes: {
    type: String,
    maxlength: 1000
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
stockAdjustmentSchema.index({ medicine: 1, createdAt: -1 });
stockAdjustmentSchema.index({ adjustmentType: 1, createdAt: -1 });
stockAdjustmentSchema.index({ adjustedBy: 1, createdAt: -1 });

// Virtual for formatted date
stockAdjustmentSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

// Ensure virtual fields are serialized
stockAdjustmentSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('StockAdjustment', stockAdjustmentSchema);
