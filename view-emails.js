import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function viewEmails() {
  const db = await open({
    filename: './server/umusare.db',
    driver: sqlite3.Database
  });

  console.log('\n╔════════════════════════════════════════╗');
  console.log('║     All Email Addresses in Database   ║');
  console.log('╚════════════════════════════════════════╝\n');

  // Get all users with emails
  const users = await db.all(`
    SELECT 
      id,
      name,
      email,
      phone,
      user_type,
      status,
      is_activated,
      created_at
    FROM users
    ORDER BY user_type, name
  `);

  console.log('📧 Total Users:', users.length);
  console.log('\n');

  // Group by user type
  const admins = users.filter(u => u.user_type === 'admin');
  const drivers = users.filter(u => u.user_type === 'driver');
  const customers = users.filter(u => u.user_type === 'customer');

  console.log('👑 ADMINS (' + admins.length + '):');
  console.log('─────────────────────────────────────────');
  admins.forEach(user => {
    console.log(`  ID: ${user.id}`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Phone: ${user.phone}`);
    console.log(`  Status: ${user.status}`);
    console.log('');
  });

  console.log('\n🚗 DRIVERS (' + drivers.length + '):');
  console.log('─────────────────────────────────────────');
  drivers.forEach(user => {
    console.log(`  ID: ${user.id}`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Phone: ${user.phone}`);
    console.log(`  Activated: ${user.is_activated ? '✅ Yes' : '❌ No'}`);
    console.log(`  Status: ${user.status}`);
    console.log('');
  });

  console.log('\n👥 CUSTOMERS (' + customers.length + '):');
  console.log('─────────────────────────────────────────');
  customers.forEach(user => {
    console.log(`  ID: ${user.id}`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Phone: ${user.phone}`);
    console.log(`  Status: ${user.status}`);
    console.log('');
  });

  // Export to CSV format
  console.log('\n📋 CSV Format (for export):');
  console.log('─────────────────────────────────────────');
  console.log('ID,Name,Email,Phone,Type,Status,Activated');
  users.forEach(user => {
    console.log(`${user.id},${user.name},${user.email},${user.phone},${user.user_type},${user.status},${user.is_activated || 1}`);
  });

  // Email list for bulk operations
  console.log('\n📧 Email List (comma-separated):');
  console.log('─────────────────────────────────────────');
  console.log('\nAll emails:');
  console.log(users.map(u => u.email).join(', '));
  
  console.log('\n\nDriver emails only:');
  console.log(drivers.map(u => u.email).join(', '));

  console.log('\n\nCustomer emails only:');
  console.log(customers.map(u => u.email).join(', '));

  // Check for duplicates
  const emailCounts = {};
  users.forEach(user => {
    emailCounts[user.email] = (emailCounts[user.email] || 0) + 1;
  });

  const duplicates = Object.entries(emailCounts).filter(([email, count]) => count > 1);
  
  if (duplicates.length > 0) {
    console.log('\n\n⚠️  DUPLICATE EMAILS FOUND:');
    console.log('─────────────────────────────────────────');
    duplicates.forEach(([email, count]) => {
      console.log(`  ${email} - appears ${count} times`);
    });
  } else {
    console.log('\n\n✅ No duplicate emails found');
  }

  // Check for invalid emails
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const invalidEmails = users.filter(u => !emailRegex.test(u.email));
  
  if (invalidEmails.length > 0) {
    console.log('\n\n⚠️  INVALID EMAIL FORMATS:');
    console.log('─────────────────────────────────────────');
    invalidEmails.forEach(user => {
      console.log(`  ID ${user.id}: ${user.name} - ${user.email}`);
    });
  } else {
    console.log('✅ All emails have valid format');
  }

  await db.close();
}

viewEmails().catch(console.error);
