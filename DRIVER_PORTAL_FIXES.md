# 🚗 UMUSARE Driver Portal - Troubleshooting Guide

## 🔴 Issues You Reported

### ❌ Chat Not Working
### ❌ Dashboard Not Working  
### ❌ Can't Mark Drivers / Ride Requests Not Showing
### ❌ Can't Control Driver Status

---

## ✅ Issues FIXED

I've updated the frontend code to:

1. **Load pending ride requests from backend** when Driver Portal opens
2. **Improve Socket.IO connection** with error handling and reconnection
3. **Better error logging** so you can see what's happening
4. **Sync driver status properly** with backend

---

## 🔧 How to Get Features Working

### Step 1: Make Sure Backend is Running

**Terminal 1 - Backend Server:**
```bash
npm run server
```

You should see:
```
✅ Database initialized successfully
🚀 Server running on http://localhost:5000
💬 Socket.IO chat enabled
```

**Terminal 2 - Frontend Dev Server:**
```bash
npm run dev
```

You should see:
```
➜  Local:   http://localhost:5173/
```

### Step 2: Test Backend Connection

Run diagnostic tool:
```bash
node diagnose.mjs
```

This will check if all API endpoints are working.

### Step 3: Login to Driver Portal

```
Email: driver@example.com
Password: driver123
```

Then click: **Driver Portal**

---

## 📋 Expected Features (After Fix)

### 1️⃣ Dashboard Tab

**Should show:**
- ✅ Rides completed today (0 initially)
- ✅ Earnings today (0 initially)  
- ✅ Your rating (5.0 stars initially)
- ✅ Total rides (0 initially)
- ✅ Current status (Available/Offline)
- ✅ **Current Ride** section (if assigned)
- ✅ Recent rides history

**What to do:**
- Toggle "Go Online" button to change status
- Should update backend and show green indicator

### 2️⃣ Chat Tab

**Should show:**
- ✅ Previous chat messages loaded
- ✅ Message input box
- ✅ Send button
- ✅ New messages appear in real-time

**What to do:**
1. Click Chat tab
2. Type a message
3. Click Send
4. Message should appear in chat

**If chat doesn't work:**
- Check browser console (F12)
- Look for "Socket connected" message
- If not connected, backend might not be running

### 3️⃣ Ride Request Assignment

**Currently:** Ride requests need to be created from Customer interface

**How to test:**
1. Open 2 browsers (one for Admin/Driver, one for Customer)
2. **Browser 1 - Driver:** Go to Driver Portal, wait for rides
3. **Browser 2 - Customer:** 
   - Login as customer@example.com / customer123
   - Go to "Share Location" 
   - Enter pickup and destination
   - Click "Request Ride"
4. **Browser 1 - Driver:** 
   - Should see "Current Ride" section appear
   - Can click "Confirm Drop-off"
   - Payment modal opens
   - Process payment

### 4️⃣ Driver Status Control

**How to use:**
1. Dashboard tab
2. Look for "Go Online / Offline" button
3. Click to toggle status
4. Status should change color (green = online, red = offline)

---

## 🐛 Debugging Tips

### Open Browser Console (F12)

Look for these messages when you load Driver Portal:

✅ **Good messages:**
```
✅ Chat connected
✅ Loaded 0 pending/assigned rides
✅ Loaded 3 completed rides
✅ Loaded X chat messages
```

❌ **Bad messages:**
```
❌ Chat connection error
Error: Failed to fetch
Cannot reach localhost:5000
TypeError: dispatch is not a function
```

### Enable Network Debugging

1. Open F12 (DevTools)
2. Click "Network" tab
3. Perform an action (send chat, toggle status, refresh)
4. Watch API calls:
   - `GET /api/chat/messages` - should return 200
   - `POST /api/ride-requests` - should return 201
   - `PUT /api/drivers/:id` - should return 200

### Check Backend Logs

When you run `npm run server`, the terminal shows:
- All API requests received
- Database queries
- Socket.IO connections
- Any errors

Example output:
```
POST /api/chat/message
GET /api/drivers
💬 Message from John: Hello everyone!
👋 John left driver chat
```

---

## 🚨 Common Issues & Fixes

### Issue: "Network error. Please make sure the backend server is running"

**Cause:** Backend not running on port 5000

**Fix:**
```bash
# Terminal 1
npm run server

# Check it's running:
curl http://localhost:5000/api/health
```

### Issue: Chat tab is empty, send button disabled

**Cause:** Socket.IO can't connect to backend

**Fix:**
1. Check backend is running: `npm run server`
2. Restart backend:
   ```bash
   Ctrl+C  (to stop)
   npm run server  (to restart)
   ```
3. Refresh browser
4. Wait 3 seconds for reconnection

### Issue: Dashboard shows 0 rides but you created a ride request

