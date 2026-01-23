import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function showEmails() {
  const db = await open({
    filename: './server/umusare.db',
    driver: sqlite3.Database
  });

  const users = await db.all('SELECT id, name, email, user_type FROM users ORDER BY user_type');
  
  console.log('\n📧 Quick Email List:\n');
  console.table(users);
  
  await db.close();
}

showEmails();
