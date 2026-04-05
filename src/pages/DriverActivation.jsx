import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Key, CheckCircle, AlertCircle, Loader, RefreshCw } from 'lucide-react';

function DriverActivation() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Enter code, 2: Set password, 3: Success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    code: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/driver/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          code: formData.code
        })
      });

      const data = await response.json();

      if (data.success) {
        setStep(2); // Move to password step
      } else {
        setError(data.message);
      }
    } catch (error) {
      console.error('Verify code error:', error);
      setError('Failed to verify code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      setLoading(false);
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters!');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/driver/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          code: formData.code,
          password: formData.password
        })
      });

      const data = await response.json();

      if (data.success) {
        setStep(3); // Move to success step
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(data.message);
      }
    } catch (error) {
      console.error('Activation error:', error);
      setError('Failed to activate account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!formData.email) {
      setError('Please enter your email first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/driver/resend-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email })
      });

      const data = await response.json();

      if (data.success) {
        alert('New activation code sent to your email!');
      } else {
        setError(data.message);
      }
    } catch (error) {
      console.error('Resend code error:', error);
      setError('Failed to resend code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container" style={{ maxWidth: '500px' }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '2rem',
          borderRadius: '12px 12px 0 0',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '0.5rem' }}>🚗</div>
          <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '28px' }}>Activate Your Driver Account</h1>
          <p style={{ margin: 0, opacity: 0.9 }}>
            {step === 1 && 'Enter your activation code'}
            {step === 2 && 'Create your password'}
            {step === 3 && 'Account activated!'}
          </p>
        </div>

        {/* Progress Steps */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1rem',
          padding: '1.5rem',
          background: '#f8f9fa'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: step >= 1 ? '#667eea' : '#cbd5e0',
            fontWeight: step === 1 ? 'bold' : 'normal'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: step >= 1 ? '#667eea' : '#cbd5e0',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>
              {step > 1 ? '✓' : '1'}
            </div>
            <span>Verify Code</span>
          </div>

          <div style={{
            width: '40px',
            height: '2px',
            background: step >= 2 ? '#667eea' : '#cbd5e0',
            alignSelf: 'center'
          }}></div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: step >= 2 ? '#667eea' : '#cbd5e0',
            fontWeight: step === 2 ? 'bold' : 'normal'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: step >= 2 ? '#667eea' : '#cbd5e0',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>
              {step > 2 ? '✓' : '2'}
            </div>
            <span>Set Password</span>
          </div>

          <div style={{
            width: '40px',
            height: '2px',
            background: step >= 3 ? '#667eea' : '#cbd5e0',
            alignSelf: 'center'
          }}></div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: step >= 3 ? '#48bb78' : '#cbd5e0',
            fontWeight: step === 3 ? 'bold' : 'normal'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: step >= 3 ? '#48bb78' : '#cbd5e0',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>
              {step >= 3 ? '✓' : '3'}
            </div>
            <span>Done</span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: '#fed7d7',
            border: '1px solid #fc8181',
            color: '#c53030',
            padding: '1rem',
            borderRadius: '8px',
            margin: '1rem 1.5rem 0',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Verify Code */}
        {step === 1 && (
          <form className="login-form" onSubmit={handleVerifyCode} style={{ padding: '1.5rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              border: '1px solid #667eea30'
            }}>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#4a5568' }}>
                📧 Check your email for the 6-digit activation code sent by the admin.
              </p>
            </div>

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
              />
            </div>

            <div className="form-group">
              <label htmlFor="code">
                <Key size={18} />
                Activation Code
              </label>
              <input
                type="text"
                id="code"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="Enter 6-digit code"
                maxLength="6"
                pattern="[0-9]{6}"
                required
                style={{
                  fontSize: '24px',
                  letterSpacing: '8px',
                  textAlign: 'center',
                  fontFamily: 'monospace'
                }}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader size={18} className="spinner" />
                  Verifying...
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  Verify Code
                </>
              )}
            </button>

            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={handleResendCode}
                disabled={loading}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#667eea',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  margin: '0 auto'
                }}
              >
                <RefreshCw size={16} />
                Resend Code
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Set Password */}
        {step === 2 && (
          <form className="login-form" onSubmit={handleActivate} style={{ padding: '1.5rem' }}>
            <div style={{
              background: '#c6f6d5',
              border: '1px solid #48bb78',
              color: '#22543d',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <CheckCircle size={20} />
              <span>Code verified! Now create your password.</span>
            </div>

            <div className="form-group">
              <label htmlFor="password">
                <Lock size={18} />
                New Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a strong password"
                minLength="6"
                required
              />
              <small style={{ display: 'block', marginTop: '0.5rem', color: '#666' }}>
                Must be at least 6 characters
              </small>
            </div>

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
                minLength="6"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader size={18} className="spinner" />
                  Activating...
                </>
              ) : (
                <>
                  <CheckCircle size={18} />
                  Activate Account
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: '#c6f6d5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem'
            }}>
              <CheckCircle size={48} color="#48bb78" />
            </div>

            <h2 style={{ color: '#48bb78', marginBottom: '1rem' }}>
              Account Activated Successfully!
            </h2>

            <p style={{ color: '#4a5568', marginBottom: '2rem' }}>
              Your driver account is now active. You can login with your email and the password you just created.
            </p>

            <div style={{
              background: '#f8f9fa',
              padding: '1.5rem',
              borderRadius: '8px',
              marginBottom: '1.5rem'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#667eea' }}>🎯 Next Steps:</h3>
              <ol style={{ textAlign: 'left', margin: 0, paddingLeft: '1.5rem', color: '#4a5568' }}>
                <li>Login with your credentials</li>
                <li>Complete your driver profile</li>
                <li>Join the driver community chat</li>
                <li>Start accepting rides!</li>
              </ol>
            </div>

            <p style={{ fontSize: '0.9rem', color: '#666' }}>
              Redirecting to login page in 3 seconds...
            </p>

            <button
              onClick={() => navigate('/login')}
              className="btn btn-primary btn-full"
              style={{ marginTop: '1rem' }}
            >
              Go to Login Now
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="form-footer">
          <p>
            Already activated?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="toggle-btn"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default DriverActivation;
