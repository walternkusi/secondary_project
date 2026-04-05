#!/usr/bin/env node

/**
 * UMUSARE Admin Setup Tool
 * Creates or resets admin account
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runCreateAdmin() {
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║  🔐 UMUSARE Admin Setup Tool              ║');
  console.log('╚════════════════════════════════════════════╝\n');

  console.log('📝 This script will create/reset the admin account.\n');

  // Check if database exists
  const dbPath = path.join(__dirname, 'server', 'umusare.db');
  if (!fs.existsSync(dbPath)) {
    console.log('⚠️  Database not found at: ' + dbPath);
    console.log('\n📌 Make sure you have:');
    console.log('  1. Started the backend server: npm run server');
    console.log('  2. Waited for database initialization');
    console.log('\nThen run this script again.\n');
    process.exit(1);
  }

  console.log('🔄 Creating admin account...\n');

  // Run create-admin.js
  return new Promise((resolve, reject) => {
    const proc = spawn('node', ['create-admin.js'], {
      stdio: 'inherit',
      cwd: __dirname
    });

    proc.on('close', (code) => {
      if (code === 0) {
        console.log('\n');
        console.log('════════════════════════════════════════════');
        console.log('✅ Admin Setup Complete!\n');
        console.log('📧 Admin Email:    admin@umusare.rw');
        console.log('🔑 Admin Password: Admin@123\n');
        console.log('📍 Next Steps:');
        console.log('  1. Start frontend: npm run dev');
        console.log('  2. Open: http://localhost:5173/login');
        console.log('  3. Login with credentials above');
        console.log('  4. You\'ll access the Admin Dashboard\n');
        console.log('════════════════════════════════════════════\n');
        resolve();
      } else {
        reject(new Error(`create-admin.js failed with code ${code}`));
      }
    });

    proc.on('error', (err) => {
      reject(err);
    });
  });
}

runCreateAdmin().catch(error => {
  console.error('\n❌ Error:', error.message);
  console.error('\nTroubleshooting:');
  console.error('  • Make sure backend server is running: npm run server');
  console.error('  • Check if database exists: server/umusare.db');
  console.error('  • Try: node create-admin.js directly\n');
  process.exit(1);
});
