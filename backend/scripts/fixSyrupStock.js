const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://ihsanraza:ihsanraza@cluster0.ixhqy.mongodb.net/irfan_pharmacy?retryWrites=true&w=majority')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const medicineSchema = new mongoose.Schema({}, { strict: false });
const Medicine = mongoose.model('Medicine', medicineSchema);

async function fixSyrupStock() {
  try {
    console.log('Starting Syrup stock fix...');
    
    // Find all Syrup medicines
    const syrupMedicines = await Medicine.find({ category: 'Syrup' });
    console.log(`Found ${syrupMedicines.length} Syrup medicines`);
    
    for (const medicine of syrupMedicines) {
      console.log(`Fixing ${medicine.name}...`);
      
      // Calculate totalBottles from existing stock
      const packs = medicine.stock?.packs || 0;
      const bottles = medicine.stock?.bottles || 0;
      const packToBottles = medicine.packing?.packToBottles || 12; // Default from your data
      
      const totalBottles = (packs * packToBottles) + bottles;
      
      // Update the medicine
      await Medicine.updateOne(
        { _id: medicine._id },
        { 
          $set: { 
            'stock.totalBottles': totalBottles 
          },
          $unset: { 
            'stock.totalMl': 1,
            'stock.ml': 1,
            'packing.bottleToMl': 1,
            'packing.bottleToDrip': 1,
            'packing.boxToStrips': 1,
            'packing.stripToTablets': 1,
            'packing.totalTabletsPerBox': 1
          }
        }
      );
      
      console.log(`✅ Fixed ${medicine.name}: ${totalBottles} bottles`);
    }
    
    // Fix Drops medicines
    const dropsMedicines = await Medicine.find({ category: 'Drops' });
    console.log(`Found ${dropsMedicines.length} Drops medicines`);
    
    for (const medicine of dropsMedicines) {
      console.log(`Fixing ${medicine.name}...`);
      
      const boxes = medicine.stock?.boxes || 0;
      const bottles = medicine.stock?.bottles || 0;
      const boxToBottles = medicine.packing?.boxToBottles || 1;
      
      const totalBottles = (boxes * boxToBottles) + bottles;
      
      await Medicine.updateOne(
        { _id: medicine._id },
        { 
          $set: { 
            'stock.totalBottles': totalBottles 
          },
          $unset: { 
            'stock.totalMl': 1,
            'stock.ml': 1,
            'stock.packs': 1,
            'packing.packToBottles': 1,
            'packing.bottleToMl': 1
          }
        }
      );
      
      console.log(`✅ Fixed ${medicine.name}: ${totalBottles} bottles`);
    }
    
    // Fix Cream medicines
    const creamMedicines = await Medicine.find({ category: 'Cream' });
    console.log(`Found ${creamMedicines.length} Cream medicines`);
    
    for (const medicine of creamMedicines) {
      console.log(`Fixing ${medicine.name}...`);
      
      const boxes = medicine.stock?.boxes || 0;
      const tubes = medicine.stock?.tubes || 0;
      const boxToTubes = medicine.packing?.boxToTubes || 1;
      
      const totalTubes = (boxes * boxToTubes) + tubes;
      
      await Medicine.updateOne(
        { _id: medicine._id },
        { 
          $set: { 
            'stock.totalTubes': totalTubes 
          },
          $unset: { 
            'stock.totalTablets': 1,
            'stock.strips': 1,
            'packing.boxToStrips': 1,
            'packing.stripToTablets': 1,
            'packing.totalTabletsPerBox': 1
          }
        }
      );
      
      console.log(`✅ Fixed ${medicine.name}: ${totalTubes} tubes`);
    }
    
    // Fix Drip medicines
    const dripMedicines = await Medicine.find({ category: 'Drip' });
    console.log(`Found ${dripMedicines.length} Drip medicines`);
    
    for (const medicine of dripMedicines) {
      console.log(`Fixing ${medicine.name}...`);
      
      const boxes = medicine.stock?.boxes || 0;
      const drips = medicine.stock?.drips || medicine.stock?.drip || 0;
      const boxToDrips = medicine.packing?.boxToDrips || 1;
      
      const totalDrips = (boxes * boxToDrips) + drips;
      
      await Medicine.updateOne(
        { _id: medicine._id },
        { 
          $set: { 
            'stock.totalDrips': totalDrips,
            'stock.drips': drips
          },
          $unset: { 
            'stock.totalDrip': 1,
            'stock.drip': 1,
            'stock.bottles': 1,
            'packing.bottleToDrip': 1
          }
        }
      );
      
      console.log(`✅ Fixed ${medicine.name}: ${totalDrips} drips`);
    }
    
    // Fix Injection medicines
    const injectionMedicines = await Medicine.find({ category: 'Injection' });
    console.log(`Found ${injectionMedicines.length} Injection medicines`);
    
    for (const medicine of injectionMedicines) {
      console.log(`Fixing ${medicine.name}...`);
      
      const boxes = medicine.stock?.boxes || 0;
      const strips = medicine.stock?.strips || 0;
      const vials = medicine.stock?.vials || 0;
      const boxToStrips = medicine.packing?.boxToStrips || 1;
      const stripToVials = medicine.packing?.stripToVials || medicine.packing?.stripToTablets || 1;
      
      const totalVials = (boxes * boxToStrips * stripToVials) + (strips * stripToVials) + vials;
      
      await Medicine.updateOne(
        { _id: medicine._id },
        { 
          $set: { 
            'stock.totalVials': totalVials,
            'packing.stripToVials': stripToVials
          },
          $unset: { 
            'stock.totalTablets': 1,
            'packing.stripToTablets': 1
          }
        }
      );
      
      console.log(`✅ Fixed ${medicine.name}: ${totalVials} vials`);
    }
    
    console.log('✅ All medicines fixed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error fixing medicines:', error);
    process.exit(1);
  }
}

fixSyrupStock();
