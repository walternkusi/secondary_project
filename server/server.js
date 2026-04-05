// server.js
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import nodemailer from 'nodemailer';
import connectDB, { db } from './database.js';

const app = express();

// Connect to SQLite
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Helper functions
const hashPassword = async (password) => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  // For simplicity, we'll skip JWT verification for now
  // In production, you should verify the JWT token
  next();
};

// Routes

// Auth Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        user_type: user.user_type,
        status: user.status
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password, user_type } = req.body;

    if (!name || !email || !password || !user_type) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email]);

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await hashPassword(password);

    const result = await db.run(
      'INSERT INTO users (name, email, phone, password, user_type) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone || null, hashedPassword, user_type]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: result.lastID,
        name,
        email,
        phone,
        user_type
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// User Routes
app.get('/api/users', async (req, res) => {
  try {
    const users = await db.all('SELECT id, name, email, phone, user_type, status, created_at FROM users');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Driver Routes
app.get('/api/drivers', async (req, res) => {
  try {
    const drivers = await db.all(`
      SELECT d.*, u.name, u.email, u.status 
      FROM drivers d 
      JOIN users u ON d.user_id = u.id
    `);
    res.json(drivers);
  } catch (error) {
    console.error('Error fetching drivers:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/drivers', async (req, res) => {
  try {
    const { user_id, vehicle_type, vehicle_brand, license_plate } = req.body;

    const result = await db.run(
      'INSERT INTO drivers (user_id, vehicle_type, vehicle_brand, license_plate) VALUES (?, ?, ?, ?)',
      [user_id, vehicle_type, vehicle_brand, license_plate]
    );

    res.status(201).json({
      message: 'Driver created successfully',
      driver_id: result.lastID
    });
  } catch (error) {
    console.error('Error creating driver:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/drivers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { vehicle_type, vehicle_brand, license_plate, location, driver_status } = req.body;

    await db.run(
      'UPDATE drivers SET vehicle_type = ?, vehicle_brand = ?, license_plate = ?, location = ?, driver_status = ? WHERE id = ?',
      [vehicle_type, vehicle_brand, license_plate, location, driver_status, id]
    );

    res.json({
      success: true,
      message: 'Driver updated successfully'
    });
  } catch (error) {
    console.error('Error updating driver:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Ride Requests Routes
app.get('/api/ride-requests', async (req, res) => {
  try {
    const rideRequests = await db.all(`
      SELECT rr.*, u.name as driver_name 
      FROM ride_requests rr 
      LEFT JOIN users u ON rr.assigned_driver_id = u.id
      ORDER BY rr.request_time DESC
    `);
    res.json(rideRequests);
  } catch (error) {
    console.error('Error fetching ride requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Completed Rides Routes
app.get('/api/completed-rides', async (req, res) => {
  try {
    const completedRides = await db.all(`
      SELECT rr.*, u.name as driver_name 
      FROM ride_requests rr 
      LEFT JOIN users u ON rr.assigned_driver_id = u.id
      WHERE rr.status = 'completed'
      ORDER BY rr.completed_time DESC
    `);
    res.json({ success: true, rides: completedRides });
  } catch (error) {
    console.error('Error fetching completed rides:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/completed-rides', async (req, res) => {
  try {
    const {
      rideRequestId,
      driverId,
      driverName,
      customerName,
      customerPhone,
      pickupLocation,
      destination,
      fare,
      paymentMethod,
      rating,
      feedback
    } = req.body;

    // Update the ride request to completed status
    await db.run(
      `UPDATE ride_requests 
       SET status = 'completed', 
           assigned_driver_id = ?, 
           completed_time = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [driverId, rideRequestId]
    );

    res.json({ 
      success: true, 
      message: 'Ride marked as completed successfully' 
    });
  } catch (error) {
    console.error('Error completing ride:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/ride-requests', async (req, res) => {
  try {
    const { customer_name, customer_phone, pickup_location, destination, notes, latitude, longitude } = req.body;

    const result = await db.run(
      `INSERT INTO ride_requests (customer_name, customer_phone, pickup_location, destination, notes, latitude, longitude) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [customer_name, customer_phone, pickup_location, destination, notes, latitude, longitude]
    );

    res.status(201).json({
      message: 'Ride request created successfully',
      ride_request_id: result.lastID
    });
  } catch (error) {
    console.error('Error creating ride request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/ride-requests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assigned_driver_id } = req.body;

    await db.run(
      'UPDATE ride_requests SET status = ?, assigned_driver_id = ? WHERE id = ?',
      [status, assigned_driver_id, id]
    );

    res.json({ message: 'Ride request updated successfully' });
  } catch (error) {
    console.error('Error updating ride request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Dashboard Stats
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const totalUsers = await db.get('SELECT COUNT(*) as count FROM users');
    const totalDrivers = await db.get('SELECT COUNT(*) as count FROM drivers');
    const totalRides = await db.get('SELECT COUNT(*) as count FROM ride_requests');
    const pendingRides = await db.get('SELECT COUNT(*) as count FROM ride_requests WHERE status = "pending"');

    res.json({
      totalUsers: totalUsers.count,
      totalDrivers: totalDrivers.count,
      totalRides: totalRides.count,
      pendingRides: pendingRides.count
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Notifications Routes
app.get('/api/notifications', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const notifications = await db.all(`
      SELECT * FROM notifications 
      ORDER BY created_at DESC 
      LIMIT ?
    `, [limit]);
    
    res.json({ 
      success: true, 
      notifications: notifications 
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/notifications/unread-count', async (req, res) => {
  try {
    const result = await db.get('SELECT COUNT(*) as count FROM notifications WHERE is_read = 0');
    res.json({ 
      success: true, 
      count: result.count 
    });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/notifications/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    await db.run('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
    res.json({ 
      success: true, 
      message: 'Notification marked as read' 
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/notifications/read-all', async (req, res) => {
  try {
    await db.run('UPDATE notifications SET is_read = 1 WHERE is_read = 0');
    res.json({ 
      success: true, 
      message: 'All notifications marked as read' 
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/notifications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.run('DELETE FROM notifications WHERE id = ?', [id]);
    res.json({ 
      success: true, 
      message: 'Notification deleted' 
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Announcement Routes
app.post('/api/admin/announcement', async (req, res) => {
  try {
    const { subject, message, driverIds } = req.body;

    // Create notification record
    await db.run(
      'INSERT INTO notifications (type, title, message, is_read) VALUES (?, ?, ?, ?)',
      ['announcement', subject, message, 0]
    );

    // In a real application, you would send notifications to the specified drivers
    // For now, we'll just return success
    res.json({
      success: true,
      message: `Announcement sent to ${driverIds ? driverIds.length : 'all'} drivers`
    });
  } catch (error) {
    console.error('Error sending announcement:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});