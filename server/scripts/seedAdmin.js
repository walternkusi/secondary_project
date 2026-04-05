// scripts/seedAdmin.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../server/models/User.js';

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/umusarerw', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@umusare.rw' });
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    const admin = new User({
      name: 'Admin',
      email: 'admin@umusare.rw',
      password: hashedPassword,
      userType: 'admin',
      isActivated: true
    });

    await admin.save();
    console.log('✅ Admin user created successfully');
    console.log('Email: admin@umusare.rw');
    console.log('Password: Admin@123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
