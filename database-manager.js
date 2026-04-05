import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let db = null;

async function connectDatabase() {
  db = await open({
    filename: './server/umusare.db',
    driver: sqlite3.Database
  });
  console.log('✅ Connected to database\n');
}

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function showMenu() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║     UMUSARE Database Manager          ║');
  console.log('╚════════════════════════════════════════╝\n');
  console.log('1. View all users');
  console.log('2. View all drivers');
  console.log('3. View all rides');
  console.log('4. View all notifications');
  console.log('5. Update user');
  console.log('6. Delete user');
  console.log('7. Update driver');
  console.log('8. Delete driver');
  console.log('9. Run custom SQL query');
  console.log('10. View database schema');
  console.log('0. Exit\n');
}

async function viewAllUsers() {
  const users = await db.all('SELECT * FROM users');
  console.log('\n📋 All Users:\n');
  console.table(users);
}

async function viewAllDrivers() {
  const drivers = await db.all(`
    SELECT 
      d.id, u.name, u.email, u.phone, u.is_activated,
      d.vehicle_type, d.vehicle_brand, d.license_plate,
      d.rating, d.total_rides, d.driver_status, d.location
    FROM drivers d
    JOIN users u ON d.user_id = u.id
  `);
  console.log('\n🚗 All Drivers:\n');
  console.table(drivers);
}

async function viewAllRides() {
  const rides = await db.all('SELECT * FROM ride_requests ORDER BY created_at DESC LIMIT 20');
  console.log('\n🚕 Recent Rides (Last 20):\n');
  console.table(rides);
}

async function viewAllNotifications() {
  const notifications = await db.all('SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 20');
  console.log('\n🔔 Recent Notifications (Last 20):\n');
  console.table(notifications);
}

async function updateUser() {
  console.log('\n📝 Update User\n');
  
  // Show all users first
  const users = await db.all('SELECT id, name, email, user_type, is_activated FROM users');
  console.table(users);
  
  const userId = await question('\nEnter user ID to update: ');
  
  if (!userId) {
    console.log('❌ User ID is required');
    return;
  }

  console.log('\nWhat do you want to update?');
  console.log('1. Name');
  console.log('2. Email');
  console.log('3. Phone');
  console.log('4. User Type');
  console.log('5. Status');
  console.log('6. Activate/Deactivate (for drivers)');
  console.log('7. Password');
  
  const choice = await question('\nEnter choice: ');
  
  let query = '';
  let value = '';
  
  switch(choice) {
    case '1':
      value = await question('Enter new name: ');
      query = `UPDATE users SET name = ? WHERE id = ?`;
      break;
    case '2':
      value = await question('Enter new email: ');
      query = `UPDATE users SET email = ? WHERE id = ?`;
      break;
    case '3':
      value = await question('Enter new phone: ');
      query = `UPDATE users SET phone = ? WHERE id = ?`;
      break;
    case '4':
      value = await question('Enter new user type (admin/driver/customer): ');
      query = `UPDATE users SET user_type = ? WHERE id = ?`;
      break;
    case '5':
      value = await question('Enter new status (active/inactive/suspended): ');
      query = `UPDATE users SET status = ? WHERE id = ?`;
      break;
    case '6':
      value = await question('Activate? (1 for yes, 0 for no): ');
      query = `UPDATE users SET is_activated = ? WHERE id = ?`;
      break;
    case '7':
      const bcrypt = await import('bcrypt');
      const password = await question('Enter new password: ');
      value = await bcrypt.hash(password, 10);
      query = `UPDATE users SET password = ? WHERE id = ?`;
      break;
    default:
      console.log('❌ Invalid choice');
      return;
  }
  
  try {
    await db.run(query, [value, userId]);
    console.log('✅ User updated successfully!');
  } catch (error) {
    console.error('❌ Error updating user:', error.message);
  }
}

async function deleteUser() {
  console.log('\n🗑️  Delete User\n');
  
  // Show all users first
  const users = await db.all('SELECT id, name, email, user_type FROM users');
  console.table(users);
  
  const userId = await question('\nEnter user ID to delete: ');
  
  if (!userId) {
    console.log('❌ User ID is required');
    return;
  }

  const confirm = await question(`⚠️  Are you sure you want to delete user ID ${userId}? (yes/no): `);
  
  if (confirm.toLowerCase() !== 'yes') {
    console.log('❌ Deletion cancelled');
    return;
  }

  try {
    // Check if user is a driver
    const driver = await db.get('SELECT id FROM drivers WHERE user_id = ?', [userId]);
    
    if (driver) {
      // Delete driver record first
      await db.run('DELETE FROM drivers WHERE user_id = ?', [userId]);
      console.log('✅ Driver record deleted');
    }
    
    // Delete user
    await db.run('DELETE FROM users WHERE id = ?', [userId]);
    console.log('✅ User deleted successfully!');
  } catch (error) {
    console.error('❌ Error deleting user:', error.message);
  }
}

