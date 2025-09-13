const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const seedUsers = async () => {
  try {
    console.log('🌱 Starting user seeding...\n');

    // Only connect if not already connected
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ Connected to MongoDB\n');
    }

    // Clear existing users (optional - remove this if you want to keep existing users)
    await User.deleteMany({});
    console.log('🗑️ Cleared existing users');

    // Create default admin user
    const adminUser = new User({
      username: 'admin',
      email: 'admin@irfanpharmacy.com',
      password: 'password', // Will be hashed by the pre-save hook
      fullName: 'Admin User',
      role: 'admin',
      isActive: true
    });

    await adminUser.save();
    console.log('👑 Admin user created successfully');

    // Create default salesman user
    const salesmanUser = new User({
      username: 'salesman',
      email: 'salesman@irfanpharmacy.com',
      password: 'password', // Will be hashed by the pre-save hook
      fullName: 'Salesman User',
      role: 'salesman',
      isActive: true,
      createdBy: adminUser._id
    });

    await salesmanUser.save();
    console.log('👤 Salesman user created successfully');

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
      },
      {
        username: 'cashier2',
        email: 'cashier2@irfanpharmacy.com',
        password: 'password',
        fullName: 'Cashier Two',
        role: 'salesman',
        isActive: true,
        createdBy: adminUser._id
      }
    ];

    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`👤 ${userData.fullName} (${userData.role}) created successfully`);
    }

    console.log('\n🎉 All users seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('┌─────────────┬──────────┬──────────┬─────────────────────────────┐');
    console.log('│ Username    │ Password │ Role     │ Email                       │');
    console.log('├─────────────┼──────────┼──────────┼─────────────────────────────┤');
    console.log('│ admin       │ password │ admin    │ admin@irfanpharmacy.com     │');
    console.log('│ salesman    │ password │ salesman │ salesman@irfanpharmacy.com  │');
    console.log('│ manager     │ password │ admin    │ manager@irfanpharmacy.com   │');
    console.log('│ cashier1    │ password │ salesman │ cashier1@irfanpharmacy.com  │');
    console.log('│ cashier2    │ password │ salesman │ cashier2@irfanpharmacy.com  │');
    console.log('└─────────────┴──────────┴──────────┴─────────────────────────────┘');

  } catch (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  }
};

// Export the seed function
module.exports = seedUsers;

// Run the seed function if called directly
if (require.main === module) {
  seedUsers();
}
