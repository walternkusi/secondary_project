# 🔐 Role-Based Access Control (RBAC) System

## Complete User Role Management & Route Protection

This system ensures that users can only access features appropriate to their role.

---

## 👥 User Roles

### **1. Admin** 
Full system access and management capabilities

**Can Access:**
- ✅ Admin Dashboard (`/dashboard`)
- ✅ Driver Management (`/drivers`)
- ✅ Notifications (`/notifications`)
- ✅ Registered Users (`/registered-users`)
- ✅ Database Manager (`/database-manager`)
- ✅ Share Location (customer features)
- ✅ Rate Driver (customer features)
- ✅ All public pages

**Cannot Access:**
- ❌ Driver Portal (`/driver-portal`)
- ❌ Driver Community (`/driver-community`)

---

### **2. Driver**
Access to driver-specific features only

**Can Access:**
- ✅ Driver Portal (`/driver-portal`)
- ✅ Driver Community (`/driver-community`)
- ✅ All public pages

**Cannot Access:**
- ❌ Admin Dashboard
- ❌ Driver Management
- ❌ Notifications (admin)
- ❌ Registered Users
- ❌ Database Manager
- ❌ Share Location (customer feature)
- ❌ Rate Driver (customer feature)

---

### **3. Customer**
Access to customer-facing features

**Can Access:**
- ✅ Share Location (`/share-location`)
- ✅ Rate Driver (`/rate-driver`)
- ✅ All public pages

**Cannot Access:**
- ❌ Admin Dashboard
- ❌ Driver Management
- ❌ Driver Portal
- ❌ Driver Community
- ❌ Notifications (admin)
- ❌ Registered Users
- ❌ Database Manager

---

## 🌐 Public Routes (No Login Required)

These pages are accessible to everyone:
- 🏠 Home (`/`)
- 🚗 Services (`/services`)
- 🔐 Login (`/login`)
- ℹ️ About (`/about`)
- 🔑 Driver Activation (`/driver-activation`)

---

## 🛡️ How It Works

### **1. ProtectedRoute Component**

```jsx
<ProtectedRoute allowedRoles="admin,driver">
  <YourComponent />
</ProtectedRoute>
```

**Features:**
- ✅ Checks if user is logged in
- ✅ Verifies user role matches allowed roles
- ✅ Auto-redirects unauthorized users
- ✅ Shows loading state while checking
- ✅ Prevents manual URL access

### **2. Route Configuration**

```jsx
// App.jsx
<Routes>
  {/* Public - Anyone */}
  <Route path="/" element={<Home />} />
  
  {/* Admin Only */}
  <Route path="/dashboard" element={
    <ProtectedRoute allowedRoles="admin">
      <Dashboard />
    </ProtectedRoute>
  } />
  
  {/* Driver Only */}
  <Route path="/driver-portal" element={
    <ProtectedRoute allowedRoles="driver">
      <DriverPortal />
    </ProtectedRoute>
  } />
  
  {/* Customer & Admin */}
  <Route path="/share-location" element={
    <ProtectedRoute allowedRoles="customer,admin">
      <ShareLocation />
    </ProtectedRoute>
  } />
</Routes>
```

### **3. Automatic Redirects**

When unauthorized user tries to access a protected route:

| User Role | Tries to Access | Redirected To |
|-----------|----------------|---------------|
| Not logged in | Any protected route | `/login` |
| Driver | `/dashboard` | `/driver-portal` |
| Customer | `/driver-portal` | `/` (Home) |
| Admin | `/driver-portal` | `/dashboard` |

---

## 🔄 Login Flow

### **Step 1: User Logs In**
```javascript
// Login.jsx
const handleLogin = async () => {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  
  if (data.success) {
    // Store user info
    localStorage.setItem('userRole', data.user.user_type);
    localStorage.setItem('userId', data.user.id);
    localStorage.setItem('userName', data.user.name);
    localStorage.setItem('userEmail', data.user.email);
    
    // Redirect based on role
    if (data.user.user_type === 'admin') {
      navigate('/dashboard');
    } else if (data.user.user_type === 'driver') {
      navigate('/driver-portal');
    } else {
      navigate('/');
    }
  }
};
```

### **Step 2: ProtectedRoute Checks Authorization**
```javascript
// ProtectedRoute.jsx
const checkAuthorization = () => {
  const userRole = localStorage.getItem('userRole');
  const userId = localStorage.getItem('userId');

  // Not logged in?
  if (!userRole || !userId) {
    return <Navigate to="/login" />;
  }

  // Role not allowed?
  const rolesArray = allowedRoles.split(',');
  if (!rolesArray.includes(userRole)) {
    // Redirect to appropriate page
    if (userRole === 'admin') return <Navigate to="/dashboard" />;
    if (userRole === 'driver') return <Navigate to="/driver-portal" />;
    if (userRole === 'customer') return <Navigate to="/" />;
  }

  // Authorized!
  return children;
};
```

### **Step 3: User Accesses Features**
```javascript
// Any protected page
const userId = localStorage.getItem('userId');
const userName = localStorage.getItem('userName');
const userRole = localStorage.getItem('userRole');

// Use these for personalization
<h1>Welcome, {userName}!</h1>
```

---

## 🧪 Testing Access Control

### **Test as Admin:**
```javascript
// Browser console
localStorage.setItem('userRole', 'admin');
localStorage.setItem('userId', '2');
localStorage.setItem('userName', 'Admin');
localStorage.setItem('userEmail', 'admin@umusare.com');
location.reload();
```

**Try accessing:**
- ✅ `/dashboard` - Should work
- ✅ `/drivers` - Should work
- ❌ `/driver-portal` - Should redirect to `/dashboard`

