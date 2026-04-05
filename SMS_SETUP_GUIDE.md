# SMS Setup Guide - Send Real SMS to Users

## Current Status
❌ **SMS NOT WORKING** - Currently in development mode (console logging only)
✅ **TO FIX:** Follow this guide to enable real SMS sending

## Why Users Are Not Getting SMS

The system is currently configured for **development/testing mode**. It logs SMS to the browser console instead of sending them to actual phone numbers.

**Current behavior:**
```javascript
// In smsService.js
console.log('📱 SMS Notification:');  // Only logs to console
console.log('To:', phoneNumber);       // Doesn't actually send
```

## Solution: Enable Real SMS Sending

### Option 1: Africa's Talking (Recommended for Rwanda) 🇷🇼

#### Step 1: Create Account
1. Go to https://africastalking.com
2. Sign up for an account
3. Verify your email
4. Add your business details

#### Step 2: Get API Credentials
1. Go to Dashboard → Settings → API Key
2. Copy your **API Key**
3. Copy your **Username** (usually your app name)

#### Step 3: Add Credits
1. Go to Billing → Add Credits
2. Add at least $10 to start
3. SMS cost: ~$0.01 per message in Rwanda

#### Step 4: Create Environment File
Create a file named `.env` in your project root:

```env
# Africa's Talking SMS Configuration
REACT_APP_SMS_PROVIDER=africastalking
REACT_APP_AFRICASTALKING_API_KEY=your_api_key_here
REACT_APP_AFRICASTALKING_USERNAME=umusare
REACT_APP_SMS_SENDER_ID=UMUSARE
REACT_APP_SMS_ENABLED=true
```

#### Step 5: Update smsService.js

Replace the `sendSMS` function with this production code:

```javascript
export const sendSMS = async (phoneNumber, message) => {
  try {
    // Check if SMS is enabled
    const smsEnabled = process.env.REACT_APP_SMS_ENABLED === 'true';
    
    if (!smsEnabled) {
      console.log('📱 SMS (DEV MODE):');
      console.log('To:', phoneNumber);
      console.log('Message:', message);
      return true;
    }

    // Production: Send via Africa's Talking
    const apiKey = process.env.REACT_APP_AFRICASTALKING_API_KEY;
    const username = process.env.REACT_APP_AFRICASTALKING_USERNAME;
    const senderId = process.env.REACT_APP_SMS_SENDER_ID || 'UMUSARE';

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
    
    if (data.SMSMessageData.Recipients[0].status === 'Success') {
      console.log('✅ SMS sent successfully to:', phoneNumber);
      return true;
    } else {
      console.error('❌ SMS failed:', data.SMSMessageData.Recipients[0].status);
      return false;
    }
  } catch (error) {
    console.error('❌ SMS sending error:', error);
    return false;
  }
};
```

#### Step 6: Test SMS
1. Restart your development server
2. Assign a driver to a ride
3. Check console for "✅ SMS sent successfully"
4. Check customer's phone for SMS

---

### Option 2: Pindo (Rwanda Local Alternative) 🇷🇼

#### Step 1: Create Account
1. Go to https://pindo.io
2. Sign up with Rwanda phone number
3. Verify account

#### Step 2: Get API Token
1. Go to Dashboard → API
2. Copy your **API Token**

#### Step 3: Environment Variables
```env
REACT_APP_SMS_PROVIDER=pindo
REACT_APP_PINDO_API_TOKEN=your_token_here
REACT_APP_SMS_SENDER_ID=UMUSARE
REACT_APP_SMS_ENABLED=true
```

#### Step 4: Update smsService.js
```javascript
export const sendSMS = async (phoneNumber, message) => {
  try {
    const smsEnabled = process.env.REACT_APP_SMS_ENABLED === 'true';
    
    if (!smsEnabled) {
      console.log('📱 SMS (DEV MODE):', phoneNumber, message);
      return true;
    }

    // Production: Send via Pindo
    const apiToken = process.env.REACT_APP_PINDO_API_TOKEN;
    const senderId = process.env.REACT_APP_SMS_SENDER_ID || 'UMUSARE';

    const response = await fetch('https://api.pindo.io/v1/sms/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        to: phoneNumber,
        text: message,
        sender: senderId
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ SMS sent via Pindo:', phoneNumber);
      return true;
    } else {
      console.error('❌ Pindo SMS failed:', data);
      return false;
    }
  } catch (error) {
    console.error('❌ SMS error:', error);
    return false;
  }
};
```

---

### Option 3: Twilio (International)

#### Step 1: Create Account
1. Go to https://twilio.com
2. Sign up and verify phone
3. Get $15 free trial credit

#### Step 2: Get Credentials
1. Dashboard → Account Info
2. Copy **Account SID**
3. Copy **Auth Token**
4. Get a Twilio phone number

#### Step 3: Environment Variables
```env
REACT_APP_SMS_PROVIDER=twilio
REACT_APP_TWILIO_ACCOUNT_SID=your_account_sid
REACT_APP_TWILIO_AUTH_TOKEN=your_auth_token
REACT_APP_TWILIO_PHONE_NUMBER=+1234567890
REACT_APP_SMS_ENABLED=true
```

