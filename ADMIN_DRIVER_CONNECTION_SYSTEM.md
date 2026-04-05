# 🔗 Admin-Driver Connection System

## Complete Real-Time Monitoring & Communication System

This system allows admins to monitor everything drivers are doing and communicate with them in real-time.

---

## 🎯 Features Implemented

### **1. Driver Issue Reporting**
Drivers can report problems to admin instantly:
- 🚗 Car problems (engine, tire, fuel, etc.)
- 🚨 Accidents
- 👥 Customer issues
- 🚧 Road blocks
- 🆘 Emergencies
- 📝 Other issues

### **2. Real-Time Activity Tracking**
Admin sees everything drivers do:
- 🔐 Login/Logout
- 🔄 Status changes (available/busy/offline)
- 🚕 Ride start/complete
- 📍 Location updates
- ⚠️ Issue reports

### **3. Two-Way Messaging**
Direct communication between admin and drivers:
- 💬 Admin can message any driver
- 📨 Driver receives instant notifications
- ✅ Read receipts
- 📜 Message history

### **4. Admin Dashboard Integration**
Centralized monitoring:
- 📊 All driver issues in one place
- 🔴 Critical alerts highlighted
- 📈 Activity timeline
- 🗺️ Driver locations
- 📞 Quick contact

---

## 📊 Database Tables

### **1. driver_issues**
```sql
CREATE TABLE driver_issues (
  id INTEGER PRIMARY KEY,
  driver_id INTEGER NOT NULL,
  driver_name TEXT NOT NULL,
  issue_type TEXT CHECK(issue_type IN (
    'car_problem', 
    'accident', 
    'customer_issue', 
    'road_block', 
    'emergency', 
    'other'
  )),
  severity TEXT CHECK(severity IN (
    'low',      -- Minor issues
    'medium',   -- Moderate issues
    'high',     -- Serious issues
    'critical'  -- Emergency/SOS
  )),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT,
  latitude REAL,
  longitude REAL,
  status TEXT DEFAULT 'open' CHECK(status IN (
    'open',        -- Just reported
    'in_progress', -- Admin working on it
    'resolved',    -- Fixed
    'closed'       -- Archived
  )),
  admin_response TEXT,
  admin_id INTEGER,
  resolved_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### **2. driver_activity_log**
```sql
CREATE TABLE driver_activity_log (
  id INTEGER PRIMARY KEY,
  driver_id INTEGER NOT NULL,
  driver_name TEXT NOT NULL,
  activity_type TEXT CHECK(activity_type IN (
    'login',
    'logout',
    'status_change',
    'ride_start',
    'ride_complete',
    'location_update',
    'issue_report'
  )),
  details TEXT,
  location TEXT,
  latitude REAL,
  longitude REAL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### **3. admin_driver_messages**
```sql
CREATE TABLE admin_driver_messages (
  id INTEGER PRIMARY KEY,
  sender_id INTEGER NOT NULL,
  sender_type TEXT CHECK(sender_type IN ('admin', 'driver')),
  receiver_id INTEGER NOT NULL,
  receiver_type TEXT CHECK(receiver_type IN ('admin', 'driver')),
  message TEXT NOT NULL,
  is_read INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔧 API Endpoints

### **Driver Endpoints:**

#### Report Issue
```http
POST /api/driver/report-issue
Content-Type: application/json

{
  "driverId": 12,
  "driverName": "John Doe",
  "issueType": "car_problem",
  "severity": "high",
  "title": "Engine overheating",
  "description": "Engine temperature is very high, need immediate assistance",
  "location": "Kigali, Nyarugenge",
  "latitude": -1.9536,
  "longitude": 30.0606
}
```

#### Get Driver Activity
```http
GET /api/driver/activity/:driverId?limit=50
```

### **Admin Endpoints:**

#### Get All Driver Issues
```http
GET /api/admin/driver-issues?status=open&severity=critical&limit=100
```

#### Update Issue Status
```http
PUT /api/admin/driver-issues/:issueId
Content-Type: application/json

{
  "status": "in_progress",
  "adminResponse": "Sending mechanic to your location",
  "adminId": 2
}
```

#### Get All Drivers Activity
```http
GET /api/admin/drivers-activity?limit=100
```

#### Send Message to Driver
```http
POST /api/admin/message-driver
Content-Type: application/json

{
  "adminId": 2,
  "driverId": 12,
  "message": "Help is on the way. Stay safe!"
}
```

#### Get Messages with Driver
```http
GET /api/admin/messages/:driverId?adminId=2&limit=50
```

---

## 🔄 Real-Time Socket.IO Events

### **Driver → Server:**

```javascript
// Report issue
socket.emit('reportIssue', {
  driverId: 12,
  driverName: 'John Doe',
  issueType: 'car_problem',
  severity: 'critical',
  title: 'Car breakdown',
  description: 'Car won\'t start',
  location: 'Kigali'
});

// Log activity
socket.emit('driverActivity', {
  driverId: 12,
  driverName: 'John Doe',
  activityType: 'status_change',
  details: 'Changed status to available',
  location: 'Kigali'
});
```

### **Server → Admin:**

```javascript
// New driver issue alert
socket.on('newDriverIssue', (data) => {
  console.log('New issue:', data);
  // Show alert to admin
});

// Driver activity update
socket.on('driverActivityUpdate', (data) => {
  console.log('Driver activity:', data);
  // Update admin dashboard
});

// Admin alert for critical issues
socket.on('adminAlert', (data) => {
  console.log('ALERT:', data);
  // Show urgent notification
});
```

### **Admin → Driver:**

```javascript
// Send message to driver
socket.emit('adminMessageDriver', {
  senderId: 2,
  senderType: 'admin',
  receiverId: 12,
  receiverType: 'driver',
  message: 'Help is on the way!'
});

// Driver receives message
socket.on('driverMessage', (data) => {
  console.log('Message from admin:', data.message);
  // Show notification to driver
});
```

---

## 💻 Frontend Implementation

### **Driver Portal - Report Issue Component**

```jsx
// In DriverPortal.jsx
import { AlertCircle, Car, Users, MapPin, AlertTriangle } from 'lucide-react';

function ReportIssueModal() {
  const [issueData, setIssueData] = useState({
    issueType: '',
    severity: '',
    title: '',
    description: '',
    location: ''
  });

  const handleReportIssue = async () => {
    const response = await fetch('http://localhost:5000/api/driver/report-issue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        driverId: localStorage.getItem('userId'),
        driverName: localStorage.getItem('userName'),
        ...issueData
      })
    });

    const result = await response.json();
    
    if (result.success) {
      alert('Issue reported! Admin will respond shortly.');
    }
  };

  return (
    <div className="report-issue-modal">
      <h2>Report an Issue</h2>
      
      <select 
        value={issueData.issueType}
        onChange={(e) => setIssueData({...issueData, issueType: e.target.value})}
      >
        <option value="">Select Issue Type</option>
        <option value="car_problem">🚗 Car Problem</option>
        <option value="accident">🚨 Accident</option>
        <option value="customer_issue">👥 Customer Issue</option>
        <option value="road_block">🚧 Road Block</option>
        <option value="emergency">🆘 Emergency</option>
        <option value="other">📝 Other</option>
      </select>

      <select 
        value={issueData.severity}
        onChange={(e) => setIssueData({...issueData, severity: e.target.value})}
      >
        <option value="">Select Severity</option>
        <option value="low">🟢 Low</option>
        <option value="medium">🟡 Medium</option>
        <option value="high">🟠 High</option>
        <option value="critical">🔴 Critical/SOS</option>
      </select>

      <input
        type="text"
        placeholder="Issue Title"
        value={issueData.title}
        onChange={(e) => setIssueData({...issueData, title: e.target.value})}
      />

      <textarea
        placeholder="Describe the issue..."
        value={issueData.description}
        onChange={(e) => setIssueData({...issueData, description: e.target.value})}
      />

      <button onClick={handleReportIssue}>
        <AlertCircle size={20} />
        Report Issue
      </button>
    </div>
  );
}
```

### **Admin Dashboard - Monitor Drivers**

```jsx
// New page: src/pages/DriverMonitor.jsx
import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

