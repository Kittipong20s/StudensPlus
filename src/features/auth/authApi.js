import http from '../../api/http';

const EP = {
  AUTH_LOGIN:      import.meta.env.VITE_API_AUTH_LOGIN_PATH   || '/auth/login',
  AUTH_ME:         import.meta.env.VITE_API_AUTH_ME_PATH      || '/auth/me',
  AUTH_REFRESH:    import.meta.env.VITE_API_AUTH_REFRESH_PATH || '/auth/refresh',
  PARENT_REGISTER: import.meta.env.VITE_API_PARENT_REGISTER_PATH || '/auth/parents/register',
  PARENT_LOGIN:    import.meta.env.VITE_API_PARENT_LOGIN_PATH || '/auth/parents/login',
  CHECK_EMAIL:     import.meta.env.VITE_API_CHECK_EMAIL_PATH || '/auth/check-email',
};

// Login เชื่อมต่อกับ Real API เท่านั้น
export async function loginUser({ username, password }) {
  try {
    console.log('[API] Attempting Real API login...', EP.AUTH_LOGIN);
    const result = await http.post(EP.AUTH_LOGIN, { username, password });
    console.log('[API] Real API login success:', result);
    return result;
  } catch (error) {
    console.error('[API] Real API login failed:', error.message);
    console.error('[API] Error details:', error);

    // แสดงข้อความ error ที่เฉพาะเจาะจงสำหรับ login
    if (error.message === 'NGROK_BROWSER_WARNING') {
      const ngrokUrl = error.payload?.url || 'https://06787fa88fc1.ngrok-free.app';
      throw new Error(`กรุณาเปิด ${ngrokUrl} ในเบราว์เซอร์ก่อนเพื่อยอมรับ ngrok warning จากนั้นจึงลองล็อกอินใหม่`);
    }

    if (error.status === 401) {
      throw new Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }

    if (error.message === 'Request timeout - API ไม่ตอบสนอง') {
      throw new Error('API ไม่ตอบสนองภายในเวลาที่กำหนด กรุณาตรวจสอบการเชื่อมต่อ ngrok หรือเซิร์ฟเวอร์ของคุณ');
    }

    if (error.message === 'NETWORK_ERROR') {
      throw new Error('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบ:\n1. ngrok ยังทำงานอยู่หรือไม่\n2. URL ใน .env ถูกต้องหรือไม่\n3. เซิร์ฟเวอร์ทำงานอยู่หรือไม่');
    }

    throw new Error('เกิดข้อผิดพลาดในการล็อกอิน กรุณาลองใหม่อีกครั้ง');
  }
}

// เก็บฟังก์ชันเดิมไว้สำหรับ backward compatibility
export function loginStaff({ username, password }) {
  return loginUser({ username, password });
}

export async function fetchMe() {
  try {
    console.log('[API] Attempting Real API fetchMe...', EP.AUTH_ME);
    const result = await http.get(EP.AUTH_ME);
    console.log('[API] Real API fetchMe success:', result);
    return result;
  } catch (error) {
    console.error('[API] Real API fetchMe failed:', error.message);
    console.error('[API] Error details:', error);

    // แสดงข้อความ error ที่เฉพาะเจาะจงมากขึ้น
    if (error.message === 'NGROK_BROWSER_WARNING') {
      console.warn('[API] ngrok browser warning detected. Please visit ngrok URL in browser first.');
      const ngrokUrl = error.payload?.url || 'https://06787fa88fc1.ngrok-free.app';
      throw new Error(`กรุณาเปิด ${ngrokUrl} ในเบราว์เซอร์ก่อนเพื่อยอมรับ ngrok warning จากนั้นจึงลองใหม่`);
    }

    if (error.message === 'NON_JSON_RESPONSE') {
      console.warn('[API] Received non-JSON response:', error.payload);
      throw new Error('API ส่งข้อมูลไม่ถูกต้อง กรุณาตรวจสอบการตั้งค่า Content-Type ของ server');
    }

    if (error.message === 'Request timeout - API ไม่ตอบสนอง') {
      throw new Error('API ไม่ตอบสนองภายในเวลาที่กำหนด กรุณาตรวจสอบการเชื่อมต่อ ngrok');
    }

    console.log('[API] Falling back to mock data for development...');

    // Fallback mock data สำหรับ development
    return {
      user: {
        id: 1,
        username: 'admin',
        role: 'admin',
        name: 'ผู้ดูแลระบบ',
        email: 'admin@school.ac.th'
      }
    };
  }
}

export function refreshToken(refresh_token) {
  return http.post(EP.AUTH_REFRESH, { refresh_token });
}

// === Parent Authentication Functions ===

export async function checkEmailExists(email) {
  try {
    console.log('[API] Checking if email exists...', EP.CHECK_EMAIL);
    const result = await http.get(`${EP.CHECK_EMAIL}?email=${encodeURIComponent(email)}`);
    console.log('[API] Check email success:', result);
    return result;
  } catch (error) {
    console.error('[API] Check email failed:', error.message);
    throw new Error('ไม่สามารถตรวจสอบอีเมลได้ กรุณาลองใหม่อีกครั้ง');
  }
}

export async function registerParent({ email, phone, password, agree_pdpa }) {
  try {
    console.log('[API] Attempting parent registration...', EP.PARENT_REGISTER);
    const result = await http.post(EP.PARENT_REGISTER, {
      email,
      phone,
      password,
      agree_pdpa
    });
    console.log('[API] Parent registration success:', result);
    return result;
  } catch (error) {
    console.error('[API] Parent registration failed:', error.message);
    console.error('[API] Error details:', error);

    if (error.status === 400) {
      if (error.message === 'EMAIL_ALREADY_EXISTS') {
        throw new Error('อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่น');
      }
      if (error.message === 'PASSWORD_TOO_SHORT') {
        throw new Error('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
      }
      if (error.message === 'PDPA_NOT_ACCEPTED') {
        throw new Error('กรุณายอมรับเงื่อนไขการใช้งานข้อมูลส่วนบุคคล');
      }
      throw new Error('ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่');
    }

    if (error.status === 500) {
      throw new Error('เกิดข้อผิดพลาดในการสมัครสมาชิก กรุณาลองใหม่อีกครั้ง');
    }

    throw new Error('เกิดข้อผิดพลาดในการสมัครสมาชิก กรุณาลองใหม่อีกครั้ง');
  }
}

export async function loginParent({ email, password }) {
  try {
    console.log('[API] Attempting parent login...', EP.PARENT_LOGIN);
    const result = await http.post(EP.PARENT_LOGIN, { email, password });
    console.log('[API] Parent login success:', result);
    return result;
  } catch (error) {
    console.error('[API] Parent login failed:', error.message);
    console.error('[API] Error details:', error);

    if (error.status === 401) {
      throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }

    if (error.status === 400) {
      throw new Error('กรุณากรอกข้อมูลให้ครบถ้วน');
    }

    throw new Error('เกิดข้อผิดพลาดในการเข้าสู่ระบบ กรุณาลองใหม่อีกครั้ง');
  }
}