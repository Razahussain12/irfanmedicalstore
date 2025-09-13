const mongoose = require('mongoose');
require('dotenv').config();

const seedAll = async () => {
  try {
    console.log('🌱 Starting database seeding process...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB\n');

    // Seed users (without closing connection)
    console.log('👥 Seeding users...');
    await seedUsers();
    console.log('✅ Users seeded successfully\n');

    // Seed medicines (without closing connection)
    console.log('💊 Seeding medicines...');
    await seedMedicines();
    console.log('✅ Medicines seeded successfully\n');

    console.log('🎉 All seeding completed successfully!');
    console.log('\n📋 Quick Start Guide:');
    console.log('1. Start backend: npm start');
    console.log('2. Start frontend: npm run dev');
    console.log('3. Login with: admin/password or salesman/password');
    console.log('4. Explore inventory, billing, and dashboard features');

  } catch (error) {
    console.error('❌ Error during seeding process:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
};

// Export for individual use
const seedUsers = async () => {
  const User = require('../models/User');
  
  // Clear existing users
  await User.deleteMany({});
  
  // Create admin user
  const adminUser = new User({
    username: 'admin',
    email: 'admin@irfanpharmacy.com',
    password: 'password',
    fullName: 'Admin User',
    role: 'admin',
    isActive: true
  });
  await adminUser.save();

  // Create salesman user
  const salesmanUser = new User({
    username: 'salesman',
    email: 'salesman@irfanpharmacy.com',
    password: 'password',
    fullName: 'Salesman User',
    role: 'salesman',
    isActive: true,
    createdBy: adminUser._id
  });
  await salesmanUser.save();

  // Create additional test users
  const testUsers = [
    {
      username: 'manager',
      email: 'manager@irfanpharmacy.com',
      password: 'password',
      fullName: 'Manager User',
      role: 'admin',
      isActive: true,
      createdBy: adminUser._id
    },
    {
      username: 'cashier1',
      email: 'cashier1@irfanpharmacy.com',
      password: 'password',
      fullName: 'Cashier One',
      role: 'salesman',
      isActive: true,
      createdBy: adminUser._id
    }
  ];

  for (const userData of testUsers) {
    const user = new User(userData);
    await user.save();
  }
};

const seedMedicines = async () => {
  const Medicine = require('../models/Medicine');
  
  // Clear existing medicines
  await Medicine.deleteMany({});
  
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
      packing: { boxToStrips: 10, stripToTablets: 10 },
      stock: { boxes: 5, strips: 15, tablets: 25 },
      minStockLevel: 100,
      description: 'Pain relief and fever reducer',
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
      packing: { boxToStrips: 2, stripToTablets: 10 },
      stock: { boxes: 3, strips: 8, tablets: 12 },
      minStockLevel: 50,
      description: 'Antibiotic for bacterial infections',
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
      packing: { boxToStrips: 1, stripToTablets: 1 },
      stock: { boxes: 0, strips: 0, tablets: 25 },
      minStockLevel: 10,
      description: 'Relief from cough and cold symptoms',
      dosage: '10ml 3 times daily'
    }
  ];

  for (const medicineData of medicines) {
    const medicine = new Medicine(medicineData);
    await medicine.save();
  }
};

// Export functions
module.exports = { seedUsers, seedMedicines };

// Run if called directly
if (require.main === module) {
  seedAll();
}
