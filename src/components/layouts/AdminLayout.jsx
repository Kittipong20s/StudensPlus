// src/components/layouts/AdminLayout.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import { ADMIN_ROUTES, ADMIN_NAV_ITEMS } from '../../app/roleRoutes';
import { clearAllData } from '../../features/auth/authStorage';
import ToastHost from '../ToastHost';
import ApiStatusBanner from '../ApiStatusBanner';
import { PDPAProvider } from '../../contexts/PDPAContext';
import PDPAWrapper from '../pdpa/PDPAWrapper';

function AdminSidebar({ onLogout }) {
  const [schoolName, setSchoolName] = useState('');
  const location = useLocation();

  const readName = useCallback(() => {
    try {
      const raw = localStorage.getItem('school_info');
      const s = raw ? JSON.parse(raw) : null;
      setSchoolName(s?.school_name || '');
    } catch {
      setSchoolName('');
    }
  }, []);

  useEffect(() => {
    readName();
    const onUpd = () => readName();
    window.addEventListener('school:updated', onUpd);
    window.addEventListener('storage', onUpd);
    return () => {
      window.removeEventListener('school:updated', onUpd);
      window.removeEventListener('storage', onUpd);
    };
  }, [readName]);

  const [openGroups, setOpenGroups] = useState(() => ({
    settings: location.pathname.startsWith(ADMIN_ROUTES.SETTINGS),
  }));

  useEffect(() => {
    if (location.pathname.startsWith(ADMIN_ROUTES.SETTINGS)) {
      setOpenGroups(s => ({ ...s, settings: true }));
    }
  }, [location.pathname]);

  const toggleGroup = (key) => setOpenGroups(s => ({ ...s, [key]: !s[key] }));

  return (
    <aside
      className="sidebar"
      style={{
        width: 240, background: '#0f172a', color: '#e2e8f0',
        minHeight: '100vh', position: 'sticky', top: 0, left: 0,
        padding: 12, display: 'flex', flexDirection: 'column', gap: 12,
      }}
    >
      <div
        style={{ fontWeight: 800, fontSize: 18, background: '#111827', color: '#fff',
          padding: '10px 12px', borderRadius: 10 }}
        title={schoolName || 'StudentPlus Admin'}
      >
        {schoolName ? `🏫 ${schoolName}` : 'StudentPlus Admin'}
      </div>

      <nav style={{ display: 'grid', gap: 6 }}>
        {/* Admin Dashboard Link */}
        <NavLink
          to={ADMIN_ROUTES.DASHBOARD}
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          style={({ isActive }) => ({
            color: isActive ? '#0f172a' : '#e2e8f0',
            background: isActive ? '#a5b4fc' : 'transparent',
            padding: '8px 10px', borderRadius: 8, textDecoration: 'none', display: 'block',
          })}
        >
          🏠 แดชบอร์ดผู้ดูแล
        </NavLink>

        {ADMIN_NAV_ITEMS.map((item) => {
          if (item.path) {
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                style={({ isActive }) => ({
                  color: isActive ? '#0f172a' : '#e2e8f0',
                  background: isActive ? '#a5b4fc' : 'transparent',
                  padding: '8px 10px', borderRadius: 8, textDecoration: 'none', display: 'block',
                })}
              >
                {item.label}
              </NavLink>
            );
          }

          if (item.children?.length) {
            const isOpen = openGroups[item.key];
            const anyChildActive = item.children.some((c) => location.pathname.startsWith(c.path));

            return (
              <div key={item.key} style={{ display: 'grid', gap: 6 }}>
                <button
                  type="button" onClick={() => toggleGroup(item.key)} className="nav-link"
                  style={{
                    color: anyChildActive ? '#0f172a' : '#e2e8f0',
                    background: anyChildActive ? '#a5b4fc' : 'transparent',
                    padding: '8px 10px', borderRadius: 8, textAlign: 'left',
                    border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                  }}
                >
                  <span style={{ display: 'inline-block', transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform .15s' }}>▶</span>
                  {item.label}
                </button>
                {isOpen && (
                  <div style={{ display: 'grid', gap: 4, paddingLeft: 18 }}>
                    {item.children.map((sub) => (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                        style={({ isActive }) => ({
                          color: isActive ? '#0f172a' : '#e2e8f0',
                          background: isActive ? '#c7d2fe' : 'transparent',
                          padding: '6px 10px', borderRadius: 8, textDecoration: 'none', display: 'block', fontSize: 14,
                        })}
                      >
                        {sub.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }
          return null;
        })}
      </nav>

      <div style={{ marginTop: 'auto' }}>
        <button className="btn secondary" style={{ width: '100%' }} onClick={onLogout}>
          ออกจากระบบ
        </button>
        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>
          © {new Date().getFullYear()} StudentPlus Admin
        </div>
      </div>
    </aside>
  );
}

export default function AdminLayout() {
  const onLogout = () => {
    clearAllData();
    window.location.href = '/login';
  };

  return (
    <PDPAProvider>
      <PDPAWrapper>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <ApiStatusBanner />
          <div style={{ display: 'flex', flex: 1 }}>
            <AdminSidebar onLogout={onLogout} />
            <main style={{ flex: 1, padding: 16 }}>
              <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                <ToastHost />
                <Outlet />
              </div>
            </main>
          </div>
        </div>
      </PDPAWrapper>
    </PDPAProvider>
  );
}