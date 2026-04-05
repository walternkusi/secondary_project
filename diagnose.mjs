#!/usr/bin/env node

/**
 * UMUSARE Driver Portal Troubleshoot & Diagnostic Tool
 * Checks if backend is running and APIs are working
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000';
const API_ENDPOINTS = [
  { path: '/api/health', name: 'Health Check' },
  { path: '/api/drivers', name: 'Get Drivers' },
  { path: '/api/ride-requests', name: 'Get Ride Requests' },
  { path: '/api/chat/messages', name: 'Get Chat Messages' },
  { path: '/api/notifications', name: 'Get Notifications' },
  { path: '/api/completed-rides', name: 'Get Completed Rides' }
];

async function checkBackend() {
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║  🔍 UMUSARE Backend Diagnostic Tool 🔍      ║');
  console.log('╚════════════════════════════════════════════╝\n');

  console.log(`🌐 Testing Backend: ${BASE_URL}\n`);

  let allPassed = true;

  for (const endpoint of API_ENDPOINTS) {
    process.stdout.write(`  Testing: ${endpoint.name.padEnd(25)} ... `);

    try {
      const response = await fetch(`${BASE_URL}${endpoint.path}`, {
        method: 'GET',
        timeout: 5000
      });

      if (response.ok) {
        console.log('✅ OK');
      } else {
        console.log(`⚠️  Status ${response.status}`);
        allPassed = false;
      }
    } catch (error) {
      console.log('❌ FAILED');
      allPassed = false;
    }
  }

  console.log('\n' + '═'.repeat(50) + '\n');

  if (allPassed) {
    console.log('✅ ALL SYSTEMS GO!');
    console.log('\n✔️  Backend is running properly');
    console.log('✔️  All API endpoints are accessible');
    console.log('✔️  Database is responding');
    console.log('\n📝 Next Steps:');
    console.log('  1. Visit: http://localhost:5173');
    console.log('  2. Login as driver: driver@example.com / driver123');
    console.log('  3. Go to Driver Portal');
    console.log('  4. All features should now work:\n');
    console.log('     • Chat - Should load messages and send new ones');
    console.log('     • Dashboard - Should show current rides');
    console.log('     • Ride Requests - Should display pending requests');
    console.log('     • Driver Status - Should update when toggled');
  } else {
    console.log('❌ ISSUES DETECTED!');
    console.log('\n📋 Troubleshooting:');
    console.log('  1. Is backend server running?');
    console.log('     Terminal 1: npm run server');
    console.log('\n  2. Is it running on PORT 5000?');
    console.log('     Check: http://localhost:5000/api/health');
    console.log('\n  3. Check server logs for errors');
    console.log('\n  4. Try restarting the backend:');
    console.log('     - Kill the server (Ctrl+C)');
    console.log('     - Restart: npm run server');
  }

  console.log('\n' + '═'.repeat(50) + '\n');

  return allPassed;
}

checkBackend().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
