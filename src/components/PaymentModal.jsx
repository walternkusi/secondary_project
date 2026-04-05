import { useState } from 'react';
import { DollarSign, CreditCard, Smartphone, Banknote, X, CheckCircle } from 'lucide-react';

function PaymentModal({ isOpen, onClose, onConfirm, defaultAmount = 5000, fareBreakdown = null }) {
  const [fare, setFare] = useState(defaultAmount);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [processing, setProcessing] = useState(false);

  const paymentMethods = [
    {
      id: 'cash',
      name: 'Cash',
      icon: Banknote,
      color: '#48bb78',
      description: 'Pay with physical cash'
    },
    {
      id: 'momo',
      name: 'Mobile Money',
      icon: Smartphone,
      color: '#fbbf24',
      description: 'MTN/Airtel MoMo',
      requiresPhone: true
    },
    {
      id: 'card',
      name: 'Debit/Credit Card',
      icon: CreditCard,
      color: '#667eea',
      description: 'Mastercard, Visa, etc.'
    },
    {
      id: 'bk',
      name: 'Bank of Kigali',
      icon: CreditCard,
      color: '#0066cc',
      description: 'BK Mobile/Card'
    },
    {
      id: 'equity',
      name: 'Equity Bank',
      icon: CreditCard,
      color: '#dc2626',
      description: 'Equity Mobile/Card'
    },
    {
      id: 'visa',
      name: 'Visa',
      icon: CreditCard,
      color: '#1a1f71',
      description: 'Visa Card Payment'
    }
  ];

  const handleConfirm = () => {
    if (!paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    if (fare <= 0) {
      alert('Please enter a valid fare amount');
      return;
    }

    const selectedMethod = paymentMethods.find(m => m.id === paymentMethod);
    if (selectedMethod?.requiresPhone && !mobileNumber) {
      alert('Please enter mobile number for mobile money payment');
      return;
    }

    setProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      onConfirm({
        amount: fare,
        method: paymentMethod,
        mobileNumber: mobileNumber || null
      });
      setProcessing(false);
      handleClose();
    }, 1500);
  };

  const handleClose = () => {
    setFare(defaultAmount);
    setPaymentMethod('');
    setMobileNumber('');
    setProcessing(false);
    onClose();
  };

  if (!isOpen) return null;

  const selectedMethod = paymentMethods.find(m => m.id === paymentMethod);

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content payment-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <DollarSign size={24} />
            Confirm Payment
          </h2>
          <button className="modal-close" onClick={handleClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-body">
          {/* Fare Breakdown (if available) */}
          {fareBreakdown && (
            <div className="fare-breakdown-box">
              <h4>📊 Fare Calculation</h4>
              <div className="fare-detail-row">
                <span>Distance:</span>
                <strong>{fareBreakdown.distanceKm} km</strong>
              </div>
              {fareBreakdown.durationMinutes > 0 && (
                <div className="fare-detail-row">
                  <span>Duration:</span>
                  <strong>{fareBreakdown.durationMinutes} mins</strong>
                </div>
              )}
              <div className="fare-detail-row">
                <span>Base Fare:</span>
                <strong>{fareBreakdown.baseFare.toLocaleString()} RWF</strong>
              </div>
              <div className="fare-detail-row">
                <span>Distance Charge:</span>
                <strong>{fareBreakdown.distanceFare.toLocaleString()} RWF</strong>
              </div>
              {fareBreakdown.timeFare > 0 && (
                <div className="fare-detail-row">
                  <span>Time Charge:</span>
                  <strong>{fareBreakdown.timeFare.toLocaleString()} RWF</strong>
                </div>
              )}
              {fareBreakdown.multiplierReason && (
                <div className="fare-detail-row highlight">
                  <span>{fareBreakdown.multiplierReason}:</span>
                  <strong>×{fareBreakdown.multiplier}</strong>
                </div>
              )}
              <div className="fare-detail-row total">
                <span>Calculated Fare:</span>
                <strong>{fareBreakdown.total.toLocaleString()} RWF</strong>
              </div>
            </div>
          )}

          {/* Fare Amount */}
          <div className="payment-section">
            <label className="payment-label">Fare Amount (RWF)</label>
            <input
              type="number"
              className="payment-input"
              value={fare}
              onChange={(e) => setFare(parseInt(e.target.value) || 0)}
              min="0"
              step="100"
              placeholder="Enter fare amount"
              readOnly={fareBreakdown !== null}
            />
            {fareBreakdown && (
              <small className="payment-hint">
                ✅ Fare automatically calculated based on distance and time
              </small>
            )}
          </div>

          {/* Payment Methods */}
          <div className="payment-section">
            <label className="payment-label">Select Payment Method</label>
            <div className="payment-methods-grid">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const isSelected = paymentMethod === method.id;
                
                return (
                  <div
                    key={method.id}
                    className={`payment-method-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod(method.id)}
                    style={{
                      borderColor: isSelected ? method.color : '#e2e8f0'
                    }}
                  >
                    <div 
                      className="payment-icon"
                      style={{ background: method.color }}
                    >
                      <Icon size={24} color="white" />
                    </div>
                    <div className="payment-info">
                      <h4>{method.name}</h4>
                      <p>{method.description}</p>
                    </div>
                    {isSelected && (
                      <CheckCircle 
                        size={20} 
                        color={method.color}
                        className="check-icon"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Number Input for Mobile Money */}
          {selectedMethod?.requiresPhone && (
            <div className="payment-section">
              <label className="payment-label">Mobile Number</label>
              <input
                type="tel"
                className="payment-input"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="+250 788 123 456"
              />
              <small className="payment-hint">
                Enter the mobile number for {selectedMethod.name} payment
              </small>
            </div>
          )}

          {/* Payment Summary */}
          {paymentMethod && (
            <div className="payment-summary">
              <h4>Payment Summary</h4>
              <div className="summary-row">
                <span>Fare Amount:</span>
                <strong>{fare.toLocaleString()} RWF</strong>
              </div>
              <div className="summary-row">
                <span>Payment Method:</span>
                <strong>{selectedMethod?.name}</strong>
              </div>
              {mobileNumber && (
                <div className="summary-row">
                  <span>Mobile Number:</span>
                  <strong>{mobileNumber}</strong>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="payment-actions">
            <button 
              className="btn btn-secondary"
              onClick={handleClose}
              disabled={processing}
            >
              Cancel
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleConfirm}
              disabled={processing || !paymentMethod}
            >
              {processing ? (
                <>
                  <span className="spinner"></span>
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle size={20} />
                  Confirm Payment
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentModal;
