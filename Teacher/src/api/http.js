const BASE = import.meta.env.VITE_API_BASE_URL || '/api';

// ตัวแปรสำหรับเก็บ token callback function
let getTokenCallback = null;

// ฟังก์ชันสำหรับ set token callback
export function setTokenProvider(callback) {
  getTokenCallback = callback;
}

// ฟังก์ชันสำหรับดึง token
function getAuthToken() {
  return getTokenCallback ? getTokenCallback() : '';
}

async function request(path, { method='GET', headers={}, body } = {}){
  const token = getAuthToken();
  const authHeaders = token ? { 'Authorization': `Bearer ${token}` } : {};
  
  // Debug logging when enabled
  const isDebugMode = import.meta.env.VITE_API_DEBUG === '1';
  if (isDebugMode) {
    console.log(`🚀 HTTP ${method}: ${BASE}${path}`);
    console.log('📋 Headers:', { 'Content-Type':'application/json', ...authHeaders, ...headers });
    if (body) console.log('📦 Body:', body);
  }
  
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 
      'Content-Type':'application/json',
      ...authHeaders,
      ...headers 
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  
  if (!res.ok) {
    let errorData;
    const contentType = res.headers.get('content-type');
    
    try {
      if (contentType && contentType.includes('application/json')) {
        errorData = await res.json();
      } else {
        errorData = { message: res.statusText || 'Request failed' };
      }
    } catch {
      errorData = { message: res.statusText || 'Request failed' };
    }

    // Debug error logging when enabled
    if (isDebugMode) {
      console.error(`❌ HTTP ${method} ${res.status}: ${BASE}${path}`);
      console.error('🚨 Error data:', errorData);
    }

    // Handle different HTTP status codes
    let message = errorData.message || 'Request error';
    switch (res.status) {
      case 401:
        message = 'ไม่ได้รับอนุญาต กรุณาเข้าสู่ระบบใหม่';
        // Clear token on 401
        if (getTokenCallback) {
          try {
            const { clearAuthAll } = await import('../features/auth/authApi.js');
            clearAuthAll();
            // Redirect to login
            window.location.href = '/login';
          } catch (e) {
            console.error('Failed to clear auth on 401:', e);
          }
        }
        break;
      case 403:
        message = 'ไม่มีสิทธิ์เข้าถึงข้อมูลนี้';
        break;
      case 404:
        message = 'ไม่พบข้อมูลที่ต้องการ';
        break;
      case 422:
        message = errorData.message || 'ข้อมูลไม่ถูกต้อง';
        break;
      case 500:
        message = 'เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง';
        break;
      default:
        message = errorData.message || `เกิดข้อผิดพลาด (${res.status})`;
    }

    const error = new Error(message);
    error.status = res.status;
    error.payload = errorData;
    throw error;
  }

  // Handle response
  const contentType = res.headers.get('content-type');
  let responseData = {};
  
  if (contentType && contentType.includes('application/json')) {
    responseData = await res.json().catch(() => ({}));
  }
  
  // Debug response logging when enabled
  if (isDebugMode) {
    console.log(`✅ HTTP ${method} ${res.status}: ${BASE}${path}`);
    console.log('📨 Response:', responseData);
  }
  
  return responseData;
}

export default {
  get: (p)=>request(p),
  post:(p,b)=>request(p,{method:'POST',body:b}),
  patch:(p,b)=>request(p,{method:'PATCH',body:b}),
  put:  (p,b)=>request(p,{method:'PUT', body:b}),
  del:  (p)=>request(p,{method:'DELETE'}),
};