// ไฟล์ทดสอบ API Connection
import http from './api/http';

async function testAPI() {
  console.log('🚀 Testing API Connection...');
  console.log('API Base URL:', import.meta.env.VITE_API_BASE_URL);

  try {
    // ทดสอบ Health Check หรือ endpoint ที่ไม่ต้อง auth
    console.log('Testing GET /health or /');
    const healthCheck = await http.get('/');
    console.log('✅ Health Check Success:', healthCheck);
  } catch (error) {
    console.log('❌ Health Check Failed:', error.message);
  }

  try {
    // ทดสอบ Auth Login
    console.log('Testing POST /auth/login');
    const loginResult = await http.post('/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    console.log('✅ Login Success:', loginResult);
  } catch (error) {
    console.log('❌ Login Failed:', error.message);
  }

  try {
    // ทดสอบ Auth Me
    console.log('Testing GET /auth/me');
    const meResult = await http.get('/auth/me');
    console.log('✅ Auth Me Success:', meResult);
  } catch (error) {
    console.log('❌ Auth Me Failed:', error.message);
  }
}

// Auto-run เมื่อ import
if (import.meta.env.VITE_API_DEBUG === '1') {
  testAPI();
}

export default testAPI;