import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

async function createTestDriver() {
  try {
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    // Check if test driver already exists
    const existingDriver = await db.get(`
      SELECT id, email FROM users 
      WHERE email = 'driver@umusare.rw' AND user_type = 'driver'
    `);

    if (existingDriver) {
      console.log('\n⚠️  Test driver already exists!');
      console.log('Updating password to: Driver@123\n');
      
      // Hash the password
      const hashedPassword = await bcrypt.hash('Driver@123', 10);
      
      // Update existing driver password
      await db.run(`
        UPDATE users 
        SET password = ?, is_activated = 1
        WHERE email = 'driver@umusare.rw'
      `, [hashedPassword]);
      
      const driver = await db.get(`
        SELECT id, name, email, phone, user_type
        FROM users 
        WHERE email = 'driver@umusare.rw'
      `);
      
      console.log('========================================');
      console.log('🚗 TEST DRIVER CREDENTIALS UPDATED');
      console.log('========================================\n');
      console.log(`👤 Name: ${driver.name}`);
      console.log(`📧 Email: ${driver.email}`);
      console.log(`📱 Phone: ${driver.phone}`);
      console.log(`🔑 Password: Driver@123`);
      console.log(`\n✅ Status: Activated and ready to use`);
      console.log('\n========================================\n');
      console.log('🌐 Access Driver Portal:');
      console.log('   1. Go to: http://localhost:5173/login');
      console.log('   2. Email: driver@umusare.rw');
      console.log('   3. Password: Driver@123');
      console.log('   4. You\'ll be redirected to Driver Portal\n');
    } else {
      console.log('\n📝 Creating new test driver account...\n');
      
      // Hash the password
      const hashedPassword = await bcrypt.hash('Driver@123', 10);
      
      // Create test driver
      const result = await db.run(`
        INSERT INTO users (name, email, phone, password, user_type, is_activated, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        'Test Driver',
        'driver@umusare.rw',
        '+250788123456',
        hashedPassword,
        'driver',
        1, // Activated
        new Date().toISOString()
      ]);

      const driverId = result.lastID;

      // Add driver info to drivers table if it exists
      try {
        await db.run(`
          INSERT INTO drivers (user_id, vehicle_type, vehicle_brand, license_plate, driver_status, location)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [
          driverId,
          'Sedan',
          'Toyota Corolla',
          'RAD 123 A',
          'available',
          'Kigali'
        ]);
      } catch (error) {
        // Drivers table might not exist, that's okay
        console.log('Note: Drivers table not found, skipping vehicle info');
      }

      console.log('========================================');
      console.log('✅ TEST DRIVER CREATED SUCCESSFULLY');
      console.log('========================================\n');
      console.log(`👤 Name: Test Driver`);
      console.log(`📧 Email: driver@umusare.rw`);
      console.log(`📱 Phone: +250788123456`);
      console.log(`🔑 Password: Driver@123`);
      console.log(`🚗 Vehicle: Toyota Corolla (RAD 123 A)`);
      console.log(`📍 Location: Kigali`);
      console.log(`\n💡 User ID: ${driverId}`);
      console.log(`✅ Status: Activated and ready to use`);
      console.log('\n========================================\n');
      console.log('🌐 How to Access Driver Portal:');
      console.log('   1. Start server: npm run dev:all');
      console.log('   2. Go to: http://localhost:5173/login');
      console.log('   3. Email: driver@umusare.rw');
      console.log('   4. Password: Driver@123');
      console.log('   5. Click "Sign In"');
      console.log('   6. You\'ll be redirected to Driver Portal!\n');
      console.log('🎉 Or go directly to: http://localhost:5173/driver-portal\n');
    }

    await db.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  }
}

createTestDriver();
