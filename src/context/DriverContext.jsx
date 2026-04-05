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
      const response = await fetch('http://localhost:5001/api/drivers');
      const data = await response.json();
      
      // Transform database drivers to match frontend format
      const transformedDrivers = data.map(driver => ({
        id: driver.id,
        name: driver.name,
        email: driver.email,
        phone: driver.phone || 'Not specified',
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
    } catch (error) {
      console.error('Error fetching drivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const addDriver = async (newDriver) => {
    try {
      // First create the user account as a driver
      const registerResponse = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDriver.name,
          email: newDriver.email,
          password: 'Driver@123', // Default password
          user_type: 'driver'
        })
      });

      const registerData = await registerResponse.json();
      
      if (!registerResponse.ok) {
        alert(registerData.message || 'Failed to add driver');
        return null;
      }

      // Create driver record with initial data
      const driverResponse = await fetch('/api/drivers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: registerData.user.id,
          vehicle_type: newDriver.vehicleType || 'Sedan',
          vehicle_brand: newDriver.vehicleBrand || 'Company Vehicle',
          license_plate: newDriver.licensePlate || 'TBA'
        })
      });

      const driverData = await driverResponse.json();
      
      if (!driverResponse.ok) {
        console.error('Failed to create driver record:', driverData.message);
        // Consider cleaning up the user if driver creation fails
        return null;
      }

      // Refresh drivers list from database
      await fetchDrivers();
      
      return registerData;
    } catch (error) {
      console.error('Error adding driver:', error);
      alert('Failed to add driver. Please try again.');
      return null;
    }
  };

  const updateDriver = async (driverId, updates) => {
    try {
      // Update backend first
      const response = await fetch(`/api/drivers/${driverId}`, {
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

      const data = await response.json();
      
      if (!data.success) {
        console.error('Backend update failed:', data.message);
        return false;
      }

      // Update local state after successful backend update
      setDrivers(drivers.map(driver => 
        driver.id === driverId ? { ...driver, ...updates } : driver
      ));
      
      console.log(`✅ Driver ${driverId} updated successfully`);
      return true;
    } catch (error) {
      console.error('❌ Error updating driver:', error);
      console.warn('Make sure backend server is running on port 5000');
      return false;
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
      const response = await fetch(`/api/drivers/${driverId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driver_status: newStatus
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        // Update local state
        setDrivers(drivers.map(driver => {
          if (driver.id === driverId) {
            return { ...driver, status: newStatus };
          }
          return driver;
        }));
      } else {
        throw new Error(data.message || 'Failed to update driver status');
      }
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
