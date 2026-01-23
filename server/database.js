import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcrypt';

let db = null;

// Initialize database
export async function initializeDatabase() {
  db = await open({
    filename: './server/umusare.db',
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password TEXT NOT NULL,
      user_type TEXT NOT NULL CHECK(user_type IN ('admin', 'driver', 'customer')),
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'suspended')),
      activation_code TEXT,
      activation_code_expires DATETIME,
      is_activated INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create password reset tokens table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Create drivers table (additional driver-specific info)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS drivers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      vehicle_type TEXT,
      vehicle_brand TEXT,
      license_plate TEXT,
      rating REAL DEFAULT 0.0,
      total_rides INTEGER DEFAULT 0,
      location TEXT,
      latitude REAL,
      longitude REAL,
      driver_status TEXT DEFAULT 'offline' CHECK(driver_status IN ('available', 'busy', 'offline')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Create ride requests table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS ride_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      pickup_location TEXT NOT NULL,
      destination TEXT NOT NULL,
      notes TEXT,
      latitude REAL,
      longitude REAL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'assigned', 'in-progress', 'completed', 'cancelled')),
      assigned_driver_id INTEGER,
      request_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      accepted_time DATETIME,
      completed_time DATETIME,
      FOREIGN KEY (assigned_driver_id) REFERENCES users(id)
    )
  `);

  // Create driver chat messages table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS driver_chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      driver_id INTEGER NOT NULL,
      driver_name TEXT NOT NULL,
      message TEXT NOT NULL,
      message_type TEXT DEFAULT 'text' CHECK(message_type IN ('text', 'announcement', 'system')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (driver_id) REFERENCES users(id)
    )
  `);

  // Create driver chat reactions table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS chat_reactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id INTEGER NOT NULL,
      driver_id INTEGER NOT NULL,
      reaction TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (message_id) REFERENCES driver_chat_messages(id),
      FOREIGN KEY (driver_id) REFERENCES users(id),
      UNIQUE(message_id, driver_id, reaction)
    )
  `);

  // Create admin notifications table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admin_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('dropoff', 'driver_available', 'ride_request', 'system', 'issue', 'sos')),
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      driver_id INTEGER,
      driver_name TEXT,
      ride_id INTEGER,
      customer_name TEXT,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (driver_id) REFERENCES users(id),
      FOREIGN KEY (ride_id) REFERENCES ride_requests(id)
    )
  `);

  // Create driver issues/reports table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS driver_issues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      driver_id INTEGER NOT NULL,
      driver_name TEXT NOT NULL,
      issue_type TEXT NOT NULL CHECK(issue_type IN ('car_problem', 'accident', 'customer_issue', 'road_block', 'emergency', 'other')),
      severity TEXT NOT NULL CHECK(severity IN ('low', 'medium', 'high', 'critical')),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT,
      latitude REAL,
      longitude REAL,
      status TEXT DEFAULT 'open' CHECK(status IN ('open', 'in_progress', 'resolved', 'closed')),
      admin_response TEXT,
      admin_id INTEGER,
      resolved_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (driver_id) REFERENCES users(id),
      FOREIGN KEY (admin_id) REFERENCES users(id)
    )
  `);

  // Create driver activity log table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS driver_activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      driver_id INTEGER NOT NULL,
      driver_name TEXT NOT NULL,
      activity_type TEXT NOT NULL CHECK(activity_type IN ('login', 'logout', 'status_change', 'ride_start', 'ride_complete', 'location_update', 'issue_report')),
      details TEXT,
      location TEXT,
      latitude REAL,
      longitude REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (driver_id) REFERENCES users(id)
    )
  `);

  // Create completed rides table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS completed_rides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ride_request_id INTEGER,
      driver_id INTEGER NOT NULL,
      driver_name TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT,
      pickup_location TEXT NOT NULL,
      destination TEXT NOT NULL,
      fare REAL DEFAULT 0,
      paid_amount REAL DEFAULT 0,
      payment_method TEXT DEFAULT 'cash',
      payment_confirmed INTEGER DEFAULT 0,
      distance_km REAL,
      duration_minutes INTEGER,
      rating INTEGER,
      feedback TEXT,
      rated INTEGER DEFAULT 0,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      paid_at DATETIME,
      FOREIGN KEY (driver_id) REFERENCES users(id),
      FOREIGN KEY (ride_request_id) REFERENCES ride_requests(id)
    )
  `);

  // Create admin-driver messages table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admin_driver_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL,
      sender_type TEXT NOT NULL CHECK(sender_type IN ('admin', 'driver')),
      receiver_id INTEGER NOT NULL,
      receiver_type TEXT NOT NULL CHECK(receiver_type IN ('admin', 'driver')),
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_id) REFERENCES users(id),
      FOREIGN KEY (receiver_id) REFERENCES users(id)
    )
  `);

  console.log('✅ Database initialized successfully');
  return db;
}

