# Africa's Talking SMS Setup - Step by Step Guide

## ✅ Step 1: Account Created
You've already created your Africa's Talking account. Great!

---

## 📋 Step 2: Get Your API Credentials

### 2.1 Login to Dashboard
1. Go to https://account.africastalking.com/auth/login
2. Enter your email and password
3. Click "Sign In"

### 2.2 Navigate to API Settings
1. Click on your username (top right)
2. Select **"Settings"** from dropdown
3. Click on **"API Key"** tab

### 2.3 Generate/Copy API Key
1. If you don't have an API key, click **"Generate API Key"**
2. **IMPORTANT:** Copy the API key immediately (you won't see it again!)
3. Save it somewhere safe (you'll need it in Step 4)

### 2.4 Get Your Username
1. Your username is usually your app name or "sandbox" for testing
2. You can find it in the dashboard header
3. For production: It's your app name (e.g., "umusare")
4. For testing: It's "sandbox"

**Example:**
```
API Key: atsk_abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
Username: sandbox (for testing) or umusare (for production)
```

---

## 💰 Step 3: Add Credits (For Production)

### 3.1 For Testing (FREE):
- Use **Sandbox mode** - completely free
- No credits needed
- Limited to registered test numbers only

### 3.2 For Production (PAID):
1. Click **"Billing"** in the dashboard
2. Click **"Add Credits"**
3. Choose amount:
   - Minimum: $5 (500 SMS)
   - Recommended: $10-20 to start
4. Payment methods:
   - Mobile Money (MTN/Airtel)
   - Credit/Debit Card
   - Bank Transfer
5. Complete payment

**Pricing:**
- Rwanda SMS: ~$0.01 per message
- $10 = ~1,000 SMS messages

---

## 🔧 Step 4: Configure Your Project

### 4.1 Create `.env` File
In your project root folder (`c:\Users\RUGANZU\secondary_project\`), create a file named `.env`:

**Right-click in VS Code Explorer → New File → Name it `.env`**

### 4.2 Add Configuration
Copy this into your `.env` file:

```env
# Africa's Talking SMS Configuration
REACT_APP_SMS_ENABLED=true
REACT_APP_SMS_PROVIDER=africastalking
REACT_APP_AFRICASTALKING_API_KEY=your_api_key_here
REACT_APP_AFRICASTALKING_USERNAME=sandbox
REACT_APP_SMS_SENDER_ID=UMUSARE
```

### 4.3 Replace with Your Credentials
Replace `your_api_key_here` with your actual API key from Step 2:

```env
REACT_APP_AFRICASTALKING_API_KEY=atsk_abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
```

**For Testing (Sandbox):**
```env
REACT_APP_AFRICASTALKING_USERNAME=sandbox
```

**For Production:**
```env
REACT_APP_AFRICASTALKING_USERNAME=umusare
```

---

## 📝 Step 5: Update SMS Service Code

### 5.1 Open `smsService.js`
Open file: `c:\Users\RUGANZU\secondary_project\src\utils\smsService.js`

### 5.2 Replace the `sendSMS` Function
Find the `sendSMS` function (around line 9) and replace it with this:

```javascript
export const sendSMS = async (phoneNumber, message) => {
  try {
    // Check if SMS is enabled
    const smsEnabled = process.env.REACT_APP_SMS_ENABLED === 'true';
    
    if (!smsEnabled) {
      console.log('📱 SMS (DEV MODE - Disabled):');
      console.log('To:', phoneNumber);
      console.log('Message:', message);
      return true;
    }

    // Production: Send via Africa's Talking
    const apiKey = process.env.REACT_APP_AFRICASTALKING_API_KEY;
    const username = process.env.REACT_APP_AFRICASTALKING_USERNAME;
    const senderId = process.env.REACT_APP_SMS_SENDER_ID || 'UMUSARE';

    if (!apiKey || !username) {
      console.error('❌ SMS credentials not configured. Check .env file');
      return false;
    }

    console.log('📱 Sending SMS via Africa\'s Talking...');
    console.log('To:', phoneNumber);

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
```

---

## 🧪 Step 6: Test in Sandbox Mode (FREE)

### 6.1 Register Test Phone Number
1. Go to Africa's Talking Dashboard
2. Click **"Sandbox"** in the left menu
3. Click **"SMS"**
4. Click **"Add Test Phone Number"**
5. Enter your phone number: `+250788123456`
6. You'll receive a verification code via SMS
7. Enter the code to verify

### 6.2 Test SMS Sending
1. **Restart your development server:**
   ```
   Stop the server (Ctrl+C)
   Start again: npm start
   ```

2. **Assign a driver to a ride:**
   - Go to Dashboard
   - Create a ride request (use your verified phone number)
   - Assign a driver

3. **Check Console:**
   ```
   📱 Sending SMS via Africa's Talking...
   To: +250788123456
   ✅ SMS sent successfully to: +250788123456
   Message ID: ATXid_abc123...
   Cost: KES 0.8000
   ```

4. **Check Your Phone:**
   - You should receive the SMS within seconds!
   - Message will say: "UMUSARE: Driver [Name] has been assigned..."

### 6.3 Test All 3 SMS Types
1. **Driver Assigned SMS** - Immediate when driver assigned
2. **Driver Nearby SMS** - Wait 5 minutes after assignment
3. **Payment Confirmation SMS** - After completing ride and payment

---

## 🚀 Step 7: Go to Production (Real SMS)

### 7.1 Switch from Sandbox to Production
1. In Africa's Talking Dashboard
2. Click **"Go Live"** button
3. Complete business verification (if required)
4. Get your production username

### 7.2 Update `.env` File
```env
# Change from sandbox to your app name
REACT_APP_AFRICASTALKING_USERNAME=umusare
```

### 7.3 Register Sender ID (Optional but Recommended)
1. Dashboard → Settings → Sender IDs
2. Click **"Request Sender ID"**
3. Enter: `UMUSARE`
4. Provide business details
5. Wait for approval (1-3 days)

**Benefits of Sender ID:**
- SMS shows "UMUSARE" instead of phone number
- More professional
- Higher trust from customers

### 7.4 Add Credits
- Add at least $10 for production testing
- Monitor usage in Billing dashboard

---

## ✅ Verification Checklist

### Before Going Live:
- [ ] API key copied and saved
- [ ] `.env` file created with correct credentials
- [ ] `smsService.js` updated with production code
- [ ] Development server restarted
- [ ] Test phone number registered in Sandbox
- [ ] Test SMS sent successfully in Sandbox
- [ ] All 3 SMS types tested (assigned, nearby, payment)
- [ ] Credits added for production (if going live)
- [ ] Sender ID requested (optional)

---

## 🔍 Troubleshooting

### Problem 1: "SMS credentials not configured"
**Solution:**
- Check `.env` file exists in project root
- Verify API key is correct (no extra spaces)
- Restart development server

### Problem 2: "Invalid API Key"
**Solution:**
- Regenerate API key in dashboard
- Copy the new key carefully
- Update `.env` file
- Restart server

### Problem 3: SMS not received
**Solution:**
- Check phone number format: `+250788123456` (include +)
- Verify phone number is registered in Sandbox
- Check console for error messages
- Verify you have credits (for production)

### Problem 4: "Insufficient balance"
**Solution:**
- Add credits in Billing dashboard
- Minimum $5 recommended

### Problem 5: Sandbox SMS not working
**Solution:**
- Verify phone number in Sandbox settings
- Check verification code was entered correctly
- Try removing and re-adding phone number

---

## 📊 Monitoring & Analytics

### View SMS Logs:
1. Dashboard → Reports → SMS
2. See all sent messages
3. Check delivery status
4. Monitor costs

### Key Metrics:
- **Sent:** Total SMS sent
- **Delivered:** Successfully delivered
- **Failed:** Failed deliveries
- **Cost:** Total spent

---

## 💡 Best Practices

### 1. Security:
- ✅ Never commit `.env` file to Git
- ✅ Add `.env` to `.gitignore`
- ✅ Rotate API keys regularly
- ✅ Use environment variables

### 2. Cost Management:
- ✅ Set daily SMS limits
- ✅ Monitor usage weekly
- ✅ Set up billing alerts
- ✅ Test in Sandbox first

### 3. Message Quality:
- ✅ Keep messages under 160 characters
- ✅ Include sender name (UMUSARE)
- ✅ Clear call-to-action
- ✅ Professional tone

### 4. Testing:
- ✅ Test all SMS types
- ✅ Test with multiple phone numbers
- ✅ Test at different times (peak, night, weekend)
- ✅ Verify message content

---

## 📞 Support

### Africa's Talking Support:
- **Email:** support@africastalking.com
- **Phone:** +254 20 524 2223
- **Docs:** https://developers.africastalking.com
- **Community:** https://help.africastalking.com

### Common Issues:
- API Documentation: https://developers.africastalking.com/docs/sms/overview
- SMS Pricing: https://africastalking.com/pricing
- Sandbox Guide: https://developers.africastalking.com/docs/sandbox

---

## 🎯 Quick Start Summary

1. ✅ **Get API Key** - From Settings → API Key
2. ✅ **Create `.env`** - Add credentials
3. ✅ **Update Code** - Replace `sendSMS` function
4. ✅ **Restart Server** - Stop and start again
5. ✅ **Test in Sandbox** - Register phone, send test SMS
6. ✅ **Go Live** - Add credits, switch to production

**Total Setup Time:** 15-20 minutes

---

## 📝 Example `.env` File

```env
# SMS Configuration
REACT_APP_SMS_ENABLED=true
REACT_APP_SMS_PROVIDER=africastalking

# Africa's Talking Credentials
REACT_APP_AFRICASTALKING_API_KEY=atsk_abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
REACT_APP_AFRICASTALKING_USERNAME=sandbox
REACT_APP_SMS_SENDER_ID=UMUSARE

# For Production, change username to your app name:
# REACT_APP_AFRICASTALKING_USERNAME=umusare
```

---

## 🎉 Success!

Once you complete these steps:
- ✅ Real SMS will be sent to customers
- ✅ Driver assigned notification (immediate)
- ✅ Driver nearby notification (5 minutes)
- ✅ Payment confirmation notification (immediate)
- ✅ Professional branded messages
- ✅ Full tracking and analytics

**Your SMS system is now LIVE!** 📱✨

---

## Next Steps After Setup

1. **Test thoroughly** - All 3 SMS types
2. **Monitor costs** - Check billing dashboard
3. **Gather feedback** - Ask customers if they received SMS
4. **Optimize messages** - Improve wording based on feedback
5. **Scale up** - Add more credits as needed

Need help? Check the troubleshooting section or contact Africa's Talking support!
