const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI);

const db = mongoose.connection;

db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
  console.log('Connected to MongoDB');
  await fixAllSyrupStock();
  mongoose.connection.close();
});

async function fixAllSyrupStock() {
  try {
    const Medicine = mongoose.model('Medicine', require('../models/Medicine').schema);
    
    // Find all Syrup medicines
    const syrupMedicines = await Medicine.find({ category: 'Syrup' });
    console.log(`Found ${syrupMedicines.length} Syrup medicines`);
    
    for (const medicine of syrupMedicines) {
      console.log(`\n=== Processing: ${medicine.name} ===`);
      console.log('Before fix:', {
        packs: medicine.stock.packs,
        bottles: medicine.stock.bottles,
        totalBottles: medicine.stock.totalBottles,
        minStockLevel: medicine.minStockLevel
      });
      
      // Ensure packing defaults
      if (!medicine.packing.packToBottles) {
        medicine.packing.packToBottles = 12; // Default bottles per pack
      }
      
      // Ensure stock defaults
      medicine.stock.packs = medicine.stock.packs || 0;
      medicine.stock.bottles = medicine.stock.bottles || 0;
      
      // Recalculate totalBottles
      const packToBottles = medicine.packing.packToBottles || 1;
      medicine.stock.totalBottles = 
        (medicine.stock.packs * packToBottles) + medicine.stock.bottles;
      
      // Remove obsolete fields
      medicine.stock.totalMl = undefined;
      medicine.stock.ml = undefined;
      medicine.stock.totalTablets = undefined;
      medicine.stock.tablets = undefined;
      medicine.stock.strips = undefined;
      medicine.stock.boxes = undefined;
      
      // Save the medicine
      await medicine.save();
      
      console.log('After fix:', {
        packs: medicine.stock.packs,
        bottles: medicine.stock.bottles,
        totalBottles: medicine.stock.totalBottles,
        minStockLevel: medicine.minStockLevel,
        isLowStock: medicine.stock.totalBottles < medicine.minStockLevel
      });
    }
    
    console.log('\n✅ All Syrup medicines have been fixed!');
    
  } catch (error) {
    console.error('Error fixing Syrup stock:', error);
  }
}
