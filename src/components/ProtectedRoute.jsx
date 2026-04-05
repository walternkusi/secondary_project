import { Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

/**
 * ProtectedRoute Component
 * Restricts access to routes based on user role
 * 
 * @param {string} allowedRoles - Comma-separated roles (e.g., "admin,driver")
 * @param {JSX.Element} children - Component to render if authorized
 */
function ProtectedRoute({ allowedRoles, children }) {
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [redirectPath, setRedirectPath] = useState('/login');

  useEffect(() => {
    checkAuthorization();
  }, []);

  const checkAuthorization = () => {
    const userRole = localStorage.getItem('userRole');
    const userId = localStorage.getItem('userId');

    // Check if user is logged in
    if (!userRole || !userId) {
      setIsAuthorized(false);
      setRedirectPath('/login');
      setIsChecking(false);
      return;
    }

    // Check if user role is allowed
    const rolesArray = allowedRoles.split(',').map(role => role.trim());
    
    if (rolesArray.includes(userRole)) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
      
      // Redirect to appropriate page based on role
      if (userRole === 'admin') {
        setRedirectPath('/dashboard');
      } else if (userRole === 'driver') {
        setRedirectPath('/driver-portal');
      } else if (userRole === 'customer') {
        setRedirectPath('/');
      } else {
        setRedirectPath('/login');
      }
    }

    setIsChecking(false);
  };

  // Show loading while checking
  if (isChecking) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.2rem',
        color: '#667eea'
      }}>
        <div>
          <div style={{ 
            width: '50px', 
            height: '50px', 
            border: '4px solid #f3f4f6',
            borderTop: '4px solid #667eea',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          Checking authorization...
        </div>
      </div>
    );
  }

  // Redirect if not authorized
  if (!isAuthorized) {
    return <Navigate to={redirectPath} replace />;
  }

  // Render children if authorized
  return children;
}

export default ProtectedRoute;
