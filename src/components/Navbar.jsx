import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MapPin, LogIn, Briefcase, Home, LayoutDashboard, Users, Star, Bell, UserCog } from 'lucide-react';

function Navbar() {
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const checkAdminStatus = () => {
      const userRole = localStorage.getItem('userRole');
      setIsAdmin(userRole === 'admin');
    };

    // Check on mount and whenever location changes (after navigation/login)
    checkAdminStatus();

    // Also listen for storage changes (in case of login in another tab)
    window.addEventListener('storage', checkAdminStatus);
    
    // Custom event for same-tab login updates
    window.addEventListener('userLoggedIn', checkAdminStatus);

    return () => {
      window.removeEventListener('storage', checkAdminStatus);
      window.removeEventListener('userLoggedIn', checkAdminStatus);
    };
  }, [location]);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          <span className="logo-text">UMUSARE</span>
        </Link>
        
        <ul className="nav-menu">
          <li>
            <Link to="/" className="nav-link">
              <Home size={18} />
              <span>Home</span>
            </Link>
          </li>
          <li>
            <Link to="/services" className="nav-link">
              <Briefcase size={18} />
              <span>Our Services</span>
            </Link>
          </li>
          <li>
            <Link to="/share-location" className="nav-link">
              <MapPin size={18} />
              <span>Share Location</span>
            </Link>
          </li>
          <li>
            <Link to="/rate-driver" className="nav-link">
              <Star size={18} />
              <span>Rate Driver</span>
            </Link>
          </li>
          <li>
            <Link to="/drivers" className="nav-link">
              <Users size={18} />
              <span>Drivers</span>
            </Link>
          </li>
          <li>
            <Link to="/dashboard" className="nav-link">
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
          </li>
          {isAdmin && (
            <>
              <li>
                <Link to="/notifications" className="nav-link">
                  <Bell size={18} />
                  <span>Notifications</span>
                </Link>
              </li>
              <li>
                <Link to="/registered-users" className="nav-link">
                  <UserCog size={18} />
                  <span>Registered Users</span>
                </Link>
              </li>
            </>
          )}
          <li>
            <Link to="/login" className="nav-link nav-link-primary">
              <LogIn size={18} />
              <span>Sign In / Login</span>
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
