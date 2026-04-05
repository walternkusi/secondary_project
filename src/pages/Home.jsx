import { Link } from 'react-router-dom';
import { Shield, Clock, MapPin, Users, ArrowRight, Car, UserCheck, Heart } from 'lucide-react';

function Home() {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Get Home <span className="highlight">Safely</span>
          </h1>
          <p className="hero-subtitle">
            UMUSARE is here to help you arrive home safely and reduce accidents on the road.
            Whether you've had a night out or need a safe ride, we've got you covered.
          </p>
          <div className="hero-buttons">
            <Link to="/share-location" className="btn btn-primary">
              <MapPin size={20} />
              Request a Ride
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Sign Up Now
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <div className="hero-image-container">
            <img 
              src="https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800&h=600&fit=crop" 
              alt="Happy people enjoying a car journey together"
              className="hero-main-image"
            />
            <div className="hero-image-overlay">
              <Shield size={80} strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </section>

      {/* About Section with Images */}
      <section className="about-section">
        <div className="section-header">
          <h2>About UMUSARE</h2>
          <p>Your trusted partner for safe transportation</p>
        </div>
        <div className="about-content-with-images">
          <div className="about-images-grid">
            <div className="about-image-card">
              <img 
                src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400&h=300&fit=crop" 
                alt="Driver helping passenger into car"
                className="about-image"
              />
              <div className="about-image-caption">
                <Car size={24} />
                <span>Professional Service</span>
              </div>
            </div>
            <div className="about-image-card">
              <img 
                src="https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=400&h=300&fit=crop" 
                alt="Safe driving at night"
                className="about-image"
              />
              <div className="about-image-caption">
                <Shield size={24} />
                <span>Safe Journey Home</span>
              </div>
            </div>
            <div className="about-image-card">
              <img 
                src="https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=400&h=300&fit=crop" 
                alt="Friendly driver assisting passenger"
                className="about-image"
              />
              <div className="about-image-caption">
                <Heart size={24} />
                <span>Care & Compassion</span>
              </div>
            </div>
          </div>
          <div className="about-text-content">
            <p className="about-text">
              UMUSARE is a revolutionary service designed to ensure that everyone gets home safely, 
              especially after a night out. We understand the importance of road safety and are committed 
              to reducing accidents by providing reliable, professional drivers who will get you to your 
              destination safely.
            </p>
            <p className="about-text">
              Our platform connects users with nearby drivers in real-time, making it easy to request 
              a ride whenever you need one. You can use our service as a registered customer or as a guest - 
              the choice is yours.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="section-header">
          <h2>Why Choose UMUSARE?</h2>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <Shield size={40} />
            </div>
            <h3>Safe & Secure</h3>
            <p>All our drivers are verified and trained to ensure your safety throughout the journey.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <Clock size={40} />
            </div>
            <h3>24/7 Availability</h3>
            <p>We're available round the clock, whenever you need a safe ride home.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <MapPin size={40} />
            </div>
            <h3>Real-Time Tracking</h3>
            <p>Share your location and get matched with the nearest available driver instantly.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <Users size={40} />
            </div>
            <h3>Easy Communication</h3>
            <p>Seamless communication between riders and drivers through our platform.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Ready to Get Started?</h2>
        <p>Join thousands of users who trust UMUSARE for their safe journey home</p>
        <Link to="/login" className="btn btn-primary btn-large">
          Get Started Today
        </Link>
      </section>
    </div>
  );
}

export default Home;
