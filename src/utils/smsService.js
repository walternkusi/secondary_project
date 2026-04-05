// SMS Service for sending notifications to customers

/**
 * Send SMS notification to customer
 * @param {string} phoneNumber - Customer's phone number
 * @param {string} message - SMS message content
 * @returns {Promise<boolean>} - Success status
 */
export const sendSMS = async (phoneNumber, message) => {
  try {
    // Check if SMS is enabled
    const smsEnabled = import.meta.env.REACT_APP_SMS_ENABLED === 'true';
    
    if (!smsEnabled) {
      console.log('📱 SMS (DEV MODE - Disabled):');
      console.log('To:', phoneNumber);
      console.log('Message:', message);
      console.log('Timestamp:', new Date().toLocaleString());
      console.log('⚠️ SMS sending is disabled. Set REACT_APP_SMS_ENABLED=true in .env to enable.');
      return true;
    }

    // Production: Send via Africa's Talking
    const apiKey = import.meta.env.REACT_APP_AFRICASTALKING_API_KEY;
    const username = import.meta.env.REACT_APP_AFRICASTALKING_USERNAME;
    const senderId = import.meta.env.REACT_APP_SMS_SENDER_ID || 'UMUSARE';

    if (!apiKey || !username) {
      console.error('❌ SMS credentials not configured. Check .env file');
      console.error('Required: REACT_APP_AFRICASTALKING_API_KEY and REACT_APP_AFRICASTALKING_USERNAME');
      return false;
    }

    // Validate phone number format
    if (!phoneNumber || !phoneNumber.startsWith('+')) {
      console.error('❌ Invalid phone number format. Must start with + (e.g., +250788123456)');
      return false;
    }

    console.log('📱 Sending SMS via Africa\'s Talking...');
    console.log('To:', phoneNumber);
    console.log('From:', senderId);

    const response = await fetch('https://api.africastalking.com/version1/messaging', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'apiKey': apiKey,
        'Accept': 'application/json'
      },
      body: new URLSearchParams({
        username: username,
        to: phoneNumber,
        message: message,
        from: senderId
      })
    });

    const data = await response.json();
    
    console.log('📱 Africa\'s Talking Response:', data);

    if (data.SMSMessageData && data.SMSMessageData.Recipients && data.SMSMessageData.Recipients.length > 0) {
      const recipient = data.SMSMessageData.Recipients[0];
      
      if (recipient.statusCode === 101 || recipient.status === 'Success') {
        console.log('✅ SMS sent successfully to:', phoneNumber);
        console.log('Message ID:', recipient.messageId);
        console.log('Cost:', recipient.cost);
        return true;
      } else {
        console.error('❌ SMS failed:', recipient.status);
        console.error('Status Code:', recipient.statusCode);
        return false;
      }
    } else {
      console.error('❌ Unexpected response format:', data);
      return false;
    }
  } catch (error) {
    console.error('❌ SMS sending error:', error);
    return false;
  }
};

/**
 * Send driver nearby notification
 * @param {string} phoneNumber - Customer's phone number
 * @param {string} driverName - Driver's name
 * @param {string} vehicleInfo - Vehicle information
 * @param {string} eta - Estimated time of arrival
 */
export const sendDriverNearbyNotification = async (phoneNumber, driverName, vehicleInfo, eta = '5 mins') => {
  const message = `UMUSARE: Your driver ${driverName} is nearby! Vehicle: ${vehicleInfo}. ETA: ${eta}. Please be ready. Thank you for choosing UMUSARE.`;
  return await sendSMS(phoneNumber, message);
};

/**
 * Send driver assigned notification
 * @param {string} phoneNumber - Customer's phone number
 * @param {string} driverName - Driver's name
 * @param {string} vehicleInfo - Vehicle information
 */
export const sendDriverAssignedNotification = async (phoneNumber, driverName, vehicleInfo) => {
  const message = `UMUSARE: Driver ${driverName} has been assigned to your ride. Vehicle: ${vehicleInfo}. You will receive another message when the driver is nearby.`;
  return await sendSMS(phoneNumber, message);
};

/**
 * Send ride completion notification
 * @param {string} phoneNumber - Customer's phone number
 * @param {number} fare - Ride fare
 */
export const sendRideCompletionNotification = async (phoneNumber, fare) => {
  const message = `UMUSARE: Thank you for riding with us! Your fare is ${fare} RWF. Please rate your driver at: https://umusare.rw/rate-driver`;
  return await sendSMS(phoneNumber, message);
};

/**
 * Send payment confirmation notification
 * @param {string} phoneNumber - Customer's phone number
 * @param {number} amount - Payment amount
 * @param {string} method - Payment method
 */
