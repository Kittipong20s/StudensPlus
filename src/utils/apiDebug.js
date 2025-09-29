// API Debug Helper
export function logApiStatus() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  const isDebug = import.meta.env.VITE_API_DEBUG === '1';

  console.group('🔧 API Configuration Status');
  console.log('📡 Base URL:', baseUrl);
  console.log('🐛 Debug Mode:', isDebug ? 'ON' : 'OFF');
  console.log('🌐 Environment:', import.meta.env.MODE);

  if (baseUrl?.includes('ngrok')) {
    console.log('⚠️  ngrok detected - Make sure to visit URL in browser first');
    console.log('🔗 ngrok URL:', baseUrl);
  }

  console.groupEnd();
}

export function testApiConnectivity() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  if (!baseUrl) {
    console.error('❌ VITE_API_BASE_URL is not set in .env file');
    return false;
  }

  console.log('🧪 Testing API connectivity...');
  fetch(`${baseUrl}/health?ngrok-skip-browser-warning=true`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    }
  })
  .then(response => {
    console.log(`✅ API responds with status: ${response.status}`);
    console.log(`📄 Content-Type: ${response.headers.get('content-type')}`);
    return response.text();
  })
  .then(text => {
    try {
      const json = JSON.parse(text);
      console.log('✅ API returns valid JSON:', json);
    } catch (e) {
      console.warn('⚠️  API returns non-JSON response:', text.slice(0, 100));
    }
  })
  .catch(error => {
    console.error('❌ API connectivity test failed:', error.message);
  });
}