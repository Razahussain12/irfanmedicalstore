const axios = require('axios');

async function testMedicineAPINoAuth() {
  try {
    // Test without authentication first to see if we can bypass auth for testing
    const response = await axios.get('http://localhost:5000/api/medicines');
    
    console.log('API Response Status:', response.status);
    console.log('Total medicines:', response.data.total);
    
    // Find the Panadol Syrup
    const panadol = response.data.medicines.find(med => 
      med.name === 'Panadol' && med.category === 'Syrup'
    );
    
    if (panadol) {
      console.log('\n=== PANADOL SYRUP DATA FROM API ===');
      console.log('Name:', panadol.name);
      console.log('Category:', panadol.category);
      console.log('Stock:', JSON.stringify(panadol.stock, null, 2));
      console.log('Packing:', JSON.stringify(panadol.packing, null, 2));
      console.log('Min Stock Level:', panadol.minStockLevel);
      
      // Check stock calculation
      const totalBottles = panadol.stock.totalBottles || 0;
      const minStock = panadol.minStockLevel || 10;
      const isLowStock = totalBottles < minStock;
      
      console.log('\n=== STOCK ANALYSIS ===');
      console.log('Total Bottles:', totalBottles);
      console.log('Min Stock Level:', minStock);
      console.log('Is Low Stock?', isLowStock);
      console.log('Should show:', isLowStock ? 'LOW STOCK' : 'GOOD');
      
      // Check if totalBottles exists
      if (panadol.stock.totalBottles) {
        console.log('✅ totalBottles field exists in API response');
      } else {
        console.log('❌ totalBottles field missing in API response');
        console.log('Available stock fields:', Object.keys(panadol.stock));
      }
    } else {
      console.log('Panadol Syrup not found in API response');
      console.log('Available medicines:', response.data.medicines.map(m => `${m.name} (${m.category})`));
    }
    
  } catch (error) {
    console.error('API Test Error:', error.message);
    if (error.response) {
      console.error('Response Status:', error.response.status);
      console.error('Response Data:', error.response.data);
    }
  }
}

testMedicineAPINoAuth();
