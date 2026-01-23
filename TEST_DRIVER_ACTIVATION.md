# 🧪 Test Driver Activation System

## Quick Testing Guide

Follow these steps to test the complete driver activation system.

---

## ✅ Prerequisites

1. **Server Running:** ✅ (Port 5000)
2. **Frontend Running:** Check port 5173
3. **Email Configured:** Gmail credentials in emailService.js

---

## 📋 Test Steps

### **Step 1: Admin Creates Driver**

1. **Open browser:** http://localhost:5173/login
2. **Login as admin:**
   - Email: `admin@umusare.rw` (or your admin email)
   - Password: (your admin password)
3. **Go to Dashboard**
4. **Click "Manage Drivers"** button
5. **Click "Add New Driver"** button
6. **Fill the form:**
   ```
   Name: Test Driver
   Email: your-test-email@gmail.com
   Phone: +250788123456
   Vehicle Type: Sedan
   Vehicle Brand: Toyota
   License Plate: RAD 123 A
   Password: (any temporary password - won't be used)
   ```
7. **Click "Add Driver"**

**Expected Result:**
- ✅ Success message appears
- ✅ Activation code shown in alert (6 digits)
- ✅ Email sent to driver
- ✅ Driver appears in drivers list with "Not Activated" status

**Console Output:**
```
✅ Activation email sent to your-test-email@gmail.com
Driver created successfully. Activation email sent.
```

---

### **Step 2: Check Email**

1. **Open email inbox** (your-test-email@gmail.com)
2. **Look for email from UMUSARE**
   - Subject: "🚗 Welcome to UMUSARE - Activate Your Driver Account!"
3. **Email should contain:**
   - Welcome message
   - 6-digit activation code (large, centered)
   - "Activate Your Account" button
   - Instructions

**Example:**
```
Hello Test Driver!

Your Activation Code:
┌─────────┐
│ 123456  │
└─────────┘

This code expires in 7 days.
```

4. **Copy the 6-digit code**

---

### **Step 3: Activate Driver Account**

1. **Click the activation link in email** OR
2. **Go to:** http://localhost:5173/driver-activation

**You should see:**
- 3-step progress indicator
- Step 1: Verify Code (active)
- Step 2: Set Password (inactive)
- Step 3: Done (inactive)

3. **Fill Step 1 form:**
   ```
   Email: your-test-email@gmail.com
   Activation Code: [paste the 6-digit code]
   ```

4. **Click "Verify Code"**

**Expected Result:**
- ✅ Code verified successfully
- ✅ Green checkmark on Step 1
- ✅ Move to Step 2 (Set Password)
- ✅ Success message: "Code verified! Now create your password."

---

### **Step 4: Create Password**

**You should now see Step 2:**
- Password input field
- Confirm password field

1. **Fill the form:**
   ```
   New Password: MySecurePass123
   Confirm Password: MySecurePass123
   ```

2. **Click "Activate Account"**

**Expected Result:**
- ✅ Account activated successfully
- ✅ Green checkmark on Step 2
- ✅ Move to Step 3 (Success)
- ✅ Success message with confetti icon
- ✅ "Redirecting to login in 3 seconds..."

---

### **Step 5: Login as Driver**

**After 3 seconds, you'll be redirected to login page.**

1. **If not redirected, go to:** http://localhost:5173/login
2. **Enter credentials:**
   ```
   Email: your-test-email@gmail.com
   Password: MySecurePass123
   ```
3. **Click "Sign In"**

**Expected Result:**
- ✅ Login successful
- ✅ Redirected to Driver Portal
- ✅ See driver dashboard with:
  - Driver name
  - Status toggle
  - Current rides section
  - Driver Chat button

---

## 🧪 Additional Tests

### **Test A: Invalid Code**

1. Go to activation page
2. Enter email and wrong code (e.g., 999999)
3. Click "Verify Code"

**Expected:**
- ❌ Error message: "Invalid activation code"
- ⚠️ Stay on Step 1

---

### **Test B: Resend Code**

1. Go to activation page
2. Enter email
3. Click "Resend Code" button

**Expected:**
- ✅ New code generated
- ✅ New email sent
- ✅ Alert: "New activation code sent to your email!"
- ✅ Check email for new code

