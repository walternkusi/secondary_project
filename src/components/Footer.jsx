import { Link } from 'react-router-dom';
import { MapPin, LogIn, Briefcase, Home, Mail, Phone, Facebook, Twitter, Instagram } from 'lucide-react';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3 className="footer-logo">UMUSARE</h3>
          <p className="footer-description">
            Your safe ride home. We're here to help you arrive safely and reduce accidents on the road.
          </p>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul className="footer-links">
            <li>
              <Link to="/">
                <Home size={16} />
                <span>Home</span>
              </Link>
            </li>
            <li>
              <Link to="/services">
                <Briefcase size={16} />
                <span>Our Services</span>
              </Link>
            </li>
            <li>
              <Link to="/share-location">
                <MapPin size={16} />
                <span>Share Location</span>
              </Link>
            </li>
            <li>
              <Link to="/login">
                <LogIn size={16} />
                <span>Sign In / Login</span>
              </Link>
            </li>
            <li>
              <Link to="/about">
                <Mail size={16} />
                <span>About Us</span>
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact Us</h4>
          <ul className="footer-contact">
            <li>
              <Mail size={16} />
              <span>info@umusare.com</span>
            </li>
            <li>
              <Phone size={16} />
              <span>+250 788 123 456</span>
            </li>
          </ul>
          <div className="social-links">
            <a href="#" aria-label="Facebook">
              <Facebook size={20} />
            </a>
            <a href="#" aria-label="Twitter">
              <Twitter size={20} />
            </a>
            <a href="#" aria-label="Instagram">
              <Instagram size={20} />
            </a>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; 2025 UMUSARE WALTER. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
