import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRides } from '../context/RideContext';
import { useDrivers } from '../context/DriverContext';
import { Star, Phone, User, MapPin, Navigation, CheckCircle, MessageSquare } from 'lucide-react';

function RateDriver() {
  const navigate = useNavigate();
  const { getCompletedRideByPhone, rateDriver } = useRides();
  const { addDriverRating } = useDrivers();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [completedRide, setCompletedRide] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleFindRide = (e) => {
    e.preventDefault();
    const ride = getCompletedRideByPhone(phoneNumber);
    
    if (ride) {
      setCompletedRide(ride);
    } else {
      alert('No completed and paid ride found for this phone number. Please make sure payment has been confirmed, or you may have already rated this ride.');
    }
  };

  const handleSubmitRating = (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      alert('Please select a rating before submitting.');
      return;
    }

    // Save rating to ride
    rateDriver(completedRide.id, rating, feedback);
    
    // Update driver's average rating
    if (completedRide.assignedDriverId) {
      addDriverRating(completedRide.assignedDriverId, rating);
    }

    setSubmitted(true);
    
    setTimeout(() => {
      navigate('/');
    }, 3000);
  };

  const renderStars = () => {
    return [1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={48}
        className="star-icon"
        fill={star <= (hoveredRating || rating) ? '#fbbf24' : 'none'}
        color={star <= (hoveredRating || rating) ? '#fbbf24' : '#cbd5e0'}
        onMouseEnter={() => setHoveredRating(star)}
        onMouseLeave={() => setHoveredRating(0)}
        onClick={() => setRating(star)}
        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
      />
    ));
  };

  if (submitted) {
    return (
      <div className="rate-driver-page">
        <section className="page-hero">
          <h1>Thank You!</h1>
          <p>Your feedback helps us improve our service</p>
        </section>

        <div className="rate-content">
          <div className="success-card">
            <div className="success-icon">
              <CheckCircle size={80} color="#48bb78" />
            </div>
            <h2>Rating Submitted Successfully!</h2>
            <p>Thank you for rating your driver. Your feedback is valuable to us.</p>
            <div className="rating-display">
              <div className="stars-display">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={32}
                    fill={star <= rating ? '#fbbf24' : 'none'}
                    color={star <= rating ? '#fbbf24' : '#cbd5e0'}
                  />
                ))}
              </div>
              <p className="rating-text">{rating} out of 5 stars</p>
            </div>
            <p className="redirect-text">Redirecting to home page...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rate-driver-page">
      <section className="page-hero">
        <h1>Rate Your Driver</h1>
        <p>Share your experience and help us maintain quality service</p>
      </section>

      <div className="rate-content">
        {!completedRide ? (
          <div className="rate-card">
            <h2>Find Your Ride</h2>
            <p className="card-description">
              Enter the phone number you used to request the ride
            </p>

            <form onSubmit={handleFindRide} className="find-ride-form">
              <div className="form-group">
                <label htmlFor="phone">
                  <Phone size={18} />
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+250 788 123 456"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                <Phone size={20} />
                Find My Ride
              </button>
            </form>

            <div className="info-box">
              <p>
                <strong>Note:</strong> You can only rate a ride after payment has been confirmed. 
                Make sure to use the same phone number you provided when requesting the ride.
              </p>
            </div>
          </div>
        ) : (
          <div className="rate-card">
            <h2>Rate Your Experience</h2>
            
            <div className="ride-summary">
              <h3>Ride Details</h3>
              <div className="ride-info">
                <div className="info-row">
                  <User size={18} />
                  <div>
                    <small>Driver</small>
                    <strong>{completedRide.assignedDriver || 'Driver'}</strong>
                  </div>
                </div>
                <div className="info-row">
                  <MapPin size={18} />
                  <div>
                    <small>From</small>
                    <strong>{completedRide.pickup_location || completedRide.pickup}</strong>
                  </div>
                </div>
                <div className="info-row">
                  <Navigation size={18} />
                  <div>
                    <small>To</small>
                    <strong>{completedRide.destination}</strong>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitRating} className="rating-form">
              <div className="rating-section">
                <label>How would you rate your driver?</label>
                <div className="stars-container">
                  {renderStars()}
                </div>
                {rating > 0 && (
                  <p className="rating-label">
                    {rating === 1 && 'Poor'}
                    {rating === 2 && 'Fair'}
                    {rating === 3 && 'Good'}
                    {rating === 4 && 'Very Good'}
                    {rating === 5 && 'Excellent'}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="feedback">
                  <MessageSquare size={18} />
                  Additional Feedback (Optional)
                </label>
                <textarea
                  id="feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Tell us more about your experience..."
                  rows="4"
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-full"
                disabled={rating === 0}
              >
                <CheckCircle size={20} />
                Submit Rating
              </button>
            </form>
          </div>
        )}
      </div>

      <section className="rating-info">
        <h2>Why Rate Your Driver?</h2>
        <div className="features-grid">
          <div className="feature-item">
            <div className="feature-icon" style={{ background: '#667eea' }}>
              <Star size={32} />
            </div>
            <h3>Improve Service</h3>
            <p>Your feedback helps drivers improve their service quality</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon" style={{ background: '#48bb78' }}>
              <CheckCircle size={32} />
            </div>
            <h3>Recognize Excellence</h3>
            <p>Good ratings reward drivers who provide excellent service</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon" style={{ background: '#f6ad55' }}>
              <User size={32} />
            </div>
            <h3>Help Others</h3>
            <p>Your ratings help other customers choose reliable drivers</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default RateDriver;
