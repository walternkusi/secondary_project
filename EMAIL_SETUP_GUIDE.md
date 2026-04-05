# 📧 Email Setup Guide for UMUSARE

## 🚨 IMPORTANT: You MUST use Gmail App Password

**DO NOT use your regular Gmail password!** It won't work and may be insecure.

---

## ✅ Step-by-Step Setup (5 minutes)

### **Step 1: Enable 2-Step Verification**

1. Go to: **https://myaccount.google.com/security**

2. Scroll down to "How you sign in to Google"

3. Click **"2-Step Verification"**

4. If not enabled:
   - Click "Get Started"
   - Follow the prompts
   - Verify with your phone number
   - Complete setup

5. ✅ You should see "2-Step Verification is ON"

---

### **Step 2: Generate App Password**

1. Still on the Security page: **https://myaccount.google.com/security**

2. Scroll down and click **"App passwords"**
   - ⚠️ You'll only see this option if 2-Step Verification is enabled

3. You may need to sign in again

4. On the App passwords page:
   - **Select app:** Choose "Mail"
   - **Select device:** Choose "Other (Custom name)"
   - **Type:** "UMUSARE Email Service"
   - Click **"Generate"**

5. **COPY THE 16-CHARACTER PASSWORD**
   - It looks like: `abcd efgh ijkl mnop`
   - ⚠️ **Copy it now!** You won't see it again
   - Remove spaces when pasting: `abcdefghijklmnop`

---

### **Step 3: Update Email Configuration**

1. Open file: **`server/emailService.js`**

2. Find line 11 (around line 10-11)

3. Replace `PASTE_YOUR_16_CHAR_APP_PASSWORD_HERE` with your app password:

   **BEFORE:**
   ```javascript
   pass: process.env.EMAIL_PASS || 'PASTE_YOUR_16_CHAR_APP_PASSWORD_HERE'
   ```

   **AFTER:**
   ```javascript
   pass: process.env.EMAIL_PASS || 'abcdefghijklmnop'  // Your 16-char app password
   ```

4. **Make sure your email is correct on line 10:**
   ```javascript
   user: process.env.EMAIL_USER || 'walternkusi@gmail.com',
   ```

5. **Save the file** (Ctrl+S)

---

### **Step 4: Test Email Configuration**

Run the test script:

```bash
node test-email.js
```

**Expected Output:**
```
🧪 Testing Email Configuration...

Step 1: Testing email service connection...
✅ Email service connection successful!

Step 2: Sending test activation email...
Recipient: walternkusi@gmail.com

✅ TEST EMAIL SENT SUCCESSFULLY!
Message ID: <some-id@gmail.com>

📧 Check your inbox: walternkusi@gmail.com
Subject: 🚗 Welcome to UMUSARE - Driver Account Activated!

✨ Email system is working correctly!
```

**If you see this, you're done! ✅**

---

### **Step 5: Check Your Email**

1. Open Gmail: **https://mail.google.com**

2. Look for email with subject:
   ```
   🚗 Welcome to UMUSARE - Driver Account Activated!
   ```

3. Open it and verify:
   - ✅ Beautiful HTML formatting
   - ✅ Purple gradient header
   - ✅ Welcome message
   - ✅ Login credentials
   - ✅ Dashboard button
   - ✅ Feature list

4. **If you received it, your email system is working!** 🎉

---

## 🐛 Troubleshooting

### Problem 1: "Invalid login" or "Authentication failed"

**Solution:**
- ✅ Make sure you're using **App Password**, not regular password
- ✅ Check 2-Step Verification is enabled
- ✅ Generate a new App Password
- ✅ Remove any spaces from the password
- ✅ Make sure email address is correct

### Problem 2: "App passwords" option not showing

**Solution:**
- ✅ Enable 2-Step Verification first
- ✅ Wait a few minutes after enabling 2-Step
- ✅ Sign out and sign in again
- ✅ Try accessing directly: https://myaccount.google.com/apppasswords

### Problem 3: Email not received

**Solution:**
- ✅ Check spam/junk folder
- ✅ Wait a few minutes (can take 1-2 minutes)
- ✅ Verify email address is correct
- ✅ Check Gmail storage is not full
- ✅ Try sending to a different email

### Problem 4: "Less secure app access" message

**Solution:**
- ✅ Ignore this - you're using App Password (secure method)
- ✅ DO NOT enable "Less secure app access"
- ✅ App Passwords are the recommended secure method

