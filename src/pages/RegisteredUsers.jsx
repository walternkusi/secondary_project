import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  Shield,
  Car,
  User,
  Filter,
  RefreshCw,
  Search,
  UserPlus
} from 'lucide-react';

function RegisteredUsers() {
  const navigate = useNavigate();
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [userFilterType, setUserFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // CRITICAL: Block non-admin users immediately
  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    if (userRole !== 'admin') {
      console.log('🚫 Access Denied: Registered Users is admin-only. Redirecting...');
      if (userRole === 'driver') {
        navigate('/driver-portal', { replace: true });
      } else if (userRole === 'customer') {
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }
  }, [navigate]);

  // Fetch registered users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:5000/api/users');
        const data = await response.json();
        if (data.success) {
          setRegisteredUsers(data.users);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // Filter users by type
  const filteredByType = registeredUsers.filter(user => {
    if (userFilterType === 'all') return true;
    return user.user_type === userFilterType;
  });

  // Filter users by search query
  const filteredUsers = filteredByType.filter(user => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.phone.toLowerCase().includes(query)
    );
  });

  // Get user type icon
  const getUserTypeIcon = (userType) => {
    switch(userType) {
      case 'admin': return <Shield size={16} />;
      case 'driver': return <Car size={16} />;
      case 'customer': return <User size={16} />;
      default: return <User size={16} />;
    }
  };

  // Get user type badge class
  const getUserTypeBadgeClass = (userType) => {
    switch(userType) {
      case 'admin': return 'user-badge-admin';
      case 'driver': return 'user-badge-driver';
      case 'customer': return 'user-badge-customer';
      default: return 'user-badge-customer';
    }
  };

  // Get statistics
  const stats = {
    total: registeredUsers.length,
    customers: registeredUsers.filter(u => u.user_type === 'customer').length,
    drivers: registeredUsers.filter(u => u.user_type === 'driver').length,
    admins: registeredUsers.filter(u => u.user_type === 'admin').length,
    active: registeredUsers.filter(u => u.status === 'active').length
  };

  return (
    <div className="registered-users-page">
      {/* Header */}
      <div className="registered-users-header">
        <div className="header-content">
          <div className="header-title">
            <Users size={32} />
            <div>
              <h1>Registered Users</h1>
              <p>Manage and view all registered users in the system</p>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="users-stats-container">
        <div className="stat-card stat-total">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Total Users</p>
          </div>
        </div>
        <div className="stat-card stat-customers">
          <div className="stat-icon">
            <User size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.customers}</h3>
            <p>Customers</p>
          </div>
        </div>
        <div className="stat-card stat-drivers">
          <div className="stat-icon">
            <Car size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.drivers}</h3>
            <p>Drivers</p>
          </div>
        </div>
        <div className="stat-card stat-admins">
          <div className="stat-icon">
            <Shield size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.admins}</h3>
            <p>Admins</p>
          </div>
        </div>
        <div className="stat-card stat-active">
          <div className="stat-icon">
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.active}</h3>
            <p>Active Users</p>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="users-controls">
        <div className="controls-left">
          <div className="search-control">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-control">
            <Filter size={18} />
            <select 
              value={userFilterType} 
              onChange={(e) => setUserFilterType(e.target.value)}
              className="filter-select-notif"
            >
              <option value="all">All Users ({registeredUsers.length})</option>
              <option value="customer">Customers ({stats.customers})</option>
              <option value="driver">Drivers ({stats.drivers})</option>
              <option value="admin">Admins ({stats.admins})</option>
            </select>
          </div>
        </div>

        <div className="controls-right">
          <button className="btn-refresh" onClick={() => window.location.reload()}>
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>
      </div>

      {/* Users List */}
      <div className="users-content-container">
        {loading ? (
          <div className="loading-state">
            <RefreshCw size={48} className="spinning" />
            <p>Loading users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="no-users">
            <Users size={60} />
            <h2>No Users Found</h2>
            <p>
              {searchQuery 
                ? `No users match your search "${searchQuery}"`
                : 'No registered users match the selected filter.'}
            </p>
          </div>
        ) : (
          <div className="users-grid">
            {filteredUsers.map(user => (
              <div key={user.id} className="user-card">
                <div className="user-card-header">
                  <div className="user-avatar">
                    {getUserTypeIcon(user.user_type)}
                  </div>
                  <div className={`user-type-badge ${getUserTypeBadgeClass(user.user_type)}`}>
                    {user.user_type}
                  </div>
                </div>
                <div className="user-card-body">
                  <h3>{user.name}</h3>
                  <div className="user-info">
                    <div className="user-info-item">
                      <Mail size={14} />
                      <span>{user.email}</span>
                    </div>
                    <div className="user-info-item">
                      <Phone size={14} />
                      <span>{user.phone}</span>
                    </div>
                    <div className="user-info-item">
                      <Calendar size={14} />
                      <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className={`user-status-badge ${user.status === 'active' ? 'status-active' : 'status-inactive'}`}>
                    <CheckCircle size={12} />
                    {user.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default RegisteredUsers;
