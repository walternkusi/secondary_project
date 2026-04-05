// Migration to create notifications table
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function up() {
  try {
    const db = await open({
      filename: '../umusare.db',
      driver: sqlite3.Database
    });

    await db.run(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        is_read INTEGER DEFAULT 0 CHECK(is_read IN (0, 1)),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Created notifications table');
    await db.close();
  } catch (error) {
    console.error('Error creating notifications table:', error);
    process.exit(1);
  }
}

async function down() {
  try {
    const db = await open({
      filename: '../umusare.db',
      driver: sqlite3.Database
    });

    await db.run('DROP TABLE IF EXISTS notifications');
    console.log('✅ Dropped notifications table');
    await db.close();
  } catch (error) {
    console.error('Error dropping notifications table:', error);
    process.exit(1);
  }
}

// Run migration
up().catch(console.error);