---

## 📝 Quick Reference

### Your Email Configuration

**File:** `server/emailService.js`

**Lines to update:**
```javascript
// Line 10 - Your Gmail address
user: process.env.EMAIL_USER || 'walternkusi@gmail.com',

// Line 11 - Your 16-character App Password
pass: process.env.EMAIL_PASS || 'your-app-password-here'
```

### Test Commands

```bash
# Test email configuration
node test-email.js

# Test email service only
node -e "import('./server/emailService.js').then(m => m.testEmailConfiguration())"
```

---

## 🔒 Security Best Practices

### ✅ DO:
- Use App Passwords (16-character codes)
- Enable 2-Step Verification
- Keep App Password private
- Use environment variables in production
- Revoke unused App Passwords

### ❌ DON'T:
- Use your regular Gmail password
- Share your App Password
- Commit passwords to Git
- Enable "Less secure app access"
- Reuse App Passwords across apps

---

## 🌍 Using Environment Variables (Production)

For production, don't hardcode credentials:

### **Step 1: Create `.env` file**

```bash
# In project root
EMAIL_USER=walternkusi@gmail.com
EMAIL_PASS=your-app-password-here
```

### **Step 2: Add to `.gitignore`**

```
.env
```

### **Step 3: Install dotenv**

```bash
npm install dotenv
```

### **Step 4: Load in server**

```javascript
// At top of server/server.js
import dotenv from 'dotenv';
dotenv.config();
```

Now `process.env.EMAIL_USER` and `process.env.EMAIL_PASS` will be used automatically!

---

## 📧 Alternative Email Providers

### Using Outlook/Hotmail

```javascript
const EMAIL_CONFIG = {
  service: 'outlook',
  auth: {
    user: 'your-email@outlook.com',
    pass: 'your-password'
  }
};
```

### Using Yahoo

```javascript
const EMAIL_CONFIG = {
  service: 'yahoo',
  auth: {
    user: 'your-email@yahoo.com',
    pass: 'your-app-password'  // Yahoo also requires app password
  }
};
```

### Using Custom SMTP

```javascript
const EMAIL_CONFIG = {
  host: 'smtp.example.com',
  port: 587,
  secure: false,
  auth: {
    user: 'your-email@example.com',
    pass: 'your-password'
  }
};
```

---

## ✅ Verification Checklist

Before using the system, verify:

- [ ] 2-Step Verification enabled on Gmail
- [ ] App Password generated (16 characters)
- [ ] Email address updated in `emailService.js` line 10
- [ ] App Password updated in `emailService.js` line 11
- [ ] File saved (Ctrl+S)
- [ ] Test script runs successfully: `node test-email.js`
- [ ] Test email received in inbox
- [ ] Email looks correct (HTML formatting, images, buttons)

---

## 🎯 What Happens When You Add a Driver

```
1. Admin clicks "Add New Driver" in dashboard
   ↓
2. Fills in driver details (name, email, phone, etc.)
   ↓
3. Clicks "Add Driver"
   ↓
4. System creates driver account in database
   ↓
5. 📧 AUTOMATIC EMAIL SENT TO DRIVER
   - From: walternkusi@gmail.com
   - To: driver's email
   - Subject: 🚗 Welcome to UMUSARE
   - Contains: credentials + dashboard link
   ↓
6. Driver receives email (within seconds)
   ↓
7. Driver clicks "Access Dashboard" button
   ↓
8. Driver logs in and starts working!
```

---

## 📞 Still Having Issues?

### Check Server Logs

When you run `npm run server`, you should see:
```
✅ Database initialized successfully
🚀 Server running on http://localhost:5000
💬 Socket.IO chat enabled
```

When you add a driver, you should see:
```
✅ Driver activation email sent: <message-id>
```

### Check Browser Console

When adding a driver, check for:
```
✅ Activation email sent to driver
```

### Manual Test

```bash
# Test email service
node test-email.js

# Should output:
✅ Email service connection successful!
✅ TEST EMAIL SENT SUCCESSFULLY!
```

---

## 🎉 Success!

Once you see:
- ✅ Test email received
- ✅ Beautiful HTML formatting
- ✅ All links working
- ✅ Credentials correct

**Your email system is ready!** 🚀

Now when you add drivers, they'll automatically receive professional activation emails!

---

**Need help? Check the server logs and browser console for error messages.**

*Last Updated: October 22, 2025*
