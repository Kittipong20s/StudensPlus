// src/utils/testApi.js
// ไฟล์สำหรับทดสอบ API Connection

import { http } from '../api/http';

export async function testApiConnection() {
  try {
    console.log('🧪 Testing API Connection...');
    console.log('📍 API Base URL:', import.meta.env.VITE_API_BASE_URL);
    
    // ทดสอบ Health Check (ถ้า API มี endpoint นี้)
    const healthResponse = await http.get('/health');
    console.log('✅ API Health Check:', healthResponse);
    
    return {
      success: true,
      message: 'API connection successful',
      baseUrl: import.meta.env.VITE_API_BASE_URL,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('❌ API Connection Failed:', error);
    
    return {
      success: false,
      message: error.message || 'API connection failed',
      baseUrl: import.meta.env.VITE_API_BASE_URL,
      error: error,
      timestamp: new Date().toISOString()
    };
  }
}

// ทดสอบ Authentication
export async function testAuthEndpoint(username = 'test', password = 'test') {
  try {
    console.log('🔐 Testing Auth Endpoint...');
    
    const authResponse = await http.post('/auth/login', {
      username,
      password
    });
    
    console.log('✅ Auth Test Response:', authResponse);
    return authResponse;
    
  } catch (error) {
    console.error('❌ Auth Test Failed:', error);
    throw error;
  }
}

// ใช้ในคอนโซล Browser เพื่อทดสอบ
if (typeof window !== 'undefined') {
  window.testApiConnection = testApiConnection;
  window.testAuthEndpoint = testAuthEndpoint;
  
  console.log('🔧 API Test Functions Available:');
  console.log('- testApiConnection()');
  console.log('- testAuthEndpoint("username", "password")');
}