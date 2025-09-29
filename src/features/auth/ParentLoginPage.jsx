// src/features/auth/ParentLoginPage.jsx
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import './LoginPage.css';

import { ROUTES } from '../../app/routes';
import { getRoleBasedRoute } from '../../app/roleRoutes';
import { toast } from '../../hooks/useToast';
// ไม่ใช้ demoAccounts สำหรับผู้ปกครอง

import { loginParent, fetchMe } from './authApi';
import { setSession, setUser } from './authStorage';

export default function ParentLoginPage({ onLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errForm, setErrForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  // ไม่ต้องใช้ demo accounts สำหรับผู้ปกครอง

  const navigate = useNavigate();
  const location = useLocation();
  const emailRef = useRef(null);

  const from = location.state?.from?.pathname || null;
  // ไม่มี demo account สำหรับผู้ปกครอง

  useEffect(() => {
    if (emailRef.current) {
      emailRef.current.focus();
      emailRef.current.select?.();
    }
  }, []);

  function validate() {
    const next = { email: '', password: '' };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      next.email = 'กรุณากรอกอีเมลให้ถูกต้อง';
    }
    if (!password) next.password = 'กรุณากรอกรหัสผ่าน';
    setErrForm(next);
    return !next.email && !next.password;
  }

  async function performLogin(loginEmail, loginPassword) {
    setLoading(true);
    try {
      const res = await loginParent({ email: loginEmail, password: loginPassword });

      // ตรวจสอบว่าเป็น parent หรือไม่
      const user = res?.user || res?.data?.user || null;
      if (user && user.role !== 'parent') {
        throw new Error('ไม่มีสิทธิ์เข้าถึงระบบผู้ปกครอง');
      }

      setSession(res);

      // ตรวจสอบ user data
      let finalUser = user;
      if (!finalUser) {
        try {
          const me = await fetchMe();
          if (me && me.role === 'parent') {
            setUser(me);
            finalUser = me;
          } else {
            throw new Error('ไม่มีสิทธิ์เข้าถึงระบบผู้ปกครอง');
          }
        } catch {
          throw new Error('ไม่สามารถดึงข้อมูลผู้ใช้ได้');
        }
      }

      onLoggedIn?.();

      const homeRoute = getRoleBasedRoute('parent');
      const targetRoute = from || homeRoute;

      toast({
        title: 'เข้าสู่ระบบสำเร็จ',
        message: 'ยินดีต้อนรับผู้ปกครอง',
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
      if (errForm.email && emailRef.current) emailRef.current.focus();
      return;
    }

    await performLogin(String(email).trim(), password);
  }

  // ไม่มี quick login สำหรับผู้ปกครอง - ต้องกรอกข้อมูลจริง

  const handleRegisterClick = () => {
    navigate('/register');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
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
        background: 'rgba(236, 72, 153, 0.1)',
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
        background: 'rgba(219, 39, 119, 0.08)',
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
        background: 'rgba(236, 72, 153, 0.05)',
        borderRadius: '50%',
        filter: 'blur(30px)',
        zIndex: 1
      }} />

      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 8px 25px rgba(236, 72, 153, 0.15)',
        border: '1px solid rgba(236, 72, 153, 0.1)',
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
            color: '#ec4899',
            textDecoration: 'none',
            fontSize: '14px',
            marginBottom: '20px',
            transition: 'color 0.2s ease'
          }}
          onMouseEnter={(e) => e.target.style.color = '#db2777'}
          onMouseLeave={(e) => e.target.style.color = '#ec4899'}
        >
          ← กลับไปเลือกประเภทผู้ใช้
        </Link>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '16px',
            display: 'inline-block'
          }}>
            <div style={{ fontSize: '48px', color: 'white' }}>👨‍👩‍👧‍👦</div>
          </div>
          <h1 style={{
            fontSize: '24px',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            margin: '0 0 8px 0'
          }}>
            ผู้ปกครอง
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#6b7280',
            margin: 0
          }}>
            เข้าสู่ระบบติดตามบุตรหลาน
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
              อีเมล
            </label>
            <input
              ref={emailRef}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ใส่อีเมลของคุณ"
              style={{
                width: '100%',
                padding: '12px 16px',
                border: errForm.email ? '2px solid #ef4444' : '1px solid rgba(236, 72, 153, 0.2)',
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'Kanit, sans-serif',
                backgroundColor: 'white',
                outline: 'none',
                transition: 'all 0.2s ease',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#ec4899';
                e.target.style.boxShadow = '0 0 0 3px rgba(236, 72, 153, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = errForm.email ? '#ef4444' : 'rgba(236, 72, 153, 0.2)';
                e.target.style.boxShadow = 'none';
              }}
              autoComplete="email"
            />
            {errForm.email && (
              <div style={{
                color: '#ef4444',
                fontSize: '12px',
                marginTop: '4px'
              }}>
                {errForm.email}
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
                  border: errForm.password ? '2px solid #ef4444' : '1px solid rgba(236, 72, 153, 0.2)',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'Kanit, sans-serif',
                  backgroundColor: 'white',
                  outline: 'none',
                  transition: 'all 0.2s ease',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#ec4899';
                  e.target.style.boxShadow = '0 0 0 3px rgba(236, 72, 153, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errForm.password ? '#ef4444' : 'rgba(236, 72, 153, 0.2)';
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
              background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '14px',
              fontSize: '16px',
              fontWeight: '500',
              fontFamily: 'Kanit, sans-serif',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              opacity: loading ? 0.7 : 1,
              marginBottom: '12px'
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 15px rgba(236, 72, 153, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            {loading ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
          </button>

          {/* Register Button */}
          <button
            type="button"
            onClick={handleRegisterClick}
            style={{
              width: '100%',
              background: 'transparent',
              color: '#ec4899',
              border: '2px solid #ec4899',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              fontWeight: '500',
              fontFamily: 'Kanit, sans-serif',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#ec4899';
              e.target.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = '#ec4899';
            }}
          >
            สมัครสมาชิกใหม่
          </button>
        </form>

        {/* ไม่มีบัญชีทดสอบสำหรับผู้ปกครอง - ต้องลงทะเบียนใหม่เท่านั้น */}
      </div>
    </div>
  );
}