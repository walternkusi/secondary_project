// SMS Setup Verification Script
// Run this to check if your SMS system is properly configured
// Usage: node check-sms-setup.js

const fs = require('fs');
const path = require('path');

console.log('🔍 UMUSARE SMS Setup Verification\n');
console.log('=' .repeat(50));

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExists = fs.existsSync(envPath);

console.log('\n📁 Configuration Files:');
console.log(`   .env file: ${envExists ? '✅ Found' : '❌ Not Found'}`);

if (!envExists) {
  console.log('\n❌ ERROR: .env file not found!');
  console.log('📝 Action Required:');
  console.log('   1. Copy .env.example to .env');
  console.log('   2. Add your Africa\'s Talking credentials');
  console.log('   3. Run this script again\n');
  process.exit(1);
}

// Read and parse .env file
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};

envContent.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const [key, ...valueParts] = trimmed.split('=');
    if (key && valueParts.length > 0) {
      envVars[key.trim()] = valueParts.join('=').trim();
    }
  }
});

console.log('\n📋 SMS Configuration:');

// Check SMS_ENABLED
const smsEnabled = envVars.REACT_APP_SMS_ENABLED === 'true';
console.log(`   SMS Enabled: ${smsEnabled ? '✅ Yes (Production Mode)' : '⚠️  No (Development Mode)'}`);

// Check SMS_PROVIDER
const provider = envVars.REACT_APP_SMS_PROVIDER;
console.log(`   Provider: ${provider ? `✅ ${provider}` : '❌ Not Set'}`);

// Check API Key
const apiKey = envVars.REACT_APP_AFRICASTALKING_API_KEY;
const apiKeyStatus = !apiKey ? '❌ Not Set' : 
                     apiKey === 'your_api_key_here' ? '⚠️  Default (Not Configured)' : 
                     '✅ Configured';
console.log(`   API Key: ${apiKeyStatus}`);

// Check Username
const username = envVars.REACT_APP_AFRICASTALKING_USERNAME;
console.log(`   Username: ${username ? `✅ ${username}` : '❌ Not Set'}`);

// Check Sender ID
const senderId = envVars.REACT_APP_SMS_SENDER_ID;
console.log(`   Sender ID: ${senderId ? `✅ ${senderId}` : '❌ Not Set'}`);

// Check SMS service file
const smsServicePath = path.join(__dirname, 'src', 'utils', 'smsService.js');
const smsServiceExists = fs.existsSync(smsServicePath);
console.log('\n📱 SMS Service Files:');
console.log(`   smsService.js: ${smsServiceExists ? '✅ Found' : '❌ Not Found'}`);

// Check SMS test utility
const smsTestPath = path.join(__dirname, 'src', 'utils', 'smsTestUtility.js');
const smsTestExists = fs.existsSync(smsTestPath);
console.log(`   smsTestUtility.js: ${smsTestExists ? '✅ Found' : '❌ Not Found'}`);

// Overall status
console.log('\n' + '=' .repeat(50));

const isFullyConfigured = apiKey && 
                         apiKey !== 'your_api_key_here' && 
                         username && 
                         provider &&
                         smsServiceExists;

if (isFullyConfigured) {
  console.log('✅ SMS System is FULLY CONFIGURED!\n');
  
  if (smsEnabled) {
    console.log('🚀 Status: PRODUCTION MODE (Real SMS will be sent)');
    console.log('💰 Cost: ~$0.01 per SMS');
    console.log('📊 Monitor usage in Africa\'s Talking dashboard\n');
  } else {
    console.log('🔧 Status: DEVELOPMENT MODE (SMS logged to console)');
    console.log('💡 To enable real SMS:');
    console.log('   Set REACT_APP_SMS_ENABLED=true in .env\n');
  }
  
  console.log('🧪 Testing:');
  console.log('   1. Start your app: npm start');
  console.log('   2. Open browser console');
  console.log('   3. Run: smsTest.checkConfig()');
  console.log('   4. Run: smsTest.testSingle("+250788123456", "Test")\n');
  
} else {
  console.log('⚠️  SMS System NEEDS CONFIGURATION\n');
  
  console.log('📝 Required Actions:');
  
  if (!apiKey || apiKey === 'your_api_key_here') {
    console.log('   1. Get API key from https://africastalking.com');
    console.log('   2. Update REACT_APP_AFRICASTALKING_API_KEY in .env');
  }
  
  if (!username) {
    console.log('   3. Set REACT_APP_AFRICASTALKING_USERNAME in .env');
    console.log('      - Use "sandbox" for testing (FREE)');
    console.log('      - Use your app name for production');
  }
  
  if (!smsServiceExists) {
    console.log('   4. SMS service file is missing!');
  }
  
  console.log('\n📚 See USER_SMS_IMPLEMENTATION.md for detailed setup guide\n');
}

console.log('=' .repeat(50) + '\n');