// Get database instance
export function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

// User CRUD Operations

// Generate random activation code
function generateActivationCode() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
}

// Create user (Sign up)
export async function createUser(userData) {
  const { name, email, phone, password, user_type } = userData;
  
  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // For drivers, generate activation code
    let activationCode = null;
    let activationCodeExpires = null;
    let isActivated = 1; // Default activated for customers and admins
    
    if (user_type === 'driver') {
      activationCode = generateActivationCode();
      // Code expires in 7 days
      activationCodeExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      isActivated = 0; // Drivers need to activate
    }
    
    // Insert user
    const result = await db.run(
      `INSERT INTO users (name, email, phone, password, user_type, activation_code, activation_code_expires, is_activated) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, phone, hashedPassword, user_type, activationCode, activationCodeExpires, isActivated]
    );

    // If driver, create driver profile
    if (user_type === 'driver') {
      await db.run(
        `INSERT INTO drivers (user_id) VALUES (?)`,
        [result.lastID]
      );
    }

    return {
      success: true,
      userId: result.lastID,
      activationCode: activationCode,
      message: user_type === 'driver' ? 'Driver created. Activation code generated.' : 'User created successfully'
    };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return {
        success: false,
        message: 'Email already exists'
      };
    }
    throw error;
  }
}

// Get user by email
export async function getUserByEmail(email) {
  const user = await db.get(
    `SELECT * FROM users WHERE email = ?`,
    [email]
  );
  return user;
}

// Get user by ID
export async function getUserById(id) {
  const user = await db.get(
    `SELECT id, name, email, phone, user_type, status, created_at 
     FROM users WHERE id = ?`,
    [id]
  );
  return user;
}

// Verify user credentials (Login)
export async function verifyUserCredentials(email, password) {
  const user = await getUserByEmail(email);
  
  if (!user) {
    return {
      success: false,
      message: 'Invalid email or password'
    };
  }

  // Check if driver account is activated
  if (user.user_type === 'driver' && user.is_activated === 0) {
    return {
      success: false,
      message: 'Account not activated. Please check your email for the activation code.',
      needsActivation: true
    };
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  
  if (!isPasswordValid) {
    return {
      success: false,
      message: 'Invalid email or password'
    };
  }

  // Get driver info if user is a driver
  let driverInfo = null;
  if (user.user_type === 'driver') {
    driverInfo = await db.get(
      `SELECT * FROM drivers WHERE user_id = ?`,
      [user.id]
    );
  }

  return {
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      userType: user.user_type,
      status: user.status,
      driverInfo: driverInfo
    }
  };
}

// Update user
export async function updateUser(userId, updates) {
  const { name, phone, email } = updates;
  
  try {
    await db.run(
      `UPDATE users 
       SET name = COALESCE(?, name),
           phone = COALESCE(?, phone),
           email = COALESCE(?, email),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name, phone, email, userId]
    );

    return {
      success: true,
      message: 'User updated successfully'
    };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return {
        success: false,
        message: 'Email already exists'
      };
    }
    throw error;
  }
}

// Delete user
export async function deleteUser(userId) {
  await db.run(`DELETE FROM users WHERE id = ?`, [userId]);
  return {
    success: true,
    message: 'User deleted successfully'
  };
}

