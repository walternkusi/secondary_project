import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, Clock, Users } from 'lucide-react';

function About() {
  return (
    <div className="about-page">
      <section className="page-hero">
        <h1>About UMUSARE</h1>
        <p>Get to know us better</p>
      </section>

      <section className="about-content">
        <div className="about-story">
          <h2>Our Story</h2>
          <p>
            UMUSARE was founded with a simple yet powerful mission: to ensure that everyone 
            gets home safely, especially after a night out. We recognized the growing need 
            for a reliable, safe transportation service that prioritizes the well-being of 
            our community.
          </p>
          <p>
            Our name "UMUSARE" reflects our commitment to being a bridge - connecting people 
            who need safe rides with professional drivers who can provide them. We're not just 
            a ride service; we're a community dedicated to reducing accidents and saving lives.
          </p>
        </div>

        <div className="mission-vision">
          <div className="mission-card">
            <h3>Our Mission</h3>
            <p>
              To provide safe, reliable transportation services that reduce road accidents 
              and ensure everyone arrives home safely, regardless of the circumstances.
            </p>
          </div>
          <div className="mission-card">
            <h3>Our Vision</h3>
            <p>
              To become the most trusted safe ride service, creating a culture where 
              choosing a safe ride home is the norm, not the exception.
            </p>
          </div>
        </div>

        <div className="stats-section">
          <div className="stat-card">
            <Users size={40} />
            <h3>1000+</h3>
            <p>Happy Customers</p>
          </div>
          <div className="stat-card">
            <Users size={40} />
            <h3>50+</h3>
            <p>Verified Drivers</p>
          </div>
          <div className="stat-card">
            <Clock size={40} />
            <h3>24/7</h3>
            <p>Service Available</p>
          </div>
        </div>
      </section>

      <section className="contact-section">
        <h2>Contact Us</h2>
        <p className="contact-intro">
          Have questions or need assistance? We're here to help!
        </p>

        <div className="contact-grid">
          <div className="contact-card">
            <div className="contact-icon">
              <Mail size={30} />
            </div>
            <h3>Email</h3>
            <p>info@umusare.com</p>
            <p>support@umusare.com</p>
          </div>

          <div className="contact-card">
            <div className="contact-icon">
              <Phone size={30} />
            </div>
            <h3>Phone</h3>
            <p>+250 788 123 456</p>
            <p>+250 788 654 321</p>
          </div>

          <div className="contact-card">
            <div className="contact-icon">
              <MapPin size={30} />
            </div>
            <h3>Office</h3>
            <p>KG 123 St, Kigali</p>
            <p>Rwanda</p>
          </div>

          <div className="contact-card">
            <div className="contact-icon">
              <Clock size={30} />
            </div>
            <h3>Working Hours</h3>
            <p>24/7 Service</p>
            <p>Always Available</p>
          </div>
        </div>

        <div className="social-section">
          <h3>Follow Us</h3>
          <p>Stay connected with us on social media</p>
          <div className="social-links-large">
            <a href="#" className="social-link" aria-label="Facebook">
              <Facebook size={24} />
              <span>Facebook</span>
            </a>
            <a href="#" className="social-link" aria-label="Twitter">
              <Twitter size={24} />
              <span>Twitter</span>
            </a>
            <a href="#" className="social-link" aria-label="Instagram">
              <Instagram size={24} />
              <span>Instagram</span>
            </a>
            <a href="#" className="social-link" aria-label="LinkedIn">
              <Linkedin size={24} />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>
      </section>

      <section className="contact-form-section">
        <h2>Send Us a Message</h2>
        <form className="contact-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contactName">Name</label>
              <input
                type="text"
                id="contactName"
                placeholder="Your name"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="contactEmail">Email</label>
              <input
                type="email"
                id="contactEmail"
                placeholder="Your email"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="contactSubject">Subject</label>
            <input
              type="text"
              id="contactSubject"
              placeholder="What is this about?"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="contactMessage">Message</label>
            <textarea
              id="contactMessage"
              rows="5"
              placeholder="Your message"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Send Message
          </button>
        </form>
      </section>
    </div>
  );
}

export default About;