function DriverMonitor() {
  const [issues, setIssues] = useState([]);
  const [activities, setActivities] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Fetch initial data
    fetchIssues();
    fetchActivities();

    // Setup Socket.IO
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Listen for new issues
    newSocket.on('newDriverIssue', (issue) => {
      setIssues(prev => [issue, ...prev]);
      
      // Show alert for critical issues
      if (issue.severity === 'critical') {
        alert(`🚨 CRITICAL: ${issue.title} - Driver: ${issue.driverName}`);
      }
    });

    // Listen for driver activity
    newSocket.on('driverActivityUpdate', (activity) => {
      setActivities(prev => [activity, ...prev].slice(0, 50));
    });

    return () => newSocket.disconnect();
  }, []);

  const fetchIssues = async () => {
    const response = await fetch('http://localhost:5000/api/admin/driver-issues');
    const data = await response.json();
    if (data.success) {
      setIssues(data.issues);
    }
  };

  const fetchActivities = async () => {
    const response = await fetch('http://localhost:5000/api/admin/drivers-activity');
    const data = await response.json();
    if (data.success) {
      setActivities(data.activities);
    }
  };

  const handleResolveIssue = async (issueId) => {
    const response = await fetch(`http://localhost:5000/api/admin/driver-issues/${issueId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'resolved',
        adminResponse: 'Issue has been resolved',
        adminId: localStorage.getItem('userId')
      })
    });

    if (response.ok) {
      fetchIssues();
    }
  };

  const sendMessageToDriver = async (driverId, message) => {
    await fetch('http://localhost:5000/api/admin/message-driver', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        adminId: localStorage.getItem('userId'),
        driverId,
        message
      })
    });
  };

  return (
    <div className="driver-monitor">
      <h1>Driver Monitoring Dashboard</h1>

      {/* Critical Issues Alert */}
      <div className="critical-issues">
        <h2>🚨 Critical Issues</h2>
        {issues.filter(i => i.severity === 'critical' && i.status === 'open').map(issue => (
          <div key={issue.id} className="critical-issue-card">
            <h3>{issue.title}</h3>
            <p><strong>Driver:</strong> {issue.driverName}</p>
            <p><strong>Location:</strong> {issue.location}</p>
            <p>{issue.description}</p>
            <button onClick={() => handleResolveIssue(issue.id)}>
              Resolve
            </button>
            <button onClick={() => sendMessageToDriver(issue.driver_id, 'Help is on the way!')}>
              Send Message
            </button>
          </div>
        ))}
      </div>

      {/* All Issues */}
      <div className="all-issues">
        <h2>All Driver Issues</h2>
        {issues.map(issue => (
          <div key={issue.id} className={`issue-card severity-${issue.severity}`}>
            <span className="severity-badge">{issue.severity}</span>
            <h3>{issue.title}</h3>
            <p>{issue.driverName} - {issue.location}</p>
            <p>{issue.description}</p>
            <span className="status">{issue.status}</span>
          </div>
        ))}
      </div>

      {/* Activity Timeline */}
      <div className="activity-timeline">
        <h2>Driver Activity Timeline</h2>
        {activities.map(activity => (
          <div key={activity.id} className="activity-item">
            <span className="time">{new Date(activity.created_at).toLocaleTimeString()}</span>
            <strong>{activity.driver_name}</strong>
            <span>{activity.activity_type}</span>
            <p>{activity.details}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DriverMonitor;
```

---

## 🎨 Usage Examples

### **Example 1: Driver Reports Car Problem**

**Driver Side:**
```javascript
// Driver clicks "Report Issue" button
const reportIssue = async () => {
  await fetch('http://localhost:5000/api/driver/report-issue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      driverId: 12,
      driverName: 'John Doe',
      issueType: 'car_problem',
      severity: 'high',
      title: 'Flat tire',
      description: 'Front left tire is flat, need assistance',
      location: 'Kigali, Nyarugenge'
    })
  });
};
```

**Admin Side:**
```javascript
// Admin receives real-time notification
socket.on('newDriverIssue', (issue) => {
  // Show notification
  showNotification({
    title: `${issue.severity.toUpperCase()}: ${issue.title}`,
    message: `Driver ${issue.driverName} needs help at ${issue.location}`,
    type: 'warning'
  });
});
```

### **Example 2: Admin Responds to Issue**

```javascript
// Admin sends help
const respondToIssue = async (issueId, driverId) => {
  // Update issue status
  await fetch(`http://localhost:5000/api/admin/driver-issues/${issueId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      status: 'in_progress',
      adminResponse: 'Mechanic dispatched to your location. ETA: 15 minutes',
      adminId: 2
    })
  });

  // Send message to driver
  await fetch('http://localhost:5000/api/admin/message-driver', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      adminId: 2,
      driverId: driverId,
      message: 'Help is on the way! Stay safe.'
    })
  });
};
```

### **Example 3: Track Driver Activity**

```javascript
// Automatically log when driver changes status
const changeDriverStatus = async (newStatus) => {
  // Update status in database
  await updateDriverStatus(newStatus);

  // Log activity
  await fetch('http://localhost:5000/api/driver/activity', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      driverId: 12,
      driverName: 'John Doe',
      activityType: 'status_change',
      details: `Changed status to ${newStatus}`,
      location: 'Kigali'
    })
  });
};
```

---

## 📱 Mobile App Integration (Future)

```javascript
// React Native example
import { requestLocationPermission, getCurrentLocation } from './utils/location';

