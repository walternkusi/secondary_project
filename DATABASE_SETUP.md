# UMUSARE Database Setup Guide

## 🚀 Complete Authentication System with Database

This project now includes a full-featured authentication system with:
- User registration (Sign up)
- User login with stored credentials
- Password reset via email and phone verification
- SQLite database with CRUD operations
- Secure password hashing with bcrypt

---

## 📋 Prerequisites

Make sure you have **Node.js** installed (v16 or higher).

---

## 🔧 Installation Steps

### 1. Install Dependencies

Open your terminal in the project directory and run:

```bash
npm install
```

This will install all required packages including:
- `express` - Backend server
- `cors` - Cross-origin resource sharing
- `bcrypt` - Password hashing
- `sqlite` & `sqlite3` - Database
- `concurrently` - Run multiple commands

---

## 🎯 Running the Application

### Option 1: Run Both Frontend and Backend Together (Recommended)

```bash
npm run dev:all
```

This will start:
- **Frontend** on `http://localhost:5173`
- **Backend API** on `http://localhost:5000`

### Option 2: Run Separately

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Backend:**
```bash
npm run server
```

---

## 📊 Database Structure

The SQLite database (`umusare.db`) will be automatically created with these tables:

### **users** table
```sql
- id (Primary Key)
- name
- email (Unique)
- phone
- password (Hashed)
- user_type (customer/driver/admin)
- status
- created_at
- updated_at
```

### **password_reset_tokens** table
```sql
- id (Primary Key)
- user_id (Foreign Key)
- token (6-digit code)
- expires_at (15 minutes)
- created_at
```

### **drivers** table
```sql
- id (Primary Key)
- user_id (Foreign Key)
- vehicle_type
- vehicle_brand
- license_plate
- rating
- total_rides
- location
- driver_status
```

---

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/verify-reset-token` - Verify reset code
- `POST /api/auth/reset-password` - Reset password

### Users (CRUD)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Drivers
- `GET /api/drivers` - Get all drivers
- `PUT /api/drivers/:userId` - Update driver info

### Health Check
- `GET /api/health` - Check server status

---

## 👤 User Registration & Login Flow

### **Sign Up (Registration)**

1. User fills registration form:
   - Name
   - Email
   - Phone (+250 7XX XXX XXX format)
   - Password (min 6 characters)
   - User Type (Customer/Driver/Admin)

2. System validates and creates account
3. Password is hashed using bcrypt
4. User data stored in database
5. User redirected to login

### **Login**

1. User enters email and password
2. System verifies credentials against database
3. If valid:
   - User data stored in localStorage
   - Redirected based on user type:
     - **Admin** → Dashboard
     - **Driver** → Driver Portal
     - **Customer** → Home

### **Forgot Password**

1. Click "Forgot password?" on login page
2. Enter email and phone number
3. System verifies both match a user account
4. 6-digit reset code generated (expires in 15 min)
5. Enter reset code
6. Set new password
7. Password updated in database

---

## 🧪 Testing the System

### Test User Creation

1. Go to `http://localhost:5173/login`
2. Click "Sign Up"
3. Fill in the form:
   ```
   Name: Test Admin
   Email: admin@umusare.rw
   Phone: +250 788 123 456
   Password: admin123
   User Type: Admin
   ```
4. Click "Create Account"
5. You'll be redirected to login

### Test Login

1. Enter credentials:
   ```
   Email: admin@umusare.rw
   Password: admin123
   ```
2. Click "Sign In"
3. You'll be logged in and redirected to Dashboard

### Test Password Reset

1. Click "Forgot password?"
2. Enter:
   ```
   Email: admin@umusare.rw
   Phone: +250 788 123 456
   ```
3. You'll receive a 6-digit code (shown in alert)
4. Enter the code
5. Set new password
6. Login with new password

---

## 📁 Project Structure

```
secondary_project/
├── server/
│   ├── database.js      # Database functions (CRUD)
│   ├── server.js        # Express API server
│   └── umusare.db       # SQLite database (auto-created)
├── src/
│   ├── components/
│   │   └── ForgotPassword.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Drivers.jsx
│   │   └── DriverPortal.jsx
│   ├── services/
│   │   └── api.js       # API service functions
│   └── App.jsx
└── package.json
```

---

## 🔒 Security Features

1. **Password Hashing**: All passwords hashed with bcrypt (10 rounds)
2. **Email Uniqueness**: Prevents duplicate accounts
3. **Token Expiration**: Reset tokens expire after 15 minutes
4. **Input Validation**: 
   - Email format validation
   - Phone number format (Rwanda: +250 7XX XXX XXX)
   - Password minimum length (6 characters)
5. **Role-based Access**: Admin-only routes protected

---

## 🐛 Troubleshooting

### Database not created?
- Make sure the `server` folder exists
- Check file permissions
- Database will be created automatically on first run

### Cannot connect to API?
- Ensure backend server is running on port 5000
- Check for port conflicts
- Verify CORS is enabled

### Login not working?
- Check browser console for errors
- Verify backend server is running
- Ensure user exists in database

---

## 📝 Important Notes

1. **First Time Setup**: Database is created automatically when you run the server
2. **Password Reset Codes**: Currently shown in alerts (in production, send via SMS/Email)
3. **Admin Access**: Use email containing "admin" for admin privileges
4. **Data Persistence**: All user data is stored in `server/umusare.db`

---

## 🎉 You're All Set!

Your UMUSARE application now has a complete authentication system with database integration. Users can:
- ✅ Sign up and create accounts
- ✅ Login with stored credentials
- ✅ Reset forgotten passwords
- ✅ Have their data persisted in the database

Happy coding! 🚀