#### Step 4: Update smsService.js
```javascript
export const sendSMS = async (phoneNumber, message) => {
  try {
    const smsEnabled = process.env.REACT_APP_SMS_ENABLED === 'true';
    
    if (!smsEnabled) {
      console.log('📱 SMS (DEV MODE):', phoneNumber, message);
      return true;
    }

    // Production: Send via Twilio
    const accountSid = process.env.REACT_APP_TWILIO_ACCOUNT_SID;
    const authToken = process.env.REACT_APP_TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.REACT_APP_TWILIO_PHONE_NUMBER;

    const auth = btoa(`${accountSid}:${authToken}`);

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          To: phoneNumber,
          From: fromNumber,
          Body: message
        })
      }
    );

    if (response.ok) {
      console.log('✅ SMS sent via Twilio:', phoneNumber);
      return true;
    } else {
      const error = await response.json();
      console.error('❌ Twilio SMS failed:', error);
      return false;
    }
  } catch (error) {
    console.error('❌ SMS error:', error);
    return false;
  }
};
```

---

## Quick Start (Recommended)

### For Testing RIGHT NOW:

**Use Africa's Talking Sandbox (Free Testing):**

1. Sign up at https://africastalking.com
2. Use **Sandbox** mode (free for testing)
3. Add test phone numbers
4. Get sandbox API key

```env
REACT_APP_SMS_PROVIDER=africastalking
REACT_APP_AFRICASTALKING_API_KEY=sandbox_api_key
REACT_APP_AFRICASTALKING_USERNAME=sandbox
REACT_APP_SMS_ENABLED=true
```

**Sandbox limitations:**
- Only works with registered test numbers
- Free for testing
- Limited to 100 SMS/day

---

## Comparison Table

| Provider | Cost/SMS | Best For | Setup Time | Rwanda Support |
|----------|----------|----------|------------|----------------|
| **Africa's Talking** | $0.01 | Rwanda/Africa | 10 mins | ✅ Excellent |
| **Pindo** | $0.008 | Rwanda only | 15 mins | ✅ Excellent |
| **Twilio** | $0.05 | International | 10 mins | ⚠️ Works but expensive |

**Recommendation:** Use **Africa's Talking** or **Pindo** for Rwanda

---

## Testing Checklist

After setup, test these scenarios:

### Test 1: Driver Assignment SMS
1. ✅ Assign driver to ride
2. ✅ Check console: "SMS sent successfully"
3. ✅ Check customer phone: SMS received
4. ✅ Verify message content correct

### Test 2: Driver Nearby SMS (5 min)
1. ✅ Assign driver
2. ✅ Wait 5 minutes
3. ✅ Check customer phone: "Driver nearby" SMS
4. ✅ Verify vehicle info included

### Test 3: Payment Confirmation SMS
1. ✅ Complete ride
2. ✅ Confirm payment
3. ✅ Check customer phone: Payment SMS
4. ✅ Verify rating link included

### Test 4: Multiple Customers
1. ✅ Assign drivers to 3 different rides
2. ✅ Each customer gets their own SMS
3. ✅ No cross-contamination

---

## Troubleshooting

### Problem: SMS not sending
**Check:**
- ✅ `.env` file exists in project root
- ✅ `REACT_APP_SMS_ENABLED=true`
- ✅ API key is correct
- ✅ Phone number format: +250788123456
- ✅ Restart development server after adding .env

### Problem: "Invalid API Key"
**Solution:**
- Regenerate API key from provider dashboard
- Copy-paste carefully (no extra spaces)
- Check if using sandbox vs production key

### Problem: "Insufficient balance"
**Solution:**
- Add credits to your account
- Check billing dashboard
- Minimum $5 recommended

### Problem: SMS received but no content
**Solution:**
- Check message length (max 160 chars)
- Verify sender ID is registered
- Check for special characters

---

## Security Best Practices

### ✅ DO:
- Store API keys in `.env` file
- Add `.env` to `.gitignore`
- Use environment variables
- Rotate API keys regularly
- Monitor SMS usage

### ❌ DON'T:
- Hardcode API keys in code
- Commit `.env` to Git
- Share API keys publicly
- Use production keys in development

---

## Cost Management

### Set Limits:
1. Set daily SMS limit in provider dashboard
2. Set budget alerts
3. Monitor usage weekly

### Optimize Costs:
- Only send essential SMS
- Use shorter messages
- Batch notifications if possible
- Consider WhatsApp for longer messages

---

## Next Steps

1. **Choose Provider** (Africa's Talking recommended)
2. **Create Account** (5 minutes)
3. **Get API Key** (2 minutes)
4. **Create `.env` file** (1 minute)
5. **Update `smsService.js`** (5 minutes)
6. **Test SMS** (2 minutes)
7. **Go Live!** ✅

**Total setup time: ~15 minutes**

---

## Support

### Africa's Talking Support:
- Email: support@africastalking.com
- Docs: https://developers.africastalking.com
- Phone: +254 20 524 2223

### Pindo Support:
- Email: support@pindo.io
- Docs: https://pindo.io/docs
- WhatsApp: +250 788 123 456

---

## Summary

**Current Status:** SMS only logs to console (development mode)

**To Enable Real SMS:**
1. Choose SMS provider (Africa's Talking recommended)
2. Create account and get API key
3. Create `.env` file with credentials
4. Update `smsService.js` with production code
5. Test and go live!

**Estimated Cost:** $30/month for 1000 rides (3 SMS per ride)

Once setup is complete, customers will receive real SMS on their phones! 📱✅