const reportEmergency = async () => {
  const location = await getCurrentLocation();
  
  await fetch('http://api.umusare.rw/api/driver/report-issue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      driverId: userId,
      driverName: userName,
      issueType: 'emergency',
      severity: 'critical',
      title: 'Emergency SOS',
      description: 'Need immediate help!',
      location: location.address,
      latitude: location.latitude,
      longitude: location.longitude
    })
  });

  // Show confirmation
  Alert.alert('SOS Sent', 'Admin has been notified. Help is on the way!');
};
```

---

## ✅ Benefits

### **For Admin:**
- ✅ Real-time visibility of all driver activities
- ✅ Instant alerts for critical issues
- ✅ Direct communication with drivers
- ✅ Track issue resolution
- ✅ Monitor driver performance
- ✅ Quick response to emergencies

### **For Drivers:**
- ✅ Easy issue reporting
- ✅ Get help quickly
- ✅ Direct line to admin
- ✅ Track issue status
- ✅ Feel supported and safe

### **For System:**
- ✅ Complete audit trail
- ✅ Data for analytics
- ✅ Improved safety
- ✅ Better service quality
- ✅ Reduced response time

---

## 🚀 Next Steps

1. **Restart server** to apply database changes
2. **Test issue reporting** from driver portal
3. **Monitor admin dashboard** for real-time updates
4. **Add frontend components** for driver monitoring
5. **Implement push notifications** for mobile
6. **Add SMS alerts** for critical issues

---

**Your admin-driver connection system is now complete!** 🎉

*Last Updated: October 29, 2025*
