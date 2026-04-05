import { useState, useEffect } from 'react';
import { useDrivers } from '../context/DriverContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Users, 
  Car, 
  MapPin, 
  Phone, 
  Mail,
  Star,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Eye,
  Activity,
  LayoutDashboard,
  ArrowLeft,
  LogOut
} from 'lucide-react';

function Drivers() {
  const navigate = useNavigate();

  // CRITICAL: Block non-admin users immediately
  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    if (userRole !== 'admin') {
      console.log('🚫 Access Denied: Drivers page is admin-only. Redirecting...');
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
  const { drivers, addDriver, deleteDriver, toggleDriverStatus, loading } = useDrivers();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDriver, setNewDriver] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    licenseCategory: '',
    serviceType: ''
  });

  const filteredDrivers = drivers.filter(driver => {
    const matchesSearch = 
      driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.phone.includes(searchTerm) ||
      driver.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.licensePlate.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || driver.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'available': return '#48bb78';
      case 'busy': return '#f6ad55';
      case 'offline': return '#fc8181';
      default: return '#a0aec0';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'available': return <CheckCircle size={18} />;
      case 'busy': return <Clock size={18} />;
      case 'offline': return <XCircle size={18} />;
      default: return <Activity size={18} />;
    }
  };

  const handleViewDriver = (driver) => {
    setSelectedDriver(driver);
    setEditForm({
      name: driver.name,
      email: driver.email,
      phone: driver.phone,
      location: driver.location,
      vehicleType: driver.vehicleType,
      vehicleBrand: driver.vehicleBrand,
      licensePlate: driver.licensePlate
    });
    setIsEditing(false);
    setShowModal(true);
  };

  const handleDeleteDriver = (driverId) => {
    if (window.confirm('Are you sure you want to remove this driver?')) {
      deleteDriver(driverId);
      alert('Driver removed successfully!');
    }
  };

  const handleToggleStatus = (driverId) => {
    toggleDriverStatus(driverId);
  };

  const handleEditDriver = () => {
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedDriver) return;
    
    try {
      // Update driver via API
      const response = await fetch(`/api/drivers/${selectedDriver.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicle_type: editForm.vehicleType,
          vehicle_brand: editForm.vehicleBrand,
          license_plate: editForm.licensePlate,
          location: editForm.location
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        // Update driver in context
        const updatedDrivers = drivers.map(driver => 
          driver.id === selectedDriver.id 
            ? { ...driver, ...editForm }
            : driver
        );
        
        // Update the selected driver in modal
        setSelectedDriver({ ...selectedDriver, ...editForm });
        
        // Update drivers list in context
        setDrivers(updatedDrivers);
        
        setIsEditing(false);
        alert('Driver updated successfully!');
      } else {
        alert('Failed to update driver: ' + (data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error updating driver:', error);
      alert('Failed to update driver');
    }
  };

  const handleAddDriver = async () => {
    // Validate form
    if (!newDriver.name || !newDriver.email || !newDriver.phone || !newDriver.location || 
        !newDriver.licenseCategory || !newDriver.serviceType) {
      alert('Please fill in all fields!');
      return;
    }

    // Add driver using context
    const result = await addDriver(newDriver);
    
    if (result && result.success) {
      // Reset form and close modal
      setNewDriver({
        name: '',
        email: '',
        phone: '',
        location: '',
        licenseCategory: '',
        serviceType: ''
      });
      setShowAddModal(false);
      alert('Driver added successfully! Default password: Driver@123');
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

  const stats = {
    total: drivers.length,
    available: drivers.filter(d => d.status === 'available').length,
    busy: drivers.filter(d => d.status === 'busy').length,
    offline: drivers.filter(d => d.status === 'offline').length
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
        <h1>Driver Management</h1>
        <p>Manage and monitor all registered drivers</p>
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
              <p>Total Drivers</p>
            </div>
          </div>

          <div className="driver-stat-card">
            <div className="stat-icon-driver" style={{ background: '#48bb78' }}>
              <CheckCircle size={28} />
            </div>
            <div className="stat-details">
              <h3>{stats.available}</h3>
              <p>Available</p>
            </div>
          </div>

          <div className="driver-stat-card">
            <div className="stat-icon-driver" style={{ background: '#f6ad55' }}>
              <Clock size={28} />
            </div>
            <div className="stat-details">
              <h3>{stats.busy}</h3>
              <p>Busy</p>
            </div>
          </div>

          <div className="driver-stat-card">
            <div className="stat-icon-driver" style={{ background: '#fc8181' }}>
              <XCircle size={28} />
            </div>
            <div className="stat-details">
              <h3>{stats.offline}</h3>
              <p>Offline</p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="drivers-controls">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search by name, phone, email, or license plate..."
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

          <Link to="/dashboard" className="btn btn-secondary" style={{ background: 'white', color: '#667eea', border: '2px solid #667eea' }}>
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={20} />
            Add New Driver
          </button>
          <button className="btn btn-secondary" onClick={handleLogout} style={{ background: '#fc8181', color: 'white', border: 'none' }}>
            <LogOut size={20} />
            Logout
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="no-results">
            <Activity size={60} strokeWidth={1} className="spin" />
            <h3>Loading drivers...</h3>
            <p>Please wait while we fetch the data</p>
          </div>
        )}

        {/* Drivers Grid */}
        {!loading && (
        <div className="drivers-grid-view">
          {filteredDrivers.map(driver => (
            <div key={driver.id} className="driver-card-view">
              <div className="driver-card-header">
                <div className="driver-avatar-large">
                  <Users size={32} />
                </div>
                <div 
                  className="status-badge-driver"
                  style={{ background: getStatusColor(driver.status) }}
                >
                  {getStatusIcon(driver.status)}
                  {driver.status}
                </div>
              </div>

              <div className="driver-card-body">
                <h3>{driver.name}</h3>
                <div className="driver-rating">
                  <Star size={16} fill="#fbbf24" color="#fbbf24" />
                  <span>{driver.rating}</span>
                  <span className="rides-count">({driver.totalRides} rides)</span>
                </div>

                <div className="driver-details">
                  <div className="detail-item">
                    <Phone size={16} />
                    <span>{driver.phone}</span>
                  </div>
                  <div className="detail-item">
                    <Mail size={16} />
                    <span>{driver.email}</span>
                  </div>
                  <div className="detail-item">
                    <MapPin size={16} />
                    <span>{driver.location}</span>
                  </div>
                  <div className="detail-item">
                    <Car size={16} />
                    <span>{driver.vehicleBrand} ({driver.licensePlate})</span>
                  </div>
                </div>

                <div className="driver-stats-mini">
                  <div className="mini-stat">
                    <strong>{driver.completedRides}</strong>
                    <small>Completed</small>
                  </div>
                  <div className="mini-stat">
                    <strong>{driver.totalRides > 0 ? ((driver.completedRides / driver.totalRides) * 100).toFixed(1) : '0.0'}%</strong>
                    <small>Success Rate</small>
                  </div>
                  <div className="mini-stat">
                    <strong>{driver.lastActive}</strong>
                    <small>Last Active</small>
                  </div>
                </div>
              </div>

              <div className="driver-card-actions">
                <button 
                  className="action-btn-card view"
                  onClick={() => handleViewDriver(driver)}
                >
                  <Eye size={18} />
                  View
                </button>
                {isEditing ? (
                  <button className="action-btn-card save" onClick={handleSaveEdit}>
                    <Save size={18} />
                    Save
                  </button>
                ) : (
                  <button className="action-btn-card edit" onClick={handleEditDriver}>
                    <Edit size={18} />
                    Edit
                  </button>
                )}
                <button 
                  className="action-btn-card toggle"
                  onClick={() => handleToggleStatus(driver.id)}
                >
                  <Activity size={18} />
                  Toggle
                </button>
                <button 
                  className="action-btn-card delete"
                  onClick={() => handleDeleteDriver(driver.id)}
                >
                  <Trash2 size={18} />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
        )}

        {!loading && filteredDrivers.length === 0 && (
          <div className="no-results">
            <Users size={60} strokeWidth={1} />
            <h3>No drivers found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {/* Add Driver Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Driver</h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={(e) => { e.preventDefault(); handleAddDriver(); }} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Full Name *</label>
                  <input
                    type="text"
                    placeholder="Enter driver's full name"
                    value={newDriver.name}
                    onChange={(e) => setNewDriver({...newDriver, name: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Email Address *</label>
                  <input
                    type="email"
                    placeholder="driver@example.com"
                    value={newDriver.email}
                    onChange={(e) => setNewDriver({...newDriver, email: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Phone Number *</label>
                  <input
                    type="tel"
                    placeholder="+250 788 123 456"
                    value={newDriver.phone}
                    onChange={(e) => setNewDriver({...newDriver, phone: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Location *</label>
                  <input
                    type="text"
                    placeholder="Kigali, Nyarugenge"
                    value={newDriver.location}
                    onChange={(e) => setNewDriver({...newDriver, location: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>License Category *</label>
                  <select
                    value={newDriver.licenseCategory}
                    onChange={(e) => setNewDriver({...newDriver, licenseCategory: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  >
                    <option value="">Select license category</option>
                    <option value="A">Category A - Motorcycles</option>
                    <option value="B">Category B - Light Vehicles</option>
                    <option value="C">Category C - Heavy Vehicles</option>
                    <option value="D">Category D - Passenger Vehicles</option>
                    <option value="E">Category E - Articulated Vehicles</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '600', color: '#2d3748' }}>Service Type *</label>
                  <select
                    value={newDriver.serviceType}
                    onChange={(e) => setNewDriver({...newDriver, serviceType: e.target.value})}
                    style={{ padding: '0.75rem', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '1rem' }}
                    required
                  >
                    <option value="">Select service type</option>
                    <option value="Standard">Standard Service</option>
                    <option value="Premium">Premium Service</option>
                    <option value="Luxury">Luxury Service</option>
                    <option value="Delivery">Delivery Service</option>
                    <option value="Airport">Airport Transfer</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ flex: 1, padding: '0.875rem', fontSize: '1rem' }}
                  >
                    <Plus size={20} />
                    Add Driver
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setShowAddModal(false)}
                    style={{ flex: 1, padding: '0.875rem', fontSize: '1rem', background: '#e2e8f0', color: '#2d3748' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Driver Detail Modal */}
      {showModal && selectedDriver && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Driver Details</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="driver-detail-section">
                <div className="driver-avatar-modal">
                  <Users size={60} />
                </div>
                <h3>{selectedDriver.name}</h3>
                <div 
                  className="status-badge-large"
                  style={{ background: getStatusColor(selectedDriver.status) }}
                >
                  {getStatusIcon(selectedDriver.status)}
                  {selectedDriver.status}
                </div>
              </div>

              <div className="detail-grid">
                <div className="detail-row">
                  <strong>Email:</strong>
                  {isEditing ? (
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                      className="edit-input"
                    />
                  ) : (
                    <span>{selectedDriver.email}</span>
                  )}
                </div>
                <div className="detail-row">
                  <strong>Phone:</strong>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                      className="edit-input"
                    />
                  ) : (
                    <span>{selectedDriver.phone}</span>
                  )}
                </div>
                <div className="detail-row">
                  <strong>Location:</strong>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.location}
                      onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                      className="edit-input"
                    />
                  ) : (
                    <span>{selectedDriver.location}</span>
                  )}
                </div>
                <div className="detail-row">
                  <strong>Vehicle Type:</strong>
                  {isEditing ? (
                    <select
                      value={editForm.vehicleType}
                      onChange={(e) => setEditForm({...editForm, vehicleType: e.target.value})}
                      className="edit-input"
                    >
                      <option value="Sedan">Sedan</option>
                      <option value="SUV">SUV</option>
                      <option value="Motorcycle">Motorcycle</option>
                      <option value="Van">Van</option>
                    </select>
                  ) : (
                    <span>{selectedDriver.vehicleType}</span>
                  )}
                </div>
                <div className="detail-row">
                  <strong>Vehicle Brand:</strong>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.vehicleBrand}
                      onChange={(e) => setEditForm({...editForm, vehicleBrand: e.target.value})}
                      className="edit-input"
                    />
                  ) : (
                    <span>{selectedDriver.vehicleBrand}</span>
                  )}
                </div>
                <div className="detail-row">
                  <strong>License Plate:</strong>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.licensePlate}
                      onChange={(e) => setEditForm({...editForm, licensePlate: e.target.value})}
                      className="edit-input"
                    />
                  ) : (
                    <span>{selectedDriver.licensePlate}</span>
                  )}
                </div>
                <div className="detail-row">
                  <strong>Rating:</strong>
                  <span>⭐ {selectedDriver.rating}</span>
                </div>
                <div className="detail-row">
                  <strong>Total Rides:</strong>
                  <span>{selectedDriver.totalRides}</span>
                </div>
                <div className="detail-row">
                  <strong>Completed Rides:</strong>
                  <span>{selectedDriver.completedRides}</span>
                </div>
                <div className="detail-row">
                  <strong>Success Rate:</strong>
                  <span>{selectedDriver.totalRides > 0 ? ((selectedDriver.completedRides / selectedDriver.totalRides) * 100).toFixed(1) : '0.0'}%</span>
                </div>
                <div className="detail-row">
                  <strong>Joined Date:</strong>
                  <span>{selectedDriver.joinedDate}</span>
                </div>
                <div className="detail-row">
                  <strong>Last Active:</strong>
                  <span>{selectedDriver.lastActive}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Drivers;