---

### **Test C: Login Before Activation**

1. Admin creates driver (don't activate)
2. Try to login with email and any password
3. Click "Sign In"

**Expected:**
- ❌ Error: "Account not activated. Please check your email for the activation code."
- ✅ Automatically redirected to activation page

---

### **Test D: Password Mismatch**

1. Complete Step 1 (verify code)
2. On Step 2, enter:
   ```
   Password: MyPass123
   Confirm: DifferentPass456
   ```
3. Click "Activate Account"

**Expected:**
- ❌ Error: "Passwords do not match!"
- ⚠️ Stay on Step 2

---

### **Test E: Short Password**

1. Complete Step 1
2. On Step 2, enter:
   ```
   Password: 123
   Confirm: 123
   ```
3. Click "Activate Account"

**Expected:**
- ❌ Error: "Password must be at least 6 characters!"
- ⚠️ Stay on Step 2

---

### **Test F: Already Activated**

1. Activate a driver account
2. Try to use the same code again
3. Click "Verify Code"

**Expected:**
- ❌ Error: "Driver account already activated"
- ℹ️ Suggestion to login instead

---

## 🔍 Verification Checklist

After completing all tests, verify:

### **Database:**
```sql
-- Check user was created with activation fields
SELECT id, name, email, user_type, is_activated, activation_code 
FROM users 
WHERE email = 'your-test-email@gmail.com';
```

**Expected:**
- ✅ `is_activated = 1` (after activation)
- ✅ `activation_code = NULL` (cleared after activation)
- ✅ `user_type = 'driver'`

### **Driver Portal:**
- ✅ Driver can access `/driver-portal`
- ✅ Driver can see their name and info
- ✅ Driver can toggle status
- ✅ Driver can access Driver Community Chat

### **Admin Dashboard:**
- ✅ Driver appears in drivers list
- ✅ Status shows "Available" or "Offline"
- ✅ Can assign rides to driver

---

## 📧 Email Troubleshooting

### **Email Not Received?**

1. **Check spam folder**
2. **Verify email configuration:**
   ```javascript
   // In server/emailService.js
   EMAIL_CONFIG = {
     service: 'gmail',
     auth: {
       user: 'your-email@gmail.com',
       pass: 'your-app-password'
     }
   }
   ```
3. **Check server console for errors**
4. **Test email manually:**
   ```bash
   node test-email.js
   ```

### **Gmail App Password:**
1. Go to: https://myaccount.google.com/security
2. Enable 2-Step Verification
3. Go to "App passwords"
4. Generate password for "Mail"
5. Copy 16-character password (remove spaces)
6. Update `emailService.js`

---

## 🎯 Success Criteria

**All tests passed if:**

✅ Admin can create driver
✅ Driver receives activation email
✅ Email contains 6-digit code
✅ Driver can verify code
✅ Driver can set password
✅ Driver can login with new password
✅ Driver redirected to Driver Portal
✅ Invalid codes rejected
✅ Resend code works
✅ Unactivated drivers cannot login
✅ Password validation works

---

## 🐛 Common Issues

### **Issue 1: Email not sending**
**Solution:** Check Gmail App Password, enable "Less secure app access"

### **Issue 2: Code not verifying**
**Solution:** Check database, ensure code matches exactly (case-sensitive)

### **Issue 3: Redirect not working**
**Solution:** Check browser console for errors, verify routes in App.jsx

### **Issue 4: Database error**
**Solution:** Restart server to apply schema changes

---

## 📞 Support

**If you encounter issues:**

1. Check server console for errors
2. Check browser console (F12)
3. Verify database schema:
   ```bash
   node check-schema.js
   ```
4. Review documentation:
   - `DRIVER_ACTIVATION_SYSTEM.md`
   - `COMPLETE_SYSTEM_SUMMARY.md`

---

## ✅ Test Complete!

**If all tests pass, your driver activation system is working perfectly!** 🎉

**Next Steps:**
1. Test with real driver
2. Monitor activation rates
3. Collect feedback
4. Add SMS activation (optional)

---

*Last Updated: October 22, 2025*
