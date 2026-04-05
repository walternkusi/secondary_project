import { useState, useEffect, useRef } from 'react';
import { useDrivers } from '../context/DriverContext';
import { useRides } from '../context/RideContext';
import PaymentModal from '../components/PaymentModal';
import { io } from 'socket.io-client';
import { 
  User,
  MapPin,
  Navigation,
  Clock,
  CheckCircle,
  Star,
  TrendingUp,
  DollarSign,
  Calendar,
  Phone,
  MessageSquare,
  AlertCircle,
  Activity,
  MessageCircle,
  Bell,
  BellDot,
  Send,
  Image as ImageIcon,
  FileText,
  ThumbsUp,
  Heart,
  Smile,
  Settings,
  LogOut,
  Home,
  Briefcase,
  Award,
  TrendingDown,
  Package
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

function DriverPortal() {
  const navigate = useNavigate();
  // Get contexts
  const { drivers, updateDriver } = useDrivers();
  const { 
    getDriverRides, 
    completeRide, 
    confirmPayment, 
    getDriverRidesCompletedToday, 
    getDriverEarningsToday,
    getDriverTotalRides,
    getDriverAverageRating,
    getDriverRatingsCount
  } = useRides();
  
  // Get driver ID from localStorage (set during login)
  const driverId = parseInt(localStorage.getItem('userId')) || parseInt(localStorage.getItem('driverId')) || 1;
  const driverName = localStorage.getItem('userName') || 'Driver';
  
  // Find current driver info
  const driverInfo = drivers.find(d => d.id === driverId) || {
    id: driverId,
    name: 'Driver',
    email: 'driver@umusare.rw',
    phone: '+250 788 000 000',
    vehicleType: 'Sedan',
    vehicleBrand: 'Company Vehicle',
    licensePlate: 'TBA',
    rating: 5.0,
    totalRides: 0,
    completedRides: 0,
    status: 'available',
    location: 'Kigali'
  };
  
  const [driverStatus, setDriverStatus] = useState(driverInfo.status || 'available');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isMarkingAvailable, setIsMarkingAvailable] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Chat state
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const messagesEndRef = useRef(null);
  
  // Notifications state
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'ride', title: 'New Ride Request', message: 'You have a new ride request from Kigali City Tower', time: '5 min ago', read: false },
    { id: 2, type: 'payment', title: 'Payment Received', message: '5,000 RWF payment confirmed', time: '1 hour ago', read: false },
    { id: 3, type: 'announcement', title: 'System Update', message: 'New features added to driver portal', time: '2 hours ago', read: true },
  ]);
  const [unreadCount, setUnreadCount] = useState(2);
  
  // Posts state
  const [posts, setPosts] = useState([
    { id: 1, author: 'Admin', authorRole: 'admin', content: 'Welcome to UMUSARE driver community! Share your experiences and tips here.', likes: 15, comments: 3, time: '2 hours ago', image: null },
    { id: 2, author: 'John Driver', authorRole: 'driver', content: 'Just completed my 100th ride! Thanks to all the amazing customers.', likes: 28, comments: 7, time: '5 hours ago', image: null },
  ]);
  const [newPost, setNewPost] = useState('');
  
  // Get assigned rides for this driver
  const assignedRides = getDriverRides(driverId);
  const currentRide = assignedRides.length > 0 ? assignedRides[0] : null;
  
  // Get actual real-time stats
  const ridesCompletedToday = getDriverRidesCompletedToday(driverId);
  const completedToday = ridesCompletedToday.length;
  const earningsToday = getDriverEarningsToday(driverId);
  const totalRides = getDriverTotalRides(driverId);
  const averageRating = getDriverAverageRating(driverId);
  const ratingsCount = getDriverRatingsCount(driverId);
  
  // Earnings state
  const [earningsData, setEarningsData] = useState({
    today: earningsToday,
    week: 45000,
    month: 180000,
    total: 850000
  });

  // Update earnings when they change
  useEffect(() => {
    setEarningsData(prev => ({
      ...prev,
      today: earningsToday
    }));
  }, [earningsToday]);

  // Initialize Socket.IO for chat
  useEffect(() => {
    try {
      const newSocket = io('http://localhost:5000', {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 10
      });

      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('✅ Chat connected');
        newSocket.emit('joinDriverChat', {
          id: driverId,
          name: driverName
        });
      });

      newSocket.on('connect_error', (error) => {
        console.error('❌ Chat connection error:', error);
      });

      newSocket.on('newMessage', (message) => {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
      });

      newSocket.on('announcement', (data) => {
        const newNotif = {
          id: Date.now(),
          type: 'announcement',
          title: data.subject,
          message: data.message,
          time: 'Just now',
          read: false
        };
        setNotifications(prev => [newNotif, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      return () => newSocket.disconnect();
    } catch (error) {
      console.error('Error initializing chat:', error);
    }
  }, [driverId, driverName]);

  // Fetch chat messages
  useEffect(() => {
    if (activeTab === 'chat') {
      fetchMessages();
    }
  }, [activeTab]);

  const fetchMessages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/chat/messages');
      const data = await response.json();
      if (data.success && data.messages) {
        setMessages(data.messages);
        console.log(`✅ Loaded ${data.messages.length} chat messages`);
        setTimeout(scrollToBottom, 100);
      } else {
        console.warn('No messages found or API error');
        setMessages([]);
      }
    } catch (error) {
      console.error('❌ Error fetching messages:', error);
      console.error('Make sure backend server is running on port 5000');
      setMessages([]);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    if (!socket || !socket.connected) {
      alert('Chat not connected. Please wait and try again.');
      console.warn('Socket not connected:', socket?.connected);
      return;
    }

    socket.emit('sendMessage', {
      driverId: parseInt(driverId),
      driverName,
      message: newMessage.trim()
    });

    setNewMessage('');
  };

  const handleCreatePost = () => {
    if (!newPost.trim()) return;
    
    const post = {
      id: Date.now(),
      author: driverName,
      authorRole: 'driver',
      content: newPost,
      likes: 0,
      comments: 0,
      time: 'Just now',
      image: null
    };
    
    setPosts([post, ...posts]);
    setNewPost('');
    alert('Post created successfully!');
  };

  const handleLikePost = (postId) => {
    setPosts(posts.map(post => 
      post.id === postId ? { ...post, likes: post.likes + 1 } : post
    ));
  };

  const markNotificationAsRead = (notifId) => {
    setNotifications(notifications.map(n => 
      n.id === notifId ? { ...n, read: true } : n
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      localStorage.clear();
      navigate('/login');
    }
  };

  const [rideHistory] = useState([
    {
      id: 1,
      customerName: 'Bob Kayitare',
      pickup: 'UTC Mall',
      destination: 'Nyarutarama',
      date: '2025-10-13',
      time: '09:30 AM',
      fare: 5000,
      rating: 5
    },
    {
      id: 2,
      customerName: 'Claire Uwera',
      pickup: 'Kigali Heights',
      destination: 'Gikondo',
      date: '2025-10-13',
      time: '08:15 AM',
      fare: 7000,
      rating: 4
    },
    {
      id: 3,
      customerName: 'David Mugisha',
      pickup: 'Kimironko',
      destination: 'Airport',
      date: '2025-10-12',
      time: '06:45 PM',
      fare: 12000,
      rating: 5
    }
  ]);

  const handleToggleStatus = () => {
    const newStatus = driverStatus === 'available' ? 'offline' : 'available';
    setDriverStatus(newStatus);
  };

  const handleAcceptRide = () => {
    alert('Ride accepted! Customer has been notified.');
  };

  const handleCompleteRide = async () => {
    if (!currentRide) return;

    const confirmed = window.confirm(
      'Have you completed the drop-off?\n\n' +
      'This will:\n' +
      '✓ Mark the ride as completed\n' +
      '✓ Notify admin of drop-off\n' +
      '✓ Open payment confirmation'
    );

    if (!confirmed) return;

    try {
      // Notify admin of drop-off completion
      const response = await fetch(`http://localhost:5000/api/ride-requests/${currentRide.id}/notify-dropoff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driverId: driverId,
          driverName: driverInfo.name
        })
      });

      const data = await response.json();

      if (data.success) {
        console.log('✅ Admin notified of drop-off');
        // Open payment modal
        setShowPaymentModal(true);
      } else {
        alert('Failed to notify admin. Please try again.');
      }
    } catch (error) {
      console.error('Error notifying admin:', error);
      alert('Error notifying admin. Please check your connection.');
    }
  };

  const handlePaymentConfirm = async (paymentData) => {
    if (!currentRide) return;

    // Complete the ride
    completeRide(currentRide.id);
    
    // Confirm payment
    confirmPayment(currentRide.id, paymentData.amount, paymentData.method);
    
    // Update driver status to available
    updateDriver(driverId, { 
      status: 'available',
      completedRides: (driverInfo.completedRides || 0) + 1,
      totalRides: (driverInfo.totalRides || 0) + 1
    });
    
    // Send payment confirmation SMS to customer
    const { sendPaymentConfirmationNotification } = await import('../utils/smsService');
    const customerPhone = currentRide.customer_phone || currentRide.phone;
    await sendPaymentConfirmationNotification(customerPhone, paymentData.amount, paymentData.method);
    
    alert(`Drop-off and payment confirmed! ${paymentData.amount} RWF received via ${paymentData.method}. Admin has been notified. SMS sent to client with rating link.`);
  };

  const handleMarkAsAvailable = async () => {
    setIsMarkingAvailable(true);
    try {
      const response = await fetch(`http://localhost:5000/api/drivers/${driverId}/mark-available`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        // Update local driver status
        updateDriver(driverId, { status: 'available' });
        setDriverStatus('available');
        alert('You are now marked as available! Admin has been notified.');
      } else {
        alert('Failed to mark as available. Please try again.');
      }
    } catch (error) {
      console.error('Error marking as available:', error);
      alert('Error connecting to server. Please try again.');
    } finally {
      setIsMarkingAvailable(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'available': return '#48bb78';
      case 'offline': return '#fc8181';
      default: return '#a0aec0';
    }
  };

  return (
    <div className="driver-portal-page">
      <div className="portal-header">
        <div className="portal-header-content">
          <h1>Welcome, {driverInfo.name}!</h1>
          <p>Your complete driver dashboard</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button 
            className="btn btn-secondary"
            onClick={() => setActiveTab('notifications')}
            style={{ position: 'relative' }}
          >
            {unreadCount > 0 ? <BellDot size={20} /> : <Bell size={20} />}
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                background: '#ef4444',
                color: 'white',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {unreadCount}
              </span>
            )}
          </button>
          <button 
            className="status-toggle-btn"
            style={{ background: getStatusColor(driverStatus) }}
            onClick={handleToggleStatus}
          >
            <Activity size={20} />
            {driverStatus === 'available' ? 'Go Offline' : 'Go Online'}
          </button>
          <button 
            className="btn btn-secondary"
            onClick={handleLogout}
            style={{ background: '#ef4444', color: 'white', border: 'none' }}
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="portal-tabs" style={{
        display: 'flex',
        gap: '0.5rem',
        padding: '1rem 2rem',
        background: 'white',
        borderBottom: '2px solid #e5e7eb',
        overflowX: 'auto'
      }}>
        <button
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: activeTab === 'dashboard' ? '#667eea' : 'transparent',
            color: activeTab === 'dashboard' ? 'white' : '#64748b',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.3s'
          }}
        >
          <Home size={18} />
          Dashboard
        </button>
        <button
          className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: activeTab === 'chat' ? '#667eea' : 'transparent',
            color: activeTab === 'chat' ? 'white' : '#64748b',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.3s'
          }}
        >
          <MessageCircle size={18} />
          Chat
        </button>
        <button
          className={`tab-btn ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('notifications')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: activeTab === 'notifications' ? '#667eea' : 'transparent',
            color: activeTab === 'notifications' ? 'white' : '#64748b',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.3s',
            position: 'relative'
          }}
        >
          <Bell size={18} />
          Notifications
          {unreadCount > 0 && (
            <span style={{
              background: '#ef4444',
              color: 'white',
              borderRadius: '10px',
              padding: '2px 6px',
              fontSize: '11px',
              fontWeight: 'bold'
            }}>
              {unreadCount}
            </span>
          )}
        </button>
        <button
          className={`tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
          onClick={() => setActiveTab('posts')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: activeTab === 'posts' ? '#667eea' : 'transparent',
            color: activeTab === 'posts' ? 'white' : '#64748b',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.3s'
          }}
        >
          <FileText size={18} />
          Posts
        </button>
        <button
          className={`tab-btn ${activeTab === 'earnings' ? 'active' : ''}`}
          onClick={() => setActiveTab('earnings')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: activeTab === 'earnings' ? '#667eea' : 'transparent',
            color: activeTab === 'earnings' ? 'white' : '#64748b',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.3s'
          }}
        >
          <DollarSign size={18} />
          Earnings
        </button>
        <button
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: activeTab === 'profile' ? '#667eea' : 'transparent',
            color: activeTab === 'profile' ? 'white' : '#64748b',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.3s'
          }}
        >
          <User size={18} />
          Profile
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'dashboard' && (
        <>
      {/* Driver Stats */}
      <div className="portal-stats">
        <div className="portal-stat-card">
          <div className="stat-icon-portal" style={{ background: '#667eea' }}>
            <CheckCircle size={28} />
          </div>
          <div className="stat-details">
            <h3>{completedToday}</h3>
            <p>Rides Today</p>
          </div>
        </div>

        <div className="portal-stat-card">
          <div className="stat-icon-portal" style={{ background: '#48bb78' }}>
            <DollarSign size={28} />
          </div>
          <div className="stat-details">
            <h3>{earningsToday.toLocaleString()} RWF</h3>
            <p>Earnings Today</p>
          </div>
        </div>

        <div className="portal-stat-card">
          <div className="stat-icon-portal" style={{ background: '#f6ad55' }}>
            <Star size={28} />
          </div>
          <div className="stat-details">
            <h3>{averageRating} ⭐</h3>
            <p>Your Rating ({ratingsCount} reviews)</p>
          </div>
        </div>

        <div className="portal-stat-card">
          <div className="stat-icon-portal" style={{ background: '#9f7aea' }}>
            <TrendingUp size={28} />
          </div>
          <div className="stat-details">
            <h3>{totalRides}</h3>
            <p>Total Rides</p>
          </div>
        </div>
      </div>

      <div className="portal-content">
        {/* Current Status */}
        <div className="portal-section">
          <div className="section-card">
            <div className="card-header">
              <h2>Current Status</h2>
              <div 
                className="status-indicator-large"
                style={{ background: getStatusColor(driverStatus) }}
              >
                <Activity size={18} />
                {driverStatus}
              </div>
            </div>
            <div className="driver-info-section">
              <div className="info-item">
                <User size={18} />
                <div>
                  <small>Driver Name</small>
                  <strong>{driverInfo.name}</strong>
                </div>
              </div>
              <div className="info-item">
                <Phone size={18} />
                <div>
                  <small>Phone</small>
                  <strong>{driverInfo.phone}</strong>
                </div>
              </div>
              <div className="info-item">
                <MapPin size={18} />
                <div>
                  <small>Current Location</small>
                  <strong>{driverInfo.location}</strong>
                </div>
              </div>
              <div className="info-item">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <div>
                  <small>Vehicle</small>
                  <strong>{driverInfo.vehicleBrand} - {driverInfo.licensePlate}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Current Ride */}
        {currentRide && (
          <div className="portal-section">
            <div className="section-card current-ride-card">
              <div className="card-header">
                <h2>Current Ride</h2>
                <div className="status-badge-portal" style={{ background: '#4299e1' }}>
                  In Progress
                </div>
              </div>

              <div className="ride-details">
                <div className="customer-info">
                  <div className="customer-avatar">
                    <User size={24} />
                  </div>
                  <div>
                    <h3>{currentRide.customerName || currentRide.customer_name}</h3>
                    <div className="customer-contact">
                      <Phone size={14} />
                      {currentRide.phone || currentRide.customer_phone || 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="ride-route">
                  <div className="route-point">
                    <div className="route-icon pickup">
                      <MapPin size={16} />
                    </div>
                    <div>
                      <small>Pickup Location</small>
                      <strong>{currentRide.pickup || currentRide.pickup_location}</strong>
                    </div>
                  </div>
                  <div className="route-line"></div>
                  <div className="route-point">
                    <div className="route-icon destination">
                      <Navigation size={16} />
                    </div>
                    <div>
                      <small>Destination</small>
                      <strong>{currentRide.destination}</strong>
                    </div>
                  </div>
                </div>

                <div className="ride-time">
                  <Clock size={18} />
                  <span>Estimated Time: {currentRide.estimatedTime || '15 mins'}</span>
                </div>

                <div className="ride-actions">
                  <button className="btn btn-secondary">
                    <Phone size={18} />
                    Call Customer
                  </button>
                  <button className="btn btn-secondary">
                    <MessageSquare size={18} />
                    Message
                  </button>
                  <button className="btn btn-primary" onClick={handleCompleteRide}>
                    <CheckCircle size={18} />
                    Confirm Drop-off
                  </button>
                </div>

                {/* Mark as Available Button */}
                <div className="mark-available-section">
                  <p className="mark-available-text">
                    <AlertCircle size={16} />
                    Reached destination? Let admin know you're available for new rides.
                  </p>
                  <button 
                    className="btn btn-success btn-large" 
                    onClick={handleMarkAsAvailable}
                    disabled={isMarkingAvailable}
                  >
                    <CheckCircle size={20} />
                    {isMarkingAvailable ? 'Updating...' : 'Mark as Available'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Ride History */}
        <div className="portal-section full-width">
          <div className="section-card">
            <div className="card-header">
              <h2>Recent Rides</h2>
              <span className="badge">{rideHistory.length} Rides</span>
            </div>

            <div className="ride-history-list">
              {rideHistory.map(ride => (
                <div key={ride.id} className="history-item">
                  <div className="history-date">
                    <Calendar size={16} />
                    <div>
                      <strong>{ride.date}</strong>
                      <small>{ride.time}</small>
                    </div>
                  </div>

                  <div className="history-details">
                    <div className="history-customer">
                      <User size={16} />
                      <strong>{ride.customerName}</strong>
                    </div>
                    <div className="history-route">
                      <MapPin size={14} />
                      <span>{ride.pickup} → {ride.destination}</span>
                    </div>
                  </div>

                  <div className="history-meta">
                    <div className="history-fare">
                      <strong>{ride.fare.toLocaleString()} RWF</strong>
                    </div>
                    <div className="history-rating">
                      <Star size={14} fill="#fbbf24" color="#fbbf24" />
                      <span>{ride.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      {/* CHAT TAB */}
      {activeTab === 'chat' && (
        <div className="portal-content" style={{ maxWidth: '1200px', margin: '2rem auto' }}>
          <div className="section-card" style={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
            <div className="card-header">
              <h2><MessageCircle size={24} /> Driver Community Chat</h2>
              <span className="badge">{messages.length} Messages</span>
            </div>
            
            <div style={{ 
              flex: 1, 
              overflowY: 'auto', 
              padding: '1.5rem',
              background: '#f9fafb',
              borderRadius: '8px',
              margin: '1rem'
            }}>
              {messages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
                  <MessageCircle size={48} style={{ opacity: 0.3 }} />
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div key={msg.id || index} style={{
                    marginBottom: '1rem',
                    padding: '1rem',
                    background: msg.driver_id === driverId ? '#dbeafe' : 'white',
                    borderRadius: '12px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    marginLeft: msg.driver_id === driverId ? 'auto' : '0',
                    marginRight: msg.driver_id === driverId ? '0' : 'auto',
                    maxWidth: '70%'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <User size={16} style={{ color: '#667eea' }} />
                      <strong style={{ fontSize: '0.9rem' }}>{msg.driver_name}</strong>
                      <span style={{ fontSize: '0.75rem', color: '#9ca3af', marginLeft: 'auto' }}>
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.95rem' }}>{msg.message}</p>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} style={{ 
              padding: '1rem',
              borderTop: '1px solid #e5e7eb',
              display: 'flex',
              gap: '1rem'
            }}>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                style={{
                  flex: 1,
                  padding: '0.75rem 1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '1rem'
                }}
              />
              <button type="submit" className="btn btn-primary" disabled={!newMessage.trim()}>
                <Send size={20} />
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* NOTIFICATIONS TAB */}
      {activeTab === 'notifications' && (
        <div className="portal-content" style={{ maxWidth: '1000px', margin: '2rem auto' }}>
          <div className="section-card">
            <div className="card-header">
              <h2><Bell size={24} /> Notifications</h2>
              <button onClick={markAllAsRead} className="btn btn-secondary" style={{ fontSize: '0.9rem' }}>
                Mark All as Read
              </button>
            </div>

            <div style={{ padding: '1rem' }}>
              {notifications.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
                  <Bell size={48} style={{ opacity: 0.3 }} />
                  <p>No notifications</p>
                </div>
              ) : (
                notifications.map(notif => (
                  <div 
                    key={notif.id}
                    onClick={() => markNotificationAsRead(notif.id)}
                    style={{
                      padding: '1.25rem',
                      marginBottom: '0.75rem',
                      background: notif.read ? 'white' : '#eff6ff',
                      border: `2px solid ${notif.read ? '#e5e7eb' : '#3b82f6'}`,
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.3s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: notif.type === 'ride' ? '#dbeafe' : notif.type === 'payment' ? '#d1fae5' : '#fef3c7',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {notif.type === 'ride' && <Navigation size={20} color="#3b82f6" />}
                        {notif.type === 'payment' && <DollarSign size={20} color="#10b981" />}
                        {notif.type === 'announcement' && <Bell size={20} color="#f59e0b" />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>{notif.title}</h4>
                        <p style={{ margin: '0 0 0.5rem 0', color: '#64748b', fontSize: '0.9rem' }}>{notif.message}</p>
                        <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{notif.time}</span>
                      </div>
                      {!notif.read && (
                        <div style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: '#3b82f6'
                        }} />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* POSTS TAB */}
      {activeTab === 'posts' && (
        <div className="portal-content" style={{ maxWidth: '800px', margin: '2rem auto' }}>
          <div className="section-card" style={{ marginBottom: '2rem' }}>
            <div className="card-header">
              <h2><FileText size={24} /> Create Post</h2>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Share your thoughts, tips, or experiences with fellow drivers..."
                style={{
                  width: '100%',
                  minHeight: '120px',
                  padding: '1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  resize: 'vertical',
                  marginBottom: '1rem'
                }}
              />
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button className="btn btn-secondary">
                  <ImageIcon size={18} />
                  Add Photo
                </button>
                <button onClick={handleCreatePost} className="btn btn-primary" disabled={!newPost.trim()}>
                  <Send size={18} />
                  Post
                </button>
              </div>
            </div>
          </div>

          <div className="section-card">
            <div className="card-header">
              <h2><FileText size={24} /> Community Posts</h2>
              <span className="badge">{posts.length} Posts</span>
            </div>
            
            <div style={{ padding: '1rem' }}>
              {posts.map(post => (
                <div key={post.id} style={{
                  padding: '1.5rem',
                  marginBottom: '1rem',
                  background: 'white',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: post.authorRole === 'admin' ? '#667eea' : '#10b981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white'
                    }}>
                      <User size={20} />
                    </div>
                    <div>
                      <strong style={{ display: 'block', fontSize: '1rem' }}>{post.author}</strong>
                      <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{post.time}</span>
                    </div>
                    {post.authorRole === 'admin' && (
                      <span style={{
                        marginLeft: 'auto',
                        padding: '0.25rem 0.75rem',
                        background: '#667eea',
                        color: 'white',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 'bold'
                      }}>
                        ADMIN
                      </span>
                    )}
                  </div>
                  
                  <p style={{ margin: '0 0 1rem 0', fontSize: '1rem', lineHeight: '1.6' }}>{post.content}</p>
                  
                  {post.image && (
                    <img src={post.image} alt="Post" style={{ width: '100%', borderRadius: '8px', marginBottom: '1rem' }} />
                  )}
                  
                  <div style={{ display: 'flex', gap: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                    <button 
                      onClick={() => handleLikePost(post.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        cursor: 'pointer',
                        color: '#64748b',
                        fontSize: '0.9rem'
                      }}
                    >
                      <ThumbsUp size={18} />
                      {post.likes} Likes
                    </button>
                    <button style={{
                      background: 'none',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      cursor: 'pointer',
                      color: '#64748b',
                      fontSize: '0.9rem'
                    }}>
                      <MessageSquare size={18} />
                      {post.comments} Comments
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EARNINGS TAB */}
      {activeTab === 'earnings' && (
        <div className="portal-content" style={{ maxWidth: '1200px', margin: '2rem auto' }}>
          <div className="portal-stats" style={{ marginBottom: '2rem' }}>
            <div className="portal-stat-card">
              <div className="stat-icon-portal" style={{ background: '#10b981' }}>
                <DollarSign size={28} />
              </div>
              <div className="stat-details">
                <h3>{earningsData.today.toLocaleString()} RWF</h3>
                <p>Today's Earnings</p>
              </div>
            </div>
            <div className="portal-stat-card">
              <div className="stat-icon-portal" style={{ background: '#3b82f6' }}>
                <TrendingUp size={28} />
              </div>
              <div className="stat-details">
                <h3>{earningsData.week.toLocaleString()} RWF</h3>
                <p>This Week</p>
              </div>
            </div>
            <div className="portal-stat-card">
              <div className="stat-icon-portal" style={{ background: '#f59e0b' }}>
                <Calendar size={28} />
              </div>
              <div className="stat-details">
                <h3>{earningsData.month.toLocaleString()} RWF</h3>
                <p>This Month</p>
              </div>
            </div>
            <div className="portal-stat-card">
              <div className="stat-icon-portal" style={{ background: '#8b5cf6' }}>
                <Award size={28} />
              </div>
              <div className="stat-details">
                <h3>{earningsData.total.toLocaleString()} RWF</h3>
                <p>Total Earnings</p>
              </div>
            </div>
          </div>

          <div className="section-card">
            <div className="card-header">
              <h2><DollarSign size={24} /> Earnings Breakdown</h2>
            </div>
            <div style={{ padding: '2rem' }}>
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Performance Metrics</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div style={{ padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 0.5rem 0', color: '#64748b', fontSize: '0.9rem' }}>Average per Ride</p>
                    <strong style={{ fontSize: '1.5rem', color: '#667eea' }}>5,000 RWF</strong>
                  </div>
                  <div style={{ padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 0.5rem 0', color: '#64748b', fontSize: '0.9rem' }}>Total Rides</p>
                    <strong style={{ fontSize: '1.5rem', color: '#667eea' }}>{driverInfo.totalRides}</strong>
                  </div>
                  <div style={{ padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 0.5rem 0', color: '#64748b', fontSize: '0.9rem' }}>Completion Rate</p>
                    <strong style={{ fontSize: '1.5rem', color: '#10b981' }}>98%</strong>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 style={{ marginBottom: '1rem' }}>Recent Transactions</h3>
                {rideHistory.map(ride => (
                  <div key={ride.id} style={{
                    padding: '1rem',
                    marginBottom: '0.75rem',
                    background: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <strong>{ride.customerName}</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', color: '#64748b' }}>
                        {ride.date} at {ride.time}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong style={{ color: '#10b981', fontSize: '1.1rem' }}>+{ride.fare.toLocaleString()} RWF</strong>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>Completed</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <div className="portal-content" style={{ maxWidth: '800px', margin: '2rem auto' }}>
          <div className="section-card">
            <div className="card-header">
              <h2><User size={24} /> Driver Profile</h2>
              <button className="btn btn-secondary">
                <Settings size={18} />
                Edit Profile
              </button>
            </div>
            
            <div style={{ padding: '2rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem',
                  color: 'white',
                  fontSize: '3rem',
                  fontWeight: 'bold'
                }}>
                  {driverInfo.name.charAt(0)}
                </div>
                <h2 style={{ margin: '0 0 0.5rem 0' }}>{driverInfo.name}</h2>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: '#f59e0b' }}>
                  <Star size={20} fill="#f59e0b" />
                  <strong style={{ fontSize: '1.2rem' }}>{driverInfo.rating}</strong>
                  <span style={{ color: '#64748b' }}>({driverInfo.totalRides} rides)</span>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                <div style={{ padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                  <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <User size={20} />
                    Personal Information
                  </h3>
                  <div style={{ display: 'grid', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Email</label>
                      <strong>{driverInfo.email}</strong>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Phone</label>
                      <strong>{driverInfo.phone}</strong>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Location</label>
                      <strong>{driverInfo.location}</strong>
                    </div>
                  </div>
                </div>

                <div style={{ padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                  <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Briefcase size={20} />
                    Vehicle Information
                  </h3>
                  <div style={{ display: 'grid', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Vehicle Type</label>
                      <strong>{driverInfo.vehicleType}</strong>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Brand</label>
                      <strong>{driverInfo.vehicleBrand}</strong>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>License Plate</label>
                      <strong>{driverInfo.licensePlate}</strong>
                    </div>
                  </div>
                </div>

                <div style={{ padding: '1.5rem', background: '#f9fafb', borderRadius: '12px' }}>
                  <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Award size={20} />
                    Statistics
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Total Rides</label>
                      <strong style={{ fontSize: '1.5rem', color: '#667eea' }}>{driverInfo.totalRides}</strong>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Completed</label>
                      <strong style={{ fontSize: '1.5rem', color: '#10b981' }}>{driverInfo.completedRides}</strong>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Rating</label>
                      <strong style={{ fontSize: '1.5rem', color: '#f59e0b' }}>{driverInfo.rating} ⭐</strong>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>Status</label>
                      <strong style={{ 
                        fontSize: '1.5rem', 
                        color: driverStatus === 'available' ? '#10b981' : '#ef4444',
                        textTransform: 'capitalize'
                      }}>
                        {driverStatus}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Offline Message */}
      {driverStatus === 'offline' && (
        <div className="offline-overlay">
          <div className="offline-message">
            <AlertCircle size={60} />
            <h2>You are currently offline</h2>
            <p>Go online to start receiving ride requests</p>
            <button className="btn btn-primary btn-large" onClick={handleToggleStatus}>
              <Activity size={20} />
              Go Online Now
            </button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onConfirm={handlePaymentConfirm}
        defaultAmount={5000}
      />
    </div>
  );
}

export default DriverPortal;
