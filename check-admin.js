import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function checkAdmin() {
  try {
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    const admin = await db.get(`
      SELECT id, name, email, phone, user_type
      FROM users 
      WHERE user_type = 'admin'
      LIMIT 1
    `);

    console.log('\n========================================');
    console.log('🔐 ADMIN CREDENTIALS');
    console.log('========================================\n');

    if (!admin) {
      console.log('❌ No admin found in database\n');
    } else {
      console.log(`👤 Name: ${admin.name}`);
      console.log(`📧 Email: ${admin.email}`);
      console.log(`📱 Phone: ${admin.phone}`);
      console.log(`🔑 User Type: ${admin.user_type}`);
      console.log(`\n💡 Password: Admin@123 (default password)`);
    }

    console.log('\n========================================\n');

    await db.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkAdmin();
