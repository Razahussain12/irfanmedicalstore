const mongoose = require('mongoose');
const Medicine = require('../models/Medicine');
require('dotenv').config();

const seedMedicines = async () => {
  try {
    console.log('🌱 Starting medicine seeding...\n');

    // Only connect if not already connected
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ Connected to MongoDB\n');
    }

    // Clear existing medicines (optional)
    await Medicine.deleteMany({});
    console.log('🗑️ Cleared existing medicines');

    // Sample medicines data
    const medicines = [
      {
        name: 'Paracetamol 500mg',
        category: 'Tablet',
        manufacturer: 'GSK Pharmaceuticals',
        supplier: 'MedSupply Co.',
        batchNumber: 'PAR001',
        expiryDate: new Date('2025-12-31'),
        purchasePrice: 2.50,
        sellingPrice: 3.00,
        packing: {
          boxToStrips: 10,
          stripToTablets: 10
        },
        stock: {
          boxes: 5,
          strips: 15,
          tablets: 25
        },
        minStockLevel: 100,
        description: 'Pain relief and fever reducer',
        sideEffects: 'Rare: skin rash, nausea',
        dosage: '1-2 tablets every 4-6 hours'
      },
      {
        name: 'Amoxicillin 250mg',
        category: 'Capsule',
        manufacturer: 'Cipla Ltd',
        supplier: 'PharmaDist',
        batchNumber: 'AMX002',
        expiryDate: new Date('2025-08-15'),
        purchasePrice: 8.00,
        sellingPrice: 10.00,
        packing: {
          boxToStrips: 2,
          stripToTablets: 10
        },
        stock: {
          boxes: 3,
          strips: 8,
          tablets: 12
        },
        minStockLevel: 50,
        description: 'Antibiotic for bacterial infections',
        sideEffects: 'Nausea, diarrhea, allergic reactions',
        dosage: '1 capsule 3 times daily'
      },
      {
        name: 'Cough Syrup 100ml',
        category: 'Syrup',
        manufacturer: 'Dabur India',
        supplier: 'HealthCare Supplies',
        batchNumber: 'CS003',
        expiryDate: new Date('2024-06-30'),
        purchasePrice: 45.00,
        sellingPrice: 55.00,
        packing: {
          boxToStrips: 1,
          stripToTablets: 1
        },
        stock: {
          boxes: 0,
          strips: 0,
          tablets: 25
        },
        minStockLevel: 10,
        description: 'Relief from cough and cold symptoms',
        sideEffects: 'Drowsiness, dry mouth',
        dosage: '10ml 3 times daily'
      },
      {
        name: 'Insulin Injection 10ml',
        category: 'Injection',
        manufacturer: 'Novo Nordisk',
        supplier: 'DiabetesCare Ltd',
        batchNumber: 'INS004',
        expiryDate: new Date('2025-03-20'),
        purchasePrice: 250.00,
        sellingPrice: 300.00,
        packing: {
          boxToStrips: 1,
          stripToTablets: 1
        },
        stock: {
          boxes: 2,
          strips: 0,
          tablets: 5
        },
        minStockLevel: 5,
        description: 'Diabetes management insulin',
        sideEffects: 'Hypoglycemia, injection site reactions',
        dosage: 'As prescribed by doctor'
      },
      {
        name: 'Antiseptic Cream 30g',
        category: 'Cream',
        manufacturer: 'Johnson & Johnson',
        supplier: 'MedCare Distributors',
        batchNumber: 'AC005',
        expiryDate: new Date('2026-01-15'),
        purchasePrice: 25.00,
        sellingPrice: 35.00,
        packing: {
          boxToStrips: 1,
          stripToTablets: 1
        },
        stock: {
          boxes: 1,
          strips: 0,
          tablets: 18
        },
        minStockLevel: 10,
        description: 'Topical antiseptic for wound care',
        sideEffects: 'Mild skin irritation',
        dosage: 'Apply thin layer 2-3 times daily'
      },
      {
        name: 'Eye Drops 10ml',
        category: 'Drops',
        manufacturer: 'Allergan',
        supplier: 'OptiCare Supplies',
        batchNumber: 'ED006',
        expiryDate: new Date('2024-09-10'),
        purchasePrice: 80.00,
        sellingPrice: 100.00,
        packing: {
          boxToStrips: 1,
          stripToTablets: 1
        },
        stock: {
          boxes: 0,
          strips: 0,
          tablets: 8
        },
        minStockLevel: 5,
        description: 'Relief from dry and irritated eyes',
        sideEffects: 'Temporary blurred vision',
        dosage: '1-2 drops in each eye as needed'
      },
      {
        name: 'Vitamin D3 1000 IU',
        category: 'Tablet',
        manufacturer: 'Himalaya Drug Company',
        supplier: 'VitaHealth Distributors',
        batchNumber: 'VD007',
        expiryDate: new Date('2026-05-25'),
        purchasePrice: 1.50,
        sellingPrice: 2.00,
        packing: {
          boxToStrips: 6,
          stripToTablets: 10
        },
        stock: {
          boxes: 8,
          strips: 20,
          tablets: 45
        },
        minStockLevel: 200,
        description: 'Vitamin D supplement for bone health',
        sideEffects: 'Rare: nausea, constipation',
        dosage: '1 tablet daily with food'
      },
      {
        name: 'Ibuprofen 400mg',
        category: 'Tablet',
        manufacturer: 'Pfizer Inc',
        supplier: 'GlobalMed Supplies',
        batchNumber: 'IBU008',
        expiryDate: new Date('2025-11-30'),
        purchasePrice: 3.00,
        sellingPrice: 4.00,
        packing: {
          boxToStrips: 5,
          stripToTablets: 10
        },
        stock: {
          boxes: 4,
          strips: 12,
          tablets: 30
        },
        minStockLevel: 150,
        description: 'Anti-inflammatory pain reliever',
        sideEffects: 'Stomach upset, dizziness',
        dosage: '1 tablet every 6-8 hours'
      },
      {
        name: 'Omeprazole 20mg',
        category: 'Capsule',
        manufacturer: 'AstraZeneca',
        supplier: 'GastroMed Ltd',
        batchNumber: 'OME009',
        expiryDate: new Date('2025-07-18'),
        purchasePrice: 12.00,
        sellingPrice: 15.00,
        packing: {
          boxToStrips: 3,
          stripToTablets: 10
        },
        stock: {
          boxes: 2,
          strips: 5,
          tablets: 8
        },
        minStockLevel: 80,
        description: 'Proton pump inhibitor for acid reflux',
        sideEffects: 'Headache, stomach pain',
        dosage: '1 capsule daily before breakfast'
      },
      {
        name: 'Aspirin 75mg',
        category: 'Tablet',
        manufacturer: 'Bayer AG',
        supplier: 'CardioMed Distributors',
        batchNumber: 'ASP010',
        expiryDate: new Date('2024-04-12'),
        purchasePrice: 1.00,
        sellingPrice: 1.50,
        packing: {
          boxToStrips: 8,
          stripToTablets: 14
        },
        stock: {
          boxes: 1,
          strips: 3,
          tablets: 15
        },
        minStockLevel: 100,
        description: 'Low-dose aspirin for heart protection',
        sideEffects: 'Stomach irritation, bleeding risk',
        dosage: '1 tablet daily with food'
      }
    ];

    // Insert medicines
    for (const medicineData of medicines) {
      const medicine = new Medicine(medicineData);
      await medicine.save();
      console.log(`💊 ${medicine.name} added successfully`);
    }

    console.log('\n🎉 All medicines seeded successfully!');
    console.log(`📊 Total medicines added: ${medicines.length}`);
    
    // Display summary
    console.log('\n📋 Medicine Categories:');
    const categories = [...new Set(medicines.map(m => m.category))];
    categories.forEach(category => {
      const count = medicines.filter(m => m.category === category).length;
      console.log(`   ${category}: ${count} medicines`);
    });

    console.log('\n⚠️ Stock Alerts:');
    const lowStockMedicines = medicines.filter(m => {
      const totalTablets = (m.stock.boxes * m.packing.boxToStrips * m.packing.stripToTablets) + 
                          (m.stock.strips * m.packing.stripToTablets) + 
                          m.stock.tablets;
      return totalTablets < m.minStockLevel;
    });
    
    if (lowStockMedicines.length > 0) {
      console.log(`   ${lowStockMedicines.length} medicines are below minimum stock level:`);
      lowStockMedicines.forEach(m => console.log(`   - ${m.name}`));
    } else {
      console.log('   All medicines are adequately stocked');
    }

    // Check for near expiry
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    const nearExpiryMedicines = medicines.filter(m => 
      new Date(m.expiryDate) < thirtyDaysFromNow && new Date(m.expiryDate) > new Date()
    );
    
    const expiredMedicines = medicines.filter(m => new Date(m.expiryDate) < new Date());
    
    if (expiredMedicines.length > 0) {
      console.log(`\n🚨 ${expiredMedicines.length} medicines are expired:`);
      expiredMedicines.forEach(m => console.log(`   - ${m.name} (Expired: ${m.expiryDate.toDateString()})`));
    }
    
    if (nearExpiryMedicines.length > 0) {
      console.log(`\n⏰ ${nearExpiryMedicines.length} medicines expire within 30 days:`);
      nearExpiryMedicines.forEach(m => console.log(`   - ${m.name} (Expires: ${m.expiryDate.toDateString()})`));
    }

  } catch (error) {
    console.error('❌ Error seeding medicines:', error);
    throw error;
  }
};

// Export the seed function
module.exports = seedMedicines;

// Run the seed function if called directly
if (require.main === module) {
  seedMedicines();
}
