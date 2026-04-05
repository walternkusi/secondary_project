#!/usr/bin/env node

/**
 * Complete startup script
 * 1. Install dependencies (if needed)
 * 2. Run backend + frontend concurrently
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const nodeModulesPath = path.join(__dirname, 'node_modules');

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runCommand(cmd, args = []) {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, { stdio: 'inherit', shell: true });
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Command failed with code ${code}`));
    });
    proc.on('error', reject);
  });
}

async function main() {
  console.log('🚀 Starting UMUSARE Application Suite\n');

  // Check if node_modules exists
  if (!fs.existsSync(nodeModulesPath)) {
    console.log('📦 Installing dependencies...\n');
    try {
      await runCommand('npm install', []);
      console.log('\n✅ Dependencies installed\n');
    } catch (error) {
      console.error('❌ Failed to install dependencies:', error.message);
      process.exit(1);
    }
  } else {
    console.log('✅ Dependencies already installed\n');
  }

  console.log('🔄 Starting backend and frontend servers...\n');

  // Start both servers using concurrently
  try {
    await runCommand('npm run dev:all', []);
  } catch (error) {
    console.error('❌ Error running servers:', error.message);
    process.exit(1);
  }
}

main().catch(console.error);
