// seedAdmin.js
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

async function seedAdmin() {
  try {
    const db = await open({
      filename: 'umusare.db',
      driver: sqlite3.Database
    });

    // Check if admin already exists
    const existingAdmin = await db.get('SELECT * FROM users WHERE email = ?', ['admin@umusare.com']);

    if (existingAdmin) {
      console.log('✅ Admin user already exists');
      await db.close();
      return;
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const result = await db.run(
      'INSERT INTO users (name, email, password, user_type, status) VALUES (?, ?, ?, ?, ?)',
      ['Admin User', 'admin@umusare.com', hashedPassword, 'admin', 'active']
    );

    console.log('✅ Admin user created successfully!');
    console.log('Email: admin@umusare.com');
    console.log('Password: admin123');

    await db.close();
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
}

seedAdmin();