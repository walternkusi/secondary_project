import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function checkSchema() {
  const db = await open({
    filename: './server/umusare.db',
    driver: sqlite3.Database
  });

  console.log('\n📊 Checking users table schema...\n');

  const tableInfo = await db.all(`PRAGMA table_info(users)`);
  
  console.log('Current columns:');
  tableInfo.forEach(col => {
    console.log(`  - ${col.name} (${col.type})`);
  });

  // Check if activation columns exist
  const hasActivationCode = tableInfo.some(col => col.name === 'activation_code');
  const hasActivationExpires = tableInfo.some(col => col.name === 'activation_code_expires');
  const hasIsActivated = tableInfo.some(col => col.name === 'is_activated');

  console.log('\n✅ Activation columns check:');
  console.log(`  activation_code: ${hasActivationCode ? '✅ EXISTS' : '❌ MISSING'}`);
  console.log(`  activation_code_expires: ${hasActivationExpires ? '✅ EXISTS' : '❌ MISSING'}`);
  console.log(`  is_activated: ${hasIsActivated ? '✅ EXISTS' : '❌ MISSING'}`);

  if (!hasActivationCode || !hasActivationExpires || !hasIsActivated) {
    console.log('\n⚠️  MISSING COLUMNS! Need to add them...\n');
    
    // Add missing columns
    try {
      if (!hasActivationCode) {
        await db.exec(`ALTER TABLE users ADD COLUMN activation_code TEXT`);
        console.log('✅ Added activation_code column');
      }
      
      if (!hasActivationExpires) {
        await db.exec(`ALTER TABLE users ADD COLUMN activation_code_expires DATETIME`);
        console.log('✅ Added activation_code_expires column');
      }
      
      if (!hasIsActivated) {
        await db.exec(`ALTER TABLE users ADD COLUMN is_activated INTEGER DEFAULT 1`);
        console.log('✅ Added is_activated column');
      }

      console.log('\n✅ All activation columns added successfully!\n');
    } catch (error) {
      console.error('❌ Error adding columns:', error.message);
    }
  } else {
    console.log('\n✅ All activation columns exist!\n');
  }

  await db.close();
}

checkSchema().catch(console.error);
