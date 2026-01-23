// Check actual database schema
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function checkSchema() {
  try {
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    console.log('📊 DRIVERS TABLE SCHEMA:');
    console.log('─'.repeat(60));
    const schema = await db.all(`PRAGMA table_info(drivers)`);
    schema.forEach(col => {
      console.log(`${col.name} (${col.type}) ${col.notnull ? 'NOT NULL' : ''} ${col.dflt_value ? `DEFAULT ${col.dflt_value}` : ''}`);
    });

    await db.close();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkSchema();
