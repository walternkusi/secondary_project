import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Database,
  Users,
  Trash2,
  Edit,
  Plus,
  Search,
  Filter,
  RefreshCw,
  ArrowLeft,
  Eye,
  Save,
  X,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

function DatabaseManager() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [completedRides, setCompletedRides] = useState([]);
  const [filteredRides, setFilteredRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    user_type: 'customer'
  });
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    user_type: 'customer'
  });

  // CRITICAL: Block non-admin users immediately
  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    if (userRole !== 'admin') {
      console.log('🚫 Access Denied: Database Manager is admin-only. Redirecting...');
      if (userRole === 'driver') {
        navigate('/driver-portal', { replace: true });
      } else if (userRole === 'customer') {
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }
  }, [navigate]);

  // Fetch all users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/users');
      const data = await response.json();
      if (data.success) {
        setUsers(data.users);
        setFilteredUsers(data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      alert('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  // Fetch completed rides
  const fetchCompletedRides = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/completed-rides');
      const data = await response.json();
      if (data.success) {
        setCompletedRides(data.rides);
        setFilteredRides(data.rides);
      }
    } catch (error) {
      console.error('Error fetching completed rides:', error);
      alert('Failed to fetch completed rides');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchCompletedRides();
  }, []);

  // Filter users
  useEffect(() => {
    let filtered = users;

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(user => user.user_type === filterType);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone.includes(searchTerm)
      );
    }

    setFilteredUsers(filtered);
  }, [searchTerm, filterType, users]);

  // Handle delete user
  const handleDelete = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to permanently delete ${userName}? This action cannot be undone.`)) {
      try {
        const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
          method: 'DELETE'
        });
        const data = await response.json();
        
        if (data.success) {
          alert('User deleted successfully!');
          fetchUsers();
        } else {
          alert('Failed to delete user: ' + data.message);
        }
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user');
      }
    }
  };

  // Handle edit user
  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      user_type: user.user_type
    });
    setShowEditModal(true);
  };

  // Submit edit
  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:5000/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      const data = await response.json();
      
      if (data.success) {
        alert('User updated successfully!');
        setShowEditModal(false);
        fetchUsers();
      } else {
        alert('Failed to update user: ' + data.message);
      }
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user');
    }
  };

  // Handle add new user
  const handleAddUser = async (e) => {
    e.preventDefault();
    
    if (!newUserForm.name || !newUserForm.email || !newUserForm.phone || !newUserForm.password) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newUserForm.name,
          email: newUserForm.email,
          phone: newUserForm.phone,
          password: newUserForm.password,
          userType: newUserForm.user_type
        })
      });
      const data = await response.json();
      
      if (data.success) {
        alert('User added successfully!');
        setShowAddModal(false);
        setNewUserForm({
          name: '',
          email: '',
          phone: '',
          password: '',
          user_type: 'customer'
        });
        fetchUsers();
      } else {
        alert('Failed to add user: ' + data.message);
      }
    } catch (error) {
      console.error('Error adding user:', error);
      alert('Failed to add user');
    }
  };

  const stats = {
    total: users.length,
    admins: users.filter(u => u.user_type === 'admin').length,
    drivers: users.filter(u => u.user_type === 'driver').length,
    customers: users.filter(u => u.user_type === 'customer').length
  };

  const getUserTypeColor = (type) => {
    switch(type) {
      case 'admin': return '#9f7aea';
      case 'driver': return '#48bb78';
      case 'customer': return '#4299e1';
      default: return '#a0aec0';
    }
  };

  const getUserTypeIcon = (type) => {
    switch(type) {
      case 'admin': return '🔐';
      case 'driver': return '🚗';
      case 'customer': return '👤';
      default: return '❓';
    }
  };

  return (
    <div className="drivers-page">
      <section className="page-hero">
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem' }}>
          <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'white', textDecoration: 'none', marginBottom: '1rem', opacity: 0.9, fontSize: '0.95rem' }}>
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>
        </div>
        <h1><Database size={40} /> Database Manager</h1>
        <p>Complete CRUD operations for all users in the system</p>
      </section>

      <div className="drivers-content">
        {/* Statistics */}
        <div className="drivers-stats">
          <div className="driver-stat-card">
            <div className="stat-icon-driver" style={{ background: '#667eea' }}>
              <Users size={28} />
            </div>
            <div className="stat-details">
              <h3>{stats.total}</h3>
              <p>Total Users</p>
            </div>
          </div>

          <div className="driver-stat-card">
            <div className="stat-icon-driver" style={{ background: '#9f7aea' }}>
              <span style={{ fontSize: '28px' }}>🔐</span>
            </div>
            <div className="stat-details">
              <h3>{stats.admins}</h3>
              <p>Admins</p>
            </div>
          </div>

          <div className="driver-stat-card">
            <div className="stat-icon-driver" style={{ background: '#48bb78' }}>
              <span style={{ fontSize: '28px' }}>🚗</span>
            </div>
            <div className="stat-details">
              <h3>{stats.drivers}</h3>
              <p>Drivers</p>
            </div>
          </div>

          <div className="driver-stat-card">
            <div className="stat-icon-driver" style={{ background: '#4299e1' }}>
              <span style={{ fontSize: '28px' }}>👤</span>
            </div>
            <div className="stat-details">
              <h3>{stats.customers}</h3>
              <p>Customers</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="dashboard-tabs" style={{ marginTop: '2rem', marginBottom: '1rem' }}>
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={20} />
            Users Database
          </button>
          <button 
            className={`tab-btn ${activeTab === 'rides' ? 'active' : ''}`}
            onClick={() => setActiveTab('rides')}
          >
            <CheckCircle size={20} />
            Completed Rides
          </button>
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
        <>
        <div className="drivers-controls">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <Filter size={20} />
            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Users</option>
              <option value="admin">Admins</option>
              <option value="driver">Drivers</option>
              <option value="customer">Customers</option>
            </select>
          </div>

          <button className="btn btn-primary" onClick={fetchUsers}>
            <RefreshCw size={20} />
            Refresh
          </button>

          <button className="btn btn-primary" onClick={() => setShowAddModal(true)} style={{ background: '#48bb78' }}>
            <Plus size={20} />
            Add User
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="no-results">
            <RefreshCw size={60} strokeWidth={1} className="spin" />
            <h3>Loading users...</h3>
            <p>Please wait while we fetch the data</p>
          </div>
        )}

        {/* Users Table */}
        {!loading && (
          <div className="dashboard-card">
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>User Type</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id}>
                      <td><strong>#{user.id}</strong></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '20px' }}>{getUserTypeIcon(user.user_type)}</span>
                          <strong>{user.name}</strong>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>{user.phone}</td>
                      <td>
                        <span 
                          style={{
                            background: getUserTypeColor(user.user_type),
                            color: 'white',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '12px',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            textTransform: 'capitalize'
                          }}
                        >
                          {user.user_type}
                        </span>
                      </td>
                      <td>
                        {user.is_activated ? (
                          <span style={{ color: '#48bb78', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <CheckCircle size={16} /> Active
                          </span>
                        ) : (
                          <span style={{ color: '#f6ad55', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <AlertCircle size={16} /> Pending
                          </span>
                        )}
                      </td>
                      <td>{new Date(user.created_at).toLocaleDateString()}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="action-btn edit"
                            title="Edit User"
                            onClick={() => handleEdit(user)}
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            className="action-btn delete"
                            title="Delete User"
                            onClick={() => handleDelete(user.id, user.name)}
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
        )}

        {!loading && filteredUsers.length === 0 && (
          <div className="no-results">
            <Users size={60} strokeWidth={1} />
            <h3>No users found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
        </>
        )}

        {/* Completed Rides Tab */}
        {activeTab === 'rides' && (
          <>
            <div className="drivers-controls">
              <button className="btn btn-primary" onClick={fetchCompletedRides}>
                <RefreshCw size={20} />
                Refresh Rides
              </button>
            </div>

            {loading && (
              <div className="no-results">
                <RefreshCw size={60} strokeWidth={1} className="spin" />
                <h3>Loading completed rides...</h3>
              </div>
            )}

            {!loading && completedRides.length > 0 && (
              <div className="dashboard-card">
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Driver</th>
                        <th>Customer</th>
                        <th>Route</th>
                        <th>Fare</th>
                        <th>Payment</th>
                        <th>Rating</th>
                        <th>Completed At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {completedRides.map(ride => (
                        <tr key={ride.id}>
                          <td><strong>#{ride.id}</strong></td>
                          <td>
                            <div>
                              <strong>{ride.driver_name}</strong>
                              <div style={{ fontSize: '0.85rem', color: '#718096' }}>
                                ID: {ride.driver_id}
                              </div>
                            </div>
                          </td>
                          <td>
                            <div>
                              <strong>{ride.customer_name}</strong>
                              <div style={{ fontSize: '0.85rem', color: '#718096' }}>
                                {ride.customer_phone}
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: '0.9rem' }}>
                              <div><strong>From:</strong> {ride.pickup_location}</div>
                              <div><strong>To:</strong> {ride.destination}</div>
                            </div>
                          </td>
                          <td>
                            <strong style={{ color: '#667eea' }}>
                              {ride.paid_amount?.toLocaleString() || ride.fare?.toLocaleString() || 0} RWF
                            </strong>
                          </td>
                          <td>
                            <div>
                              <span style={{
                                background: ride.payment_confirmed ? '#c6f6d5' : '#fed7d7',
                                color: ride.payment_confirmed ? '#22543d' : '#742a2a',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '12px',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                textTransform: 'capitalize'
                              }}>
                                {ride.payment_method}
                              </span>
                              <div style={{ fontSize: '0.85rem', color: '#718096', marginTop: '0.25rem' }}>
                                {ride.payment_confirmed ? '✓ Confirmed' : '⏳ Pending'}
                              </div>
                            </div>
                          </td>
                          <td>
                            {ride.rated ? (
                              <div style={{ color: '#f6ad55' }}>
                                {'⭐'.repeat(ride.rating || 0)}
                                <div style={{ fontSize: '0.85rem', color: '#718096' }}>
                                  {ride.rating}/5
                                </div>
                              </div>
                            ) : (
                              <span style={{ color: '#a0aec0' }}>Not rated</span>
                            )}
                          </td>
                          <td>
                            <div style={{ fontSize: '0.9rem' }}>
                              {new Date(ride.completed_at).toLocaleDateString()}
                              <div style={{ fontSize: '0.85rem', color: '#718096' }}>
                                {new Date(ride.completed_at).toLocaleTimeString()}
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!loading && completedRides.length === 0 && (
              <div className="no-results">
                <CheckCircle size={60} strokeWidth={1} />
                <h3>No completed rides yet</h3>
                <p>Completed rides will appear here once drivers finish their trips</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2><Edit size={24} /> Edit User</h2>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmitEdit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Full Name *</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Email Address *</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Phone Number *</label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>User Type *</label>
                  <select
                    value={editForm.user_type}
                    onChange={(e) => setEditForm({...editForm, user_type: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  >
                    <option value="customer">Customer</option>
                    <option value="driver">Driver</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ flex: 1, padding: '0.875rem', fontSize: '1rem' }}
                  >
                    <Save size={20} />
                    Save Changes
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setShowEditModal(false)}
                    style={{ flex: 1, padding: '0.875rem', fontSize: '1rem', background: '#e2e8f0', color: '#2d3748' }}
                  >
                    <X size={20} />
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2><Plus size={24} /> Add New User</h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleAddUser} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Full Name *</label>
                  <input
                    type="text"
                    value={newUserForm.name}
                    onChange={(e) => setNewUserForm({...newUserForm, name: e.target.value})}
                    placeholder="Enter full name"
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Email Address *</label>
                  <input
                    type="email"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({...newUserForm, email: e.target.value})}
                    placeholder="user@example.com"
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Phone Number *</label>
                  <input
                    type="tel"
                    value={newUserForm.phone}
                    onChange={(e) => setNewUserForm({...newUserForm, phone: e.target.value})}
                    placeholder="+250 788 123 456"
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Password *</label>
                  <input
                    type="password"
                    value={newUserForm.password}
                    onChange={(e) => setNewUserForm({...newUserForm, password: e.target.value})}
                    placeholder="Minimum 6 characters"
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                    minLength={6}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>User Type *</label>
                  <select
                    value={newUserForm.user_type}
                    onChange={(e) => setNewUserForm({...newUserForm, user_type: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  >
                    <option value="customer">Customer</option>
                    <option value="driver">Driver</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ flex: 1, padding: '0.875rem', fontSize: '1rem' }}
                  >
                    <Plus size={20} />
                    Add User
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setShowAddModal(false)}
                    style={{ flex: 1, padding: '0.875rem', fontSize: '1rem', background: '#e2e8f0', color: '#2d3748' }}
                  >
                    <X size={20} />
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DatabaseManager;
