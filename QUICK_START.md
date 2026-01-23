# 🚀 Quick Start Guide - Fix Network Error

## The Problem
You're getting a "Network error" alert because the **backend server is not running**.

The frontend (React app) needs to communicate with the backend (Express server) to:
- Register users
- Login users
- Reset passwords
- Store data in database

---

## ✅ Solution - Follow These Steps:

### Step 1: Install Dependencies (First Time Only)

Open your terminal in the project folder and run:

```bash
npm install
```

Wait for all packages to install (this may take 2-3 minutes).

---

### Step 2: Start BOTH Frontend and Backend

After installation completes, run:

```bash
npm run dev:all
```

This will start:
- ✅ **Frontend** on http://localhost:5173
- ✅ **Backend API** on http://localhost:5000

You should see output like:
```
[0] VITE v7.1.7  ready in 500 ms
[0] ➜  Local:   http://localhost:5173/
[1] ✅ Database initialized successfully
[1] 🚀 Server running on http://localhost:5000
```

---

### Step 3: Test the Application

1. Open your browser to **http://localhost:5173**
2. Go to the Login page
3. Try to sign up - it should work now!

---

## 🔧 Alternative: Run Separately

If `npm run dev:all` doesn't work, open **TWO terminals**:

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

Keep BOTH terminals running!

---

## ❌ Common Issues

### Issue 1: "npm: command not found"
**Solution:** Install Node.js from https://nodejs.org

### Issue 2: "Port 5000 already in use"
**Solution:** 
1. Close any other apps using port 5000
2. Or change the port in `server/server.js`:
   ```javascript
   const PORT = 5001; // Change from 5000 to 5001
   ```

### Issue 3: Still getting network error
**Solution:**
1. Make sure BOTH servers are running
2. Check browser console (F12) for errors
3. Verify you see "Server running on http://localhost:5000" in terminal

### Issue 4: "Cannot find module 'express'"
**Solution:** Run `npm install` again

---

## 📝 Quick Test

After starting both servers, test the backend directly:

Open browser to: **http://localhost:5000/api/health**

You should see:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-10-13T11:06:11.000Z"
}
```

If you see this, the backend is working! ✅

---

## 🎯 Summary

**The network error happens because:**
- The frontend tries to connect to the backend
- But the backend server is not running
- So it can't reach the API

**The fix:**
1. Run `npm install` (first time only)
2. Run `npm run dev:all` (starts both servers)
3. Keep the terminal open while using the app

**Remember:** You need BOTH servers running at the same time!

---

## 💡 Pro Tip

Always check your terminal for these messages:
- ✅ "Server running on http://localhost:5000" - Backend is ready
- ✅ "Local: http://localhost:5173" - Frontend is ready

If you don't see both, the app won't work properly.

---

Need more help? Check the console (F12 in browser) for detailed error messages.