async function updateDriver() {
  console.log('\n📝 Update Driver\n');
  
  // Show all drivers first
  const drivers = await db.all(`
    SELECT d.id, u.name, d.vehicle_type, d.vehicle_brand, 
           d.license_plate, d.driver_status, d.location
    FROM drivers d
    JOIN users u ON d.user_id = u.id
  `);
  console.table(drivers);
  
  const driverId = await question('\nEnter driver ID to update: ');
  
  if (!driverId) {
    console.log('❌ Driver ID is required');
    return;
  }

  console.log('\nWhat do you want to update?');
  console.log('1. Vehicle Type');
  console.log('2. Vehicle Brand');
  console.log('3. License Plate');
  console.log('4. Driver Status');
  console.log('5. Location');
  console.log('6. Rating');
  
  const choice = await question('\nEnter choice: ');
  
  let query = '';
  let value = '';
  
  switch(choice) {
    case '1':
      value = await question('Enter new vehicle type: ');
      query = `UPDATE drivers SET vehicle_type = ? WHERE id = ?`;
      break;
    case '2':
      value = await question('Enter new vehicle brand: ');
      query = `UPDATE drivers SET vehicle_brand = ? WHERE id = ?`;
      break;
    case '3':
      value = await question('Enter new license plate: ');
      query = `UPDATE drivers SET license_plate = ? WHERE id = ?`;
      break;
    case '4':
      value = await question('Enter new status (available/busy/offline): ');
      query = `UPDATE drivers SET driver_status = ? WHERE id = ?`;
      break;
    case '5':
      value = await question('Enter new location: ');
      query = `UPDATE drivers SET location = ? WHERE id = ?`;
      break;
    case '6':
      value = await question('Enter new rating (0.0 - 5.0): ');
      query = `UPDATE drivers SET rating = ? WHERE id = ?`;
      break;
    default:
      console.log('❌ Invalid choice');
      return;
  }
  
  try {
    await db.run(query, [value, driverId]);
    console.log('✅ Driver updated successfully!');
  } catch (error) {
    console.error('❌ Error updating driver:', error.message);
  }
}

async function deleteDriver() {
  console.log('\n🗑️  Delete Driver\n');
  
  // Show all drivers first
  const drivers = await db.all(`
    SELECT d.id, u.name, u.email, d.vehicle_type, d.license_plate
    FROM drivers d
    JOIN users u ON d.user_id = u.id
  `);
  console.table(drivers);
  
  const driverId = await question('\nEnter driver ID to delete: ');
  
  if (!driverId) {
    console.log('❌ Driver ID is required');
    return;
  }

  const confirm = await question(`⚠️  Are you sure you want to delete driver ID ${driverId}? (yes/no): `);
  
  if (confirm.toLowerCase() !== 'yes') {
    console.log('❌ Deletion cancelled');
    return;
  }

  try {
    // Get user_id first
    const driver = await db.get('SELECT user_id FROM drivers WHERE id = ?', [driverId]);
    
    if (!driver) {
      console.log('❌ Driver not found');
      return;
    }
    
    // Delete driver record
    await db.run('DELETE FROM drivers WHERE id = ?', [driverId]);
    console.log('✅ Driver record deleted');
    
    // Ask if they want to delete the user too
    const deleteUser = await question('Delete associated user account too? (yes/no): ');
    
    if (deleteUser.toLowerCase() === 'yes') {
      await db.run('DELETE FROM users WHERE id = ?', [driver.user_id]);
      console.log('✅ User account deleted');
    }
    
    console.log('✅ Driver deleted successfully!');
  } catch (error) {
    console.error('❌ Error deleting driver:', error.message);
  }
}

async function runCustomQuery() {
  console.log('\n💻 Run Custom SQL Query\n');
  console.log('⚠️  Be careful! This runs raw SQL queries.\n');
  
  const query = await question('Enter SQL query: ');
  
  if (!query) {
    console.log('❌ Query is required');
    return;
  }

  try {
    if (query.trim().toUpperCase().startsWith('SELECT')) {
      const results = await db.all(query);
      console.log('\n📊 Query Results:\n');
      console.table(results);
    } else {
      const result = await db.run(query);
      console.log('✅ Query executed successfully!');
      console.log(`Changes: ${result.changes}, Last ID: ${result.lastID}`);
    }
  } catch (error) {
    console.error('❌ Error executing query:', error.message);
  }
}

async function viewSchema() {
  console.log('\n📊 Database Schema\n');
  
  const tables = await db.all(`
    SELECT name FROM sqlite_master 
    WHERE type='table' 
    ORDER BY name
  `);
  
  for (const table of tables) {
    console.log(`\n📋 Table: ${table.name}`);
    const columns = await db.all(`PRAGMA table_info(${table.name})`);
    console.table(columns);
  }
}

async function main() {
  await connectDatabase();
  
  let running = true;
  
  while (running) {
    await showMenu();
    const choice = await question('Enter your choice: ');
    
    switch(choice) {
      case '1':
        await viewAllUsers();
        break;
      case '2':
        await viewAllDrivers();
        break;
      case '3':
        await viewAllRides();
        break;
      case '4':
        await viewAllNotifications();
        break;
      case '5':
        await updateUser();
        break;
      case '6':
        await deleteUser();
        break;
      case '7':
        await updateDriver();
        break;
      case '8':
        await deleteDriver();
        break;
      case '9':
        await runCustomQuery();
        break;
      case '10':
        await viewSchema();
        break;
      case '0':
        running = false;
        console.log('\n👋 Goodbye!\n');
        break;
      default:
        console.log('❌ Invalid choice');
    }
  }
  
  await db.close();
  rl.close();
}

main().catch(console.error);
