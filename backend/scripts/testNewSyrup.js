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
  await testNewSyrupMedicine();
  mongoose.connection.close();
});

async function testNewSyrupMedicine() {
  try {
    const Medicine = mongoose.model('Medicine', require('../models/Medicine').schema);
    
    // Find the newly added Syrup medicine (Burfan)
    const burfan = await Medicine.findOne({ name: 'Burfan', category: 'Syrup' });
    
    if (burfan) {
      console.log('\n=== BURFAN SYRUP (NEW MEDICINE) ===');
      console.log('Name:', burfan.name);
      console.log('Category:', burfan.category);
      console.log('Stock:', JSON.stringify(burfan.stock, null, 2));
      console.log('Packing:', JSON.stringify(burfan.packing, null, 2));
      console.log('Min Stock Level:', burfan.minStockLevel);
      
      // Check stock calculation
      const totalBottles = burfan.stock.totalBottles || 0;
      const minStock = burfan.minStockLevel || 10;
      const isLowStock = totalBottles < minStock;
      
      console.log('\n=== STOCK ANALYSIS ===');
      console.log('Total Bottles:', totalBottles);
      console.log('Min Stock Level:', minStock);
      console.log('Is Low Stock?', isLowStock);
      console.log('Should show:', isLowStock ? 'LOW STOCK' : 'GOOD');
      
      // Force recalculation by saving
      console.log('\n=== FORCING RECALCULATION ===');
      await burfan.save();
      
      console.log('After save - Total Bottles:', burfan.stock.totalBottles);
      console.log('After save - Is Low Stock?', burfan.stock.totalBottles < burfan.minStockLevel);
      
    } else {
      console.log('Burfan Syrup not found');
      
      // List all Syrup medicines
      const allSyrups = await Medicine.find({ category: 'Syrup' });
      console.log('Available Syrup medicines:');
      allSyrups.forEach(syrup => {
        console.log(`- ${syrup.name}: ${syrup.stock.totalBottles || 0} bottles`);
      });
    }
    
  } catch (error) {
    console.error('Error testing new Syrup medicine:', error);
  }
}
