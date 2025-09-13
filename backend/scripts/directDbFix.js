const { MongoClient } = require('mongodb');

async function fixDatabase() {
  const uri = 'mongodb://localhost:27017/irfan_pharmacy';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('irfan_pharmacy');
    const collection = db.collection('medicines');
    
    // Find the Panadol Syrup medicine
    const syrupMedicine = await collection.findOne({ name: 'Panadol', category: 'Syrup' });
    
    if (syrupMedicine) {
      console.log('Found Panadol Syrup:', syrupMedicine.name);
      console.log('Current stock:', syrupMedicine.stock);
      
      // Calculate totalBottles
      const packs = syrupMedicine.stock?.packs || 10;
      const bottles = syrupMedicine.stock?.bottles || 120;
      const packToBottles = syrupMedicine.packing?.packToBottles || 12;
      
      const totalBottles = (packs * packToBottles) + bottles;
      console.log(`Calculated totalBottles: ${packs} packs × ${packToBottles} + ${bottles} = ${totalBottles}`);
      
      // Update the document
      const result = await collection.updateOne(
        { _id: syrupMedicine._id },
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
      
      console.log('Update result:', result);
      
      // Verify the update
      const updatedMedicine = await collection.findOne({ _id: syrupMedicine._id });
      console.log('Updated stock:', updatedMedicine.stock);
      console.log('Updated packing:', updatedMedicine.packing);
    } else {
      console.log('Panadol Syrup not found');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
    console.log('Connection closed');
  }
}

fixDatabase();
