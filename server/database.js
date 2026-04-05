// database.js
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

let db;

const connectDB = async () => {
  try {
    db = await open({
      filename: './umusare.db',
      driver: sqlite3.Database
    });
    console.log('SQLite Connected...');
    return db;
  } catch (err) {
    console.error('SQLite connection error:', err.message);
    process.exit(1);
  }
};

export default connectDB;
export { db };