const Medicine = require('../models/Medicine');

// Helper: calculate stock in base units
function calculateTotalBaseStock(packing, stock) {
  if (!packing || !packing.hierarchy || !packing.baseUnit) return 0;

  const levels = packing.hierarchy;
  const factors = packing.conversionFactors || {};
  let total = 0;

  for (let i = 0; i < levels.length; i++) {
    let multiplier = 1;
    for (let j = i; j < levels.length - 1; j++) {
      multiplier *= factors[levels[j]] || 1;
    }
    total += (stock[levels[i]] || 0) * multiplier;
  }

  return total;
}

// Normalize stock: ensure all levels exist
function normalizeStock(packing, stock) {
  const normalized = {};
  if (!packing?.hierarchy) return stock || {};
  packing.hierarchy.forEach((level) => {
    normalized[level] = stock?.[level] || 0;
  });
  return normalized;
}

const createMedicine = async (req, res) => {
  try {
    let data = req.body;
    data.stock = normalizeStock(data.packing, data.stock);
    data.totalBaseStock = calculateTotalBaseStock(data.packing, data.stock);
    const medicine = new Medicine(data);
    await medicine.save();
    res.status(201).json(medicine);
  } catch (error) {
    res.status(400).json({ message: 'Error creating medicine', error: error.message });
  }
};

const getAllMedicines = async (req, res) => {
  try {
    const { search, expired, lowStock, page = 1, limit = 20, sortBy = 'name', sortOrder = 'asc' } = req.query;
    let query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { manufacturer: { $regex: search, $options: 'i' } },
        { medicineType: { $regex: search, $options: 'i' } },
      ];
    }

    if (expired === 'true') query.expiryDate = { $lt: new Date() };
    if (lowStock === 'true') query.$expr = { $lt: ['$totalBaseStock', '$minStockLevel'] };

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const medicines = await Medicine.find(query)
      .sort(sortOptions)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Medicine.countDocuments(query);

    res.json({ medicines, totalPages: Math.ceil(total / limit), total });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine || !medicine.isActive) return res.status(404).json({ message: 'Not found' });
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateMedicine = async (req, res) => {
  try {
    let data = req.body;
    data.stock = normalizeStock(data.packing, data.stock);
    data.totalBaseStock = calculateTotalBaseStock(data.packing, data.stock);
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!medicine) return res.status(404).json({ message: 'Not found' });
    res.json(medicine);
  } catch (error) {
    res.status(400).json({ message: 'Error updating medicine', error: error.message });
  }
};

const updateStock = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ message: 'Not found' });

    Object.keys(req.body).forEach((k) => {
      medicine.stock[k] = req.body[k];
    });

    medicine.stock = normalizeStock(medicine.packing, medicine.stock);
    medicine.totalBaseStock = calculateTotalBaseStock(medicine.packing, medicine.stock);
    await medicine.save();

    res.json(medicine);
  } catch (error) {
    res.status(400).json({ message: 'Error updating stock', error: error.message });
  }
};

const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!medicine) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const recalcTotals = async (req, res) => {
  try {
    const meds = await Medicine.find({});
    for (const med of meds) {
      med.stock = normalizeStock(med.packing, med.stock);
      med.totalBaseStock = calculateTotalBaseStock(med.packing, med.stock);
      await med.save();
    }
    res.json({ message: 'Recalculated totals' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createMedicine,
  getAllMedicines,
  getMedicine,
  updateMedicine,
  updateStock,
  deleteMedicine,
  recalcTotals,
};