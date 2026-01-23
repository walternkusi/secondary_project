# Dynamic Fare Calculation System

## Overview
The system now calculates ride fares automatically based on distance (km) and time (minutes), with dynamic pricing for peak hours, night time, and weekends.

## Fare Calculation Formula

### Base Formula:
```
Total Fare = (Base Fare + Distance Charge + Time Charge) × Multiplier
```

### Components:

1. **Base Fare:** 1,000 RWF (starting fee)
2. **Distance Charge:** 500 RWF per kilometer
3. **Time Charge:** 50 RWF per minute
4. **Multipliers:**
   - Peak Hour (6-9 AM, 5-8 PM): ×1.3
   - Night Time (10 PM - 5 AM): ×1.5
   - Weekend (Sat-Sun): ×1.2
5. **Minimum Fare:** 2,000 RWF

### Example Calculations:

#### Example 1: Short Ride (Normal Hours)
```
Distance: 5 km
Duration: 15 minutes
Time: 2 PM (Tuesday)

Base Fare:        1,000 RWF
Distance (5×500): 2,500 RWF
Time (15×50):       750 RWF
Subtotal:         4,250 RWF
Multiplier:       ×1.0 (normal)
Total:            4,300 RWF (rounded)
```

#### Example 2: Long Ride (Peak Hour)
```
Distance: 12 km
Duration: 30 minutes
Time: 8 AM (Monday) - PEAK HOUR

Base Fare:         1,000 RWF
Distance (12×500): 6,000 RWF
Time (30×50):      1,500 RWF
Subtotal:          8,500 RWF
Multiplier:        ×1.3 (peak hour)
Total:            11,100 RWF (rounded)
```

#### Example 3: Night Ride
```
Distance: 8 km
Duration: 20 minutes
Time: 11 PM (Friday) - NIGHT TIME

Base Fare:        1,000 RWF
Distance (8×500): 4,000 RWF
Time (20×50):     1,000 RWF
Subtotal:         6,000 RWF
Multiplier:       ×1.5 (night time)
Total:            9,000 RWF
```

#### Example 4: Weekend Ride
```
Distance: 7 km
Duration: 18 minutes
Time: 3 PM (Saturday) - WEEKEND

Base Fare:        1,000 RWF
Distance (7×500): 3,500 RWF
Time (18×50):       900 RWF
Subtotal:         5,400 RWF
Multiplier:       ×1.2 (weekend)
Total:            6,500 RWF (rounded)
```

## Distance Calculation

### Method 1: GPS Coordinates (Accurate)
Uses Haversine formula to calculate actual distance between two GPS points.

```javascript
Distance = Earth's radius × arccos(
  sin(lat1) × sin(lat2) + 
  cos(lat1) × cos(lat2) × cos(lon2 - lon1)
)
```

### Method 2: Location Names (Estimate)
When GPS is not available, estimates distance based on common Kigali routes:

| Route | Distance |
|-------|----------|
| Kigali City Tower → Airport | 12 km |
| Kimironko → Town | 5 km |
| Nyabugogo → Kimihurura | 4 km |
| Remera → Kicukiro | 8 km |
| Gikondo → Kimironko | 10 km |
| Downtown → Airport | 12 km |
| Nyarutarama → Town | 6 km |
| Kacyiru → Downtown | 3 km |

**Default estimate:** 7 km (if route not in database)

## Time Calculation

Duration is calculated from when the driver is assigned until drop-off:

```javascript
Duration (minutes) = (Drop-off Time - Assignment Time) / 60000
```

## Multipliers

### Peak Hour (×1.3)
**Active:** Monday-Friday, 6-9 AM and 5-8 PM
**Reason:** High demand during commute hours
**Example:** 5,000 RWF → 6,500 RWF

### Night Time (×1.5)
**Active:** Every day, 10 PM - 5 AM
**Reason:** Limited drivers, safety premium
**Example:** 5,000 RWF → 7,500 RWF

### Weekend (×1.2)
**Active:** Saturday and Sunday, all day
**Reason:** Increased leisure travel
**Example:** 5,000 RWF → 6,000 RWF

