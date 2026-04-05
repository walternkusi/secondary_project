import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function checkActivationCode() {
  try {
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    const email = 'walternkusi@gmail.com';
    
    const user = await db.get(`
      SELECT id, name, email, user_type, activation_code, activation_code_expires, is_activated
      FROM users 
      WHERE email = ?
    `, [email]);

    console.log('\n========================================');
    console.log('🔍 ACTIVATION CODE CHECK');
    console.log('========================================\n');

    if (!user) {
      console.log(`❌ No user found with email: ${email}\n`);
    } else {
      console.log(`📧 Email: ${user.email}`);
      console.log(`👤 Name: ${user.name}`);
      console.log(`🔑 User Type: ${user.user_type}`);
      console.log(`🔐 Activation Code: ${user.activation_code || 'NOT SET'}`);
      console.log(`⏰ Code Expires: ${user.activation_code_expires || 'N/A'}`);
      console.log(`✅ Is Activated: ${user.is_activated ? 'Yes' : 'No'}`);
      
      if (user.activation_code) {
        const expiryDate = new Date(user.activation_code_expires);
        const now = new Date();
        const isExpired = expiryDate < now;
        
        console.log(`\n⏳ Code Status: ${isExpired ? '❌ EXPIRED' : '✅ VALID'}`);
        if (isExpired) {
          console.log(`   Expired on: ${expiryDate.toLocaleString()}`);
        } else {
          console.log(`   Expires on: ${expiryDate.toLocaleString()}`);
        }
      }
    }

    console.log('\n========================================\n');

    await db.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkActivationCode();
