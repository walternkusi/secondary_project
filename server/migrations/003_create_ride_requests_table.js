const { run } = require('../database');

async function up() {
  await run(`
    CREATE TABLE IF NOT EXISTS ride_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      pickup_location TEXT NOT NULL,
      destination TEXT NOT NULL,
      notes TEXT,
      latitude REAL,
      longitude REAL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'assigned', 'in-progress', 'completed', 'cancelled')),
      assigned_driver_id INTEGER,
      request_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      accepted_time DATETIME,
      completed_time DATETIME,
      FOREIGN KEY (assigned_driver_id) REFERENCES users(id)
    )
  `);
  
  console.log('✅ Created ride_requests table');
}

async function down() {
  await run('DROP TABLE IF EXISTS ride_requests');
  console.log('❌ Dropped ride_requests table');
}

module.exports = { up, down };
