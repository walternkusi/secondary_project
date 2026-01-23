// Test script to verify driver persistence in database
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function testDriverPersistence() {
  console.log('🔍 Testing Driver Persistence...\n');

  try {
    // Open database
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    // Check users table
    console.log('📊 USERS TABLE (drivers only):');
    console.log('─'.repeat(80));
    const users = await db.all(`
      SELECT id, name, email, phone, user_type, status, created_at 
      FROM users 
      WHERE user_type = 'driver'
      ORDER BY created_at DESC
    `);
    
    if (users.length === 0) {
      console.log('❌ No drivers found in users table');
    } else {
      console.log(`✅ Found ${users.length} driver(s):\n`);
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Phone: ${user.phone}`);
        console.log(`   Status: ${user.status}`);
        console.log(`   Created: ${user.created_at}\n`);
      });
    }

    // Check drivers table
    console.log('\n📊 DRIVERS TABLE (detailed info):');
    console.log('─'.repeat(80));
    const drivers = await db.all(`
      SELECT 
        d.id, d.user_id, d.vehicle_type, d.vehicle_brand, 
        d.license_plate, d.rating, d.total_rides, d.location, 
        d.driver_status, u.name, u.email
      FROM drivers d
      INNER JOIN users u ON d.user_id = u.id
      ORDER BY d.id DESC
    `);

    if (drivers.length === 0) {
      console.log('❌ No drivers found in drivers table');
    } else {
      console.log(`✅ Found ${drivers.length} driver(s) with details:\n`);
      drivers.forEach((driver, index) => {
        console.log(`${index + 1}. ${driver.name} (ID: ${driver.id})`);
        console.log(`   Email: ${driver.email}`);
        console.log(`   Location: ${driver.location || 'Not set'}`);
        console.log(`   Vehicle: ${driver.vehicle_brand || 'Not set'} (${driver.license_plate || 'N/A'})`);
        console.log(`   Status: ${driver.driver_status}`);
        console.log(`   Rating: ${driver.rating} ⭐ (${driver.total_rides} rides)\n`);
      });
    }

    // Summary
    console.log('\n📈 SUMMARY:');
    console.log('─'.repeat(80));
    console.log(`Total driver accounts: ${users.length}`);
    console.log(`Total driver profiles: ${drivers.length}`);
    
    if (users.length === drivers.length) {
      console.log('✅ Database integrity: GOOD (all drivers have profiles)');
    } else {
      console.log('⚠️  Database integrity: MISMATCH (some drivers missing profiles)');
    }

    await db.close();
    console.log('\n✅ Test completed successfully!');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.log('\nMake sure:');
    console.log('1. Database file exists at ./server/umusare.db');
    console.log('2. Server has been run at least once to initialize tables');
  }
}

testDriverPersistence();