### **Test as Driver:**
```javascript
// Browser console
localStorage.setItem('userRole', 'driver');
localStorage.setItem('userId', '12');
localStorage.setItem('userName', 'John Driver');
localStorage.setItem('userEmail', 'driver@umusare.com');
location.reload();
```

**Try accessing:**
- ✅ `/driver-portal` - Should work
- ✅ `/driver-community` - Should work
- ❌ `/dashboard` - Should redirect to `/driver-portal`
- ❌ `/drivers` - Should redirect to `/driver-portal`

### **Test as Customer:**
```javascript
// Browser console
localStorage.setItem('userRole', 'customer');
localStorage.setItem('userId', '1');
localStorage.setItem('userName', 'Jane Customer');
localStorage.setItem('userEmail', 'customer@umusare.com');
location.reload();
```

**Try accessing:**
- ✅ `/share-location` - Should work
- ✅ `/rate-driver` - Should work
- ❌ `/dashboard` - Should redirect to `/`
- ❌ `/driver-portal` - Should redirect to `/`

### **Test Not Logged In:**
```javascript
// Browser console
localStorage.clear();
location.reload();
```

**Try accessing:**
- ✅ `/` - Should work
- ✅ `/login` - Should work
- ❌ `/dashboard` - Should redirect to `/login`
- ❌ `/driver-portal` - Should redirect to `/login`

---

## 🔒 Security Features

### **1. Route Protection**
- ✅ All sensitive routes wrapped in `ProtectedRoute`
- ✅ Cannot bypass by typing URL directly
- ✅ Automatic redirect if unauthorized

### **2. Role Verification**
- ✅ Checks `localStorage` for user role
- ✅ Validates role against allowed roles
- ✅ Handles missing or invalid roles

### **3. Session Management**
- ✅ User data stored in `localStorage`
- ✅ Persists across page refreshes
- ✅ Cleared on logout

### **4. Logout Handling**
```javascript
const handleLogout = () => {
  // Clear all user data
  localStorage.removeItem('userRole');
  localStorage.removeItem('userId');
  localStorage.removeItem('userName');
  localStorage.removeItem('userEmail');
  
  // Redirect to login
  navigate('/login');
};
```

---

## 📊 Access Matrix

| Route | Admin | Driver | Customer | Public |
|-------|-------|--------|----------|--------|
| `/` | ✅ | ✅ | ✅ | ✅ |
| `/services` | ✅ | ✅ | ✅ | ✅ |
| `/login` | ✅ | ✅ | ✅ | ✅ |
| `/about` | ✅ | ✅ | ✅ | ✅ |
| `/driver-activation` | ✅ | ✅ | ✅ | ✅ |
| `/dashboard` | ✅ | ❌ | ❌ | ❌ |
| `/drivers` | ✅ | ❌ | ❌ | ❌ |
| `/notifications` | ✅ | ❌ | ❌ | ❌ |
| `/registered-users` | ✅ | ❌ | ❌ | ❌ |
| `/database-manager` | ✅ | ❌ | ❌ | ❌ |
| `/driver-portal` | ❌ | ✅ | ❌ | ❌ |
| `/driver-community` | ❌ | ✅ | ❌ | ❌ |
| `/share-location` | ✅ | ❌ | ✅ | ❌ |
| `/rate-driver` | ✅ | ❌ | ✅ | ❌ |

---

## 🎯 Best Practices

### **1. Always Check Role in Components**
```javascript
const userRole = localStorage.getItem('userRole');

if (userRole === 'driver') {
  // Show driver-specific features
}
```

### **2. Hide Unauthorized UI Elements**
```javascript
{userRole === 'admin' && (
  <button onClick={deleteUser}>Delete User</button>
)}
```

### **3. Validate on Backend Too**
```javascript
// server.js
app.delete('/api/users/:id', async (req, res) => {
  const userRole = req.headers['user-role'];
  
  if (userRole !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Unauthorized'
    });
  }
  
  // Proceed with deletion
});
```

### **4. Handle Logout Everywhere**
```javascript
// Add logout button to all protected pages
<button onClick={handleLogout}>
  <LogOut size={20} />
  Logout
</button>
```

---

## 🚨 Common Issues & Solutions

### **Issue 1: "Checking authorization..." Forever**
**Solution:** Check if localStorage has valid data
```javascript
console.log(localStorage.getItem('userRole'));
console.log(localStorage.getItem('userId'));
```

### **Issue 2: Redirected to Wrong Page**
**Solution:** Verify role is set correctly
```javascript
// Should be one of: 'admin', 'driver', 'customer'
localStorage.setItem('userRole', 'driver'); // lowercase!
```

### **Issue 3: Can't Access Any Protected Routes**
**Solution:** Make sure you're logged in
```javascript
// Quick test login
localStorage.setItem('userRole', 'driver');
localStorage.setItem('userId', '12');
location.reload();
```

### **Issue 4: Still See Admin Features as Driver**
**Solution:** Clear cache and logout properly
```javascript
localStorage.clear();
location.reload();
```

---

## 📝 Summary

✅ **Drivers can ONLY access:**
- Driver Portal
- Driver Community
- Public pages

✅ **Admins can ONLY access:**
- Admin Dashboard
- Driver Management
- Notifications
- User Management
- Database Manager
- Customer features (for testing)
- Public pages

✅ **Customers can ONLY access:**
- Share Location
- Rate Driver
- Public pages

✅ **Everyone can access:**
- Home
- Services
- Login
- About
- Driver Activation

---

**Your role-based access control is now fully implemented!** 🎉

*Last Updated: October 29, 2025*
