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
  await testStockCalculations();
  mongoose.connection.close();
});

async function testStockCalculations() {
  try {
    const Medicine = mongoose.model('Medicine', require('../models/Medicine').schema);
    
    // Test all categories
    const categories = ['Syrup', 'Drops', 'Tablet', 'Capsule', 'Cream', 'Injection', 'Drip'];
    
    for (const category of categories) {
      console.log(`\n=== TESTING ${category.toUpperCase()} CATEGORY ===`);
      
      const medicines = await Medicine.find({ category, isActive: true })
        .select('+stock.totalBottles +stock.totalTablets +stock.totalCapsules +stock.totalTubes +stock.totalVials +stock.totalDrips +stock.totalUnits');
      
      if (medicines.length === 0) {
        console.log(`No ${category} medicines found`);
        continue;
      }
      
      medicines.forEach(medicine => {
        console.log(`\n${medicine.name}:`);
        console.log('Stock:', JSON.stringify(medicine.stock, null, 2));
        console.log('Min Stock Level:', medicine.minStockLevel);
        
        // Determine correct total field
        let totalStock = 0;
        let totalField = '';
        
        if (category === 'Syrup' || category === 'Drops') {
          totalStock = medicine.stock.totalBottles || 0;
          totalField = 'totalBottles';
        } else if (category === 'Tablet') {
          totalStock = medicine.stock.totalTablets || 0;
          totalField = 'totalTablets';
        } else if (category === 'Capsule') {
          totalStock = medicine.stock.totalCapsules || 0;
          totalField = 'totalCapsules';
        } else if (category === 'Cream') {
          totalStock = medicine.stock.totalTubes || 0;
          totalField = 'totalTubes';
        } else if (category === 'Injection') {
          totalStock = medicine.stock.totalVials || 0;
          totalField = 'totalVials';
        } else if (category === 'Drip') {
          totalStock = medicine.stock.totalDrips || 0;
          totalField = 'totalDrips';
        }
        
        const isLowStock = totalStock < medicine.minStockLevel;
        
        console.log(`${totalField}: ${totalStock}`);
        console.log(`Is Low Stock: ${isLowStock ? 'YES' : 'NO'}`);
        console.log(`Status: ${isLowStock ? 'LOW STOCK' : 'GOOD'}`);
        
        // Verify calculation is correct
        if (totalStock === 0 && (medicine.stock.packs > 0 || medicine.stock.bottles > 0 || medicine.stock.boxes > 0)) {
          console.log('⚠️  WARNING: Total is 0 but raw stock exists - needs recalculation');
        }
      });
    }
    
  } catch (error) {
    console.error('Error testing stock calculations:', error);
  }
}
