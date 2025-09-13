// const mongoose = require('mongoose');

// const dynamicPackingSchema = new mongoose.Schema({
//   hierarchy: { type: [String], required: true }, // e.g. ["Box", "Strip", "Tablet"]
//   conversionFactors: { type: Object, required: true }, // e.g. { Box: 10, Strip: 10 }
//   baseUnit: { type: String, required: true }, // e.g. "Tablet", "ml", "g", "Test"
// });

// const medicineSchema = new mongoose.Schema({
//   name: { type: String, required: true, trim: true, index: true },
//   medicineType: { type: String, required: true }, // e.g. Tablet, Capsule, Syrup, etc.
//   packing: { type: dynamicPackingSchema, required: true },
//   stock: { type: Object, required: true }, // e.g. { Box: 2, Strip: 5, Tablet: 7 }
//   totalBaseStock: { type: Number, default: 0 }, // always in base unit
//   manufacturer: { type: String, required: true },
//   supplier: { type: String, required: true },
//   batchNumber: { type: String, required: true },
//   expiryDate: { type: Date, required: true, index: true },
//   purchasePrice: { type: Number, required: true, min: 0 },
//   sellingPrice: { type: Number, required: true, min: 0 },
//   minStockLevel: { type: Number, default: 10 },
//   isActive: { type: Boolean, default: true },
//   description: String,
//   sideEffects: String,
//   dosage: String
// }, {
//   timestamps: true
// });

// medicineSchema.index({ name: 'text', manufacturer: 'text', medicineType: 'text' });

// module.exports = mongoose.model('Medicine', medicineSchema);

const mongoose = require('mongoose');

// Packing schema
const dynamicPackingSchema = new mongoose.Schema({
  hierarchy: {
    type: [String],
    required: true,
    validate: {
      validator: (arr) => arr.length >= 1,
      message: 'Packing hierarchy must have at least one level',
    },
  },
  conversionFactors: {
    type: Map,
    of: Number,
    required: true,
    validate: {
      validator: (map) => Array.from(map.values()).every((v) => v > 0),
      message: 'All conversion factors must be positive numbers',
    },
  },
  baseUnit: { type: String, required: true },
});

const stockSchema = new mongoose.Schema({}, { strict: false });

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    medicineType: { type: String, required: true },
    packing: { type: dynamicPackingSchema, required: true },
    stock: { type: stockSchema, required: true },
    totalBaseStock: { type: Number, default: 0 },
    manufacturer: { type: String, required: true },
    supplier: { type: String, required: true },
    batchNumber: { type: String, required: true, index: true },
    expiryDate: { type: Date, required: true, index: true },
    purchasePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    minStockLevel: { type: Number, default: 10 },
    isActive: { type: Boolean, default: true },
    description: { type: String, default: '' },
    sideEffects: { type: String, default: '' },
    dosage: { type: String, default: '' },
  },
  { timestamps: true }
);

medicineSchema.index({ name: 'text', manufacturer: 'text', medicineType: 'text' });

module.exports = mongoose.model('Medicine', medicineSchema);
