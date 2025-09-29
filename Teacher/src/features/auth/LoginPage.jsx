import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../app/routes';
import { setToken, setUser, login } from './authApi.js';
import Card from '../../components/ui/Card.jsx';
import { toast } from '../../hooks/useToast.js';

export default function LoginPage({ onLoggedIn }){
  const [identity, setIdentity] = useState('TR2025009');
  const [password, setPassword] = useState('mmmmmmmm');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [debugMessage, setDebugMessage] = useState('');
  const navigate = useNavigate();
  
  // Fixed role as teacher only
  const role = 'teacher';

  const submit = async (e) => {
    e.preventDefault();
    
    if (!identity.trim() || !password.trim()) {
      toast({ title: 'ข้อมูลไม่ครบ', message: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน', variant: 'error' });
      return;
    }

    setLoading(true);
    setDebugMessage('🔄 กำลังพยายามเข้าสู่ระบบ...');
    
    try {
      // เรียก API login จริง
      setDebugMessage(`🌐 กำลังเชื่อมต่อ API: ${identity}`);
      const result = await login(identity, password);
      
      setDebugMessage('✅ API ตอบกลับสำเร็จ - กำลังตรวจสอบข้อมูล...');
      
      // บันทึก token และข้อมูลผู้ใช้
      if (result.token) {
        setToken(result.token);
        setDebugMessage('🔑 Token บันทึกแล้ว');
      }
      if (result.user) {
        setUser(result.user);
        setDebugMessage(`👤 ข้อมูลผู้ใช้: ${result.user.name || 'ไม่มีชื่อ'}`);
      }

      setDebugMessage('✅ เข้าสู่ระบบสำเร็จ - กำลังเปลี่ยนหน้า...');
      toast({ title: 'เข้าสู่ระบบสำเร็จ', message: `ยินดีต้อนรับ ${result.user?.name || identity}`, variant: 'success' });
      
      onLoggedIn?.();
      navigate(ROUTES.DASHBOARD, { replace: true });
      
    } catch (error) {
      console.error('Login error:', error);
      
      // Debug message สำหรับ UI
      let debugInfo = `❌ เกิดข้อผิดพลาด: Status ${error.status || 'N/A'}`;
      
      // แสดงข้อผิดพลาดที่เฉพาะเจาะจง
      let errorMessage = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
      
      if (error.status === 401) {
        errorMessage = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
        debugInfo += ' - Unauthorized (ข้อมูลผิด)';
      } else if (error.status === 500) {
        errorMessage = 'เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง';
        debugInfo += ' - Server Error (เซิร์ฟเวอร์ขัดข้อง)';
      } else if (error.status === 0 || !error.status) {
        errorMessage = 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต';
        debugInfo += ' - Network Error (ไม่มีเน็ต/เซิร์ฟเวอร์ปิด)';
      } else {
        errorMessage = error.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ';
        debugInfo += ` - ${error.message || 'Unknown error'}`;
      }
      
      setDebugMessage(debugInfo);
      
      toast({ 
        title: 'เข้าสู่ระบบไม่สำเร็จ', 
        message: errorMessage, 
        variant: 'error' 
      });
      
      // Debug info in console
      console.error('Full login error details:', {
        status: error.status,
        message: error.message,
        payload: error.payload,
        credentials: { username: identity, role }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center" style={{ minHeight:'100vh', padding:'16px' }}>
      <Card style={{ width:'min(400px, 100%)', maxWidth:'400px' }}>
        <h2 style={{ marginTop:0, textAlign:'center', marginBottom:'24px' }}>เข้าสู่ระบบ</h2>
        <p style={{ textAlign:'center', color:'var(--muted)', marginBottom:'32px' }}>เว็บคุณครู</p>

        <form onSubmit={submit} className="stack">

          <div className="field">
            <label className="label" htmlFor="username">ชื่อผู้ใช้ (Username)</label>
            <input 
              id="username"
              name="username"
              className="input" 
              value={identity} 
              onChange={e=>setIdentity(e.target.value)} 
              placeholder="กรอกชื่อผู้ใช้"
              disabled={loading}
              required
              autoComplete="username"
            />
          </div>

          <div className="field">
            <label className="label" htmlFor="password">รหัสผ่าน</label>
            <div className="input-group">
              <input 
                id="password"
                name="password"
                className="input" 
                type={showPw ? 'text' : 'password'} 
                value={password} 
                onChange={e=>setPassword(e.target.value)} 
                placeholder="กรอกรหัสผ่าน"
                disabled={loading}
                required
                autoComplete="current-password"
              />
              <button 
                type="button" 
                className="btn secondary" 
                onClick={()=>setShowPw(s=>!s)}
                disabled={loading}
              >
                {showPw ? 'ซ่อน' : 'แสดง'}
              </button>
            </div>
          </div>

          {debugMessage && (
            <div className="debug-message" style={{ 
              backgroundColor: debugMessage.includes('❌') ? '#fee2e2' : '#dcfce7', 
              color: debugMessage.includes('❌') ? '#dc2626' : '#16a34a',
              padding: '12px', 
              borderRadius: '6px', 
              fontSize: '14px',
              marginTop: '16px',
              border: `1px solid ${debugMessage.includes('❌') ? '#fca5a5' : '#86efac'}`
            }}>
              {debugMessage}
            </div>
          )}

          <div className="actions" style={{ marginTop:'24px' }}>
            <button type="submit" className="btn block" disabled={loading}>
              {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}