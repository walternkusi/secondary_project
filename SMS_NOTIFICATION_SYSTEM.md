# SMS Notification System

## Overview
Automated SMS notification system that sends messages to customers at key points in their ride journey. The primary feature sends a "driver nearby" notification 5 minutes after driver assignment.

## Features

### 1. **Driver Nearby Notification** (5-Minute Delay)
When a driver is assigned to a ride, the system automatically schedules an SMS to be sent 5 minutes later, informing the customer that their driver is nearby.

**Message Format:**
```
UMUSARE: Your driver [Driver Name] is nearby! 
Vehicle: [Vehicle Info]. ETA: 5 mins. 
Please be ready. Thank you for choosing UMUSARE.
```

**Example:**
```
UMUSARE: Your driver Marie Mukamana is nearby! 
Vehicle: Toyota Corolla (RAD 123A). ETA: 5 mins. 
Please be ready. Thank you for choosing UMUSARE.
```

### 2. **Driver Assigned Notification** (Optional)
Immediate notification when driver is assigned.

**Message Format:**
```
UMUSARE: Driver [Driver Name] has been assigned to your ride. 
Vehicle: [Vehicle Info]. You will receive another message 
when the driver is nearby.
```

### 3. **Payment Confirmation Notification**
Sent after payment is confirmed.

**Message Format:**
```
UMUSARE: Payment of [Amount] RWF via [Method] confirmed. 
Thank you! Rate your driver at: https://umusare.rw/rate-driver
```

### 4. **Ride Completion Notification**
Sent when ride is completed.

**Message Format:**
```
UMUSARE: Thank you for riding with us! Your fare is [Amount] RWF. 
Please rate your driver at: https://umusare.rw/rate-driver
```

## Implementation

### Files Created:

#### 1. **`src/utils/smsService.js`**
Core SMS service with the following functions:

```javascript
// Send generic SMS
sendSMS(phoneNumber, message)

// Send driver nearby notification
sendDriverNearbyNotification(phoneNumber, driverName, vehicleInfo, eta)

// Send driver assigned notification
sendDriverAssignedNotification(phoneNumber, driverName, vehicleInfo)

// Send payment confirmation
sendPaymentConfirmationNotification(phoneNumber, amount, method)

// Send ride completion notification
sendRideCompletionNotification(phoneNumber, fare)

// Schedule SMS with delay
scheduleSMS(smsFunction, args, delayMinutes)

// Cancel scheduled SMS
cancelScheduledSMS(timeoutId)
```

### Files Modified:

#### 2. **`src/context/RideContext.jsx`**
Added SMS scheduling functionality:

- `smsTimeouts` state - Tracks scheduled SMS timeouts
- `scheduleDriverNearbyNotification(rideId)` - Schedules 5-minute SMS
- `cancelScheduledNotification(rideId)` - Cancels scheduled SMS
- `assignDriverToRide()` - Updated to include vehicle info
- `cancelRide()` - Updated to cancel scheduled SMS

#### 3. **`src/pages/Dashboard.jsx`**
Updated driver assignment:

- Imports `scheduleDriverNearbyNotification`
- Calls scheduling function after driver assignment
- Includes vehicle info in assignment
- Shows confirmation that SMS is scheduled

## Workflow

### Complete Customer Journey with SMS:

```
1. Customer requests ride
   ↓
2. Admin assigns driver
   ↓
   📱 SMS scheduled for 5 minutes later
   ↓
3. [5 minutes pass]
   ↓
   📱 SMS sent: "Your driver is nearby!"
   ↓
4. Driver picks up customer
   ↓
5. Driver drops off customer
   ↓
6. Payment confirmed
   ↓
   📱 SMS sent: "Payment confirmed. Rate your driver!"
```

### SMS Scheduling Flow:

```
Driver Assigned
    ↓
assignDriverToRide() called
    ↓
scheduleDriverNearbyNotification() called
    ↓
setTimeout() scheduled for 5 minutes
    ↓
Timeout ID stored in smsTimeouts
    ↓
[5 minutes later]
    ↓
sendDriverNearbyNotification() executed
    ↓
SMS sent to customer's phone
```

### Cancellation Flow:

```
Ride Cancelled
    ↓
cancelRide() called
    ↓
cancelScheduledNotification() called
    ↓
clearTimeout() cancels scheduled SMS
    ↓
Timeout ID removed from smsTimeouts
    ↓
No SMS sent
```

## Data Structure

### Ride with SMS Tracking:
```javascript
{
  id: 1,
  customer_name: "John Doe",
  customer_phone: "+250 788 123 456",
  pickup_location: "Kigali City Tower",
  destination: "Airport",
  status: "assigned",
  assignedDriverId: 2,
  assignedDriver: "Marie Mukamana",
  vehicleInfo: "Toyota Corolla (RAD 123A)",
  assignedAt: "2025-10-14T09:00:00.000Z",
  // SMS will be sent at: 09:05:00
}
```

### SMS Timeouts Tracking:
```javascript
smsTimeouts = {
  1: timeoutId_123,  // Ride ID 1
  3: timeoutId_456,  // Ride ID 3
  5: timeoutId_789   // Ride ID 5
}
```

## SMS Gateway Integration

### Current Implementation:
- **Mock/Console Logging** - For development
- Logs SMS details to console
- Simulates API delay (500ms)

### Production Integration:

#### Option 1: Africa's Talking (Recommended for Rwanda)
```javascript
const response = await fetch('https://api.africastalking.com/version1/messaging', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apiKey': process.env.REACT_APP_AFRICASTALKING_API_KEY
  },
  body: JSON.stringify({
    username: 'umusare',
    to: ['+250788123456'],
    message: 'UMUSARE: Your driver is nearby!',
    from: 'UMUSARE'
  })
});
```