// Get all users (for admin)
export async function getAllUsers(userType = null) {
  let query = `SELECT id, name, email, phone, user_type, status, created_at FROM users`;
  let params = [];

  if (userType) {
    query += ` WHERE user_type = ?`;
    params.push(userType);
  }

  query += ` ORDER BY created_at DESC`;

  const users = await db.all(query, params);
  return users;
}

// Password Reset Functions

// Create password reset token
export async function createPasswordResetToken(email, phone) {
  const user = await db.get(
    `SELECT * FROM users WHERE email = ? AND phone = ?`,
    [email, phone]
  );

  if (!user) {
    return {
      success: false,
      message: 'No account found with this email and phone number'
    };
  }

  // Generate random 6-digit token
  const token = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Token expires in 15 minutes
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  // Delete old tokens for this user
  await db.run(
    `DELETE FROM password_reset_tokens WHERE user_id = ?`,
    [user.id]
  );

  // Insert new token
  await db.run(
    `INSERT INTO password_reset_tokens (user_id, token, expires_at) 
     VALUES (?, ?, ?)`,
    [user.id, token, expiresAt]
  );

  return {
    success: true,
    token: token,
    userId: user.id,
    message: 'Reset token generated successfully'
  };
}

// Verify reset token
export async function verifyResetToken(email, token) {
  const user = await getUserByEmail(email);
  
  if (!user) {
    return {
      success: false,
      message: 'Invalid email'
    };
  }

  const resetToken = await db.get(
    `SELECT * FROM password_reset_tokens 
     WHERE user_id = ? AND token = ? AND expires_at > datetime('now')`,
    [user.id, token]
  );

  if (!resetToken) {
    return {
      success: false,
      message: 'Invalid or expired token'
    };
  }

  return {
    success: true,
    userId: user.id
  };
}

// Reset password
export async function resetPassword(userId, newPassword) {
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  
  await db.run(
    `UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [hashedPassword, userId]
  );

  // Delete used token
  await db.run(
    `DELETE FROM password_reset_tokens WHERE user_id = ?`,
    [userId]
  );

  return {
    success: true,
    message: 'Password reset successfully'
  };
}

// Driver-specific functions

// Update or create driver info
export async function updateDriverInfo(userId, driverData) {
  const { vehicle_type, vehicle_brand, license_plate, location, driver_status } = driverData;
  
  // First, check if driver exists
  const existingDriver = await db.get('SELECT * FROM drivers WHERE user_id = ?', [userId]);
  
  if (existingDriver) {
    // Update existing driver
    await db.run(
      `UPDATE drivers 
       SET vehicle_type = COALESCE(?, vehicle_type),
           vehicle_brand = COALESCE(?, vehicle_brand),
           license_plate = COALESCE(?, license_plate),
           location = COALESCE(?, location),
           driver_status = COALESCE(?, driver_status)
       WHERE user_id = ?`,
      [vehicle_type, vehicle_brand, license_plate, location, driver_status, userId]
    );
  } else {
    // Create new driver record if it doesn't exist
    await db.run(
      `INSERT INTO drivers 
       (user_id, vehicle_type, vehicle_brand, license_plate, location, driver_status, rating, total_rides)
       VALUES (?, ?, ?, ?, ?, ?, 0, 0)`,
      [userId, vehicle_type || 'Sedan', vehicle_brand || 'Company Vehicle', 
       license_plate || 'TBA', location || 'Not specified', driver_status || 'available']
    );
  }

  return {
    success: true,
    message: 'Driver info updated successfully'
  };
}

// Get all drivers (for admin)
export async function getAllDrivers() {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const drivers = await db.all(`
    SELECT 
      u.id, u.name, u.email, u.phone, u.status,
      d.vehicle_type, d.vehicle_brand, d.license_plate, 
      d.rating, d.total_rides, d.location, d.driver_status
    FROM users u
    INNER JOIN drivers d ON u.id = d.user_id
    WHERE u.user_type = 'driver'
    ORDER BY u.created_at DESC
  `);

  return drivers;
}

// ==================== Ride Request Functions ====================

// Create ride request
export async function createRideRequest(requestData) {
  const {
    customerName,
    customerPhone,
    pickupLocation,
    destination,
    notes,
    latitude,
    longitude
  } = requestData;

  const result = await db.run(
    `INSERT INTO ride_requests 
     (customer_name, customer_phone, pickup_location, destination, notes, latitude, longitude) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [customerName, customerPhone, pickupLocation, destination, notes, latitude, longitude]
  );

  return {
    success: true,
    requestId: result.lastID,
    message: 'Ride request created successfully'
  };
}

