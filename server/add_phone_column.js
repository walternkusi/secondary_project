// add_phone_column.js
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function addPhoneColumn() {
  try {
    const db = await open({
      filename: 'umusare.db',
      driver: sqlite3.Database
    });

    // Check if phone column already exists
    const tableInfo = await db.all("PRAGMA table_info(users)");
    const hasPhoneColumn = tableInfo.some(column => column.name === 'phone');

    if (!hasPhoneColumn) {
      // Add phone column to users table
      await db.run('ALTER TABLE users ADD COLUMN phone TEXT');
      console.log('✅ Phone column added to users table');
    } else {
      console.log('✅ Phone column already exists in users table');
    }

    await db.close();
  } catch (error) {
    console.error('Error adding phone column:', error);
    process.exit(1);
  }
}

addPhoneColumn();
