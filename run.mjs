#!/usr/bin/env node

/**
 * UMUSARE Complete Application Startup Script
 * Handles: npm install + backend + frontend in one command
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const nodeModulesPath = path.join(__dirname, 'node_modules');

function runCommand(cmd, args = [], verbose = true) {
  return new Promise((resolve, reject) => {
    console.log(`\n▶️  Running: ${cmd} ${args.join(' ')}`);
    
    const proc = spawn(cmd, args, {
      stdio: verbose ? 'inherit' : 'pipe',
      shell: true,
      cwd: __dirname
    });

    proc.on('close', (code) => {
      if (code === 0) {
        console.log(`✅ Command succeeded`);
        resolve(code);
      } else {
        console.error(`❌ Command failed with code ${code}`);
        reject(new Error(`Command failed: ${cmd} ${args.join(' ')}`));
      }
    });

    proc.on('error', (err) => {
      console.error(`❌ Error: ${err.message}`);
      reject(err);
    });
  });
}

async function main() {
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║  🚀 UMUSARE APPLICATION STARTUP SYSTEM 🚀  ║');
  console.log('╚════════════════════════════════════════════╝\n');

  try {
    // Step 1: Check and install dependencies
    if (!fs.existsSync(nodeModulesPath)) {
      console.log('📦 Dependencies not found. Installing...\n');
      await runCommand('npm', ['install']);
      console.log('\n✅ Dependencies installed successfully!\n');
    } else {
      console.log('✅ Dependencies already installed\n');
    }

    // Step 2: Run both servers
    console.log('\n🔄 Starting Backend and Frontend Servers...');
    console.log('   Backend:  http://localhost:5000');
    console.log('   Frontend: http://localhost:5173\n');
    
    await runCommand('npm', ['run', 'dev:all']);

  } catch (error) {
    console.error('\n\n❌ Error:', error.message);
    console.error('\nTroubleshooting:');
    console.error('  1. Ensure Node.js and npm are installed');
    console.error('  2. Check internet connection for npm install');
    console.error('  3. Try: npm install --legacy-peer-deps');
    console.error('  4. Try: npm cache clean --force');
    process.exit(1);
  }
}

// Run the startup script
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
