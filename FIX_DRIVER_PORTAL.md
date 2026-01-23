# 🔧 Fix Driver Portal Blank Page

## Problem
Driver Portal showing blank page at http://localhost:5173/driver-portal

## Possible Causes & Solutions

### **1. Not Logged In as Driver**

**Check:**
1. Open browser console (F12)
2. Type: `localStorage.getItem('userRole')`
3. Should return: `"driver"`

**If not "driver":**
```javascript
// In console, set manually for testing:
localStorage.setItem('userRole', 'driver');
localStorage.setItem('userId', '12'); // Use a valid driver ID
localStorage.setItem('userName', 'Test Driver');
localStorage.setItem('userEmail', 'holkglover5@gmail.com');
```

Then refresh the page.

---

### **2. Login as Driver First**

**Steps:**
1. Go to: http://localhost:5173/login
2. Login with driver credentials:
   - Email: `holkglover5@gmail.com` (or any driver email)
   - Password: (the password you set during activation)
3. After login, you'll be redirected to Driver Portal

---

### **3. Check Console for Errors**

1. Open browser console (F12)
2. Look for any red error messages
3. Common errors:
   - `Cannot read property of undefined`
   - `Network error`
   - `Failed to fetch`

---

### **4. Server Not Running**

**Check if server is running:**
```bash
netstat -ano | findstr :5000
```

**If not running, start it:**
```bash
npm run server
```

---

### **5. Frontend Not Running**

**Check if frontend is running:**
```bash
netstat -ano | findstr :5173
```

**If not running, start it:**
```bash
npm run dev
```

---

## Quick Fix Steps

### **Option A: Login Properly**
1. Go to http://localhost:5173/login
2. Login as driver
3. Should redirect to Driver Portal automatically

### **Option B: Manual localStorage (Testing Only)**
1. Open console (F12)
2. Run:
```javascript
localStorage.setItem('userRole', 'driver');
localStorage.setItem('userId', '12');
localStorage.setItem('userName', 'aminu');
localStorage.setItem('userEmail', 'holkglover5@gmail.com');
```
3. Refresh page

### **Option C: Check Driver Exists**
```bash
node quick-emails.js
```
Look for drivers in the list. Use their ID and email.

---

## Test Driver Portal

After fixing, you should see:
- ✅ Welcome message with driver name
- ✅ Status toggle button (Go Online/Offline)
- ✅ Navigation tabs (Dashboard, Chat, Community, etc.)
- ✅ Current rides section
- ✅ Statistics cards

---

## Debug Checklist

- [ ] Server running on port 5000
- [ ] Frontend running on port 5173
- [ ] Logged in as driver (userRole = 'driver')
- [ ] Driver exists in database
- [ ] No console errors
- [ ] CSS loaded properly

---

## Still Blank?

If still blank after all checks:

1. **Clear browser cache:**
   - Ctrl + Shift + Delete
   - Clear cached images and files
   - Refresh

2. **Try different browser:**
   - Chrome
   - Firefox
   - Edge

3. **Check network tab:**
   - F12 → Network tab
   - Refresh page
   - Look for failed requests (red)

4. **Restart everything:**
```bash
# Stop server (Ctrl+C)
# Stop frontend (Ctrl+C)

# Start server
npm run server

# Start frontend (in new terminal)
npm run dev
```

---

## Contact Info

If issue persists, check:
- Browser console errors
- Network tab for failed requests
- Server terminal for errors

---

*Last Updated: October 29, 2025*
