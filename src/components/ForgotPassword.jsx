import { useState } from 'react';
import { Mail, Phone, Lock, X, Loader, CheckCircle } from 'lucide-react';
import { forgotPassword, verifyResetToken, resetPassword } from '../services/api';

function ForgotPassword({ onClose }) {
  const [step, setStep] = useState(1); // 1: Request, 2: Verify Token, 3: Reset Password
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    token: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await forgotPassword({
        email: formData.email,
        phone: formData.phone
      });

      if (!result.success) {
        alert(result.message);
        setLoading(false);
        return;
      }

      setUserId(result.userId);
      alert(`Reset code sent! Your code is: ${result.token}\n(In production, this would be sent via SMS/Email)`);
      setStep(2);
    } catch (error) {
      console.error('Request reset error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyToken = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await verifyResetToken({
        email: formData.email,
        token: formData.token
      });

      if (!result.success) {
        alert(result.message);
        setLoading(false);
        return;
      }

      setUserId(result.userId);
      setStep(3);
    } catch (error) {
      console.error('Verify token error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    if (formData.newPassword.length < 6) {
      alert('Password must be at least 6 characters!');
      return;
    }

    setLoading(true);

    try {
      const result = await resetPassword({
        userId: userId,
        newPassword: formData.newPassword
      });

      if (!result.success) {
        alert(result.message);
        setLoading(false);
        return;
      }

      alert('Password reset successfully! You can now login with your new password.');
      onClose();
    } catch (error) {
      console.error('Reset password error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h2>Reset Password</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Step 1: Request Reset */}
          {step === 1 && (
            <form onSubmit={handleRequestReset}>
              <p style={{ marginBottom: '1.5rem', color: '#4a5568' }}>
                Enter your email and phone number to receive a password reset code.
              </p>

              <div className="form-group">
                <label htmlFor="reset-email">
                  <Mail size={18} />
                  Email Address
                </label>
                <input
                  type="email"
                  id="reset-email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reset-phone">
                  <Phone size={18} />
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="reset-phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+250 788 123 456"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader size={18} className="spinner" />
                    Sending Code...
                  </>
                ) : (
                  'Send Reset Code'
                )}
              </button>
            </form>
          )}

          {/* Step 2: Verify Token */}
          {step === 2 && (
            <form onSubmit={handleVerifyToken}>
              <div style={{ 
                background: '#f0fdf4', 
                padding: '1rem', 
                borderRadius: '8px', 
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <CheckCircle size={20} color="#22c55e" />
                <small style={{ color: '#166534' }}>
                  Reset code has been sent to your phone and email.
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="reset-token">
                  <Lock size={18} />
                  Reset Code
                </label>
                <input
                  type="text"
                  id="reset-token"
                  name="token"
                  value={formData.token}
                  onChange={handleChange}
                  placeholder="Enter 6-digit code"
                  maxLength="6"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader size={18} className="spinner" />
                    Verifying...
                  </>
                ) : (
                  'Verify Code'
                )}
              </button>

              <button 
                type="button" 
                onClick={() => setStep(1)} 
                className="btn btn-secondary btn-full"
                style={{ marginTop: '0.75rem' }}
              >
                Back
              </button>
            </form>
          )}

          {/* Step 3: Reset Password */}
          {step === 3 && (
            <form onSubmit={handleResetPassword}>
              <p style={{ marginBottom: '1.5rem', color: '#4a5568' }}>
                Enter your new password.
              </p>

              <div className="form-group">
                <label htmlFor="new-password">
                  <Lock size={18} />
                  New Password
                </label>
                <input
                  type="password"
                  id="new-password"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Enter new password"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirm-new-password">
                  <Lock size={18} />
                  Confirm New Password
                </label>
                <input
                  type="password"
                  id="confirm-new-password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm new password"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader size={18} className="spinner" />
                    Resetting...
                  </>
                ) : (
                  'Reset Password'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
