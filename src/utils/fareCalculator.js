// Fare Calculator - Calculate ride fare based on distance and time

/**
 * Fare Calculation Configuration
 */
const FARE_CONFIG = {
  // Base fare (starting fee)
  baseFare: 1000, // RWF
  
  // Per kilometer rate
  perKmRate: 500, // RWF per km
  
  // Per minute rate (for time-based component)
  perMinuteRate: 50, // RWF per minute
  
  // Minimum fare (cannot go below this)
  minimumFare: 2000, // RWF
  
  // Peak hour multiplier (6-9 AM, 5-8 PM)
  peakHourMultiplier: 1.3,
  
  // Night time multiplier (10 PM - 5 AM)
  nightTimeMultiplier: 1.5,
  
  // Weekend multiplier
  weekendMultiplier: 1.2
};

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} - Distance in kilometers
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
};

const toRad = (degrees) => {
  return degrees * (Math.PI / 180);
};

/**
 * Estimate distance from location names (fallback when GPS not available)
 * @param {string} pickup - Pickup location name
 * @param {string} destination - Destination location name
 * @returns {number} - Estimated distance in km
 */
export const estimateDistanceFromNames = (pickup, destination) => {
  // Common Kigali routes and their approximate distances
  const commonRoutes = {
    'kigali city tower-airport': 12,
    'kimironko-town': 5,
    'nyabugogo-kimihurura': 4,
    'remera-kicukiro': 8,
    'gikondo-kimironko': 10,
    'downtown-airport': 12,
    'nyarutarama-town': 6,
    'kacyiru-downtown': 3,
    'gisozi-remera': 7,
    'kibagabaga-town': 6
  };
  
  // Normalize location names
  const route = `${pickup.toLowerCase()}-${destination.toLowerCase()}`;
  const reverseRoute = `${destination.toLowerCase()}-${pickup.toLowerCase()}`;
  
  // Check if route exists in common routes
  if (commonRoutes[route]) {
    return commonRoutes[route];
  } else if (commonRoutes[reverseRoute]) {
    return commonRoutes[reverseRoute];
  }
  
  // Default estimate based on location keywords
  const pickupLower = pickup.toLowerCase();
  const destLower = destination.toLowerCase();
  
  // Airport routes (typically longer)
  if (pickupLower.includes('airport') || destLower.includes('airport')) {
    return 12;
  }
  
  // Town/downtown routes
  if ((pickupLower.includes('town') || pickupLower.includes('downtown')) ||
      (destLower.includes('town') || destLower.includes('downtown'))) {
    return 5;
  }
  
  // Default medium distance
  return 7;
};

/**
 * Check if current time is peak hour
 * @returns {boolean}
 */
export const isPeakHour = () => {
  const hour = new Date().getHours();
  // Morning peak: 6-9 AM, Evening peak: 5-8 PM
  return (hour >= 6 && hour <= 9) || (hour >= 17 && hour <= 20);
};

/**
 * Check if current time is night time
 * @returns {boolean}
 */
export const isNightTime = () => {
  const hour = new Date().getHours();
  // Night: 10 PM - 5 AM
  return hour >= 22 || hour <= 5;
};

/**
 * Check if current day is weekend
 * @returns {boolean}
 */
export const isWeekend = () => {
  const day = new Date().getDay();
  return day === 0 || day === 6; // Sunday = 0, Saturday = 6
};

/**
 * Calculate ride duration in minutes
 * @param {string} startTime - ISO timestamp of ride start
 * @param {string} endTime - ISO timestamp of ride end
 * @returns {number} - Duration in minutes
 */
export const calculateDuration = (startTime, endTime) => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const durationMs = end - start;
  const durationMinutes = Math.round(durationMs / 60000);
  return durationMinutes;
};

/**
 * Calculate fare based on distance and time
 * @param {number} distanceKm - Distance in kilometers
 * @param {number} durationMinutes - Duration in minutes (optional)
 * @returns {object} - Fare breakdown
 */
