import { useState, useEffect } from 'react';
import { useDrivers } from '../context/DriverContext';
import { useRides } from '../context/RideContext';
import { Link, useNavigate } from 'react-router-dom';
import PaymentModal from '../components/PaymentModal';
import { io } from 'socket.io-client';
import { 
  Users, 
  Car, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Phone,
  Navigation,
  Activity,
  TrendingUp,
  UserCheck,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  ExternalLink,
  Lock,
  LogOut,
  MessageCircle,
  Send,
  Database,
  DollarSign
} from 'lucide-react';

function Dashboard() {
  const navigate = useNavigate();

  // CRITICAL: Block non-admin users immediately
  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    if (userRole !== 'admin') {
      console.log('🚫 Access Denied: Dashboard is admin-only. Redirecting...');
      if (userRole === 'driver') {
        navigate('/driver-portal', { replace: true });
      } else if (userRole === 'customer') {
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }
  }, [navigate]);

  // Get drivers from context
  const { drivers, updateDriver, deleteDriver, toggleDriverStatus } = useDrivers();
  
  // Get rides from context
  const { 
    rideRequests, 
    assignDriverToRide, 
    scheduleDriverNearbyNotification, 
    completeRide, 
    confirmPayment, 
    cancelRide,
    getRidesCompletedToday,
    getEarningsToday
  } = useRides();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedRideForPayment, setSelectedRideForPayment] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(true);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [announcement, setAnnouncement] = useState({ subject: '', message: '' });
  const [dropoffNotifications, setDropoffNotifications] = useState([]);

  // Statistics
  const ridesCompletedToday = getRidesCompletedToday();
  const earningsToday = getEarningsToday();
  
  const stats = {
    totalDrivers: drivers.length,
    availableDrivers: drivers.filter(d => d.status === 'available').length,
    busyDrivers: drivers.filter(d => d.status === 'busy').length,
    pendingRequests: rideRequests.filter(r => r.status === 'pending').length,
    ridesCompletedToday: ridesCompletedToday.length,
    earningsToday: earningsToday
  };

  // Listen for driver drop-off notifications via Socket.IO
  useEffect(() => {
    const socket = io('http://localhost:5000');

    socket.on('driverDropoffNotification', (notification) => {
      console.log('📢 Drop-off notification received:', notification);
      
      // Add to notifications list
      setDropoffNotifications(prev => [{
        ...notification,
        id: Date.now(),
        read: false
      }, ...prev].slice(0, 10)); // Keep last 10 notifications

      // Show browser notification if supported
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Driver Drop-off Complete', {
          body: notification.message,
          icon: '/favicon.ico'
        });
      }

      // Show toast notification (less intrusive than alert)
      console.log(`✅ ${notification.message} - Check Notifications page for details`);
    });

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => socket.disconnect();
  }, []);

  // Monitor driver status changes for notifications
  useEffect(() => {
    const availableDrivers = drivers.filter(d => d.status === 'available');
    const newNotifications = availableDrivers.map(driver => {
      const assignedRide = rideRequests.find(r => r.assignedDriverId === driver.id && r.status !== 'completed');
      return {
        id: driver.id,
        driverName: driver.name,
        driverPhone: driver.phone,
        location: driver.location,
        hasActiveRide: !!assignedRide,
        rideInfo: assignedRide,
        timestamp: new Date().toISOString()
      };
    });
    setNotifications(newNotifications);
  }, [drivers, rideRequests]);

  const dismissNotification = (driverId) => {
    setNotifications(prev => prev.filter(n => n.id !== driverId));
  };

  const handleAssignDriver = async (requestId, driverId) => {
    const driver = drivers.find(d => d.id === driverId);
    const vehicleInfo = `${driver.vehicleBrand} (${driver.licensePlate})`;
    const ride = rideRequests.find(r => r.id === requestId);
    
    // Assign driver with vehicle info
    assignDriverToRide(requestId, driverId, driver.name, vehicleInfo);
    updateDriver(driverId, { status: 'busy' });
    
    // Send immediate SMS notification to customer
    const { sendDriverAssignedNotification } = await import('../utils/smsService');
    const customerPhone = ride.customer_phone || ride.phone;
    await sendDriverAssignedNotification(customerPhone, driver.name, vehicleInfo);
    
    // Schedule "driver nearby" SMS notification for 5 minutes later
    scheduleDriverNearbyNotification(requestId);
    
    alert(`Driver ${driver.name} assigned successfully! SMS sent to customer. "Driver nearby" notification will be sent in 5 minutes.`);
  };

  const handleCompleteRide = (requestId) => {
    const ride = rideRequests.find(r => r.id === requestId);
    setSelectedRideForPayment(ride);
    setShowPaymentModal(true);
  };

  const handlePaymentConfirm = async (paymentData) => {
    if (!selectedRideForPayment) return;

    // Complete the ride
    completeRide(selectedRideForPayment.id);
    
    // Confirm payment
    confirmPayment(selectedRideForPayment.id, paymentData.amount, paymentData.method);
    
    // Set the driver back to available and update ride counts
    if (selectedRideForPayment.assignedDriverId) {
      const driver = drivers.find(d => d.id === selectedRideForPayment.assignedDriverId);
      updateDriver(selectedRideForPayment.assignedDriverId, { 
        status: 'available',
        completedRides: (driver?.completedRides || 0) + 1,
        totalRides: (driver?.totalRides || 0) + 1
      });
    }
    
    // Send payment confirmation SMS to customer
    const { sendPaymentConfirmationNotification } = await import('../utils/smsService');
    const customerPhone = selectedRideForPayment.customer_phone || selectedRideForPayment.phone;
    await sendPaymentConfirmationNotification(customerPhone, paymentData.amount, paymentData.method);
    
    alert(`Ride completed! ${paymentData.amount} RWF received via ${paymentData.method}. SMS sent to client with rating link.`);
    setSelectedRideForPayment(null);
  };

  const handleCancelRequest = (requestId) => {
    // Find the ride request to check if a driver was assigned
    const cancelledRide = rideRequests.find(r => r.id === requestId);
    
    // Cancel the ride
    cancelRide(requestId);
    
    // If a driver was assigned, set them back to available
    if (cancelledRide && cancelledRide.assignedDriverId) {
      updateDriver(cancelledRide.assignedDriverId, { status: 'available' });
    }
    
    alert('Ride request cancelled!');
  };

  const handleToggleDriverStatus = (driverId) => {
    toggleDriverStatus(driverId);
  };

  const handleDeleteDriver = (driverId) => {
    if (window.confirm('Are you sure you want to remove this driver? This will permanently delete them from the database.')) {
      deleteDriver(driverId);
      alert('Driver removed successfully from the database!');
    }
  };

  const filteredDrivers = drivers.filter(driver => {
    const matchesSearch = driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         driver.phone.includes(searchTerm);
    const matchesFilter = filterStatus === 'all' || driver.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'available': return '#48bb78';
      case 'busy': return '#f6ad55';
      case 'offline': return '#fc8181';
      case 'pending': return '#4299e1';
      case 'assigned': return '#9f7aea';
      default: return '#a0aec0';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'available': return <CheckCircle size={18} />;
      case 'busy': return <Clock size={18} />;
      case 'offline': return <XCircle size={18} />;
      case 'pending': return <AlertCircle size={18} />;
      case 'assigned': return <UserCheck size={18} />;
      default: return <Activity size={18} />;
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('userRole');
      localStorage.removeItem('userEmail');
      alert('Logged out successfully!');
      navigate('/login');
    }
  };

  const handleSendAnnouncement = async () => {
    if (!announcement.subject || !announcement.message) {
      alert('Please fill in both subject and message!');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/admin/announcement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(announcement)
      });

      const data = await response.json();

      if (data.success) {
        alert(`Announcement sent to ${drivers.length} drivers!`);
        setShowAnnouncementModal(false);
        setAnnouncement({ subject: '', message: '' });
      } else {
        alert('Failed to send announcement: ' + data.message);
      }
    } catch (error) {
      console.error('Error sending announcement:', error);
      alert('Error sending announcement. Please try again.');
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <h1>Driver Management Dashboard</h1>
          <p>Monitor and control all driver activities in real-time</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/drivers" className="btn btn-secondary" style={{ background: 'white', color: '#667eea' }}>
            <Users size={20} />
            Manage Drivers
          </Link>
          <Link to="/database-manager" className="btn btn-secondary" style={{ background: 'white', color: '#9f7aea', border: '2px solid #9f7aea' }}>
            <Database size={20} />
            Database Manager
          </Link>
          <button className="btn btn-primary" onClick={() => setShowAnnouncementModal(true)} style={{ background: '#48bb78' }}>
            <Send size={20} />
            Send Announcement
          </button>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            <RefreshCw size={20} />
            Refresh Data
          </button>
          <button className="btn btn-secondary" onClick={handleLogout} style={{ background: '#fc8181', color: 'white', border: 'none' }}>
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <Link to="/drivers" style={{ textDecoration: 'none' }}>
          <div className="stat-card-dashboard">
            <div className="stat-icon" style={{ background: '#667eea' }}>
              <Users size={30} />
            </div>
            <div className="stat-info">
              <h3>{stats.totalDrivers}</h3>
              <p>Total Drivers</p>
            </div>
          </div>
        </Link>

        <div className="stat-card-dashboard">
          <div className="stat-icon" style={{ background: '#48bb78' }}>
            <CheckCircle size={30} />
          </div>
          <div className="stat-info">
            <h3>{stats.availableDrivers}</h3>
            <p>Available Drivers</p>
          </div>
        </div>

        <div className="stat-card-dashboard">
          <div className="stat-icon" style={{ background: '#f6ad55' }}>
            <Car size={30} />
          </div>
          <div className="stat-info">
            <h3>{stats.busyDrivers}</h3>
            <p>Busy Drivers</p>
          </div>
        </div>

        <div className="stat-card-dashboard">
          <div className="stat-icon" style={{ background: '#4299e1' }}>
            <AlertCircle size={30} />
          </div>
          <div className="stat-info">
            <h3>{stats.pendingRequests}</h3>
            <p>Pending Requests</p>
          </div>
        </div>

        <div className="stat-card-dashboard">
          <div className="stat-icon" style={{ background: '#10b981' }}>
            <CheckCircle size={30} />
          </div>
          <div className="stat-info">
            <h3>{stats.ridesCompletedToday}</h3>
            <p>Rides Completed Today</p>
          </div>
        </div>

        <div className="stat-card-dashboard">
          <div className="stat-icon" style={{ background: '#8b5cf6' }}>
            <DollarSign size={30} />
          </div>
          <div className="stat-info">
            <h3>{stats.earningsToday.toLocaleString()} RWF</h3>
            <p>Earnings Today</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="dashboard-tabs">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Activity size={20} />
          Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'drivers' ? 'active' : ''}`}
          onClick={() => setActiveTab('drivers')}
        >
          <Users size={20} />
          Drivers
        </button>
        <button 
          className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          <MapPin size={20} />
          Ride Requests
        </button>
      </div>

      {/* Driver Availability Notifications */}
      {showNotifications && notifications.length > 0 && (
        <div className="notifications-section">
          <div className="notifications-header">
            <h2>
              <Activity size={20} />
              Driver Availability Alerts
            </h2>
            <button 
              className="btn-dismiss-all"
              onClick={() => setShowNotifications(false)}
            >
              Dismiss All
            </button>
          </div>
          <div className="notifications-grid">
            {notifications.map(notification => (
              <div key={notification.id} className="notification-card">
                <div className="notification-header">
                  <div className="notification-driver">
                    <div className="driver-avatar-notification">
                      <CheckCircle size={24} />
                    </div>
                    <div>
                      <h3>{notification.driverName}</h3>
                      <div className="notification-meta">
                        <Phone size={12} />
                        {notification.driverPhone}
                      </div>
                    </div>
                  </div>
                  <button 
                    className="btn-dismiss"
                    onClick={() => dismissNotification(notification.id)}
                    title="Dismiss"
                  >
                    <XCircle size={18} />
                  </button>
                </div>
                
                <div className="notification-body">
                  <div className="notification-status">
                    <div className="status-indicator-green">
                      <CheckCircle size={16} />
                      Available
                    </div>
                    <div className="notification-location">
                      <MapPin size={14} />
                      {notification.location}
                    </div>
                  </div>
                  
                  {notification.hasActiveRide ? (
                    <div className="notification-ride-info">
                      <div className="ride-status-badge warning">
                        <AlertCircle size={14} />
                        Has Active Ride
                      </div>
                      <div className="ride-details-mini">
                        <div className="ride-route-mini">
                          <MapPin size={12} />
                          <span>{notification.rideInfo.pickup} → {notification.rideInfo.destination}</span>
                        </div>
                        <div className="ride-status-mini">
                          Status: <strong>{notification.rideInfo.status}</strong>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="notification-ride-info">
                      <div className="ride-status-badge success">
                        <CheckCircle size={14} />
                        No Active Rides - Ready for Assignment
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="notification-actions">
                  {!notification.hasActiveRide && stats.pendingRequests > 0 && (
                    <button 
                      className="btn-assign-ride"
                      onClick={() => setActiveTab('requests')}
                    >
                      <UserCheck size={16} />
                      Assign Ride
                    </button>
                  )}
                  <button 
                    className="btn-view-driver"
                    onClick={() => setActiveTab('drivers')}
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="dashboard-content">
          <div className="content-grid">
            {/* Recent Ride Requests */}
            <div className="dashboard-card">
              <div className="card-header">
                <h2>Recent Ride Requests</h2>
                <span className="badge">{rideRequests.length} Active</span>
              </div>
              <div className="requests-list">
                {rideRequests.slice(0, 3).map(request => (
                  <div key={request.id} className="request-item">
                    <div className="request-info">
                      <div className="request-customer">
                        <strong>{request.customer_name}</strong>
                        <span className="request-time">{new Date(request.request_time).toLocaleString()}</span>
                      </div>
                      <div className="request-route">
                        <MapPin size={14} />
                        <span>{request.pickup_location} → {request.destination}</span>
                      </div>
                    </div>
                    <div className="request-status">
                      <span 
                        className="status-badge" 
                        style={{ background: getStatusColor(request.status) }}
                      >
                        {getStatusIcon(request.status)}
                        {request.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Drivers */}
            <div className="dashboard-card">
              <div className="card-header">
                <h2>Active Drivers</h2>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <span className="badge">{stats.availableDrivers + stats.busyDrivers} Online</span>
                  <Link to="/drivers" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#667eea', textDecoration: 'none', fontSize: '0.9rem' }}>
                    View All <ExternalLink size={14} />
                  </Link>
                </div>
              </div>
              <div className="drivers-list">
                {drivers.filter(d => d.status !== 'offline').slice(0, 3).map(driver => (
                  <div key={driver.id} className="driver-item">
                    <div className="driver-avatar">
                      <Users size={24} />
                    </div>
                    <div className="driver-info">
                      <strong>{driver.name}</strong>
                      <span className="driver-location">
                        <MapPin size={12} />
                        {driver.location}
                      </span>
                    </div>
                    <div 
                      className="status-badge" 
                      style={{ background: getStatusColor(driver.status) }}
                    >
                      {driver.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drivers Tab */}
      {activeTab === 'drivers' && (
        <div className="dashboard-content">
          {/* Search and Filter */}
          <div className="controls-bar">
            <div className="search-box">
              <Search size={20} />
              <input
                type="text"
                placeholder="Search drivers by name or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <Filter size={20} />
              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </select>
            </div>
          </div>

          {/* Drivers Table */}
          <div className="dashboard-card">
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Driver</th>
                    <th>Contact</th>
                    <th>Vehicle</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Rating</th>
                    <th>Total Rides</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDrivers.map(driver => (
                    <tr key={driver.id}>
                      <td>
                        <div className="table-driver">
                          <div className="driver-avatar-small">
                            <Users size={20} />
                          </div>
                          <strong>{driver.name}</strong>
                        </div>
                      </td>
                      <td>
                        <div className="contact-info">
                          <Phone size={14} />
                          {driver.phone}
                        </div>
                      </td>
                      <td>
                        <div className="vehicle-info">
                          <Car size={14} />
                          <div>
                            <div>{driver.vehicleType}</div>
                            <small>{driver.licensePlate}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="location-info">
                          <MapPin size={14} />
                          {driver.location}
                        </div>
                      </td>
                      <td>
                        <div 
                          className="status-badge-table"
                          style={{ background: getStatusColor(driver.status) }}
                        >
                          {getStatusIcon(driver.status)}
                          {driver.status}
                        </div>
                      </td>
                      <td>
                        <div className="rating">
                          ⭐ {driver.rating}
                        </div>
                      </td>
                      <td>{driver.totalRides}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="action-btn view"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            className="action-btn edit"
                            title="Edit Driver"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            className="action-btn toggle"
                            title="Toggle Status"
                            onClick={() => handleToggleDriverStatus(driver.id)}
                          >
                            <Activity size={16} />
                          </button>
                          <button 
                            className="action-btn delete"
                            title="Remove Driver"
                            onClick={() => handleDeleteDriver(driver.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Ride Requests Tab */}
      {activeTab === 'requests' && (
        <div className="dashboard-content">
          <div className="dashboard-card">
            <div className="card-header">
              <h2>All Ride Requests</h2>
              <span className="badge">{rideRequests.length} Total</span>
            </div>
            
            <div className="requests-grid">
              {rideRequests.map(request => (
                <div key={request.id} className="request-card">
                  <div className="request-card-header">
                    <div className="request-customer-info">
                      <h3>{request.customerName}</h3>
                      <div className="customer-phone">
                        <Phone size={14} />
                        {request.phone}
                      </div>
                    </div>
                    <div 
                      className="status-badge-large"
                      style={{ background: getStatusColor(request.status) }}
                    >
                      {getStatusIcon(request.status)}
                      {request.status}
                    </div>
                  </div>

                  <div className="request-route-info">
                    <div className="route-point">
                      <div className="route-icon pickup">
                        <MapPin size={16} />
                      </div>
                      <div>
                        <small>Pickup Location</small>
                        <strong>{request.pickup}</strong>
                      </div>
                    </div>
                    <div className="route-line"></div>
                    <div className="route-point">
                      <div className="route-icon destination">
                        <Navigation size={16} />
                      </div>
                      <div>
                        <small>Destination</small>
                        <strong>{request.destination}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="request-meta">
                    <span className="request-time-badge">
                      <Clock size={14} />
                      {request.time}
                    </span>
                    {request.assignedDriver && (
                      <span className="assigned-driver">
                        <UserCheck size={14} />
                        {request.assignedDriver}
                      </span>
                    )}
                  </div>

                  <div className="request-actions">
                    {request.status === 'pending' ? (
                      <>
                        <select 
                          className="driver-select"
                          onChange={(e) => {
                            if (e.target.value) {
                              handleAssignDriver(request.id, parseInt(e.target.value));
                            }
                          }}
                        >
                          <option value="">Assign Driver...</option>
                          {drivers
                            .filter(d => d.status === 'available')
                            .map(driver => (
                              <option key={driver.id} value={driver.id}>
                                {driver.name} - {driver.location}
                              </option>
                            ))
                          }
                        </select>
                        <button 
                          className="btn-cancel"
                          onClick={() => handleCancelRequest(request.id)}
                        >
                          <XCircle size={16} />
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button 
                        className="btn-complete"
                        onClick={() => handleCompleteRide(request.id)}
                      >
                        <CheckCircle size={16} />
                        Mark as Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedRideForPayment(null);
        }}
        onConfirm={handlePaymentConfirm}
        defaultAmount={selectedRideForPayment?.fare || 5000}
        fareBreakdown={selectedRideForPayment?.fareBreakdown || null}
      />

      {/* Announcement Modal */}
      {showAnnouncementModal && (
        <div className="modal-overlay" onClick={() => setShowAnnouncementModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                <Send size={24} />
                Send Announcement to All Drivers
              </h2>
              <button onClick={() => setShowAnnouncementModal(false)} className="modal-close">×</button>
            </div>

            <div className="modal-body" style={{ padding: '1.5rem' }}>
              <div style={{ 
                background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                border: '1px solid #667eea30'
              }}>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#4a5568', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MessageCircle size={18} color="#667eea" />
                  This will send an email to all {drivers.length} drivers and post in the driver community chat.
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="announcement-subject">
                  <strong>Subject</strong>
                </label>
                <input
                  type="text"
                  id="announcement-subject"
                  value={announcement.subject}
                  onChange={(e) => setAnnouncement({ ...announcement, subject: e.target.value })}
                  placeholder="e.g., Important Update for All Drivers"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    marginTop: '0.5rem'
                  }}
                  required
                />
              </div>

              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label htmlFor="announcement-message">
                  <strong>Message</strong>
                </label>
                <textarea
                  id="announcement-message"
                  value={announcement.message}
                  onChange={(e) => setAnnouncement({ ...announcement, message: e.target.value })}
                  placeholder="Type your announcement message here..."
                  rows="6"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    marginTop: '0.5rem',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                  required
                />
              </div>

              <div style={{
                background: '#fff3cd',
                border: '1px solid #ffc107',
                padding: '1rem',
                borderRadius: '8px',
                marginTop: '1.5rem'
              }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#856404' }}>
                  ⚠️ <strong>Note:</strong> This announcement will be sent immediately to all drivers via email and will appear in the driver chat.
                </p>
              </div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', padding: '1rem 1.5rem', borderTop: '1px solid #e2e8f0' }}>
              <button 
                onClick={() => setShowAnnouncementModal(false)}
                className="btn btn-secondary"
                style={{ background: '#e2e8f0', color: '#4a5568' }}
              >
                Cancel
              </button>
              <button 
                onClick={handleSendAnnouncement}
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                disabled={!announcement.subject || !announcement.message}
              >
                <Send size={18} />
                Send to {drivers.length} Drivers
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