// Get all ride requests
export async function getAllRideRequests(status = null) {
  let query = `
    SELECT 
      r.*,
      u.name as driver_name,
      u.phone as driver_phone
    FROM ride_requests r
    LEFT JOIN users u ON r.assigned_driver_id = u.id
  `;

  let params = [];
  if (status) {
    query += ` WHERE r.status = ?`;
    params.push(status);
  }

  query += ` ORDER BY r.request_time DESC`;

  const requests = await db.all(query, params);
  return requests;
}

// Get ride request by ID
export async function getRideRequestById(requestId) {
  const request = await db.get(
    `SELECT 
      r.*,
      u.name as driver_name,
      u.phone as driver_phone,
      u.email as driver_email
    FROM ride_requests r
    LEFT JOIN users u ON r.assigned_driver_id = u.id
    WHERE r.id = ?`,
    [requestId]
  );

  return request;
}

// Assign driver to ride request
export async function assignDriverToRequest(requestId, driverId) {
  await db.run(
    `UPDATE ride_requests 
     SET assigned_driver_id = ?, 
         status = 'assigned',
         accepted_time = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [driverId, requestId]
  );

  // Update driver status to busy
  await db.run(
    `UPDATE drivers SET driver_status = 'busy' WHERE user_id = ?`,
    [driverId]
  );

  return {
    success: true,
    message: 'Driver assigned successfully'
  };
}

// Update ride request status
export async function updateRideRequestStatus(requestId, status) {
  const updates = { status };
  
  if (status === 'completed') {
    updates.completed_time = 'CURRENT_TIMESTAMP';
  }

  await db.run(
    `UPDATE ride_requests 
     SET status = ?, 
         completed_time = ${status === 'completed' ? 'CURRENT_TIMESTAMP' : 'completed_time'}
     WHERE id = ?`,
    [status, requestId]
  );

  // If completed or cancelled, set driver back to available
  if (status === 'completed' || status === 'cancelled') {
    const request = await getRideRequestById(requestId);
    if (request.assigned_driver_id) {
      await db.run(
        `UPDATE drivers SET driver_status = 'available' WHERE user_id = ?`,
        [request.assigned_driver_id]
      );
    }
  }

  return {
    success: true,
    message: 'Ride request status updated'
  };
}

// Get nearby available drivers (within ~5km radius)
export async function getNearbyDrivers(latitude, longitude, radiusKm = 5) {
  // For now, return all available drivers since we don't have lat/long columns yet
  // TODO: Add latitude and longitude columns to drivers table for distance-based matching
  const drivers = await db.all(`
    SELECT 
      u.id, u.name, u.phone, u.email,
      d.vehicle_type, d.vehicle_brand, d.license_plate,
      d.rating, d.location
    FROM users u
    INNER JOIN drivers d ON u.id = d.user_id
    WHERE u.user_type = 'driver' 
      AND d.driver_status = 'available'
    ORDER BY d.rating DESC
  `);

  return drivers;
}

// ==================== Driver Chat Functions ====================

// Save chat message
export async function saveChatMessage(messageData) {
  const { driverId, driverName, message, messageType = 'text' } = messageData;
  
  const result = await db.run(
    `INSERT INTO driver_chat_messages (driver_id, driver_name, message, message_type)
     VALUES (?, ?, ?, ?)`,
    [driverId, driverName, message, messageType]
  );

  return {
    success: true,
    messageId: result.lastID,
    message: 'Message saved successfully'
  };
}

// Get all chat messages
export async function getChatMessages(limit = 100) {
  const messages = await db.all(`
    SELECT 
      m.id, m.driver_id, m.driver_name, m.message, m.message_type, m.created_at,
      GROUP_CONCAT(r.reaction || ':' || r.driver_id) as reactions
    FROM driver_chat_messages m
    LEFT JOIN chat_reactions r ON m.id = r.message_id
    GROUP BY m.id
    ORDER BY m.created_at DESC
    LIMIT ?
  `, [limit]);

  // Parse reactions
  return messages.map(msg => ({
    ...msg,
    reactions: msg.reactions ? parseReactions(msg.reactions) : {}
  })).reverse();
}

// Parse reactions from database format
function parseReactions(reactionsString) {
  if (!reactionsString) return {};
  
  const reactions = {};
  const items = reactionsString.split(',');
  
  items.forEach(item => {
    const [reaction, driverId] = item.split(':');
    if (!reactions[reaction]) {
      reactions[reaction] = [];
    }
    reactions[reaction].push(parseInt(driverId));
  });
  
  return reactions;
}

// Add reaction to message
export async function addReaction(reactionData) {
  const { messageId, driverId, reaction } = reactionData;
  
  try {
    await db.run(
      `INSERT INTO chat_reactions (message_id, driver_id, reaction)
       VALUES (?, ?, ?)`,
      [messageId, driverId, reaction]
    );

    return {
      success: true,
      message: 'Reaction added successfully'
    };
  } catch (error) {
    // If already exists, remove it (toggle)
    if (error.message.includes('UNIQUE constraint')) {
      await db.run(
        `DELETE FROM chat_reactions 
         WHERE message_id = ? AND driver_id = ? AND reaction = ?`,
        [messageId, driverId, reaction]
      );
      return {
        success: true,
        message: 'Reaction removed successfully'
      };
    }
    throw error;
  }
}

// Delete chat message (admin only)
export async function deleteChatMessage(messageId) {
  await db.run(`DELETE FROM driver_chat_messages WHERE id = ?`, [messageId]);
  await db.run(`DELETE FROM chat_reactions WHERE message_id = ?`, [messageId]);
  
  return {
    success: true,
    message: 'Message deleted successfully'
  };
}

// ==================== Admin Notifications Functions ====================

// Create admin notification
export async function createAdminNotification(notificationData) {
  const { type, title, message, driverId, driverName, rideId, customerName } = notificationData;
  
  const result = await db.run(
    `INSERT INTO admin_notifications (type, title, message, driver_id, driver_name, ride_id, customer_name)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [type, title, message, driverId, driverName, rideId, customerName]
  );

  return {
    success: true,
    notificationId: result.lastID,
    message: 'Notification created successfully'
  };
}

