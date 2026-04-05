#!/usr/bin/env node

/**
 * UMUSARE Application Validation Script
 * Checks all prerequisites and setup before running
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const checks = [];

function check(name, condition, errorMsg = '') {
  checks.push({
    name,
    passed: condition,
    error: errorMsg
  });
  const icon = condition ? '✅' : '❌';
  console.log(`  ${icon} ${name}${errorMsg ? ` - ${errorMsg}` : ''}`);
}

console.log('\n╔════════════════════════════════════════════╗');
console.log('║     🔍 UMUSARE SETUP VALIDATION 🔍       ║');
console.log('╚════════════════════════════════════════════╝\n');

console.log('📋 Checking Prerequisites:\n');

// Check Node.js
try {
  const nodeVersion = execSync('node --version', { encoding: 'utf-8' }).trim();
  const majorVersion = parseInt(nodeVersion.split('.')[0].replace('v', ''));
  check('Node.js', majorVersion >= 16, `Found ${nodeVersion}, need v16+`);
} catch (e) {
  check('Node.js', false, 'Not installed');
}

// Check npm
try {
  const npmVersion = execSync('npm --version', { encoding: 'utf-8' }).trim();
  check('npm', true, `v${npmVersion}`);
} catch (e) {
  check('npm', false, 'Not installed');
}

console.log('\n📁 Checking Project Files:\n');

// Check essential files
const essentialFiles = [
  'package.json',
  'server/server.js',
  'server/database.js',
  'server/emailService.js',
  'src/main.jsx',
  'src/App.jsx',
  'vite.config.js'
];

essentialFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  check(`${file}`, fs.existsSync(filePath));
});

console.log('\n🗂️  Checking Directories:\n');

// Check essential directories
const essentialDirs = [
  'src/pages',
  'src/components',
  'src/context',
  'src/utils',
  'server/migrations',
  'public'
];

essentialDirs.forEach(dir => {
  const dirPath = path.join(__dirname, dir);
  check(`${dir}/`, fs.existsSync(dirPath));
});

console.log('\n📦 Checking Dependencies:\n');

const nodeModules = path.join(__dirname, 'node_modules');
if (fs.existsSync(nodeModules)) {
  check('Dependencies installed', true);
} else {
  check('Dependencies installed', false, 'Run: npm install');
}

// Summary
console.log('\n' + '═'.repeat(44) + '\n');

const passed = checks.filter(c => c.passed).length;
const total = checks.length;

if (passed === total) {
  console.log('✅ All checks passed! Ready to run:\n');
  console.log('   npm run dev:all');
  console.log('\n   Or use automated startup:\n');
  console.log('   node run.mjs\n');
} else {
  console.log(`⚠️  ${passed}/${total} checks passed\n`);
  if (!fs.existsSync(nodeModules)) {
    console.log('   Missing dependencies. Run:\n');
    console.log('   npm install\n');
  }
  const failed = checks.filter(c => !c.passed);
  if (failed.length > 0) {
    console.log('   Issues found:');
    failed.forEach(c => console.log(`   - ${c.name}${c.error ? ': ' + c.error : ''}`));
    console.log();
  }
}

process.exit(passed === total ? 0 : 1);
