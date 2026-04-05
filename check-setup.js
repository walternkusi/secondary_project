// Quick setup checker
console.log('🔍 Checking UMUSARE Setup...\n');

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Check if node_modules exists
const nodeModulesPath = join(__dirname, 'node_modules');
if (!existsSync(nodeModulesPath)) {
  console.log('❌ node_modules folder not found');
  console.log('   Run: npm install\n');
  process.exit(1);
}

console.log('✅ node_modules folder exists');

// Check critical dependencies
const criticalDeps = ['express', 'cors', 'bcrypt', 'sqlite', 'sqlite3', 'react', 'react-dom'];
let allInstalled = true;

for (const dep of criticalDeps) {
  const depPath = join(nodeModulesPath, dep);
  if (existsSync(depPath)) {
    console.log(`✅ ${dep} installed`);
  } else {
    console.log(`❌ ${dep} NOT installed`);
    allInstalled = false;
  }
}

console.log('\n' + '='.repeat(50));

if (allInstalled) {
  console.log('✅ All dependencies are installed!\n');
  console.log('Next steps:');
  console.log('1. Run: npm run dev:all');
  console.log('2. Open: http://localhost:5173');
  console.log('3. Backend will be on: http://localhost:5000\n');
} else {
  console.log('❌ Some dependencies are missing\n');
  console.log('Fix: Run this command:');
  console.log('     npm install\n');
}