export const calculateFare = (distanceKm, durationMinutes = 0) => {
  // Base calculation
  let baseFare = FARE_CONFIG.baseFare;
  let distanceFare = distanceKm * FARE_CONFIG.perKmRate;
  let timeFare = durationMinutes * FARE_CONFIG.perMinuteRate;
  
  // Subtotal before multipliers
  let subtotal = baseFare + distanceFare + timeFare;
  
  // Apply multipliers
  let multiplier = 1.0;
  let multiplierReason = '';
  
  if (isNightTime()) {
    multiplier = FARE_CONFIG.nightTimeMultiplier;
    multiplierReason = 'Night time';
  } else if (isPeakHour()) {
    multiplier = FARE_CONFIG.peakHourMultiplier;
    multiplierReason = 'Peak hour';
  } else if (isWeekend()) {
    multiplier = FARE_CONFIG.weekendMultiplier;
    multiplierReason = 'Weekend';
  }
  
  let total = subtotal * multiplier;
  
  // Apply minimum fare
  if (total < FARE_CONFIG.minimumFare) {
    total = FARE_CONFIG.minimumFare;
  }
  
  // Round to nearest 100
  total = Math.round(total / 100) * 100;
  
  return {
    baseFare,
    distanceFare: Math.round(distanceFare),
    timeFare: Math.round(timeFare),
    subtotal: Math.round(subtotal),
    multiplier,
    multiplierReason,
    total,
    distanceKm: Math.round(distanceKm * 10) / 10,
    durationMinutes
  };
};

/**
 * Calculate fare for a ride with location names
 * @param {string} pickup - Pickup location
 * @param {string} destination - Destination location
 * @param {object} coordinates - Optional GPS coordinates {pickup: {lat, lng}, destination: {lat, lng}}
 * @param {number} durationMinutes - Optional duration in minutes
 * @returns {object} - Fare breakdown
 */
export const calculateRideFare = (pickup, destination, coordinates = null, durationMinutes = 0) => {
  let distanceKm;
  
  // Use GPS coordinates if available
  if (coordinates && coordinates.pickup && coordinates.destination) {
    distanceKm = calculateDistance(
      coordinates.pickup.lat,
      coordinates.pickup.lng,
      coordinates.destination.lat,
      coordinates.destination.lng
    );
  } else {
    // Estimate from location names
    distanceKm = estimateDistanceFromNames(pickup, destination);
  }
  
  return calculateFare(distanceKm, durationMinutes);
};

/**
 * Get fare estimate as a string
 * @param {string} pickup - Pickup location
 * @param {string} destination - Destination location
 * @returns {string} - Fare estimate string
 */
export const getFareEstimate = (pickup, destination) => {
  const fareBreakdown = calculateRideFare(pickup, destination);
  return `${fareBreakdown.total.toLocaleString()} RWF`;
};

/**
 * Get detailed fare breakdown as formatted string
 * @param {object} fareBreakdown - Fare breakdown object
 * @returns {string} - Formatted fare details
 */
export const formatFareBreakdown = (fareBreakdown) => {
  let details = `Distance: ${fareBreakdown.distanceKm} km\n`;
  details += `Base Fare: ${fareBreakdown.baseFare.toLocaleString()} RWF\n`;
  details += `Distance Charge: ${fareBreakdown.distanceFare.toLocaleString()} RWF\n`;
  
  if (fareBreakdown.durationMinutes > 0) {
    details += `Time Charge: ${fareBreakdown.timeFare.toLocaleString()} RWF (${fareBreakdown.durationMinutes} mins)\n`;
  }
  
  if (fareBreakdown.multiplierReason) {
    details += `${fareBreakdown.multiplierReason} (×${fareBreakdown.multiplier})\n`;
  }
  
  details += `\nTotal: ${fareBreakdown.total.toLocaleString()} RWF`;
  
  return details;
};

export default {
  calculateDistance,
  estimateDistanceFromNames,
  calculateFare,
  calculateRideFare,
  getFareEstimate,
  formatFareBreakdown,
  calculateDuration,
  FARE_CONFIG
};
