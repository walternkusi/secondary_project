import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { 
  initializeDatabase, 
  createUser, 
  verifyUserCredentials,
  getUserById,
  updateUser,
  deleteUser,
  getAllUsers,
  createPasswordResetToken,
  verifyResetToken,
  resetPassword,
  updateDriverInfo,
  getAllDrivers,
  createRideRequest,
  getAllRideRequests,
  getRideRequestById,
  assignDriverToRequest,
  updateRideRequestStatus,
  getNearbyDrivers,
  saveChatMessage,
  getChatMessages,
  addReaction,
  deleteChatMessage,
  createAdminNotification,
  getAdminNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  verifyActivationCode,
  activateDriver,
  resendActivationCode,
  reportDriverIssue,
  getDriverIssues,
  updateIssueStatus,
  logDriverActivity,
  getDriverActivity,
  getAllDriversActivity,
  sendAdminDriverMessage,
  getAdminDriverMessages,
  markMessageAsRead
} from './database.js';
import { sendDriverActivationEmail, sendDriverAnnouncement } from './emailService.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
await initializeDatabase();

// ==================== Auth Routes ====================

// Sign up
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, phone, password, userType } = req.body;

    // Validate input
    if (!name || !email || !phone || !password || !userType) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    // Validate phone format (Rwanda format)
    const phoneRegex = /^\+?250\s?7\d{8}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number. Use format: +250 7XX XXX XXX'
      });
    }

    const result = await createUser({
      name,
      email,
      phone,
      password,
      user_type: userType
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    // If driver, send activation email
    if (userType === 'driver' && result.activationCode) {
      try {
        await sendDriverActivationEmail({
          name,
          email,
          activationCode: result.activationCode
        });
        console.log(`✅ Activation email sent to ${email}`);
      } catch (emailError) {
        console.error('❌ Failed to send activation email:', emailError);
        // Don't fail the request if email fails
      }
    }

    res.status(201).json({
      success: true,
      message: userType === 'driver' 
        ? 'Driver created successfully. Activation email sent.' 
        : 'Account created successfully',
      userId: result.userId,
      activationCode: userType === 'driver' ? result.activationCode : undefined
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during signup'
    });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const result = await verifyUserCredentials(email, password);

    if (!result.success) {
      return res.status(401).json(result);
    }

    res.json({
      success: true,
      message: 'Login successful',
      user: result.user
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// ==================== Password Reset Routes ====================

// Request password reset
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email, phone } = req.body;

    if (!email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Email and phone number are required'
      });
    }

    const result = await createPasswordResetToken(email, phone);

    if (!result.success) {
      return res.status(404).json(result);
    }

    // In production, send this token via SMS/Email
    // For now, we'll return it in the response
    res.json({
      success: true,
      message: 'Reset token generated',
      token: result.token, // Remove this in production
      userId: result.userId
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Verify reset token
app.post('/api/auth/verify-reset-token', async (req, res) => {
  try {
    const { email, token } = req.body;

    if (!email || !token) {
      return res.status(400).json({
        success: false,
        message: 'Email and token are required'
      });
    }

    const result = await verifyResetToken(email, token);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    console.error('Verify token error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Reset password
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { userId, newPassword } = req.body;

    if (!userId || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'User ID and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    const result = await resetPassword(userId, newPassword);

    res.json(result);
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ==================== User Routes ====================

// Get user by ID
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await getUserById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Update user
app.put('/api/users/:id', async (req, res) => {
  try {
    const { name, phone, email } = req.body;
    const result = await updateUser(req.params.id, { name, phone, email });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Delete user
app.delete('/api/users/:id', async (req, res) => {
  try {
    const result = await deleteUser(req.params.id);
    res.json(result);
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get all users (admin only)
app.get('/api/users', async (req, res) => {
  try {
    const { userType } = req.query;
    const users = await getAllUsers(userType);

    res.json({
      success: true,
      users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ==================== Driver Routes ====================

// Get all drivers
app.get('/api/drivers', async (req, res) => {
  try {
    const drivers = await getAllDrivers();

    res.json({
      success: true,
      drivers
    });
  } catch (error) {
    console.error('Get drivers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Create a new driver
app.post('/api/drivers', async (req, res) => {
  try {
    const { user_id, location, driver_status, vehicle_type, vehicle_brand, license_plate } = req.body;

    // Validate required fields
    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // Create the driver record
    const result = await updateDriverInfo(user_id, {
      vehicle_type,
      vehicle_brand,
      license_plate,
      location,
      driver_status
    });

    res.json({
      success: true,
      message: 'Driver created successfully',
      driverId: user_id
    });
  } catch (error) {
    console.error('Create driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create driver',
      error: error.message
    });
  }
});

// Update driver info
app.put('/api/drivers/:userId', async (req, res) => {
  try {
    const { vehicle_type, vehicle_brand, license_plate, location, driver_status } = req.body;
    
    const result = await updateDriverInfo(req.params.userId, {
      vehicle_type,
      vehicle_brand,
      license_plate,
      location,
      driver_status
    });

    res.json(result);
  } catch (error) {
    console.error('Update driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Mark driver as available (after reaching destination)
app.post('/api/drivers/:userId/mark-available', async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Update driver status to available
    const result = await updateDriverInfo(userId, {
      driver_status: 'available'
    });

    res.json({
      success: true,
      message: 'Driver marked as available successfully'
    });
  } catch (error) {
    console.error('Mark driver available error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ==================== Ride Request Routes ====================

// Create ride request
app.post('/api/ride-requests', async (req, res) => {
  try {
    const result = await createRideRequest(req.body);

    // Get nearby drivers if coordinates provided
    if (req.body.latitude && req.body.longitude) {
      const nearbyDrivers = await getNearbyDrivers(req.body.latitude, req.body.longitude);
      result.nearbyDrivers = nearbyDrivers;
    }

    res.status(201).json(result);
  } catch (error) {
    console.error('Create ride request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get all ride requests
app.get('/api/ride-requests', async (req, res) => {
  try {
    const { status } = req.query;
    const requests = await getAllRideRequests(status);

    res.json({
      success: true,
      requests
    });
  } catch (error) {
    console.error('Get ride requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get ride request by ID
app.get('/api/ride-requests/:id', async (req, res) => {
  try {
    const request = await getRideRequestById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Ride request not found'
      });
    }

    res.json({
      success: true,
      request
    });
  } catch (error) {
    console.error('Get ride request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Assign driver to ride request
app.post('/api/ride-requests/:id/assign', async (req, res) => {
  try {
    const { driverId } = req.body;

    if (!driverId) {
      return res.status(400).json({
        success: false,
        message: 'Driver ID is required'
      });
    }

    const result = await assignDriverToRequest(req.params.id, driverId);
    res.json(result);
  } catch (error) {
    console.error('Assign driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Update ride request status
app.put('/api/ride-requests/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const result = await updateRideRequestStatus(req.params.id, status);
    res.json(result);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Driver notifies admin of drop-off completion
app.post('/api/ride-requests/:id/notify-dropoff', async (req, res) => {
  try {
    const { driverId, driverName } = req.body;
    const rideId = req.params.id;

    // Get ride details
    const ride = await getRideRequestById(rideId);
    
    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found'
      });
    }

    // Update ride status to completed
    await updateRideRequestStatus(rideId, 'completed');

    // Save notification to database
    const notificationMessage = `${driverName} has completed drop-off for ${ride.customer_name}`;
    await createAdminNotification({
      type: 'dropoff',
      title: 'Drop-off Completed',
      message: notificationMessage,
      driverId: driverId,
      driverName: driverName,
      rideId: rideId,
      customerName: ride.customer_name
    });

    // Broadcast notification to admin via Socket.IO
    io.emit('driverDropoffNotification', {
      rideId,
      driverId,
      driverName,
      customerName: ride.customer_name,
      pickup: ride.pickup_location,
      destination: ride.destination,
      timestamp: new Date().toISOString(),
      message: notificationMessage
    });

    console.log(`✅ Drop-off notification: ${driverName} completed ride #${rideId}`);

    res.json({
      success: true,
      message: 'Admin has been notified of drop-off completion'
    });
  } catch (error) {
    console.error('Notify dropoff error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get nearby drivers
app.post('/api/drivers/nearby', async (req, res) => {
  try {
    const { latitude, longitude, radius } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const drivers = await getNearbyDrivers(latitude, longitude, radius);

    res.json({
      success: true,
      drivers
    });
  } catch (error) {
    console.error('Get nearby drivers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ==================== Driver Email Routes ====================

// Send driver activation email
app.post('/api/driver/send-activation', async (req, res) => {
  try {
    const { name, email, driverId, activationCode } = req.body;
    
    const result = await sendDriverActivationEmail({
      name,
      email,
      driverId,
      activationCode
    });
    
    res.json(result);
  } catch (error) {
    console.error('Send activation email error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send activation email'
    });
  }
});

// ==================== Driver Chat Routes ====================

// Get chat messages
app.get('/api/chat/messages', async (req, res) => {
  try {
    const { limit } = req.query;
    const messages = await getChatMessages(limit ? parseInt(limit) : 100);
    
    res.json({
      success: true,
      messages
    });
  } catch (error) {
    console.error('Get chat messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Add reaction to message
app.post('/api/chat/reaction', async (req, res) => {
  try {
    const { messageId, driverId, reaction } = req.body;
    
    const result = await addReaction({ messageId, driverId, reaction });
    
    // Broadcast reaction update to all connected clients
    io.emit('reactionUpdate', { messageId, driverId, reaction });
    
    res.json(result);
  } catch (error) {
    console.error('Add reaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Delete message (admin only)
app.delete('/api/chat/message/:id', async (req, res) => {
  try {
    const result = await deleteChatMessage(req.params.id);
    
    // Broadcast message deletion
    io.emit('messageDeleted', { messageId: req.params.id });
    
    res.json(result);
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Send announcement to all drivers (admin only)
app.post('/api/admin/announcement', async (req, res) => {
  try {
    const { subject, message } = req.body;
    
    // Get all driver emails
    const drivers = await getAllDrivers();
    const driverEmails = drivers.map(d => d.email);
    
    // Send emails
    const result = await sendDriverAnnouncement({
      subject,
      message,
      driverEmails
    });
    
    // Also save as chat message
    await saveChatMessage({
      driverId: 0,
      driverName: 'UMUSARE Admin',
      message: `📢 ${subject}: ${message}`,
      messageType: 'announcement'
    });
    
    // Broadcast to all connected drivers
    io.emit('announcement', { subject, message });
    
    res.json(result);
  } catch (error) {
    console.error('Send announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ==================== Admin Notifications Routes ====================

// Get all notifications
app.get('/api/notifications', async (req, res) => {
  try {
    const { limit, unreadOnly } = req.query;
    const notifications = await getAdminNotifications(
      limit ? parseInt(limit) : 50,
      unreadOnly === 'true'
    );
    
    res.json({
      success: true,
      notifications
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get unread notification count
app.get('/api/notifications/unread-count', async (req, res) => {
  try {
    const count = await getUnreadNotificationCount();
    
    res.json({
      success: true,
      count
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Mark notification as read
app.put('/api/notifications/:id/read', async (req, res) => {
  try {
    const result = await markNotificationAsRead(req.params.id);
    res.json(result);
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Mark all notifications as read
app.put('/api/notifications/read-all', async (req, res) => {
  try {
    const result = await markAllNotificationsAsRead();
    res.json(result);
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Delete notification
app.delete('/api/notifications/:id', async (req, res) => {
  try {
    const result = await deleteNotification(req.params.id);
    res.json(result);
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ==================== Driver Activation Routes ====================

// Verify activation code
app.post('/api/driver/verify-code', async (req, res) => {
  try {
    const { email, code } = req.body;
    
    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: 'Email and activation code are required'
      });
    }

    const result = await verifyActivationCode(email, code);
    res.json(result);
  } catch (error) {
    console.error('Verify code error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Activate driver account
app.post('/api/driver/activate', async (req, res) => {
  try {
    const { email, code, password } = req.body;
    
    if (!email || !code || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email, activation code, and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    const result = await activateDriver(email, code, password);
    res.json(result);
  } catch (error) {
    console.error('Activate driver error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Resend activation code
app.post('/api/driver/resend-code', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const result = await resendActivationCode(email);
    
    if (result.success) {
      // Send new code via email
      const user = await getUserById(result.userId);
      await sendDriverActivationEmail({
        name: user.name,
        email: user.email,
        activationCode: result.activationCode
      });
    }

    res.json(result);
  } catch (error) {
    console.error('Resend code error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// ==================== Socket.IO Real-time Chat ====================

io.on('connection', (socket) => {
  console.log('👤 Driver connected:', socket.id);
  
  // Join driver room
  socket.on('joinDriverChat', (driverData) => {
    socket.join('drivers');
    socket.driverData = driverData;
    console.log(`✅ ${driverData.name} joined driver chat`);
    
    // Notify others
    socket.to('drivers').emit('driverJoined', {
      driverId: driverData.id,
      driverName: driverData.name
    });
  });
  
  // Handle new message
  socket.on('sendMessage', async (messageData) => {
    try {
      const { driverId, driverName, message } = messageData;
      
      // Save to database
      const result = await saveChatMessage({
        driverId,
        driverName,
        message,
        messageType: 'text'
      });
      
      // Broadcast to all drivers
      io.to('drivers').emit('newMessage', {
        id: result.messageId,
        driver_id: driverId,
        driver_name: driverName,
        message,
        message_type: 'text',
        created_at: new Date().toISOString(),
        reactions: {}
      });
      
      console.log(`💬 Message from ${driverName}: ${message}`);
    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('messageError', { error: 'Failed to send message' });
    }
  });
  
  // Handle typing indicator
  socket.on('typing', (data) => {
    socket.to('drivers').emit('driverTyping', data);
  });
  
  socket.on('stopTyping', (data) => {
    socket.to('drivers').emit('driverStopTyping', data);
  });
  
  // Handle disconnect
  socket.on('disconnect', () => {
    if (socket.driverData) {
      console.log(`👋 ${socket.driverData.name} left driver chat`);
      socket.to('drivers').emit('driverLeft', {
        driverId: socket.driverData.id,
        driverName: socket.driverData.name
      });
    }
  });

  // Handle driver issue report
  socket.on('reportIssue', async (data) => {
    try {
      const result = await reportDriverIssue(data);
      socket.emit('issueReported', result);
      
      // Notify all admins
      io.emit('adminAlert', {
        type: 'issue',
        severity: data.severity,
        title: data.title,
        driverName: data.driverName,
        message: data.description
      });
    } catch (error) {
      console.error('Report issue error:', error);
      socket.emit('issueError', { error: 'Failed to report issue' });
    }
  });

  // Handle driver activity updates
  socket.on('driverActivity', async (data) => {
    try {
      await logDriverActivity(data);
      
      // Notify admins of driver activity
      io.emit('driverActivityUpdate', {
        driverId: data.driverId,
        driverName: data.driverName,
        activityType: data.activityType,
        details: data.details,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Log activity error:', error);
    }
  });

  // Handle admin message to driver
  socket.on('adminMessageDriver', async (data) => {
    try {
      const result = await sendAdminDriverMessage(data);
      socket.emit('messageSent', result);
      
      // Send to specific driver
      io.emit('driverMessage', {
        messageId: result.messageId,
        from: 'admin',
        message: data.message,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Send admin message error:', error);
      socket.emit('messageError', { error: 'Failed to send message' });
    }
  });
});

// ==================== Driver Issues & Activity Routes ====================

// Report driver issue
app.post('/api/driver/report-issue', async (req, res) => {
  try {
    const { driverId, driverName, issueType, severity, title, description, location, latitude, longitude } = req.body;
    
    if (!driverId || !issueType || !severity || !title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const result = await reportDriverIssue({
      driverId,
      driverName,
      issueType,
      severity,
      title,
      description,
      location,
      latitude,
      longitude
    });

    // Emit real-time notification to admins
    io.emit('newDriverIssue', {
      issueId: result.issueId,
      driverId,
      driverName,
      issueType,
      severity,
      title,
      description,
      location,
      timestamp: new Date().toISOString()
    });

    res.json(result);
  } catch (error) {
    console.error('Report issue error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get all driver issues (admin)
app.get('/api/admin/driver-issues', async (req, res) => {
  try {
    const { driverId, status, severity, limit } = req.query;
    
    const result = await getDriverIssues({
      driverId: driverId ? parseInt(driverId) : undefined,
      status,
      severity,
      limit: limit ? parseInt(limit) : 100
    });

    res.json(result);
  } catch (error) {
    console.error('Get issues error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Update issue status (admin)
app.put('/api/admin/driver-issues/:issueId', async (req, res) => {
  try {
    const { issueId } = req.params;
    const { status, adminResponse, adminId } = req.body;
    
    const result = await updateIssueStatus(
      parseInt(issueId),
      status,
      adminResponse,
      adminId ? parseInt(adminId) : undefined
    );

    // Notify driver of update
    io.emit('issueUpdated', {
      issueId: parseInt(issueId),
      status,
      adminResponse,
      timestamp: new Date().toISOString()
    });

    res.json(result);
  } catch (error) {
    console.error('Update issue error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get driver activity log
app.get('/api/driver/activity/:driverId', async (req, res) => {
  try {
    const { driverId } = req.params;
    const { limit } = req.query;
    
    const result = await getDriverActivity(
      parseInt(driverId),
      limit ? parseInt(limit) : 50
    );

    res.json(result);
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get all drivers activity (admin)
app.get('/api/admin/drivers-activity', async (req, res) => {
  try {
    const { limit } = req.query;
    
    const result = await getAllDriversActivity(
      limit ? parseInt(limit) : 100
    );

    res.json(result);
  } catch (error) {
    console.error('Get all activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Send message from admin to driver
app.post('/api/admin/message-driver', async (req, res) => {
  try {
    const { adminId, driverId, message } = req.body;
    
    if (!adminId || !driverId || !message) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const result = await sendAdminDriverMessage({
      senderId: parseInt(adminId),
      senderType: 'admin',
      receiverId: parseInt(driverId),
      receiverType: 'driver',
      message
    });

    // Emit real-time message to driver
    io.emit('adminMessageToDriver', {
      driverId: parseInt(driverId),
      message,
      timestamp: new Date().toISOString()
    });

    res.json(result);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get messages between admin and driver
app.get('/api/admin/messages/:driverId', async (req, res) => {
  try {
    const { driverId } = req.params;
    const { adminId, limit } = req.query;
    
    if (!adminId) {
      return res.status(400).json({
        success: false,
        message: 'Admin ID required'
      });
    }

    const result = await getAdminDriverMessages(
      parseInt(adminId),
      parseInt(driverId),
      limit ? parseInt(limit) : 50
    );

    res.json(result);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Mark message as read
app.put('/api/messages/:messageId/read', async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const result = await markMessageAsRead(parseInt(messageId));

    res.json(result);
  } catch (error) {
    console.error('Mark message read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Start server
// ==================== COMPLETED RIDES API ====================

// Save completed ride to database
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
      paidAmount,
      paymentMethod,
      distanceKm,
      durationMinutes
    } = req.body;

    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    const result = await db.run(`
      INSERT INTO completed_rides (
        ride_request_id, driver_id, driver_name, customer_name, customer_phone,
        pickup_location, destination, fare, paid_amount, payment_method,
        payment_confirmed, distance_km, duration_minutes, completed_at, paid_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, datetime('now'), datetime('now'))
    `, [
      rideRequestId, driverId, driverName, customerName, customerPhone,
      pickupLocation, destination, fare, paidAmount, paymentMethod,
      distanceKm, durationMinutes
    ]);

    await db.close();

    res.json({
      success: true,
      message: 'Completed ride saved',
      rideId: result.lastID
    });
  } catch (error) {
    console.error('Error saving completed ride:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving completed ride'
    });
  }
});

// Get all completed rides
app.get('/api/completed-rides', async (req, res) => {
  try {
    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    const rides = await db.all(`
      SELECT * FROM completed_rides
      ORDER BY completed_at DESC
    `);

    await db.close();

    res.json({
      success: true,
      rides
    });
  } catch (error) {
    console.error('Error fetching completed rides:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching completed rides'
    });
  }
});

// Get completed rides for a specific driver
app.get('/api/completed-rides/driver/:driverId', async (req, res) => {
  try {
    const { driverId } = req.params;

    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    const rides = await db.all(`
      SELECT * FROM completed_rides
      WHERE driver_id = ?
      ORDER BY completed_at DESC
    `, [driverId]);

    await db.close();

    res.json({
      success: true,
      rides
    });
  } catch (error) {
    console.error('Error fetching driver completed rides:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching driver completed rides'
    });
  }
});

// Update ride rating
app.post('/api/completed-rides/:id/rate', async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, feedback } = req.body;

    const db = await open({
      filename: './server/umusare.db',
      driver: sqlite3.Database
    });

    await db.run(`
      UPDATE completed_rides
      SET rating = ?, feedback = ?, rated = 1
      WHERE id = ?
    `, [rating, feedback, id]);

    await db.close();

    res.json({
      success: true,
      message: 'Rating saved'
    });
  } catch (error) {
    console.error('Error saving rating:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving rating'
    });
  }
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
  console.log(`💬 Socket.IO chat enabled`);
});