// Get all admin notifications
export async function getAdminNotifications(limit = 50, unreadOnly = false) {
  let query = `
    SELECT * FROM admin_notifications
    ${unreadOnly ? 'WHERE is_read = 0' : ''}
    ORDER BY created_at DESC
    LIMIT ?
  `;

  const notifications = await db.all(query, [limit]);
  return notifications;
}

// Get unread notification count
export async function getUnreadNotificationCount() {
  const result = await db.get(
    `SELECT COUNT(*) as count FROM admin_notifications WHERE is_read = 0`
  );
  return result.count;
}

// Mark notification as read
export async function markNotificationAsRead(notificationId) {
  await db.run(
    `UPDATE admin_notifications SET is_read = 1 WHERE id = ?`,
    [notificationId]
  );

  return {
    success: true,
    message: 'Notification marked as read'
  };
}

// Mark all notifications as read
export async function markAllNotificationsAsRead() {
  await db.run(`UPDATE admin_notifications SET is_read = 1`);

  return {
    success: true,
    message: 'All notifications marked as read'
  };
}

// Delete notification
export async function deleteNotification(notificationId) {
  await db.run(`DELETE FROM admin_notifications WHERE id = ?`, [notificationId]);

  return {
    success: true,
    message: 'Notification deleted successfully'
  };
}

// ==================== Driver Activation Functions ====================

