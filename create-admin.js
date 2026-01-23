import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

async function createAdmin() {
  try {
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    // Check if admin already exists
    const existingAdmin = await db.get(`
      SELECT id FROM users WHERE user_type = 'admin' LIMIT 1
    `);

    if (existingAdmin) {
      console.log('\n⚠️  Admin user already exists!');
      console.log('Updating password to: Admin@123\n');
      
      // Hash the password
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      
      // Update existing admin password
      await db.run(`
        UPDATE users 
        SET password = ? 
        WHERE user_type = 'admin'
      `, [hashedPassword]);
      
      const admin = await db.get(`
        SELECT id, name, email, phone, user_type
        FROM users 
        WHERE user_type = 'admin'
        LIMIT 1
      `);
      
      console.log('========================================');
      console.log('🔐 ADMIN CREDENTIALS UPDATED');
      console.log('========================================\n');
      console.log(`👤 Name: ${admin.name}`);
      console.log(`📧 Email: ${admin.email}`);
      console.log(`📱 Phone: ${admin.phone}`);
      console.log(`🔑 Password: Admin@123`);
      console.log('\n========================================\n');
    } else {
      console.log('\n📝 Creating new admin user...\n');
      
      // Hash the password
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      
      // Create admin user
      const result = await db.run(`
        INSERT INTO users (name, email, phone, password, user_type, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        'Admin',
        'admin@umusare.rw',
        '+250788888888',
        hashedPassword,
        'admin',
        new Date().toISOString()
      ]);

      console.log('========================================');
      console.log('✅ ADMIN USER CREATED SUCCESSFULLY');
      console.log('========================================\n');
      console.log(`👤 Name: Admin`);
      console.log(`📧 Email: admin@umusare.rw`);
      console.log(`📱 Phone: +250788888888`);
      console.log(`🔑 Password: Admin@123`);
      console.log(`\n💡 User ID: ${result.lastID}`);
      console.log('\n========================================\n');
    }

    await db.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

createAdmin();