**Cause:** Ride not assigned to this driver yet

**Fix:**
1. Admin needs to assign ride to driver
2. Or create ride while logged in as driver
3. Only shows rides where `assignedDriverId = current driver ID`

### Issue: "Can't mark driver as available" error

**Cause:** Driver ID not properly saved in localStorage

**Fix:**
```javascript
// In browser console (F12):
localStorage.getItem('userId')
localStorage.getItem('driverId')
localStorage.getItem('userName')
```

Should return values like: `1`, `John Driver`, etc.

### Issue: Status toggle doesn't work

**Cause:** Backend call failed silently

**Fix:**
1. Check browser console (F12) for errors
2. Check backend logs for this request
3. Try this in console:
   ```javascript
   const driverId = localStorage.getItem('userId');
   fetch(`http://localhost:5000/api/drivers/${driverId}/mark-available`, {
     method: 'POST'
   }).then(r => r.json()).then(console.log)
   ```

---

## 📊 Testing Workflow

### Test 1: Chat Feature
1. Open Driver Portal
2. Click Chat tab
3. Should see any previous messages
4. Type "Hello" in message box
5. Click Send
6. Message appears in chat

✅ **Pass** = Message appears
❌ **Fail** = Check console for errors

### Test 2: Dashboard Refresh
1. Dashboard tab
2. Values should load from database
3. Refresh page (F5)
4. Values should persist

✅ **Pass** = Values still there
❌ **Fail** = Values are 0

### Test 3: Status Toggle
1. Click "Go Online/Offline" button
2. Button color changes
3. Refresh page
4. Status persists

✅ **Pass** = Status saved
❌ **Fail** = Reverts to previous

### Test 4: Ride Assignment
1. Log in as customer
2. Request a ride
3. Switch to driver browser
4. "Current Ride" appears
5. Click "Confirm Drop-off"
6. Payment modal opens

✅ **Pass** = All steps work
❌ **Fail** = Check API calls

---

## 🔍 Advanced Debugging

### Check if it's a Frontend or Backend Issue

```javascript
// In browser console (F12):

// Test 1: Can we reach backend?
fetch('http://localhost:5000/api/health')
  .then(r => r.json())
  .then(console.log)
  .catch(e => console.error('Backend not running:', e))

// Test 2: Can we get drivers?
fetch('http://localhost:5000/api/drivers')
  .then(r => r.json())
  .then(console.log)

// Test 3: Can we get ride requests?
fetch('http://localhost:5000/api/ride-requests')
  .then(r => r.json())
  .then(console.log)
```

### Check Socket.IO Connection

```javascript
// In browser console:
// This should exist if socket is connected
if (window.__SOCKET__) {
  console.log('Connected:', __SOCKET__.connected);
} else {
  console.log('Socket not initialized');
}
```

---

## 📞 What if it Still Doesn't Work?

1. **Restart everything:**
   ```bash
   # Terminal 1 - Kill backend
   Ctrl+C
   
   # Terminal 2 - Kill frontend
   Ctrl+C
   
   # Restart both
   npm run dev:all
   ```

2. **Clear browser data:**
   - F12 → Application tab
   - Clear LocalStorage
   - Clear Cookies
   - Ctrl+Shift+R (hard refresh)

3. **Reset database:**
   ```bash
   # Stop backend
   Ctrl+C
   
   # Delete database
   rm server/umusare.db
   
   # Start backend (recreates database)
   npm run server
   ```

4. **Check port conflicts:**
   ```bash
   # Windows:
   netstat -ano | findstr :5000
   
   # macOS/Linux:
   lsof -i :5000
   ```

---

## ✨ After Fixes

The code changes I made:

### ✅ RideContext.jsx
- Added `loadRidesFromDatabase()` function
- Fetches pending/assigned rides from `/api/ride-requests`
- Automatically loads on component mount

### ✅ DriverPortal.jsx
- Better Socket.IO connection with reconnection
- Improved error logging with helpful messages
- Better chat message fetching
- Socket connection status checking

### ✅ DriverContext.jsx
- `updateDriver()` now checks backend response
- Only updates local state if backend succeeds
- Better error messages

---

## 🎯 Next Steps

1. **Run backend:**
   ```bash
   npm run server
   ```

2. **Test connection:**
   ```bash
   node diagnose.mjs
   ```

3. **Restart frontend:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   ```
   http://localhost:5173
   ```

5. **Login as driver:**
   - Email: driver@example.com
   - Password: driver123

6. **Test each feature:**
   - Go to Driver Portal
   - Try Chat
   - Check if rides appear
   - Toggle status
   - Send a message

All features should now work! 🚀

---

**Status:** ✅ Code Fixed
**Last Updated:** February 2026
**Backend Required:** YES (must be running)
