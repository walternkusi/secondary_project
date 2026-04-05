# 🚗 Quick Start - Access Driver Portal

## ✅ Test Driver Account Created!

I've created a test driver account for you:

### 🔑 Login Credentials
```
Email:    driver@umusare.rw
Password: Driver@123
```

## 🚀 3 Ways to Access Driver Portal

### Method 1: Login (Recommended)
1. **Start the server** (if not running):
   ```bash
   npm run dev:all
   ```

2. **Open browser** and go to:
   ```
   http://localhost:5173/login
   ```

3. **Enter credentials**:
   - Email: `driver@umusare.rw`
   - Password: `Driver@123`

4. **Click "Sign In"**
   - You'll be automatically redirected to Driver Portal! 🎉

### Method 2: Direct URL
If you're already logged in as a driver:
```
http://localhost:5173/driver-portal
```

### Method 3: From Navbar
1. Click "Login" in the navigation bar
2. Enter driver credentials
3. Get redirected to Driver Portal

## 📱 What You'll See

Once you access the Driver Portal, you'll have 6 tabs:

1. **📊 Dashboard** - Your overview and current rides
2. **💬 Chat** - Talk with other drivers
3. **🔔 Notifications** - All your alerts
4. **📝 Posts** - Community feed
5. **💰 Earnings** - Track your money
6. **👤 Profile** - Your information

## 🔧 Troubleshooting

### Can't Access?

**Problem**: Page not loading
- **Solution**: Make sure server is running with `npm run dev:all`

**Problem**: Login fails
- **Solution**: Use exact credentials:
  - Email: `driver@umusare.rw`
  - Password: `Driver@123`

**Problem**: Redirected to home page
- **Solution**: 
  1. Clear browser cache
  2. Try incognito/private window
  3. Check browser console for errors

**Problem**: "Access Denied"
- **Solution**: Make sure you're logging in as a driver, not admin or customer

## 🎯 Quick Test

Run this command to verify your driver account:
```bash
node check-admin.js
```

Then change it to check drivers:
```bash
node check-drivers.js
```

## 📞 Need Help?

If you still can't access:
1. Check if server is running on port 5173
2. Check if backend is running on port 5000
3. Look at browser console for errors (F12)
4. Check terminal for server errors

## 🎉 You're All Set!

Your test driver account is ready. Just:
1. Start server: `npm run dev:all`
2. Go to: http://localhost:5173/login
3. Login with: driver@umusare.rw / Driver@123
4. Enjoy the Driver Portal! 🚗💨

---

**Driver Details:**
- Name: Test Driver
- Email: driver@umusare.rw
- Phone: +250788123456
- Vehicle: Toyota Corolla (RAD 123 A)
- Location: Kigali
- Status: ✅ Activated
