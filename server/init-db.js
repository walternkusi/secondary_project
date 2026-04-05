// init-db.js
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function initializeDatabase() {
  try {
    // Open the database
    const db = await open({
      filename: 'umusare.db',
      driver: sqlite3.Database
    });

    // Create users table
    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        password TEXT NOT NULL,
        user_type TEXT NOT NULL CHECK(user_type IN ('admin', 'driver', 'customer')),
        status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'suspended')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create drivers table
    await db.exec(`
      CREATE TABLE IF NOT EXISTS drivers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        vehicle_type TEXT,
        vehicle_brand TEXT,
        license_plate TEXT UNIQUE,
        rating REAL DEFAULT 0.0,
        total_rides INTEGER DEFAULT 0,
        location TEXT,
        driver_status TEXT DEFAULT 'offline' 
            CHECK(driver_status IN ('available', 'busy', 'offline')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    console.log('✅ Database tables created successfully!');
    await db.close();
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

// Run the initialization
initializeDatabase();