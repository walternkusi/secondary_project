import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function checkDrivers() {
  try {
    // Open database
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    // Get all users with driver type
    const drivers = await db.all(`
      SELECT id, name, email, phone, user_type, is_activated, activation_code
      FROM users 
      WHERE user_type = 'driver'
      ORDER BY id DESC
    `);

    console.log('\n========================================');
    console.log('📋 EXISTING DRIVERS IN DATABASE');
    console.log('========================================\n');

    if (drivers.length === 0) {
      console.log('❌ No drivers found in database\n');
    } else {
      drivers.forEach((driver, index) => {
        console.log(`${index + 1}. ${driver.name}`);
        console.log(`   📧 Email: ${driver.email}`);
        console.log(`   📱 Phone: ${driver.phone}`);
        console.log(`   🔑 ID: ${driver.id}`);
        console.log(`   ✅ Activated: ${driver.is_activated ? 'Yes' : 'No'}`);
        if (driver.activation_code) {
          console.log(`   🔐 Activation Code: ${driver.activation_code}`);
        }
        console.log('');
      });
      console.log(`Total: ${drivers.length} driver(s)\n`);
    }

    console.log('========================================\n');

    await db.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkDrivers();