// Verify activation code
export async function verifyActivationCode(email, code) {
  try {
    const user = await db.get(
      `SELECT id, name, email, activation_code, activation_code_expires, is_activated, user_type 
       FROM users 
       WHERE email = ? AND user_type = 'driver'`,
      [email]
    );

    if (!user) {
      return {
        success: false,
        message: 'Driver not found'
      };
    }

    if (user.is_activated === 1) {
      return {
        success: false,
        message: 'Driver account already activated'
      };
    }

    if (user.activation_code !== code) {
      return {
        success: false,
        message: 'Invalid activation code'
      };
    }

    // Check if code expired
    const expiresAt = new Date(user.activation_code_expires);
    if (expiresAt < new Date()) {
      return {
        success: false,
        message: 'Activation code has expired'
      };
    }

    return {
      success: true,
      userId: user.id,
      message: 'Activation code verified'
    };
  } catch (error) {
    console.error('Verify activation code error:', error);
    throw error;
  }
}

// Activate driver and set password
export async function activateDriver(email, code, newPassword) {
  try {
    // First verify the code
    const verification = await verifyActivationCode(email, code);
    
    if (!verification.success) {
      return verification;
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user: set new password, mark as activated, clear activation code
    await db.run(
      `UPDATE users 
       SET password = ?, is_activated = 1, activation_code = NULL, activation_code_expires = NULL
       WHERE id = ?`,
      [hashedPassword, verification.userId]
    );

    return {
      success: true,
      message: 'Driver account activated successfully'
    };
  } catch (error) {
    console.error('Activate driver error:', error);
    return {
      success: false,
      message: 'Failed to activate driver account'
    };
  }
}

// ==================== Driver Issues & Activity Functions ====================

// Report driver issue
export async function reportDriverIssue(issueData) {
  try {
    const { driverId, driverName, issueType, severity, title, description, location, latitude, longitude } = issueData;
    
    const result = await db.run(
      `INSERT INTO driver_issues (driver_id, driver_name, issue_type, severity, title, description, location, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [driverId, driverName, issueType, severity, title, description, location, latitude, longitude]
    );

    // Create admin notification
    await createAdminNotification({
      type: severity === 'critical' ? 'sos' : 'issue',
      title: `${severity.toUpperCase()}: ${title}`,
      message: `Driver ${driverName} reported: ${description}`,
      driverId,
      driverName
    });

    // Log activity
    await logDriverActivity({
      driverId,
      driverName,
      activityType: 'issue_report',
      details: `Reported ${issueType}: ${title}`,
      location,
      latitude,
      longitude
    });

    return {
      success: true,
      issueId: result.lastID,
      message: 'Issue reported successfully'
    };
  } catch (error) {
    console.error('Report issue error:', error);
    return {
      success: false,
      message: 'Failed to report issue'
    };
  }
}

// Get all driver issues
export async function getDriverIssues(filters = {}) {
  try {
    let query = 'SELECT * FROM driver_issues WHERE 1=1';
    const params = [];

    if (filters.driverId) {
      query += ' AND driver_id = ?';
      params.push(filters.driverId);
    }

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.severity) {
      query += ' AND severity = ?';
      params.push(filters.severity);
    }

    query += ' ORDER BY created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
    }

    const issues = await db.all(query, params);
    return {
      success: true,
      issues
    };
  } catch (error) {
    console.error('Get issues error:', error);
    return {
      success: false,
      issues: []
    };
  }
}

// Update issue status
export async function updateIssueStatus(issueId, status, adminResponse, adminId) {
  try {
    const updates = ['status = ?'];
    const params = [status];

    if (adminResponse) {
      updates.push('admin_response = ?');
      params.push(adminResponse);
    }

    if (adminId) {
      updates.push('admin_id = ?');
      params.push(adminId);
    }

    if (status === 'resolved' || status === 'closed') {
      updates.push('resolved_at = ?');
      params.push(new Date().toISOString());
    }

    params.push(issueId);

    await db.run(
      `UPDATE driver_issues SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return {
      success: true,
      message: 'Issue updated successfully'
    };
  } catch (error) {
    console.error('Update issue error:', error);
    return {
      success: false,
      message: 'Failed to update issue'
    };
  }
}

// Log driver activity
export async function logDriverActivity(activityData) {
  try {
    const { driverId, driverName, activityType, details, location, latitude, longitude } = activityData;
    
    await db.run(
      `INSERT INTO driver_activity_log (driver_id, driver_name, activity_type, details, location, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [driverId, driverName, activityType, details, location, latitude, longitude]
    );

    return {
      success: true,
      message: 'Activity logged'
    };
  } catch (error) {
    console.error('Log activity error:', error);
    return {
      success: false,
      message: 'Failed to log activity'
    };
  }
}

// Get driver activity log
export async function getDriverActivity(driverId, limit = 50) {
  try {
    const activities = await db.all(
      `SELECT * FROM driver_activity_log 
       WHERE driver_id = ? 
       ORDER BY created_at DESC 
       LIMIT ?`,
      [driverId, limit]
    );

    return {
      success: true,
      activities
    };
  } catch (error) {
    console.error('Get activity error:', error);
    return {
      success: false,
      activities: []
    };
  }
}

// Get all drivers activity (for admin)
export async function getAllDriversActivity(limit = 100) {
  try {
    const activities = await db.all(
      `SELECT * FROM driver_activity_log 
       ORDER BY created_at DESC 
       LIMIT ?`,
      [limit]
    );

    return {
      success: true,
      activities
    };
  } catch (error) {
    console.error('Get all activity error:', error);
    return {
      success: false,
      activities: []
    };
  }
}

// Send message from admin to driver
export async function sendAdminDriverMessage(messageData) {
  try {
    const { senderId, senderType, receiverId, receiverType, message } = messageData;
    
    const result = await db.run(
      `INSERT INTO admin_driver_messages (sender_id, sender_type, receiver_id, receiver_type, message)
       VALUES (?, ?, ?, ?, ?)`,
      [senderId, senderType, receiverId, receiverType, message]
    );

    return {
      success: true,
      messageId: result.lastID,
      message: 'Message sent successfully'
    };
  } catch (error) {
    console.error('Send message error:', error);
    return {
      success: false,
      message: 'Failed to send message'
    };
  }
}

// Get messages between admin and driver
export async function getAdminDriverMessages(adminId, driverId, limit = 50) {
  try {
    const messages = await db.all(
      `SELECT * FROM admin_driver_messages 
       WHERE (sender_id = ? AND receiver_id = ?) 
          OR (sender_id = ? AND receiver_id = ?)
       ORDER BY created_at ASC 
       LIMIT ?`,
      [adminId, driverId, driverId, adminId, limit]
    );

    return {
      success: true,
      messages
    };
  } catch (error) {
    console.error('Get messages error:', error);
    return {
      success: false,
      messages: []
    };
  }
}

// Mark message as read
export async function markMessageAsRead(messageId) {
  try {
    await db.run(
      `UPDATE admin_driver_messages SET is_read = 1 WHERE id = ?`,
      [messageId]
    );

    return {
      success: true,
      message: 'Message marked as read'
    };
  } catch (error) {
    console.error('Mark message read error:', error);
    return {
      success: false,
      message: 'Failed to mark message as read'
    };
  }
}

// Resend activation code
export async function resendActivationCode(email) {
  try {
    const user = await db.get(
      `SELECT id, is_activated FROM users WHERE email = ? AND user_type = 'driver'`,
      [email]
    );

    if (!user) {
      return {
        success: false,
        message: 'Driver not found'
      };
    }

    if (user.is_activated === 1) {
      return {
        success: false,
        message: 'Driver account already activated'
      };
    }

    // Generate new code
    const newCode = generateActivationCode();
    const newExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    // Update code
    await db.run(
      `UPDATE users 
       SET activation_code = ?, activation_code_expires = ?
       WHERE id = ?`,
      [newCode, newExpires, user.id]
    );

    return {
      success: true,
      userId: user.id,
      activationCode: newCode,
      message: 'New activation code generated'
    };
  } catch (error) {
    console.error('Resend activation code error:', error);
    return {
      success: false,
      message: 'Failed to resend activation code'
    };
  }
}
