// src/components/ApiStatusBanner.jsx
import { useState, useEffect } from 'react';
import http from '../api/http';

const ApiStatusBanner = () => {
  const [apiStatus, setApiStatus] = useState('checking'); // checking, online, offline

  const checkApiStatus = async () => {
    try {
      // Try a simple endpoint to check if API is responsive
      await http.get('/health').catch(() => {
        // If /health doesn't exist, try /auth/me which should return 401 but proves API is responding
        return http.get('/auth/me');
      });
      setApiStatus('online');
    } catch (error) {
      const status = error?.status ?? 0;
      // If we get any HTTP response (even errors like 401, 404), API is responding
      if (status > 0) {
        setApiStatus('online');
      } else {
        setApiStatus('offline');
      }
    }
  };

  useEffect(() => {
    checkApiStatus();
    
    // Check API status every 30 seconds
    const interval = setInterval(checkApiStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  if (apiStatus === 'checking') {
    return (
      <div style={{
        background: '#f59e0b',
        color: 'white',
        padding: '8px 16px',
        textAlign: 'center',
        fontSize: '14px',
        fontWeight: '500'
      }}>
        🔄 กำลังตรวจสอบการเชื่อมต่อเซิร์ฟเวอร์...
      </div>
    );
  }

  if (apiStatus === 'offline') {
    return (
      <div style={{
        background: '#ef4444',
        color: 'white',
        padding: '12px 16px',
        textAlign: 'center',
        fontSize: '14px',
        fontWeight: '500',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px'
      }}>
        <span>🔴</span>
        <span>ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตหรือติดต่อผู้ดูแลระบบ</span>
        <button
          onClick={checkApiStatus}
          style={{
            background: 'rgba(255,255,255,0.2)',
            border: '1px solid rgba(255,255,255,0.3)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            cursor: 'pointer',
            marginLeft: '8px'
          }}
        >
          ลองใหม่
        </button>
      </div>
    );
  }

  // API is online - don't show banner
  return null;
};

export default ApiStatusBanner;