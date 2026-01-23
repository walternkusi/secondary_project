import { Car, Shield, Clock, CreditCard, Users, MapPin, Phone, CheckCircle } from 'lucide-react';

function Services() {
  return (
    <div className="services-page">
      <section className="page-hero">
        <h1>Our Services</h1>
        <p>Everything we offer to ensure your safe journey</p>
      </section>

      <section className="services-content">
        <div className="service-main">
          <div className="service-card-large">
            <div className="service-icon-large">
              <Car size={60} />
            </div>
            <h2>Safe Ride Service</h2>
            <p>
              Our primary service is providing safe rides for people who need to get home safely. 
              Whether you've been out with friends or need a reliable driver, we're here for you.
            </p>
            <ul className="service-features">
              <li>
                <CheckCircle size={20} />
                <span>Professional, verified drivers</span>
              </li>
              <li>
                <CheckCircle size={20} />
                <span>Clean and comfortable vehicles</span>
              </li>
              <li>
                <CheckCircle size={20} />
                <span>Door-to-door service</span>
              </li>
              <li>
                <CheckCircle size={20} />
                <span>Real-time ride tracking</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="services-grid">
          <div className="service-card">
            <div className="service-icon">
              <Shield size={40} />
            </div>
            <h3>Safety First</h3>
            <p>
              All our drivers undergo thorough background checks and safety training. 
              Your safety is our top priority.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">
              <Clock size={40} />
            </div>
            <h3>24/7 Availability</h3>
            <p>
              We operate round the clock, every day of the week. Whenever you need us, 
              we're just a tap away.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">
              <MapPin size={40} />
            </div>
            <h3>Location Sharing</h3>
            <p>
              Easily share your location and get matched with the nearest available driver 
              in your area.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">
              <Phone size={40} />
            </div>
            <h3>Direct Communication</h3>
            <p>
              Communicate directly with your driver through our secure platform for 
              a seamless experience.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">
              <Users size={40} />
            </div>
            <h3>Guest & Member Options</h3>
            <p>
              Use our service as a guest for one-time rides or register as a member 
              for additional benefits.
            </p>
          </div>

          <div className="service-card">
            <div className="service-icon">
              <CreditCard size={40} />
            </div>
            <h3>Flexible Payment</h3>
            <p>
              Multiple payment options including cash, mobile money, and card payments 
              for your convenience.
            </p>
          </div>
        </div>

        <div className="service-process">
          <h2>How It Works</h2>
          <div className="process-steps">
            <div className="process-step">
              <div className="step-number">1</div>
              <h3>Request a Ride</h3>
              <p>Share your location and request a ride through our platform</p>
            </div>
            <div className="process-step">
              <div className="step-number">2</div>
              <h3>Get Matched</h3>
              <p>We'll connect you with the nearest available driver</p>
            </div>
            <div className="process-step">
              <div className="step-number">3</div>
              <h3>Communicate</h3>
              <p>Contact your driver and confirm pickup details</p>
            </div>
            <div className="process-step">
              <div className="step-number">4</div>
              <h3>Arrive Safely</h3>
              <p>Enjoy a safe ride to your destination</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Services;