export const sendPaymentConfirmationNotification = async (phoneNumber, amount, method) => {
  const message = `UMUSARE: Payment of ${amount} RWF via ${method} confirmed. Thank you! Rate your driver at: https://umusare.rw/rate-driver`;
  return await sendSMS(phoneNumber, message);
};

/**
 * Schedule SMS to be sent after a delay
 * @param {Function} smsFunction - SMS function to call
 * @param {Array} args - Arguments for the SMS function
 * @param {number} delayMinutes - Delay in minutes
 * @returns {number} - Timeout ID (can be used to cancel)
 */
export const scheduleSMS = (smsFunction, args, delayMinutes = 5) => {
  const delayMs = delayMinutes * 60 * 1000;
  
  console.log(`📅 SMS scheduled to send in ${delayMinutes} minutes`);
  
  const timeoutId = setTimeout(() => {
    smsFunction(...args);
  }, delayMs);
  
  return timeoutId;
};

/**
 * Cancel scheduled SMS
 * @param {number} timeoutId - Timeout ID returned by scheduleSMS
 */
export const cancelScheduledSMS = (timeoutId) => {
  if (timeoutId) {
    clearTimeout(timeoutId);
    console.log('📅 Scheduled SMS cancelled');
  }
};

/**
 * Send ride request confirmation to customer
 * @param {string} phoneNumber - Customer's phone number
 * @param {string} pickupLocation - Pickup location
 * @param {string} dropoffLocation - Dropoff location
 */
export const sendRideRequestConfirmation = async (phoneNumber, pickupLocation, dropoffLocation) => {
  const message = `UMUSARE: Your ride request has been received. From: ${pickupLocation} To: ${dropoffLocation}. We're finding a driver for you. Thank you!`;
  return await sendSMS(phoneNumber, message);
};

/**
 * Send ride cancellation notification
 * @param {string} phoneNumber - Customer's phone number
 * @param {string} reason - Cancellation reason
 */
export const sendRideCancellationNotification = async (phoneNumber, reason = 'by request') => {
  const message = `UMUSARE: Your ride has been cancelled ${reason}. If you need assistance, please contact support. Thank you for choosing UMUSARE.`;
  return await sendSMS(phoneNumber, message);
};

/**
 * Send driver arrival notification
 * @param {string} phoneNumber - Customer's phone number
 * @param {string} driverName - Driver's name
 */
export const sendDriverArrivedNotification = async (phoneNumber, driverName) => {
  const message = `UMUSARE: Your driver ${driverName} has arrived at the pickup location. Please proceed to the vehicle. Safe travels!`;
  return await sendSMS(phoneNumber, message);
};

/**
 * Send promotional SMS
 * @param {string} phoneNumber - Customer's phone number
 * @param {string} promoMessage - Promotional message
 */
export const sendPromoNotification = async (phoneNumber, promoMessage) => {
  const message = `UMUSARE: ${promoMessage}`;
  return await sendSMS(phoneNumber, message);
};

/**
 * Get SMS delivery status
 * @param {string} messageId - Message ID from Africa's Talking
 * @returns {Promise<Object>} - Delivery status
 */
export const getSMSDeliveryStatus = async (messageId) => {
  try {
    const apiKey = import.meta.env.REACT_APP_AFRICASTALKING_API_KEY;
    const username = import.meta.env.REACT_APP_AFRICASTALKING_USERNAME;

    if (!apiKey || !username) {
      console.error('❌ SMS credentials not configured');
      return null;
    }

    const response = await fetch(`https://api.africastalking.com/version1/messaging?username=${username}&messageId=${messageId}`, {
      method: 'GET',
      headers: {
        'apiKey': apiKey,
        'Accept': 'application/json'
      }
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Error fetching SMS status:', error);
    return null;
  }
};

/**
 * Validate phone number format
 * @param {string} phoneNumber - Phone number to validate
 * @returns {boolean} - True if valid
 */
export const validatePhoneNumber = (phoneNumber) => {
  // Rwanda phone number format: +250 followed by 9 digits
  const rwandaPattern = /^\+250[0-9]{9}$/;
  return rwandaPattern.test(phoneNumber);
};

/**
 * Format phone number to international format
 * @param {string} phoneNumber - Phone number to format
 * @returns {string} - Formatted phone number
 */
export const formatPhoneNumber = (phoneNumber) => {
  // Remove spaces and dashes
  let cleaned = phoneNumber.replace(/[\s-]/g, '');
  
  // If starts with 0, replace with +250
  if (cleaned.startsWith('0')) {
    cleaned = '+250' + cleaned.substring(1);
  }
  
  // If doesn't start with +, add +250
  if (!cleaned.startsWith('+')) {
    cleaned = '+250' + cleaned;
  }
  
  return cleaned;
};
