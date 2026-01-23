import { createContext, useContext, useState, useEffect } from 'react';

const DriverContext = createContext();

export const useDrivers = () => {
  const context = useContext(DriverContext);
  if (!context) {
    throw new Error('useDrivers must be used within a DriverProvider');
  }
  return context;
};

export const DriverProvider = ({ children }) => {
  // Start with empty drivers array - will be populated from database
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch drivers from database on mount
  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/drivers');
      const data = await response.json();
      
      if (data.success) {
        // Transform database drivers to match frontend format
        const transformedDrivers = data.drivers.map(driver => ({
          id: driver.id,
          name: driver.name,
          email: driver.email,
          phone: driver.phone,
          location: driver.location || 'Not specified',
          status: driver.driver_status || 'offline',
          rating: driver.rating || 5.0,
          totalRatings: 0, // Not tracked in DB yet
          totalRides: driver.total_rides || 0,
          completedRides: driver.total_rides || 0,
          vehicleType: driver.vehicle_type || 'Sedan',
          vehicleBrand: driver.vehicle_brand || 'Company Vehicle',
          licensePlate: driver.license_plate || 'TBA',
          joinedDate: new Date().toISOString().split('T')[0],
          lastActive: driver.driver_status === 'available' ? 'Online' : 'Offline'
        }));
        setDrivers(transformedDrivers);
      }
    } catch (error) {
      console.error('Error fetching drivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const addDriver = async (newDriver) => {
    try {
      // First create the user account as a driver
      const signupResponse = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDriver.name,
          email: newDriver.email,
          phone: newDriver.phone,
          password: 'Driver@123', // Default password
          userType: 'driver'
        })
      });

      const signupData = await signupResponse.json();
      
      if (!signupData.success) {
        alert(signupData.message || 'Failed to add driver');
        return null;
      }

      // Create driver record with initial data
      const driverResponse = await fetch('http://localhost:5000/api/drivers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: signupData.userId,
          location: newDriver.location || 'Not specified',
          driver_status: 'available',
          vehicle_type: newDriver.vehicleType || 'Sedan',
          vehicle_brand: newDriver.vehicleBrand || 'Company Vehicle',
          license_plate: newDriver.licensePlate || 'TBA'
        })
      });

      const driverData = await driverResponse.json();
      
      if (!driverData.success) {
        console.error('Failed to create driver record:', driverData.message);
        // Consider cleaning up the user if driver creation fails
        return null;
      }

      // Send activation email to driver
      try {
        await fetch('http://localhost:5000/api/driver/send-activation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newDriver.name,
            email: newDriver.email,
            driverId: signupData.userId,
            activationCode: signupData.activationCode
          })
        });
        console.log('✅ Activation email sent to driver');
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
        // Don't fail the whole operation if email fails
      }

      // Refresh drivers list from database
      await fetchDrivers();
      
      return signupData;
    } catch (error) {
      console.error('Error adding driver:', error);
      alert('Failed to add driver. Please try again.');
      return null;
    }
  };

  const updateDriver = async (driverId, updates) => {
    try {
      await fetch(`http://localhost:5000/api/drivers/${driverId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicle_type: updates.vehicleType,
          vehicle_brand: updates.vehicleBrand,
          license_plate: updates.licensePlate,
          location: updates.location,
          driver_status: updates.status
        })
      });

      // Update local state
      setDrivers(drivers.map(driver => 
        driver.id === driverId ? { ...driver, ...updates } : driver
      ));
    } catch (error) {
      console.error('Error updating driver:', error);
    }
  };

  const deleteDriver = async (driverId) => {
    try {
      await fetch(`http://localhost:5000/api/users/${driverId}`, {
        method: 'DELETE'
      });

      // Update local state
      setDrivers(drivers.filter(d => d.id !== driverId));
    } catch (error) {
      console.error('Error deleting driver:', error);
    }
  };

  const toggleDriverStatus = async (driverId) => {
    const driver = drivers.find(d => d.id === driverId);
    if (!driver) return;

    const newStatus = driver.status === 'offline' ? 'available' : 'offline';
    
    try {
      await fetch(`http://localhost:5000/api/drivers/${driverId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driver_status: newStatus
        })
      });

      // Update local state
      setDrivers(drivers.map(driver => {
        if (driver.id === driverId) {
          return { ...driver, status: newStatus };
        }
        return driver;
      }));
    } catch (error) {
      console.error('Error toggling driver status:', error);
    }
  };

  const addDriverRating = (driverId, newRating) => {
    setDrivers(drivers.map(driver => {
      if (driver.id === driverId) {
        const currentTotalRatings = driver.totalRatings || 0;
        
        // If this is the first rating, just use the new rating
        if (currentTotalRatings === 0) {
          return {
            ...driver,
            rating: parseFloat(newRating.toFixed(1)),
            totalRatings: 1
          };
        }
        
        // Otherwise, calculate the running average
        const currentRating = driver.rating || 5.0;
        const totalScore = currentRating * currentTotalRatings;
        const newTotalRatings = currentTotalRatings + 1;
        const updatedRating = (totalScore + newRating) / newTotalRatings;
        
        return { 
          ...driver, 
          rating: parseFloat(updatedRating.toFixed(1)),
          totalRatings: newTotalRatings
        };
      }
      return driver;
    }));
  };

  const value = {
    drivers,
    setDrivers,
    addDriver,
    updateDriver,
    deleteDriver,
    toggleDriverStatus,
    addDriverRating,
    loading,
    fetchDrivers
  };

  return (
    <DriverContext.Provider value={value}>
      {children}
    </DriverContext.Provider>
  );
};
