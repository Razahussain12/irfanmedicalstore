const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
  console.log('Connected to MongoDB');
  await forceRecalculateAll();
  mongoose.connection.close();
});

async function forceRecalculateAll() {
  try {
    const Medicine = mongoose.model('Medicine', require('../models/Medicine').schema);
    
    // Find all medicines
    const allMedicines = await Medicine.find({ isActive: true });
    console.log(`Found ${allMedicines.length} active medicines to recalculate`);
    
    for (const medicine of allMedicines) {
      console.log(`\n=== Processing: ${medicine.name} (${medicine.category}) ===`);
      
      // Force save to trigger pre-save hook recalculation
      await medicine.save();
      
      // Reload to see updated values
      const updated = await Medicine.findById(medicine._id)
        .select('+stock.totalBottles +stock.totalTablets +stock.totalCapsules +stock.totalTubes +stock.totalVials +stock.totalDrips +stock.totalUnits');
      
      // Show relevant total for category
      let totalField = '';
      let totalValue = 0;
      
      if (updated.category === 'Syrup' || updated.category === 'Drops') {
        totalField = 'totalBottles';
        totalValue = updated.stock.totalBottles || 0;
      } else if (updated.category === 'Tablet') {
        totalField = 'totalTablets';
        totalValue = updated.stock.totalTablets || 0;
      } else if (updated.category === 'Capsule') {
        totalField = 'totalCapsules';
        totalValue = updated.stock.totalCapsules || 0;
      } else if (updated.category === 'Cream') {
        totalField = 'totalTubes';
        totalValue = updated.stock.totalTubes || 0;
      } else if (updated.category === 'Injection') {
        totalField = 'totalVials';
        totalValue = updated.stock.totalVials || 0;
      } else if (updated.category === 'Drip') {
        totalField = 'totalDrips';
        totalValue = updated.stock.totalDrips || 0;
      }
      
      const isLowStock = totalValue < updated.minStockLevel;
      
      console.log(`${totalField}: ${totalValue}`);
      console.log(`Min Stock Level: ${updated.minStockLevel}`);
      console.log(`Status: ${isLowStock ? 'LOW STOCK' : 'GOOD'}`);
    }
    
    console.log('\n✅ All medicines recalculated successfully!');
    
  } catch (error) {
    console.error('Error recalculating medicines:', error);
  }
}
