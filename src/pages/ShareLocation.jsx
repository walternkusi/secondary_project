import { useState, useEffect, useRef } from 'react';
import { useRides } from '../context/RideContext';
import { MapPin, Navigation, User, Phone, MessageSquare, Send, Loader, Mail, Crosshair, MapPinned, Satellite } from 'lucide-react';

function ShareLocation() {
  const { addRideRequest } = useRides();
  
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    phone: '',
    pickupLocation: '',
    destination: '',
    notes: ''
  });

  const [locationShared, setLocationShared] = useState(false);
  const [loading, setLoading] = useState(false);
  const [coordinates, setCoordinates] = useState(null);
  const [isRegisteredUser, setIsRegisteredUser] = useState(false);
  const [userDetails, setUserDetails] = useState(null);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [watchId, setWatchId] = useState(null);
  const [locationError, setLocationError] = useState(null);

  // Check if user is logged in
  useEffect(() => {
    const userEmail = localStorage.getItem('userEmail');
    const userName = localStorage.getItem('userName');
    const userRole = localStorage.getItem('userRole');
    
    if (userEmail && userName && userRole === 'customer') {
      setIsRegisteredUser(true);
      setUserDetails({ email: userEmail, name: userName });
      setFormData(prev => ({
        ...prev,
        email: userEmail,
        name: userName
      }));
    }
  }, []);

  // Fetch user from backend when email is provided
  const fetchUserByEmail = async (email) => {
    try {
      const response = await fetch(`http://localhost:5000/api/users`);
      const data = await response.json();
      if (data.success && data.users && data.users.length > 0) {
        const user = data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user && user.user_type === 'customer') {
          // User found in database
          setFormData(prev => ({
            ...prev,
            name: user.name,
            phone: user.phone
          }));
          setIsRegisteredUser(true);
          setUserDetails({ email: user.email, name: user.name });
        } else {
          // User not found - reset to guest mode
          setIsRegisteredUser(false);
          setUserDetails(null);
          setFormData(prev => ({
            ...prev,
            name: '',
            phone: ''
          }));
        }
      } else {
        // No users or error - treat as guest
        setIsRegisteredUser(false);
        setUserDetails(null);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      // On error, treat as guest
      setIsRegisteredUser(false);
      setUserDetails(null);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    // If email field changes, check if user exists in database
    if (name === 'email' && value.includes('@')) {
      // Only check if not already logged in from localStorage
      const storedEmail = localStorage.getItem('userEmail');
      if (!storedEmail || storedEmail !== value) {
        fetchUserByEmail(value);
      }
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsGettingLocation(true);
    setLocationError(null);

    // Request high accuracy GPS location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setCoordinates({ latitude, longitude });
        setGpsAccuracy(accuracy);
        
        // Try to get address from coordinates using reverse geocoding
        getAddressFromCoordinates(latitude, longitude);
        
        setLocationShared(true);
        setIsGettingLocation(false);
        alert(`Location captured successfully!\nAccuracy: ${Math.round(accuracy)} meters`);
      },
      (error) => {
        setIsGettingLocation(false);
        let errorMessage = 'Unable to get your location. ';
        
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Please allow location access in your browser settings.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Location request timed out. Please try again.';
            break;
          default:
            errorMessage += 'An unknown error occurred.';
        }
        
        setLocationError(errorMessage);
        alert(errorMessage + ' You can enter your location manually.');
        console.error('Geolocation error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const getAddressFromCoordinates = async (latitude, longitude) => {
    try {
      // Using OpenStreetMap Nominatim for reverse geocoding (free, no API key needed)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        {
          headers: {
            'Accept-Language': 'en'
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        const address = data.display_name || `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`;
        setFormData(prev => ({
          ...prev,
          pickupLocation: address
        }));
      } else {
        // Fallback to coordinates
        setFormData(prev => ({
          ...prev,
          pickupLocation: `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`
        }));
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      // Fallback to coordinates
      setFormData(prev => ({
        ...prev,
        pickupLocation: `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`
      }));
    }
  };

  const startLiveTracking = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    if (watchId) {
      // Already tracking
      alert('Live tracking is already active!');
      return;
    }

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setCoordinates({ latitude, longitude });
        setGpsAccuracy(accuracy);
        getAddressFromCoordinates(latitude, longitude);
        setLocationShared(true);
      },
      (error) => {
        console.error('Live tracking error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );

    setWatchId(id);
    alert('Live location tracking started! Your location will update automatically.');
  };

  const stopLiveTracking = () => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      alert('Live tracking stopped.');
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const rideRequest = {
        customer_name: formData.name,
        customer_phone: formData.phone,
        pickup_location: formData.pickupLocation,
        destination: formData.destination,
        notes: formData.notes,
        latitude: coordinates?.latitude || null,
        longitude: coordinates?.longitude || null,
        // Additional fields for compatibility
        customerName: formData.name,
        phone: formData.phone,
        pickup: formData.pickupLocation
      };

      // Add to context (this makes it appear in Dashboard immediately)
      addRideRequest(rideRequest);

      // Also try to save to backend if available
      try {
        await fetch('/api/ride-requests', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(rideRequest),
        });
      } catch (apiError) {
        console.log('Backend API not available, using local state only');
      }

      alert('Ride request submitted successfully! A nearby driver will contact you shortly.');
      
      // Reset form (keep email, name, phone if registered user)
      if (isRegisteredUser) {
        setFormData({
          email: formData.email,
          name: formData.name,
          phone: formData.phone,
          pickupLocation: '',
          destination: '',
          notes: ''
        });
      } else {
        setFormData({
          email: '',
          name: '',
          phone: '',
          pickupLocation: '',
          destination: '',
          notes: ''
        });
      }
      setLocationShared(false);
      setCoordinates(null);
    } catch (error) {
      console.error('Submit error:', error);
      alert('Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="share-location-page">
      <section className="page-hero">
        <h1>Share Your Location</h1>
        <p>Request a safe ride by sharing your location</p>
      </section>

      <div className="location-content">
        <div className="map-section">
          <div className="map-placeholder">
            <Satellite size={60} strokeWidth={1.5} />
            <h3>GPS Location Services</h3>
            <p>Use your device's GPS for accurate location</p>
            
            <div className="gps-controls">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={handleGetCurrentLocation}
                disabled={isGettingLocation}
                style={{ marginBottom: '10px', width: '100%' }}
              >
                {isGettingLocation ? (
                  <>
                    <Loader size={20} className="spinner" />
                    Getting Location...
                  </>
                ) : (
                  <>
                    <Crosshair size={20} />
                    Get Current Location
                  </>
                )}
              </button>

              {!watchId ? (
                <button 
                  type="button" 
                  className="btn btn-primary"
                  onClick={startLiveTracking}
                  style={{ width: '100%' }}
                >
                  <MapPinned size={20} />
                  Start Live Tracking
                </button>
              ) : (
                <button 
                  type="button" 
                  className="btn btn-danger"
                  onClick={stopLiveTracking}
                  style={{ width: '100%', backgroundColor: '#ef4444' }}
                >
                  <MapPinned size={20} />
                  Stop Live Tracking
                </button>
              )}
            </div>

            {locationShared && coordinates && (
              <div className="location-status" style={{ marginTop: '15px' }}>
                <span className="status-indicator"></span>
                <div>
                  <strong>Location Captured</strong>
                  <p style={{ fontSize: '0.85rem', margin: '5px 0 0 0' }}>
                    📍 {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}
                  </p>
                  {gpsAccuracy && (
                    <p style={{ fontSize: '0.85rem', margin: '5px 0 0 0', color: gpsAccuracy < 50 ? '#10b981' : '#f59e0b' }}>
                      🎯 Accuracy: ±{Math.round(gpsAccuracy)}m
                    </p>
                  )}
                  {watchId && (
                    <p style={{ fontSize: '0.85rem', margin: '5px 0 0 0', color: '#3b82f6' }}>
                      🔄 Live tracking active
                    </p>
                  )}
                </div>
              </div>
            )}

            {locationError && (
              <div style={{ 
                marginTop: '15px', 
                padding: '10px', 
                backgroundColor: '#fee2e2', 
                borderRadius: '8px',
                color: '#991b1b',
                fontSize: '0.9rem'
              }}>
                ⚠️ {locationError}
              </div>
            )}

            <p className="map-note" style={{ marginTop: '15px' }}>
              💡 Tip: Enable location permissions for best accuracy
            </p>
          </div>
        </div>

        <div className="form-section">
          <div className="form-card">
            <h2>Request a Ride</h2>
            <p className="form-description">
              {isRegisteredUser 
                ? `Welcome back, ${formData.name}! Fill in your ride details.`
                : 'Fill in your details and we\'ll connect you with the nearest available driver'}
            </p>

            <form onSubmit={handleSubmit} className="location-form">
              <div className="form-group">
                <label htmlFor="email">
                  <Mail size={18} />
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  disabled={isRegisteredUser && userDetails}
                  style={isRegisteredUser && userDetails ? { backgroundColor: '#f0f0f0', cursor: 'not-allowed' } : {}}
                />
                {isRegisteredUser && userDetails && (
                  <small style={{ color: '#10b981', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>
                    ✓ Registered user detected - Name and phone auto-filled
                  </small>
                )}
                {formData.email && !isRegisteredUser && formData.email.includes('@') && (
                  <small style={{ color: '#f59e0b', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>
                    ⓘ Email not found in our system - Please fill all fields below
                  </small>
                )}
              </div>
              {/* Hide name and phone fields for registered users */}
              {!isRegisteredUser && (
                <>
                  <div className="form-group">
                    <label htmlFor="name">
                      <User size={18} />
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">
                      <Phone size={18} />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+250 788 123 456"
                      required
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label htmlFor="pickupLocation">
                  <MapPin size={18} />
                  Pickup Location
                </label>
                <input
                  type="text"
                  id="pickupLocation"
                  name="pickupLocation"
                  value={formData.pickupLocation}
                  onChange={handleChange}
                  placeholder="Enter pickup address or use current location"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="destination">
                  <Navigation size={18} />
                  Destination
                </label>
                <input
                  type="text"
                  id="destination"
                  name="destination"
                  value={formData.destination}
                  onChange={handleChange}
                  placeholder="Where do you want to go?"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="notes">
                  <MessageSquare size={18} />
                  Additional Notes (Optional)
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Any special instructions for the driver?"
                  rows="3"
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader size={20} className="spinner" />
                    Submitting Request...
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    Request Ride Now
                  </>
                )}
              </button>
            </form>

            <div className="form-info">
              <p>
                <strong>Note:</strong> Once you submit your request, nearby drivers will be notified 
                and one will contact you shortly to confirm the pickup.
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="location-features">
        <h2>How Location Sharing Works</h2>
        <div className="features-grid">
          <div className="feature-item">
            <div className="feature-number">1</div>
            <h3>Share Your Location</h3>
            <p>Use your device's GPS or enter your address manually</p>
          </div>
          <div className="feature-item">
            <div className="feature-number">2</div>
            <h3>Automatic Matching</h3>
            <p>We find the nearest available driver in your area</p>
          </div>
          <div className="feature-item">
            <div className="feature-number">3</div>
            <h3>Direct Contact</h3>
            <p>Driver contacts you to confirm pickup details</p>
          </div>
          <div className="feature-item">
            <div className="feature-number">4</div>
            <h3>Safe Journey</h3>
            <p>Enjoy a safe ride to your destination</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ShareLocation;
