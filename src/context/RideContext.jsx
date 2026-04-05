import { createContext, useContext, useState, useEffect } from 'react';

const RideContext = createContext();

export const useRides = () => {
  const context = useContext(RideContext);
  if (!context) {
    throw new Error('useRides must be used within a RideProvider');
  }
  return context;
};

export const RideProvider = ({ children }) => {
  const [rideRequests, setRideRequests] = useState([]);
  const [completedRides, setCompletedRides] = useState([]);
  const [smsTimeouts, setSmsTimeouts] = useState({}); // Track scheduled SMS

  // Load rides (both pending and completed) from database on mount
  useEffect(() => {
    const loadRidesFromDatabase = async () => {
      try {
        // Fetch pending/assigned ride requests
        const ridesResponse = await fetch('/api/ride-requests');
        const ridesData = await ridesResponse.json();
        if (Array.isArray(ridesData)) {
          // Filter for pending and assigned rides only
          const pendingRides = ridesData.filter(r => 
            r.status === 'pending' || r.status === 'assigned'
          );
          setRideRequests(pendingRides);
          console.log(`✅ Loaded ${pendingRides.length} pending/assigned rides`);
        }
      } catch (error) {
        console.error('Error loading ride requests:', error);
      }

      // Load completed rides from database
      try {
        const response = await fetch('/api/completed-rides');
        const data = await response.json();
        if (data.success) {
          // Convert database format to app format
          const formattedRides = data.rides.map(ride => ({
            id: ride.ride_request_id || ride.id,
            assignedDriverId: ride.driver_id,
            assignedDriver: ride.driver_name,
            customerName: ride.customer_name,
            customer_name: ride.customer_name,
            customer_phone: ride.customer_phone,
            phone: ride.customer_phone,
            pickup_location: ride.pickup_location,
            pickup: ride.pickup_location,
            destination: ride.destination,
            status: 'completed',
            paymentConfirmed: ride.payment_confirmed === 1,
            completedAt: ride.completed_at,
            paidAt: ride.paid_at,
            fare: ride.fare,
            paidAmount: ride.paid_amount,
            paymentMethod: ride.payment_method,
            distanceKm: ride.distance_km,
            durationMinutes: ride.duration_minutes,
            rating: ride.rating,
            feedback: ride.feedback,
            rated: ride.rated === 1
          }));
          setCompletedRides(formattedRides);
          console.log(`✅ Loaded ${formattedRides.length} completed rides from database`);
        }
      } catch (error) {
        console.error('Error loading completed rides:', error);
      }
    };

    loadRidesFromDatabase();
  }, []);

  const addRideRequest = (newRide) => {
    const ride = {
      id: rideRequests.length > 0 ? Math.max(...rideRequests.map(r => r.id)) + 1 : 1,
      ...newRide,
      status: 'pending',
      request_time: new Date().toISOString()
    };
    setRideRequests([...rideRequests, ride]);
    return ride;
  };

  const assignDriverToRide = (rideId, driverId, driverName, vehicleInfo = '') => {
    setRideRequests(rideRequests.map(ride =>
      ride.id === rideId
        ? { 
            ...ride, 
            status: 'assigned', 
            assignedDriverId: driverId, 
            assignedDriver: driverName,
            vehicleInfo: vehicleInfo,
            assignedAt: new Date().toISOString()
          }
        : ride
    ));
  };

  const scheduleDriverNearbyNotification = (rideId) => {
    // This will be called from Dashboard/DriverPortal after assignment
    const ride = rideRequests.find(r => r.id === rideId);
    if (!ride) return null;

    // Import SMS service dynamically
    import('../utils/smsService').then(({ sendDriverNearbyNotification, scheduleSMS }) => {
      const phoneNumber = ride.customer_phone || ride.phone;
      const driverName = ride.assignedDriver || 'Your driver';
      const vehicleInfo = ride.vehicleInfo || 'Company vehicle';
      
      // Schedule SMS for 5 minutes later
      const timeoutId = scheduleSMS(
        sendDriverNearbyNotification,
        [phoneNumber, driverName, vehicleInfo, '5 mins'],
        5 // 5 minutes
      );
      
      // Store timeout ID so we can cancel if needed
      setSmsTimeouts(prev => ({
        ...prev,
        [rideId]: timeoutId
      }));
      
      console.log(`✅ SMS scheduled for ride ${rideId} in 5 minutes`);
    });
  };

  const cancelScheduledNotification = (rideId) => {
    const timeoutId = smsTimeouts[rideId];
    if (timeoutId) {
      clearTimeout(timeoutId);
      setSmsTimeouts(prev => {
        const newTimeouts = { ...prev };
        delete newTimeouts[rideId];
        return newTimeouts;
      });
      console.log(`❌ Cancelled scheduled SMS for ride ${rideId}`);
    }
  };

  const completeRide = (rideId) => {
    // Move ride to completed rides (awaiting payment)
    const completedRide = rideRequests.find(ride => ride.id === rideId);
    if (completedRide) {
      // Calculate fare based on distance and time
      import('../utils/fareCalculator').then(({ calculateRideFare, calculateDuration }) => {
        const pickup = completedRide.pickup_location || completedRide.pickup;
        const destination = completedRide.destination;
        
        // Calculate duration if ride was assigned
        let durationMinutes = 0;
        if (completedRide.assignedAt) {
          durationMinutes = calculateDuration(completedRide.assignedAt, new Date().toISOString());
        }
        
        // Calculate fare
        const fareBreakdown = calculateRideFare(pickup, destination, null, durationMinutes);
        
        setCompletedRides(prev => [...prev, { 
          ...completedRide, 
          status: 'awaiting_payment',
          completedAt: new Date().toISOString(),
          paymentConfirmed: false,
          rated: false,
          rating: null,
          fare: fareBreakdown.total,
          fareBreakdown: fareBreakdown,
          distanceKm: fareBreakdown.distanceKm,
          durationMinutes: fareBreakdown.durationMinutes
        }]);
      });
      
      // Immediately update state with default fare, then update with calculated fare
      setCompletedRides([...completedRides, { 
        ...completedRide, 
        status: 'awaiting_payment',
        completedAt: new Date().toISOString(),
        paymentConfirmed: false,
        rated: false,
        rating: null,
        fare: 5000 // Temporary default, will be updated
      }]);
    }
    setRideRequests(rideRequests.filter(ride => ride.id !== rideId));
  };

  const confirmPayment = async (rideId, paymentAmount, paymentMethod = 'cash') => {
    const ride = completedRides.find(r => r.id === rideId);
    if (!ride) return false;

    // Update local state
    const updatedRide = { 
      ...ride, 
      status: 'completed',
      paymentConfirmed: true,
      paidAmount: paymentAmount,
      paymentMethod: paymentMethod,
      paidAt: new Date().toISOString()
    };

    setCompletedRides(completedRides.map(r =>
      r.id === rideId ? updatedRide : r
    ));

    // Save to database
    try {
      const response = await fetch('/api/completed-rides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rideRequestId: rideId,
          driverId: updatedRide.assignedDriverId,
          driverName: updatedRide.assignedDriver,
          customerName: updatedRide.customerName || updatedRide.customer_name,
          customerPhone: updatedRide.customer_phone || updatedRide.phone,
          pickupLocation: updatedRide.pickup_location || updatedRide.pickup,
          destination: updatedRide.destination,
          fare: updatedRide.fare,
          paidAmount: paymentAmount,
          paymentMethod: paymentMethod,
          distanceKm: updatedRide.distanceKm,
          durationMinutes: updatedRide.durationMinutes
        })
      });

      const data = await response.json();
      if (data.success) {
        console.log('✅ Ride saved to database');
      }
    } catch (error) {
      console.error('Error saving ride to database:', error);
    }

    return true;
  };

  const cancelRide = (rideId) => {
    // Cancel any scheduled SMS
    cancelScheduledNotification(rideId);
    setRideRequests(rideRequests.filter(ride => ride.id !== rideId));
  };

  const getDriverRides = (driverId) => {
    return rideRequests.filter(ride => 
      ride.assignedDriverId === driverId && ride.status === 'assigned'
    );
  };

  const rateDriver = (rideId, rating, feedback = '') => {
    setCompletedRides(completedRides.map(ride =>
      ride.id === rideId
        ? { ...ride, rated: true, rating, feedback }
        : ride
    ));
    return true;
  };

  const getCompletedRideByPhone = (phone) => {
    return completedRides.find(ride => 
      (ride.customer_phone === phone || ride.phone === phone) && 
      !ride.rated && 
      ride.paymentConfirmed === true
    );
  };

  const getPendingPaymentRides = () => {
    return completedRides.filter(ride => !ride.paymentConfirmed);
  };

  // Get rides completed today
  const getRidesCompletedToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return completedRides.filter(ride => {
      if (!ride.completedAt) return false;
      const rideDate = new Date(ride.completedAt);
      rideDate.setHours(0, 0, 0, 0);
      return rideDate.getTime() === today.getTime() && ride.paymentConfirmed === true;
    });
  };

  // Get rides completed today by driver
  const getDriverRidesCompletedToday = (driverId) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return completedRides.filter(ride => {
      if (!ride.completedAt || ride.assignedDriverId !== driverId) return false;
      const rideDate = new Date(ride.completedAt);
      rideDate.setHours(0, 0, 0, 0);
      return rideDate.getTime() === today.getTime() && ride.paymentConfirmed === true;
    });
  };

  // Get total earnings today
  const getEarningsToday = () => {
    const todayRides = getRidesCompletedToday();
    return todayRides.reduce((total, ride) => total + (ride.paidAmount || ride.fare || 0), 0);
  };

  // Get driver earnings today
  const getDriverEarningsToday = (driverId) => {
    const todayRides = getDriverRidesCompletedToday(driverId);
    return todayRides.reduce((total, ride) => total + (ride.paidAmount || ride.fare || 0), 0);
  };

  // Get driver's total completed rides (all time)
  const getDriverTotalRides = (driverId) => {
    return completedRides.filter(ride => 
      ride.assignedDriverId === driverId && 
      ride.paymentConfirmed === true
    ).length;
  };

  // Get driver's average rating
  const getDriverAverageRating = (driverId) => {
    const driverRides = completedRides.filter(ride => 
      ride.assignedDriverId === driverId && 
      ride.rated === true && 
      ride.rating !== null
    );

    if (driverRides.length === 0) return 5.0; // Default rating

    const totalRating = driverRides.reduce((sum, ride) => sum + ride.rating, 0);
    const average = totalRating / driverRides.length;
    return Math.round(average * 10) / 10; // Round to 1 decimal place
  };

  // Get driver's total ratings count
  const getDriverRatingsCount = (driverId) => {
    return completedRides.filter(ride => 
      ride.assignedDriverId === driverId && 
      ride.rated === true
    ).length;
  };

  const value = {
    rideRequests,
    completedRides,
    setRideRequests,
    addRideRequest,
    assignDriverToRide,
    scheduleDriverNearbyNotification,
    cancelScheduledNotification,
    completeRide,
    confirmPayment,
    cancelRide,
    getDriverRides,
    rateDriver,
    getCompletedRideByPhone,
    getPendingPaymentRides,
    getRidesCompletedToday,
    getDriverRidesCompletedToday,
    getEarningsToday,
    getDriverEarningsToday,
    getDriverTotalRides,
    getDriverAverageRating,
    getDriverRatingsCount
  };

  return (
    <RideContext.Provider value={value}>
      {children}
    </RideContext.Provider>
  );
};
