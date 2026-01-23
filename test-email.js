// Test email configuration
import { sendDriverActivationEmail, testEmailConfiguration } from './server/emailService.js';

console.log('🧪 Testing Email Configuration...\n');

// Step 1: Test connection
console.log('Step 1: Testing email service connection...');
const connectionTest = await testEmailConfiguration();

if (!connectionTest.success) {
  console.error('\n❌ Email service connection FAILED!');
  console.error('Error:', connectionTest.error);
  console.log('\n📝 Common issues:');
  console.log('1. Make sure you are using Gmail App Password (not regular password)');
  console.log('2. Enable 2-Step Verification in Google Account');
  console.log('3. Generate App Password at: https://myaccount.google.com/security');
  console.log('4. Copy the 16-character password (no spaces)');
  console.log('5. Update server/emailService.js line 11\n');
  process.exit(1);
}

console.log('✅ Email service connection successful!\n');

// Step 2: Send test email
console.log('Step 2: Sending test activation email...');
console.log('Recipient: walternkusi@gmail.com\n');

const testResult = await sendDriverActivationEmail({
  name: 'Test Driver',
  email: 'walternkusi@gmail.com',
  driverId: 999
});

if (testResult.success) {
  console.log('✅ TEST EMAIL SENT SUCCESSFULLY!');
  console.log('Message ID:', testResult.messageId);
  console.log('\n📧 Check your inbox: walternkusi@gmail.com');
  console.log('Subject: 🚗 Welcome to UMUSARE - Driver Account Activated!');
  console.log('\n✨ Email system is working correctly!');
} else {
  console.error('\n❌ Failed to send test email');
  console.error('Error:', testResult.error);
  console.log('\n📝 Troubleshooting:');
  console.log('1. Check your Gmail App Password is correct');
  console.log('2. Make sure 2-Step Verification is enabled');
  console.log('3. Try generating a new App Password');
  console.log('4. Check your internet connection');
}
