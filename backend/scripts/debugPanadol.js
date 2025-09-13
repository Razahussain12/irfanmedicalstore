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
  await debugPanadol();
  mongoose.connection.close();
});

async function debugPanadol() {
  try {
    const Medicine = mongoose.model('Medicine', require('../models/Medicine').schema);
    
    // Find Panadol
    const panadol = await Medicine.findOne({ name: 'Panadol', category: 'Syrup' });
    
    if (!panadol) {
      console.log('Panadol not found');
      return;
    }
    
    console.log('=== BEFORE CALCULATION ===');
    console.log('Raw data from DB:');
    console.log('packs:', panadol.stock.packs);
    console.log('bottles:', panadol.stock.bottles);
    console.log('packToBottles:', panadol.packing.packToBottles);
    console.log('totalBottles:', panadol.stock.totalBottles);
    
    // Manual calculation
    const packs = panadol.stock.packs || 0;
    const bottles = panadol.stock.bottles || 0;
    const packToBottles = panadol.packing.packToBottles || 12;
    
    const calculatedTotal = (packs * packToBottles) + bottles;
    
    console.log('\n=== MANUAL CALCULATION ===');
    console.log(`${packs} packs × ${packToBottles} + ${bottles} bottles = ${calculatedTotal}`);
    
    // Force recalculation by modifying and saving
    console.log('\n=== FORCING RECALCULATION ===');
    panadol.stock.packs = packs; // Set same value to trigger save
    await panadol.save();
    
    // Reload from DB
    const reloaded = await Medicine.findById(panadol._id);
    console.log('\n=== AFTER SAVE ===');
    console.log('totalBottles:', reloaded.stock.totalBottles);
    console.log('Expected:', calculatedTotal);
    console.log('Match:', reloaded.stock.totalBottles === calculatedTotal);
    
  } catch (error) {
    console.error('Error debugging Panadol:', error);
  }
}
