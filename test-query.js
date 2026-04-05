// Test the exact query used in getAllDrivers
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function testQuery() {
  try {
    console.log('Opening database...');
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    console.log('Running query...\n');
    const drivers = await db.all(`
      SELECT 
        u.id, u.name, u.email, u.phone, u.status,
        d.vehicle_type, d.vehicle_brand, d.license_plate, 
        d.rating, d.total_rides, d.location, d.driver_status, d.latitude, d.longitude
      FROM users u
      INNER JOIN drivers d ON u.id = d.user_id
      WHERE u.user_type = 'driver'
      ORDER BY u.created_at DESC
    `);

    console.log(`✅ Query successful! Found ${drivers.length} drivers:\n`);
    console.log(JSON.stringify(drivers, null, 2));

    await db.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testQuery();
