// src/features/auth/UnifiedLoginPage.jsx
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './LoginPage.css';

import { ROUTES } from '../../app/routes';
import { getRoleBasedRoute } from '../../app/roleRoutes';
import { toast } from '../../hooks/useToast';
import { getRoleDisplayName } from '../../utils/roleRouting';
import { demoAccounts } from '../../mocks/mockUsers';

import { loginUser, fetchMe } from './authApi';
import { setSession, setUser } from './authStorage';

export default function UnifiedLoginPage({ onLoggedIn }) {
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

      setSession(res);

      // ตรวจสอบ user data
      let user = res?.user || res?.data?.user || null;
      if (!user) {
        try {
          const me = await fetchMe();
          if (me) {
            setUser(me);
            user = me;
          }
        } catch {
          throw new Error('ไม่สามารถดึงข้อมูลผู้ใช้ได้');
        }
      }

      onLoggedIn?.();
      
      const userRole = user?.role || '';
      const homeRoute = getRoleBasedRoute(userRole);
      const targetRoute = from || homeRoute;
      
      toast({ 
        title: 'เข้าสู่ระบบสำเร็จ', 
        message: `ยินดีต้อนรับ ${getRoleDisplayName(userRole)}`, 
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
  async function quickLogin(account) {
    setUsername(account.username);
    setPassword(account.password);
    await performLogin(account.username, account.password);
  }

  return (
    <div className="auth-page">
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-brand">
            <div className="auth-logo unified">🏫</div>
            <div className="auth-title">StudentPlus</div>
            <div className="auth-subtitle">ระบบจัดการนักเรียนออนไลน์</div>
          </div>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            <div className="auth-field">
              <label className="auth-label" htmlFor="username">
                ชื่อผู้ใช้
              </label>
              <input
                id="username"
                ref={usernameRef}
                className={`auth-input ${errForm.username ? 'is-error' : ''}`}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ใส่ชื่อผู้ใช้"
                aria-invalid={Boolean(errForm.username)}
                aria-describedby="username-error"
                autoComplete="username"
                inputMode="text"
              />
              {errForm.username && <div id="username-error" className="auth-error" role="alert">{errForm.username}</div>}
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="password">รหัสผ่าน</label>
              <div className="auth-input-group">
                <input
                  id="password"
                  className={`auth-input ${errForm.password ? 'is-error' : ''}`}
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="รหัสผ่าน"
                  aria-invalid={Boolean(errForm.password)}
                  aria-describedby="password-error"
                  autoComplete="current-password"
                />
                <button 
                  type="button" 
                  className="auth-eye" 
                  onClick={() => setShowPw(s => !s)}
                  aria-label={showPw ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                >
                  {showPw ? 'ซ่อน' : 'แสดง'}
                </button>
              </div>
              {errForm.password && <div id="password-error" className="auth-error" role="alert">{errForm.password}</div>}
            </div>

            <div className="auth-actions">
              <button className="auth-btn" type="submit" disabled={loading}>
                {loading ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
              </button>
            </div>
          </form>

          {/* Demo Accounts Section */}
          <div className="demo-section">
            <button 
              type="button"
              className="demo-toggle"
              onClick={() => setShowDemoAccounts(s => !s)}
            >
              {showDemoAccounts ? '🔽' : '▶️'} บัญชีทดสอบระบบ
            </button>
            
            {showDemoAccounts && (
              <div className="demo-accounts">
                <div className="demo-info">
                  <p>คลิกเพื่อเข้าสู่ระบบด้วยบัญชีทดสอบ:</p>
                </div>
                <div className="demo-buttons">
                  {demoAccounts.map((account) => (
                    <button
                      key={account.role}
                      type="button"
                      className={`demo-btn demo-${account.role}`}
                      onClick={() => quickLogin(account)}
                      disabled={loading}
                    >
                      <div className="demo-btn-label">{account.label}</div>
                      <div className="demo-btn-desc">{account.description}</div>
                      <div className="demo-btn-cred">
                        {account.username} / {account.password}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}