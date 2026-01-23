// Simple test to check if server dependencies are working
console.log('Testing server dependencies...\n');

try {
  console.log('✓ Checking express...');
  const express = await import('express');
  console.log('✓ Express loaded successfully');

  console.log('✓ Checking cors...');
  const cors = await import('cors');
  console.log('✓ CORS loaded successfully');

  console.log('✓ Checking bcrypt...');
  const bcrypt = await import('bcrypt');
  console.log('✓ Bcrypt loaded successfully');

  console.log('✓ Checking sqlite...');
  const sqlite = await import('sqlite');
  console.log('✓ SQLite loaded successfully');

  console.log('✓ Checking sqlite3...');
  const sqlite3 = await import('sqlite3');
  console.log('✓ SQLite3 loaded successfully');

  console.log('\n✅ All dependencies are installed correctly!');
  console.log('\nYou can now run:');
  console.log('  npm run server    (to start backend)');
  console.log('  npm run dev       (to start frontend)');
  console.log('  npm run dev:all   (to start both)');
} catch (error) {
  console.error('\n❌ Error:', error.message);
  console.log('\nPlease run: npm install');
}
