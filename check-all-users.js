import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function checkAllUsers() {
  try {
    // Open database
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    // Get all users
    const users = await db.all(`
      SELECT id, name, email, phone, user_type, is_activated
      FROM users 
      ORDER BY id DESC
    `);

    console.log('\n========================================');
    console.log('👥 ALL USERS IN DATABASE');
    console.log('========================================\n');

    if (users.length === 0) {
      console.log('❌ No users found in database\n');
    } else {
      const grouped = {
        admin: [],
        driver: [],
        customer: []
      };

      users.forEach(user => {
        grouped[user.user_type]?.push(user);
      });

      // Show Admins
      if (grouped.admin.length > 0) {
        console.log('🔐 ADMINS:');
        grouped.admin.forEach((user, index) => {
          console.log(`   ${index + 1}. ${user.name} - ${user.email}`);
        });
        console.log('');
      }

      // Show Drivers
      if (grouped.driver.length > 0) {
        console.log('🚗 DRIVERS:');
        grouped.driver.forEach((user, index) => {
          console.log(`   ${index + 1}. ${user.name} - ${user.email} (Activated: ${user.is_activated ? 'Yes' : 'No'})`);
        });
        console.log('');
      }

      // Show Customers
      if (grouped.customer.length > 0) {
        console.log('👤 CUSTOMERS:');
        grouped.customer.forEach((user, index) => {
          console.log(`   ${index + 1}. ${user.name} - ${user.email}`);
        });
        console.log('');
      }

      console.log(`Total: ${users.length} user(s)`);
      console.log(`  - Admins: ${grouped.admin.length}`);
      console.log(`  - Drivers: ${grouped.driver.length}`);
      console.log(`  - Customers: ${grouped.customer.length}\n`);
    }

    console.log('========================================\n');

    await db.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkAllUsers();
