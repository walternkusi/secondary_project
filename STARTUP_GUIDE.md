# 🚀 UMUSARE - Complete Ride Sharing Platform

A modern, full-stack ride-sharing application built with React, Node.js, Express, and SQLite.

## ✨ Features

✅ **User Management**
- Driver registration and activation
- Customer accounts
- Admin dashboard and controls
- Role-based access control

✅ **Ride Management**
- Real-time ride requests
- Driver assignment system
- Location tracking with GPS
- Ride completion and payment tracking

✅ **Driver Features**
- Driver community chat
- Real-time notifications
- Activity logging
- Issue reporting system
- Rating and feedback system

✅ **Admin Features**
- Dashboard with real-time analytics
- Driver management
- Ride monitoring
- Issue management
- Admin-driver messaging system

✅ **Communication**
- Real-time chat via Socket.IO
- Email notifications
- SMS integration (Africa's Talking)
- Driver announcements

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, React Router, Leaflet Maps
- **Backend**: Node.js, Express, Socket.IO
- **Database**: SQLite
- **Authentication**: bcrypt password hashing
- **Email**: Nodemailer (Gmail)
- **Real-time**: Socket.IO

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm (comes with Node.js)
- Git (optional)

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

```bash
# Navigate to project directory
cd secondary_project

# Run the automatic startup script
node run.mjs
```

This will:
1. Install all dependencies automatically
2. Start the backend server (port 5000)
3. Start the frontend dev server (port 5173)

### Option 2: Manual Setup

```bash
# 1. Install dependencies
npm install

# 2. Start backend and frontend together
npm run dev:all

# Or run them separately in different terminals:
# Terminal 1: Backend
npm run server

# Terminal 2: Frontend
npm run dev
```

## 🌐 Accessing the Application

Once running, open your browser and navigate to:

```
http://localhost:5173
```

### Backend API
```
http://localhost:5000/api
```

### Health Check
```
http://localhost:5000/api/health
```

## 👤 Test Accounts

### Admin Account
- **Email**: admin@example.com
- **Password**: admin123

### Test Driver
- **Email**: driver@example.com
- **Password**: driver123

### Test Customer
- **Email**: customer@example.com
- **Password**: customer123

## 📂 Project Structure

```
secondary_project/
├── src/                    # Frontend React app
│   ├── components/        # Reusable React components
│   ├── pages/            # Page components
│   ├── context/          # React context providers
│   ├── utils/            # Utility functions
│   ├── App.jsx           # Main app component
│   └── main.jsx          # Entry point
├── server/               # Backend
│   ├── server.js         # Express server
│   ├── database.js       # Database operations
│   ├── emailService.js   # Email configuration
│   └── umusare.db        # SQLite database
├── public/               # Static assets
├── package.json          # Dependencies
└── vite.config.js        # Vite configuration
```

## 🎯 Main Routes

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Reset password
- `POST /api/driver/activate` - Activate driver account

### Users
- `GET /api/users/:id` - Get user profile
- `GET /api/users` - Get all users (admin)
- `PUT /api/users/:id` - Update user profile

### Drivers
- `GET /api/drivers` - Get all drivers
- `PUT /api/drivers/:userId` - Update driver info
- `POST /api/drivers/nearby` - Find nearby drivers

### Rides
- `POST /api/ride-requests` - Create ride request
- `GET /api/ride-requests` - Get all rides
- `POST /api/ride-requests/:id/assign` - Assign driver to ride
- `PUT /api/ride-requests/:id/status` - Update ride status

### Notifications
- `GET /api/notifications` - Get admin notifications
- `PUT /api/notifications/:id/read` - Mark as read

### Messages
- `POST /api/admin/message-driver` - Admin sends message
- `GET /api/admin/messages/:driverId` - Get conversation

## 🔧 Configuration

### Email Setup (Gmail)

1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password: https://myaccount.google.com/security
3. Update `server/emailService.js`:
   ```javascript
   const EMAIL_CONFIG = {
     auth: {
       user: 'your-email@gmail.com',
       pass: 'your-app-password'
     }
   };
   ```

### Database

SQLite database is automatically created at `server/umusare.db` on first run.

## 🐛 Troubleshooting

### Port Already in Use
If ports 5000 or 5173 are already in use:
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

### Dependencies Installation Failed
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Server Won't Start
- Check Node.js version: `node --version` (should be v16+)
- Check npm version: `npm --version` (should be v7+)
- Ensure ports 5000 and 5173 are available
- Check console for specific error messages

### Database Issues
```bash
# Reset database (caution: deletes all data)
rm server/umusare.db
npm run server
```

## 📝 Available Commands

```bash
# Development
npm run dev          # Start frontend dev server
npm run server       # Start backend server
npm run dev:all      # Start both concurrently

# Production
npm run build        # Build for production
npm run preview      # Preview production build

# Utilities
npm run lint         # Run ESLint
node run.mjs         # Complete startup with auto-install
```

## 🚪 Socket.IO Events

### Driver Events
- `joinDriverChat` - Join driver chat room
- `sendMessage` - Send message to chat
- `typing` - Indicator that driver is typing
- `reportIssue` - Report a driver issue
- `driverActivity` - Log driver activity

### Admin Events
- `adminMessageDriver` - Send message to driver
- `driverDropoffNotification` - Notify of drop-off completion

## 🔐 Security Notes

⚠️ **Important**: This is a development version. For production:
- Use environment variables for sensitive data
- Implement JWT authentication
- Add rate limiting
- Enable HTTPS
- Configure CORS properly
- Add input validation and sanitization
- Implement proper error handling

## 📞 Support

For issues or questions:
1. Check troubleshooting section above
2. Review error messages in browser console and terminal
3. Check database.js and server.js for API documentation

## 📄 License

This project is provided as-is for educational and development purposes.

---

**Last Updated**: February 2026
**Status**: ✅ Ready to Run
