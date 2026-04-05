import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Mail, Lock, Phone, UserPlus, Shield, AlertCircle, Loader } from 'lucide-react';
import { signUp, login } from '../services/api';
import ForgotPassword from '../components/ForgotPassword';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  // Always set to customer for signup - drivers added by admin only
  const [userType] = useState('customer');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  // Check if this is an admin-only login request
  const searchParams = new URLSearchParams(location.search);
  const adminOnly = searchParams.get('adminOnly') === 'true';
  const redirectTo = searchParams.get('redirect') || 'dashboard';

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Login
        const result = await login({
          email: formData.email,
          password: formData.password
        });

        if (!result.user) {
          alert(result.message || 'Login failed');
          setLoading(false);
          
          // If driver needs activation, redirect to activation page
          if (result.needsActivation) {
            navigate('/driver-activation');
          }
          return;
        }

        // Check admin-only access
        if (adminOnly && result.user.user_type !== 'admin') {
          alert('Access Denied! Only administrators can access this page.');
          setLoading(false);
          return;
        }

        // Store user data
        localStorage.setItem('userRole', result.user.user_type);
        localStorage.setItem('userEmail', result.user.email);
        localStorage.setItem('userId', result.user.id);
        localStorage.setItem('userName', result.user.name);

        // Dispatch custom event to notify navbar of login
        window.dispatchEvent(new Event('userLoggedIn'));

        alert('Login successful!');

        // Navigate based on user type
        if (result.user.user_type === 'admin') {
          navigate(`/${redirectTo}`);
        } else if (result.user.user_type === 'driver') {
          navigate('/driver-portal');
        } else {
          navigate('/');
        }
      } else {
        // Sign up - only customers can register publicly
        // Validate passwords match
        if (formData.password !== formData.confirmPassword) {
          alert('Passwords do not match!');
          setLoading(false);
          return;
        }

        const result = await signUp({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          user_type: 'customer' // Only customers can sign up publicly
        });

        if (!result.user) {
          alert(result.message || 'Registration failed');
          setLoading(false);
          return;
        }

        alert('Registration successful! Please login.');
        
        // Switch to login form
        setIsLogin(true);
        setFormData({
          name: '',
          email: formData.email, // Keep email for convenience
          phone: '',
          password: '',
          confirmPassword: ''
        });
      }
    } catch (error) {
      console.error('Form submission error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleForm = () => {
    setIsLogin(!isLogin);
    setFormData({
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: ''
    });
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {adminOnly && (
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '12px 12px 0 0',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1rem'
          }}>
            <AlertCircle size={24} />
            <div>
              <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Admin Access Required</strong>
              <small>You must login as an administrator to access {redirectTo === 'dashboard' ? 'the Dashboard' : 'Drivers Management'}</small>
            </div>
          </div>
        )}
        
        <div className="login-header">
          <h1>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
          <p>
            {isLogin 
              ? adminOnly ? 'Sign in with admin credentials' : 'Sign in to access your UMUSARE account'
              : 'Join UMUSARE as a customer for safe rides'}
          </p>
        </div>

        {!isLogin && (
          <div style={{
            background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            border: '1px solid #667eea30'
          }}>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#4a5568' }}>
              <strong style={{ color: '#667eea' }}>📝 Note:</strong> Public registration is for customers only. 
              Drivers are added by administrators through the admin dashboard.
            </p>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="name">
                <User size={18} />
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>
          )}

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
              placeholder={adminOnly ? "Use admin email (e.g., admin@umusare.rw)" : "Enter your email"}
              required
            />
            {adminOnly && (
              <small style={{ 
                display: 'block', 
                marginTop: '0.5rem', 
                color: '#667eea', 
                fontSize: '0.85rem',
                fontWeight: '500'
              }}>
                💡 Hint: Use an email containing "admin" or admin@umusare.rw
              </small>
            )}
          </div>

          {!isLogin && (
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
          )}

          <div className="form-group">
            <label htmlFor="password">
              <Lock size={18} />
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="confirmPassword">
                <Lock size={18} />
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
              />
            </div>
          )}

          {isLogin && (
            <div className="form-options">
              <label className="checkbox-label">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <button 
                type="button" 
                onClick={() => setShowForgotPassword(true)} 
                className="forgot-password"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Forgot password?
              </button>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? (
              <>
                <Loader size={18} className="spinner" />
                {isLogin ? 'Signing In...' : 'Creating Account...'}
              </>
            ) : (
              isLogin ? 'Sign In' : 'Create Account'
            )}
          </button>

          {isLogin && (
            <div className="guest-option">
              <p>Don't want to sign in?</p>
              <a href="/share-location" className="btn btn-secondary btn-full">
                Continue as Guest
              </a>
            </div>
          )}
        </form>

        <div className="form-footer">
          <p>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button type="button" onClick={toggleForm} className="toggle-btn">
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <ForgotPassword onClose={() => setShowForgotPassword(false)} />
      )}
    </div>
  );
}

export default Login;
