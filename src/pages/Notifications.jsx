import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { 
  Bell,
  CheckCircle, 
  AlertCircle,
  MapPin,
  Phone,
  XCircle,
  UserCheck,
  Eye,
  Clock,
  Activity,
  Trash2,
  RefreshCw,
  Filter,
  Calendar,
  Car
} from 'lucide-react';

function Notifications() {
  const navigate = useNavigate();

  // CRITICAL: Block non-admin users immediately
  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    if (userRole !== 'admin') {
      console.log('🚫 Access Denied: Notifications is admin-only. Redirecting...');
      if (userRole === 'driver') {
        navigate('/driver-portal', { replace: true });
      } else if (userRole === 'customer') {
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }
  }, [navigate]);

  const [notifications, setNotifications] = useState([]);
  const [filterType, setFilterType] = useState('all'); // all, dropoff, driver_available, ride_request
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications from database
  const fetchNotifications = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/notifications?limit=100');
      const data = await response.json();
      
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/notifications/unread-count');
      const data = await response.json();
      
      if (data.success) {
        setUnreadCount(data.count);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, []);

  // Listen for real-time notifications via Socket.IO
  useEffect(() => {
    const socket = io('http://localhost:5000');

    socket.on('driverDropoffNotification', () => {
      // Refresh notifications when new one arrives
      fetchNotifications();
      fetchUnreadCount();
    });

    return () => socket.disconnect();
  }, []);

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    if (filterType === 'dropoff') return notification.type === 'dropoff';
    if (filterType === 'driver_available') return notification.type === 'driver_available';
    if (filterType === 'ride_request') return notification.type === 'ride_request';
    return true;
  });

  // Sort notifications
  const sortedNotifications = [...filteredNotifications].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at);
    if (sortBy === 'oldest') return new Date(a.created_at) - new Date(b.created_at);
    return 0;
  });

  const dismissNotification = async (notificationId) => {
    try {
      await fetch(`http://localhost:5000/api/notifications/${notificationId}`, {
        method: 'DELETE'
      });
      fetchNotifications();
      fetchUnreadCount();
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const dismissAll = async () => {
    if (window.confirm('Are you sure you want to dismiss all notifications?')) {
      try {
        // Delete all notifications one by one
        for (const notification of notifications) {
          await fetch(`http://localhost:5000/api/notifications/${notification.id}`, {
            method: 'DELETE'
          });
        }
        fetchNotifications();
        fetchUnreadCount();
      } catch (error) {
        console.error('Error deleting notifications:', error);
      }
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await fetch(`http://localhost:5000/api/notifications/${notificationId}/read`, {
        method: 'PUT'
      });
      fetchNotifications();
      fetchUnreadCount();
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch('http://localhost:5000/api/notifications/read-all', {
        method: 'PUT'
      });
      fetchNotifications();
      fetchUnreadCount();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const getNotificationIcon = (type) => {
    switch(type) {
      case 'dropoff': return <CheckCircle size={28} color="#48bb78" />;
      case 'driver_available': return <Car size={28} color="#4299e1" />;
      case 'ride_request': return <MapPin size={28} color="#f6ad55" />;
      default: return <Bell size={28} color="#667eea" />;
    }
  };

  return (
    <div className="notifications-page">
      {/* Header */}
      <div className="notifications-page-header">
        <div className="header-content">
          <div className="header-title">
            <Bell size={32} />
            <div>
              <h1>Admin Notifications</h1>
              <p>Drop-off completions, driver updates, and system alerts</p>
            </div>
          </div>
          {unreadCount > 0 && (
            <div className="unread-badge">
              {unreadCount} Unread
            </div>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="notifications-controls">
        <div className="controls-left">
          <div className="filter-control">
            <Filter size={18} />
            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select-notif"
            >
              <option value="all">All Notifications ({notifications.length})</option>
              <option value="dropoff">Drop-offs ({notifications.filter(n => n.type === 'dropoff').length})</option>
              <option value="driver_available">Driver Available ({notifications.filter(n => n.type === 'driver_available').length})</option>
              <option value="ride_request">Ride Requests ({notifications.filter(n => n.type === 'ride_request').length})</option>
            </select>
          </div>

          <div className="sort-control">
            <Clock size={18} />
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select-notif"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        <div className="controls-right">
          {unreadCount > 0 && (
            <button className="btn-refresh" onClick={markAllAsRead}>
              <CheckCircle size={18} />
              Mark All Read
            </button>
          )}
          <button className="btn-refresh" onClick={() => { fetchNotifications(); fetchUnreadCount(); }}>
            <RefreshCw size={18} />
            Refresh
          </button>
          {notifications.length > 0 && (
            <button className="btn-dismiss-all-notif" onClick={dismissAll}>
              <Trash2 size={18} />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="notifications-container">
        {sortedNotifications.length === 0 ? (
          <div className="no-notifications">
            <Bell size={60} />
            <h2>No Notifications</h2>
            <p>No notifications yet. New notifications will appear here when drivers complete drop-offs or system events occur.</p>
            <Link to="/dashboard" className="btn-back-dashboard">
              <Activity size={18} />
              Go to Dashboard
            </Link>
          </div>
        ) : (
          <div className="notifications-list">
            {sortedNotifications.map(notification => (
              <div 
                key={notification.id} 
                className={`notification-item ${notification.is_read ? 'read' : 'unread'}`}
                onClick={() => !notification.is_read && markAsRead(notification.id)}
              >
                <div className="notification-item-header">
                  <div className="notification-driver-info">
                    <div className="driver-avatar-large">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="driver-details">
                      <h3>{notification.title}</h3>
                      <p style={{ margin: '0.5rem 0', color: '#4a5568' }}>{notification.message}</p>
                      {notification.driver_name && (
                        <div className="driver-meta">
                          <span>
                            <Car size={12} />
                            Driver: {notification.driver_name}
                          </span>
                          {notification.customer_name && (
                            <span>
                              <UserCheck size={12} />
                              Customer: {notification.customer_name}
                            </span>
                          )}
                          {notification.ride_id && (
                            <span>
                              <MapPin size={12} />
                              Ride #{notification.ride_id}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <button 
                    className="btn-dismiss-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      dismissNotification(notification.id);
                    }}
                    title="Dismiss"
                  >
                    <XCircle size={20} />
                  </button>
                </div>

                <div className="notification-item-body">
                  <div className="status-section">
                    <div className={`status-badge-${notification.type}`} style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      background: notification.type === 'dropoff' ? '#c6f6d5' : '#bee3f8',
                      color: notification.type === 'dropoff' ? '#22543d' : '#2c5282',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontWeight: '600'
                    }}>
                      {notification.type === 'dropoff' && <><CheckCircle size={16} /> Drop-off Completed</>}
                      {notification.type === 'driver_available' && <><Car size={16} /> Driver Available</>}
                      {notification.type === 'ride_request' && <><MapPin size={16} /> Ride Request</>}
                      {notification.type === 'system' && <><Bell size={16} /> System Alert</>}
                    </div>
                    <div className="timestamp">
                      <Calendar size={12} />
                      {new Date(notification.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="notification-item-actions">
                  {notification.ride_id && (
                    <Link 
                      to={`/dashboard?tab=requests&ride=${notification.ride_id}`} 
                      className="btn-action-primary"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Eye size={16} />
                      View Ride
                    </Link>
                  )}
                  {!notification.is_read && (
                    <button 
                      className="btn-action-secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        markAsRead(notification.id);
                      }}
                    >
                      <CheckCircle size={16} />
                      Mark as Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;