**Note:** Only ONE multiplier applies (highest priority: Night > Peak > Weekend)

## Implementation

### Files Created:

#### 1. `src/utils/fareCalculator.js`
Core fare calculation engine with functions:

```javascript
// Calculate distance between GPS coordinates
calculateDistance(lat1, lon1, lat2, lon2)

// Estimate distance from location names
estimateDistanceFromNames(pickup, destination)

// Calculate fare from distance and time
calculateFare(distanceKm, durationMinutes)

// Calculate complete ride fare
calculateRideFare(pickup, destination, coordinates, durationMinutes)

// Get fare estimate as string
getFareEstimate(pickup, destination)

// Format fare breakdown
formatFareBreakdown(fareBreakdown)

// Calculate ride duration
calculateDuration(startTime, endTime)

// Check time conditions
isPeakHour()
isNightTime()
isWeekend()
```

### Files Modified:

#### 2. `src/context/RideContext.jsx`
- `completeRide()` now calculates fare automatically
- Stores `fareBreakdown` with ride details
- Includes distance and duration in completed ride

#### 3. `src/components/PaymentModal.jsx`
- Accepts `fareBreakdown` prop
- Displays detailed fare calculation
- Shows distance, time, charges, multipliers
- Fare input becomes read-only when calculated
- Beautiful gradient breakdown box

#### 4. `src/pages/Dashboard.jsx`
- Passes `fareBreakdown` to PaymentModal
- Uses calculated fare as default amount

#### 5. `src/App.css`
- Added `.fare-breakdown-box` styling
- Gradient background (purple)
- Responsive fare display
- Highlighted multipliers

## User Experience

### Payment Modal Display:

```
┌─────────────────────────────────────────┐
│  Confirm Payment                    [X] │
├─────────────────────────────────────────┤
│  📊 Fare Calculation                    │
│  ┌─────────────────────────────────────┐│
│  │ Distance:        7.5 km            ││
│  │ Duration:        18 mins           ││
│  │ Base Fare:       1,000 RWF         ││
│  │ Distance Charge: 3,750 RWF         ││
│  │ Time Charge:     900 RWF           ││
│  │ Peak Hour:       ×1.3              ││
│  │ ─────────────────────────────────  ││
│  │ Calculated Fare: 7,400 RWF        ││
│  └─────────────────────────────────────┘│
│                                         │
│  Fare Amount (RWF)                      │
│  [7400                              ]   │
│  ✅ Fare automatically calculated       │
│                                         │
│  Select Payment Method                  │
│  [Payment options...]                   │
└─────────────────────────────────────────┘
```

## Workflow

### Complete Fare Calculation Flow:

```
1. Customer requests ride
   ↓
2. Admin assigns driver
   - Timestamp recorded
   ↓
3. Driver picks up customer
   ↓
4. Driver drops off customer
   ↓
5. System calculates fare:
   - Distance: From pickup to destination
   - Duration: Assignment to drop-off time
   - Time of day: Check for multipliers
   - Apply formula
   ↓
6. Payment modal opens with:
   - Detailed fare breakdown
   - All charges itemized
   - Multipliers explained
   - Total calculated
   ↓
7. Driver/Admin confirms payment
   ↓
8. Fare recorded in system
```

## Configuration

All fare parameters can be adjusted in `fareCalculator.js`:

```javascript
const FARE_CONFIG = {
  baseFare: 1000,              // Starting fee
  perKmRate: 500,              // Per kilometer
  perMinuteRate: 50,           // Per minute
  minimumFare: 2000,           // Minimum charge
  peakHourMultiplier: 1.3,     // Peak hours
  nightTimeMultiplier: 1.5,    // Night time
  weekendMultiplier: 1.2       // Weekends
};
```

### Customization Examples:

**Increase base fare:**
```javascript
baseFare: 1500  // Was 1000
```

**Reduce distance rate:**
```javascript
perKmRate: 400  // Was 500
```

**Higher night premium:**
```javascript
nightTimeMultiplier: 2.0  // Was 1.5
```

## Benefits