**Pricing:** ~$0.01 per SMS in Rwanda

#### Option 2: Twilio
```javascript
const response = await fetch('https://api.twilio.com/2010-04-01/Accounts/{AccountSid}/Messages.json', {
  method: 'POST',
  headers: {
    'Authorization': 'Basic ' + btoa(`${ACCOUNT_SID}:${AUTH_TOKEN}`),
    'Content-Type': 'application/x-www-form-urlencoded'
  },
  body: new URLSearchParams({
    To: '+250788123456',
    From: '+1234567890',
    Body: 'UMUSARE: Your driver is nearby!'
  })
});
```

**Pricing:** ~$0.05 per SMS

#### Option 3: Pindo (Rwanda Local)
```javascript
const response = await fetch('https://api.pindo.io/v1/sms/', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${API_TOKEN}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    to: '+250788123456',
    text: 'UMUSARE: Your driver is nearby!',
    sender: 'UMUSARE'
  })
});
```

## Configuration

### Environment Variables:
```env
# SMS Gateway Configuration
REACT_APP_SMS_PROVIDER=africastalking
REACT_APP_SMS_API_KEY=your_api_key_here
REACT_APP_SMS_USERNAME=umusare
REACT_APP_SMS_SENDER_ID=UMUSARE

# SMS Timing
REACT_APP_SMS_DELAY_MINUTES=5
```

### Customizable Settings:
```javascript
// In RideContext.jsx
const SMS_DELAY_MINUTES = process.env.REACT_APP_SMS_DELAY_MINUTES || 5;

// In smsService.js
const SENDER_ID = process.env.REACT_APP_SMS_SENDER_ID || 'UMUSARE';
```

## Benefits

✅ **Automated Communication** - No manual SMS sending
✅ **Timely Updates** - Customer knows when driver is nearby
✅ **Better Experience** - Reduces customer anxiety
✅ **Professional** - Branded SMS messages
✅ **Flexible** - Easy to customize timing and messages
✅ **Cancellable** - SMS cancelled if ride is cancelled
✅ **Scalable** - Handles multiple rides simultaneously

## Testing

### Test Case 1: Normal Flow
1. Assign driver to ride
2. ✅ Check console: "SMS scheduled for ride X in 5 minutes"
3. Wait 5 minutes
4. ✅ Check console: SMS notification logged
5. ✅ Customer phone: +250 788 123 456
6. ✅ Message: "Your driver is nearby!"

### Test Case 2: Ride Cancellation
1. Assign driver to ride
2. ✅ SMS scheduled
3. Cancel ride before 5 minutes
4. ✅ Check console: "Scheduled SMS cancelled"
5. Wait 5 minutes
6. ✅ No SMS sent

### Test Case 3: Multiple Rides
1. Assign driver to Ride A
2. Assign driver to Ride B (2 mins later)
3. ✅ Two separate SMS scheduled
4. Wait 5 minutes
5. ✅ SMS for Ride A sent
6. Wait 2 more minutes
7. ✅ SMS for Ride B sent

### Test Case 4: Vehicle Info
1. Assign driver with vehicle: "Toyota (RAD 123A)"
2. Wait 5 minutes
3. ✅ SMS includes: "Vehicle: Toyota (RAD 123A)"

## Future Enhancements

### Phase 1: Additional Notifications
- Driver en route notification (immediate)
- Driver arrived notification (GPS-based)
- Pickup confirmation
- Drop-off confirmation

### Phase 2: Smart Timing
- GPS-based ETA calculation
- Dynamic SMS timing based on distance
- Traffic-aware notifications

### Phase 3: Two-Way SMS
- Customer can reply to SMS
- "Running late" notification from customer
- Cancel ride via SMS
- Track driver via SMS link

### Phase 4: Multi-Channel
- WhatsApp notifications
- Email notifications
- Push notifications (mobile app)
- In-app notifications

### Phase 5: Personalization
- Customer name in messages
- Language preferences (Kinyarwanda, French, English)
- Custom notification preferences
- Opt-in/opt-out management

## Cost Estimation

### Monthly SMS Volume (Example):
- 1000 rides/month
- 2 SMS per ride (nearby + payment)
- Total: 2000 SMS/month

### Pricing:
- **Africa's Talking:** 2000 × $0.01 = $20/month
- **Twilio:** 2000 × $0.05 = $100/month
- **Pindo:** 2000 × $0.008 = $16/month

**Recommended:** Africa's Talking or Pindo for Rwanda market

## Compliance

### Requirements:
- ✅ Customer consent (terms of service)
- ✅ Opt-out mechanism
- ✅ Data protection compliance
- ✅ Sender ID registration
- ✅ Message content approval
- ✅ Rate limiting

### Rwanda Regulations:
- Register sender ID with RURA
- Comply with data protection laws
- No spam/unsolicited messages
- Clear sender identification

## Monitoring & Analytics

### Track:
- SMS delivery rate
- SMS open rate (if supported)
- Customer response time
- Failed deliveries
- Cost per SMS
- SMS volume trends

### Alerts:
- High failure rate
- API errors
- Cost threshold exceeded
- Unusual volume

## Conclusion

The SMS notification system provides automated, timely communication with customers, enhancing their experience and reducing anxiety about driver arrival. The 5-minute "driver nearby" notification is the core feature, with room for expansion to a comprehensive notification system.

### Key Features:
✅ 5-minute delayed "driver nearby" SMS
✅ Automatic scheduling on driver assignment
✅ Cancellable if ride is cancelled
✅ Vehicle info included
✅ Ready for production SMS gateway
✅ Scalable architecture
✅ Cost-effective

The system is ready for production deployment with a real SMS gateway!
