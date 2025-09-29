// API Testing utility for debugging connection issues
import http from '../api/http';
import { EP } from '../api/endpoints';

/**
 * Test basic API connectivity
 */
export async function testApiConnection() {
  const results = {
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    timestamp: new Date().toISOString(),
    tests: []
  };

  console.log('🧪 Starting API connection tests...');

  // Test 1: Basic connectivity
  try {
    const response = await fetch(import.meta.env.VITE_API_BASE_URL);
    results.tests.push({
      name: 'Basic Connectivity',
      status: 'success',
      statusCode: response.status,
      result: 'Server is reachable'
    });
  } catch (error) {
    results.tests.push({
      name: 'Basic Connectivity',
      status: 'error',
      error: error.message,
      result: 'Server is not reachable'
    });
  }

  // Test 2: Auth endpoints
  const authTests = [
    { name: 'Auth Login', endpoint: EP.AUTH_LOGIN },
    { name: 'Auth Me', endpoint: EP.AUTH_ME },
  ];

  for (const test of authTests) {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${test.endpoint}`);
      results.tests.push({
        name: test.name,
        status: response.status === 401 ? 'expected' : 'success',
        statusCode: response.status,
        endpoint: test.endpoint,
        result: response.status === 401 ? 'Unauthorized (expected)' : 'Accessible'
      });
    } catch (error) {
      results.tests.push({
        name: test.name,
        status: 'error',
        endpoint: test.endpoint,
        error: error.message
      });
    }
  }

  // Test 3: Data endpoints
  const dataTests = [
    { name: 'Dashboard', endpoint: EP.DASHBOARD },
    { name: 'Students', endpoint: EP.STUDENTS },
    { name: 'Announcements', endpoint: EP.ANNOUNCEMENTS },
  ];

  for (const test of dataTests) {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${test.endpoint}`);
      results.tests.push({
        name: test.name,
        status: response.status === 401 ? 'expected' : 'success',
        statusCode: response.status,
        endpoint: test.endpoint,
        result: response.status === 401 ? 'Requires authentication (expected)' : 'Accessible'
      });
    } catch (error) {
      results.tests.push({
        name: test.name,
        status: 'error',
        endpoint: test.endpoint,
        error: error.message
      });
    }
  }

  console.log('📊 API Test Results:', results);
  return results;
}

/**
 * Test login with provided credentials
 */
export async function testLogin(username, password, role = 'teacher') {
  console.log('🔑 Testing login with credentials...');
  
  try {
    const response = await http.post(EP.AUTH_LOGIN, { username, password, role });
    console.log('✅ Login successful:', response);
    return { success: true, data: response };
  } catch (error) {
    console.error('❌ Login failed:', error);
    return { 
      success: false, 
      error: {
        status: error.status,
        message: error.message,
        payload: error.payload
      }
    };
  }
}

/**
 * Display API configuration
 */
export function showApiConfig() {
  const config = {
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    debugMode: import.meta.env.VITE_API_DEBUG,
    useMocks: import.meta.env.VITE_USE_MOCKS,
    endpoints: EP
  };
  
  console.log('⚙️ Current API Configuration:', config);
  return config;
}

// Add to window for easy access in dev tools
if (typeof window !== 'undefined' && import.meta.env.VITE_API_DEBUG === '1') {
  window.apiTest = {
    testConnection: testApiConnection,
    testLogin: testLogin,
    showConfig: showApiConfig
  };
  console.log('🛠️ API Test utilities available at window.apiTest');
}