### For Business:
✅ **Fair Pricing** - Based on actual distance and time
✅ **Dynamic Pricing** - Adjust for demand
✅ **Transparent** - Customers see breakdown
✅ **Automated** - No manual calculation
✅ **Flexible** - Easy to adjust rates

### For Customers:
✅ **Predictable** - Know what they're paying for
✅ **Transparent** - See all charges
✅ **Fair** - Pay for actual distance/time
✅ **Clear** - Understand multipliers

### For Drivers:
✅ **Fair Compensation** - Longer rides = more pay
✅ **Peak Bonuses** - Extra pay during busy times
✅ **Night Premium** - Compensated for night work

## Testing

### Test Case 1: Short Ride (Normal)
1. Pickup: Kacyiru
2. Destination: Downtown
3. Distance: ~3 km
4. Time: 2 PM Tuesday
5. ✅ Expected: ~3,500 RWF

### Test Case 2: Long Ride (Peak)
1. Pickup: Kimironko
2. Destination: Airport
3. Distance: ~12 km
4. Time: 8 AM Monday
5. ✅ Expected: ~11,000 RWF (with peak multiplier)

### Test Case 3: Night Ride
1. Pickup: Town
2. Destination: Nyarutarama
3. Distance: ~6 km
4. Time: 11 PM
5. ✅ Expected: ~7,500 RWF (with night multiplier)

### Test Case 4: Minimum Fare
1. Pickup: Very short distance
2. Destination: 1 km away
3. Time: Any
4. ✅ Expected: 2,000 RWF (minimum fare applied)

## Future Enhancements

### Phase 1: GPS Integration
- Real-time GPS tracking
- Actual route distance (not straight line)
- Live ETA updates
- Route optimization

### Phase 2: Advanced Pricing
- Traffic-based pricing
- Weather multipliers
- Special event pricing
- Surge pricing algorithm

### Phase 3: Customer Features
- Fare estimate before booking
- Price comparison
- Fare history
- Loyalty discounts

### Phase 4: Analytics
- Average fare per route
- Peak time analysis
- Revenue optimization
- Driver earnings reports

## API Integration (Future)

### Google Maps Distance Matrix API:
```javascript
const response = await fetch(
  `https://maps.googleapis.com/maps/api/distancematrix/json?
   origins=${pickup}&
   destinations=${destination}&
   key=${API_KEY}`
);

const distance = response.rows[0].elements[0].distance.value / 1000; // km
const duration = response.rows[0].elements[0].duration.value / 60; // mins
```

### Mapbox Directions API:
```javascript
const response = await fetch(
  `https://api.mapbox.com/directions/v5/mapbox/driving/
   ${pickupLng},${pickupLat};${destLng},${destLat}?
   access_token=${TOKEN}`
);

const distance = response.routes[0].distance / 1000; // km
const duration = response.routes[0].duration / 60; // mins
```

## Compliance & Transparency

### Requirements:
✅ **Clear Breakdown** - Show all charges
✅ **No Hidden Fees** - Everything itemized
✅ **Multiplier Disclosure** - Explain surge pricing
✅ **Minimum Fare** - Clearly stated
✅ **Rate Card** - Published rates

### Best Practices:
- Display fare estimate before ride
- Show calculation in payment modal
- Provide receipt with breakdown
- Allow fare disputes
- Regular rate reviews

## Summary

The dynamic fare system provides:

✅ **Automatic Calculation** - Based on distance and time
✅ **Transparent Pricing** - Full breakdown shown
✅ **Dynamic Multipliers** - Peak, night, weekend
✅ **Fair for All** - Customers, drivers, business
✅ **Easy Configuration** - Adjust rates anytime
✅ **Beautiful UI** - Gradient breakdown display
✅ **Production Ready** - Fully integrated

### Key Features:
- 📏 Distance-based pricing (500 RWF/km)
- ⏱️ Time-based pricing (50 RWF/min)
- 🌅 Peak hour multiplier (×1.3)
- 🌙 Night time multiplier (×1.5)
- 📅 Weekend multiplier (×1.2)
- 💰 Minimum fare (2,000 RWF)
- 📊 Detailed breakdown display

Clients now pay fair, transparent fares based on actual distance and time! 🎉
