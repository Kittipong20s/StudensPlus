// src/features/auth/TeacherLoginPage.jsx
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import './LoginPage.css';

import { ROUTES } from '../../app/routes';
import { getRoleBasedRoute } from '../../app/roleRoutes';
import { toast } from '../../hooks/useToast';
import { demoAccounts } from '../../mocks/mockUsers';

import { loginUser, fetchMe } from './authApi';
import { setSession, setUser } from './authStorage';

export default function TeacherLoginPage({ onLoggedIn }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errForm, setErrForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();
  const usernameRef = useRef(null);

  const from = location.state?.from?.pathname || null;
  const teacherDemo = demoAccounts.find(acc => acc.role === 'teacher');

  useEffect(() => {
    if (usernameRef.current) {
      usernameRef.current.focus();
      usernameRef.current.select?.();
    }
  }, []);

  function validate() {
    const next = { username: '', password: '' };
    if (!username || String(username).trim().length < 3) {
      next.username = 'กรุณากรอกชื่อผู้ใช้ (อย่างน้อย 3 ตัวอักษร)';
    }
    if (!password) next.password = 'กรุณากรอกรหัสผ่าน';
    setErrForm(next);
    return !next.username && !next.password;
  }

  async function performLogin(loginUsername, loginPassword) {
    setLoading(true);
    try {
      const res = await loginUser({ username: loginUsername, password: loginPassword });

      // ตรวจสอบว่าเป็น teacher หรือไม่
      const user = res?.user || res?.data?.user || null;
      if (user && user.role !== 'teacher') {
        throw new Error('ไม่มีสิทธิ์เข้าถึงระบบครู');
      }

      setSession(res);

      // ตรวจสอบ user data
      let finalUser = user;
      if (!finalUser) {
        try {
          const me = await fetchMe();
          if (me && me.role === 'teacher') {
            setUser(me);
            finalUser = me;
          } else {
            throw new Error('ไม่มีสิทธิ์เข้าถึงระบบครู');
          }
        } catch {
          throw new Error('ไม่สามารถดึงข้อมูลผู้ใช้ได้');
        }
      }

      onLoggedIn?.();

      const homeRoute = getRoleBasedRoute('teacher');
      const targetRoute = from || homeRoute;

      toast({
        title: 'เข้าสู่ระบบสำเร็จ',
        message: 'ยินดีต้อนรับคุณครู',
        variant: 'success'
      });

      navigate(targetRoute, { replace: true });

    } catch (err) {
      const errorMsg = err?.message || err?.payload?.error || 'เข้าสู่ระบบไม่สำเร็จ';

      toast({
        title: 'เข้าสู่ระบบไม่สำเร็จ',
        message: errorMsg,
        variant: 'error'
      });
      setErrForm((s) => ({ ...s, password: errorMsg }));
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;
    if (!validate()) {
      if (errForm.username && usernameRef.current) usernameRef.current.focus();
      return;
    }

    await performLogin(String(username).trim(), password);
  }

  // Quick login สำหรับทดสอบ
  async function quickLogin() {
    if (!teacherDemo) return;
    setUsername(teacherDemo.username);
    setPassword(teacherDemo.password);
    await performLogin(teacherDemo.username, teacherDemo.password);
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: 'Kanit, sans-serif',
      position: 'relative'
    }}>
      {/* Background Decorative Elements */}
      <div style={{
        position: 'absolute',
        top: '15%',
        left: '10%',
        width: '150px',
        height: '150px',
        background: 'rgba(14, 165, 233, 0.1)',
        borderRadius: '50%',
        filter: 'blur(40px)',
        zIndex: 1
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '15%',
        width: '200px',
        height: '200px',
        background: 'rgba(2, 132, 199, 0.08)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        zIndex: 1
      }} />
      <div style={{
        position: 'absolute',
        top: '50%',
        right: '5%',
        width: '100px',
        height: '100px',
        background: 'rgba(14, 165, 233, 0.05)',
        borderRadius: '50%',
        filter: 'blur(30px)',
        zIndex: 1
      }} />

      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 8px 25px rgba(14, 165, 233, 0.15)',
        border: '1px solid rgba(14, 165, 233, 0.1)',
        backdropFilter: 'blur(10px)',
        maxWidth: '400px',
        width: '100%',
        position: 'relative',
        zIndex: 2
      }}>
        {/* Back to Role Selection */}
        <Link
          to="/login"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            color: '#0ea5e9',
            textDecoration: 'none',
            fontSize: '14px',
            marginBottom: '20px',
            transition: 'color 0.2s ease'
          }}
          onMouseEnter={(e) => e.target.style.color = '#0284c7'}
          onMouseLeave={(e) => e.target.style.color = '#0ea5e9'}
        >
          ← กลับไปเลือกประเภทผู้ใช้
        </Link>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '16px',
            display: 'inline-block'
          }}>
            <div style={{ fontSize: '48px', color: 'white' }}>👨‍🏫</div>
          </div>
          <h1 style={{
            fontSize: '24px',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            margin: '0 0 8px 0'
          }}>
            คุณครู
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#6b7280',
            margin: 0
          }}>
            เข้าสู่ระบบจัดการชั้นเรียน
          </p>
        </div>

        <form onSubmit={onSubmit} noValidate style={{ marginBottom: '24px' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              ชื่อผู้ใช้
            </label>
            <input
              ref={usernameRef}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ใส่ชื่อผู้ใช้"
              style={{
                width: '100%',
                padding: '12px 16px',
                border: errForm.username ? '2px solid #ef4444' : '1px solid rgba(14, 165, 233, 0.2)',
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'Kanit, sans-serif',
                backgroundColor: 'white',
                outline: 'none',
                transition: 'all 0.2s ease',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#0ea5e9';
                e.target.style.boxShadow = '0 0 0 3px rgba(14, 165, 233, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = errForm.username ? '#ef4444' : 'rgba(14, 165, 233, 0.2)';
                e.target.style.boxShadow = 'none';
              }}
              autoComplete="username"
            />
            {errForm.username && (
              <div style={{
                color: '#ef4444',
                fontSize: '12px',
                marginTop: '4px'
              }}>
                {errForm.username}
              </div>
            )}
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '6px'
            }}>
              รหัสผ่าน
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="รหัสผ่าน"
                style={{
                  width: '100%',
                  padding: '12px 50px 12px 16px',
                  border: errForm.password ? '2px solid #ef4444' : '1px solid rgba(14, 165, 233, 0.2)',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'Kanit, sans-serif',
                  backgroundColor: 'white',
                  outline: 'none',
                  transition: 'all 0.2s ease',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#0ea5e9';
                  e.target.style.boxShadow = '0 0 0 3px rgba(14, 165, 233, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errForm.password ? '#ef4444' : 'rgba(14, 165, 233, 0.2)';
                  e.target.style.boxShadow = 'none';
                }}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPw(s => !s)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#6b7280',
                  fontSize: '12px',
                  cursor: 'pointer',
                  fontFamily: 'Kanit, sans-serif'
                }}
              >
                {showPw ? 'ซ่อน' : 'แสดง'}
              </button>
            </div>
            {errForm.password && (
              <div style={{
                color: '#ef4444',
                fontSize: '12px',
                marginTop: '4px'
              }}>
                {errForm.password}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '14px',
              fontSize: '16px',
              fontWeight: '500',
              fontFamily: 'Kanit, sans-serif',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              opacity: loading ? 0.7 : 1
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 15px rgba(14, 165, 233, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            {loading ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        {/* Demo Account Section */}
        {teacherDemo && (
          <div style={{
            borderTop: '1px solid rgba(14, 165, 233, 0.1)',
            paddingTop: '20px'
          }}>
            <button
              type="button"
              onClick={() => setShowDemoAccounts(s => !s)}
              style={{
                background: 'none',
                border: 'none',
                color: '#6b7280',
                fontSize: '14px',
                cursor: 'pointer',
                fontFamily: 'Kanit, sans-serif',
                width: '100%',
                textAlign: 'center',
                marginBottom: '12px'
              }}
            >
              {showDemoAccounts ? '🔽' : '▶️'} บัญชีทดสอบระบบ
            </button>

            {showDemoAccounts && (
              <div style={{
                background: 'rgba(14, 165, 233, 0.05)',
                borderRadius: '8px',
                padding: '16px',
                textAlign: 'center'
              }}>
                <p style={{
                  fontSize: '12px',
                  color: '#6b7280',
                  margin: '0 0 12px 0'
                }}>
                  คลิกเพื่อเข้าสู่ระบบด้วยบัญชีทดสอบ:
                </p>
                <button
                  type="button"
                  onClick={quickLogin}
                  disabled={loading}
                  style={{
                    background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '8px 16px',
                    fontSize: '12px',
                    fontFamily: 'Kanit, sans-serif',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.5 : 1
                  }}
                >
                  👨‍🏫 {teacherDemo.username} / {teacherDemo.password}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}