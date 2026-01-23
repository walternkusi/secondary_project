# How to Access Driver Portal

## 🚗 Quick Access Guide

### Method 1: Direct URL
1. Start your development server:
   ```bash
   npm run dev:all
   ```

2. Open your browser and go to:
   ```
   http://localhost:5173/driver-portal
   ```

### Method 2: Login as Driver
1. Go to: `http://localhost:5173/login`
2. Enter your driver credentials:
   - **Email**: Your driver email
   - **Password**: Your driver password
3. Click "Sign In"
4. You'll be automatically redirected to Driver Portal

## 🔑 Create a Driver Account

If you don't have a driver account yet, you need to create one:

### Option 1: Using Admin Dashboard
1. Login as admin (`admin@umusare.rw` / `Admin@123`)
2. Go to Dashboard
3. Navigate to "Drivers" tab
4. Click "Add New Driver"
5. Fill in driver details
6. Driver will receive activation email

### Option 2: Using Database Script

Run this script to create a test driver account:

```bash
node create-test-driver.js
```

I'll create this script for you now...
