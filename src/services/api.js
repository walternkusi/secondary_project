// Use relative URL - Vite proxy will forward to http://localhost:5001
const API_BASE_URL = '/api';

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API call error:', error);
    console.error('Endpoint:', `${API_BASE_URL}${endpoint}`);
    console.error('Make sure the backend server is running on http://localhost:5001');
    return {
      success: false,
      message: 'Network error. Please make sure the backend server is running (npm run server)',
    };
  }
}

// ==================== Auth API ====================

export async function signUp(userData) {
  return apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

export async function login(credentials) {
  return apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function forgotPassword(data) {
  return apiCall('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function verifyResetToken(data) {
  return apiCall('/auth/verify-reset-token', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function resetPassword(data) {
  return apiCall('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ==================== User API ====================

export async function getUserById(userId) {
  return apiCall(`/users/${userId}`);
}

export async function updateUser(userId, updates) {
  return apiCall(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteUser(userId) {
  return apiCall(`/users/${userId}`, {
    method: 'DELETE',
  });
}

export async function getAllUsers(userType = null) {
  const query = userType ? `?userType=${userType}` : '';
  return apiCall(`/users${query}`);
}

// ==================== Driver API ====================

export async function getAllDrivers() {
  return apiCall('/drivers');
}

export async function updateDriverInfo(userId, driverData) {
  return apiCall(`/drivers/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(driverData),
  });
}

// ==================== Health Check ====================

export async function checkServerHealth() {
  return apiCall('/health');
}
