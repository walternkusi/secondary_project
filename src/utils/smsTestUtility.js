// SMS Testing Utility
// Use this to test SMS functionality without going through the full app flow

import {
  sendSMS,
  sendDriverAssignedNotification,
  sendDriverNearbyNotification,
  sendDriverArrivedNotification,
  sendPaymentConfirmationNotification,
  sendRideRequestConfirmation,
  sendRideCancellationNotification,
  sendPromoNotification,
  validatePhoneNumber,
  formatPhoneNumber,
  getSMSDeliveryStatus
} from './smsService';

/**
 * Test all SMS notification types
 * @param {string} testPhoneNumber - Phone number to send test messages to
 */
export const testAllSMSTypes = async (testPhoneNumber) => {
  console.log('🧪 Starting SMS Test Suite...');
  console.log('📱 Test Phone Number:', testPhoneNumber);
  console.log('-----------------------------------');

  // Validate phone number
  const isValid = validatePhoneNumber(testPhoneNumber);
  console.log('✓ Phone Number Validation:', isValid ? '✅ Valid' : '❌ Invalid');
  
  if (!isValid) {
    console.log('⚠️ Attempting to format phone number...');
    testPhoneNumber = formatPhoneNumber(testPhoneNumber);
    console.log('📱 Formatted Number:', testPhoneNumber);
  }

  const results = {
    rideRequest: false,
    driverAssigned: false,
    driverNearby: false,
    driverArrived: false,
    paymentConfirmation: false,
    rideCancellation: false,
    promoMessage: false
  };

  // Test 1: Ride Request Confirmation
  console.log('\n1️⃣ Testing Ride Request Confirmation...');
  try {
    results.rideRequest = await sendRideRequestConfirmation(
      testPhoneNumber,
      'Kigali City Center',
      'Kigali International Airport'
    );
    console.log(results.rideRequest ? '✅ Success' : '❌ Failed');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Wait 2 seconds between messages
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 2: Driver Assigned Notification
  console.log('\n2️⃣ Testing Driver Assigned Notification...');
  try {
    results.driverAssigned = await sendDriverAssignedNotification(
      testPhoneNumber,
      'John Doe',
      'Toyota RAV4 - RAB 123A'
    );
    console.log(results.driverAssigned ? '✅ Success' : '❌ Failed');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 3: Driver Nearby Notification
  console.log('\n3️⃣ Testing Driver Nearby Notification...');
  try {
    results.driverNearby = await sendDriverNearbyNotification(
      testPhoneNumber,
      'John Doe',
      'Toyota RAV4 - RAB 123A',
      '3 mins'
    );
    console.log(results.driverNearby ? '✅ Success' : '❌ Failed');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 4: Driver Arrived Notification
  console.log('\n4️⃣ Testing Driver Arrived Notification...');
  try {
    results.driverArrived = await sendDriverArrivedNotification(
      testPhoneNumber,
      'John Doe'
    );
    console.log(results.driverArrived ? '✅ Success' : '❌ Failed');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 5: Payment Confirmation
  console.log('\n5️⃣ Testing Payment Confirmation...');
  try {
    results.paymentConfirmation = await sendPaymentConfirmationNotification(
      testPhoneNumber,
      5000,
      'Mobile Money'
    );
    console.log(results.paymentConfirmation ? '✅ Success' : '❌ Failed');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 6: Ride Cancellation
  console.log('\n6️⃣ Testing Ride Cancellation...');
  try {
    results.rideCancellation = await sendRideCancellationNotification(
      testPhoneNumber,
      'due to driver unavailability'
    );
    console.log(results.rideCancellation ? '✅ Success' : '❌ Failed');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 7: Promotional Message
  console.log('\n7️⃣ Testing Promotional Message...');
  try {
    results.promoMessage = await sendPromoNotification(
      testPhoneNumber,
      'Get 20% off your next ride! Use code: UMUSARE20. Valid until end of month.'
    );
    console.log(results.promoMessage ? '✅ Success' : '❌ Failed');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Summary
  console.log('\n📊 Test Results Summary:');
  console.log('-----------------------------------');
  const successCount = Object.values(results).filter(r => r).length;
  const totalTests = Object.keys(results).length;
  
  Object.entries(results).forEach(([test, success]) => {
    console.log(`${success ? '✅' : '❌'} ${test}`);
  });
  
  console.log('-----------------------------------');
  console.log(`✅ Passed: ${successCount}/${totalTests}`);
  console.log(`❌ Failed: ${totalTests - successCount}/${totalTests}`);
  console.log(`📈 Success Rate: ${((successCount / totalTests) * 100).toFixed(1)}%`);

  return results;
};

/**
 * Test single SMS message
 * @param {string} phoneNumber - Phone number to send to
 * @param {string} message - Custom message to send
 */
export const testSingleSMS = async (phoneNumber, message) => {
  console.log('🧪 Testing Single SMS...');
  console.log('📱 To:', phoneNumber);
  console.log('💬 Message:', message);
  console.log('-----------------------------------');

  const formatted = formatPhoneNumber(phoneNumber);
  console.log('📱 Formatted Number:', formatted);

  const isValid = validatePhoneNumber(formatted);
  console.log('✓ Validation:', isValid ? '✅ Valid' : '❌ Invalid');

  if (!isValid) {
    console.error('❌ Invalid phone number format');
    return false;
  }

  const result = await sendSMS(formatted, message);
  console.log('-----------------------------------');
  console.log(result ? '✅ SMS Sent Successfully' : '❌ SMS Failed');
  
  return result;
};

/**
 * Check SMS configuration
 */
export const checkSMSConfiguration = () => {
  console.log('🔍 Checking SMS Configuration...');
  console.log('-----------------------------------');

  const config = {
    smsEnabled: import.meta.env.REACT_APP_SMS_ENABLED,
    provider: import.meta.env.REACT_APP_SMS_PROVIDER,
    apiKey: import.meta.env.REACT_APP_AFRICASTALKING_API_KEY,
    username: import.meta.env.REACT_APP_AFRICASTALKING_USERNAME,
    senderId: import.meta.env.REACT_APP_SMS_SENDER_ID
  };

  console.log('📋 Configuration Status:');
  console.log(`SMS Enabled: ${config.smsEnabled === 'true' ? '✅ Yes' : '❌ No (Dev Mode)'}`);
  console.log(`Provider: ${config.provider || '❌ Not Set'}`);
  console.log(`API Key: ${config.apiKey ? (config.apiKey === 'your_api_key_here' ? '⚠️ Default (Not Configured)' : '✅ Configured') : '❌ Not Set'}`);
  console.log(`Username: ${config.username || '❌ Not Set'}`);
  console.log(`Sender ID: ${config.senderId || '❌ Not Set'}`);

  const isConfigured = config.apiKey && 
                       config.apiKey !== 'your_api_key_here' && 
                       config.username;

  console.log('-----------------------------------');
  if (isConfigured) {
    console.log('✅ SMS is properly configured');
    if (config.smsEnabled !== 'true') {
      console.log('⚠️ SMS is disabled. Set REACT_APP_SMS_ENABLED=true to enable');
    }
  } else {
    console.log('❌ SMS is NOT configured');
    console.log('📝 Please update your .env file with Africa\'s Talking credentials');
  }

  return isConfigured;
};

/**
 * Test phone number formatting
 */
export const testPhoneNumberFormatting = () => {
  console.log('🧪 Testing Phone Number Formatting...');
  console.log('-----------------------------------');

  const testNumbers = [
    '0788123456',
    '788123456',
    '+250788123456',
    '250788123456',
    '078-812-3456',
    '0788 123 456'
  ];

  testNumbers.forEach(number => {
    const formatted = formatPhoneNumber(number);
    const isValid = validatePhoneNumber(formatted);
    console.log(`Input: ${number.padEnd(20)} → Output: ${formatted.padEnd(20)} ${isValid ? '✅' : '❌'}`);
  });

  console.log('-----------------------------------');
};

// Export for use in browser console
if (typeof window !== 'undefined') {
  window.smsTest = {
    testAll: testAllSMSTypes,
    testSingle: testSingleSMS,
    checkConfig: checkSMSConfiguration,
    testFormatting: testPhoneNumberFormatting
  };
  
  console.log('📱 SMS Test Utility loaded!');
  console.log('💡 Usage in browser console:');
  console.log('   smsTest.checkConfig()');
  console.log('   smsTest.testFormatting()');
  console.log('   smsTest.testSingle("+250788123456", "Test message")');
  console.log('   smsTest.testAll("+250788123456")');
}
