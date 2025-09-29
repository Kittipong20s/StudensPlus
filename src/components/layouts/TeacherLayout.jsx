// src/components/layouts/TeacherLayout.jsx
import React, { useState } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import { TEACHER_ROUTES, TEACHER_NAV_ITEMS } from '../../app/roleRoutes';
import { clearAllData, getToken, getUser } from '../../features/auth/authStorage';
import { forceCompleteLogout } from '../../utils/forceLogout';
import ToastHost from '../ToastHost';
import ApiStatusBanner from '../ApiStatusBanner';
import { PDPAProvider } from '../../contexts/PDPAContext';
import PDPAWrapper from '../pdpa/PDPAWrapper';

function NavMenuItem({ item, location }) {
  const [isOpen, setIsOpen] = useState(false);

  if (item.path) {
    return (
      <NavLink
        key={item.path}
        to={item.path}
        className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        style={({ isActive }) => ({
          color: isActive ? '#1e40af' : '#e2e8f0',
          background: isActive ? '#bfdbfe' : 'transparent',
          padding: '8px 10px', borderRadius: 8, textDecoration: 'none', display: 'block',
        })}
      >
        {item.label}
      </NavLink>
    );
  }

  if (item.children?.length) {
    const anyChildActive = item.children.some((c) => location.pathname.startsWith(c.path));

    return (
      <div key={item.key} style={{ display: 'grid', gap: 6 }}>
        <button
          type="button" onClick={() => setIsOpen(!isOpen)} className="nav-link"
          style={{
            color: anyChildActive ? '#1e40af' : '#e2e8f0',
            background: anyChildActive ? '#bfdbfe' : 'transparent',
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
                  color: isActive ? '#1e40af' : '#e2e8f0',
                  background: isActive ? '#dbeafe' : 'transparent',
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
}

function TeacherSidebar({ onLogout }) {
  const location = useLocation();

  return (
    <aside
      className="sidebar"
      style={{
        width: 240, background: '#1e40af', color: '#e2e8f0',
        minHeight: '100vh', position: 'sticky', top: 0, left: 0,
        padding: 12, display: 'flex', flexDirection: 'column', gap: 12,
      }}
    >
      <div
        style={{ fontWeight: 800, fontSize: 18, background: '#1e3a8a', color: '#fff',
          padding: '10px 12px', borderRadius: 10 }}
        title="StudentPlus Teacher"
      >
        🏫 StudentPlus Teacher
      </div>

      <nav style={{ display: 'grid', gap: 6 }}>
        {TEACHER_NAV_ITEMS.map((item) => (
          <NavMenuItem key={item.key || item.path} item={item} location={location} />
        ))}
      </nav>

      <div style={{ marginTop: 'auto' }}>
        <button className="btn secondary" style={{ width: '100%' }} onClick={onLogout}>
          ออกจากระบบ
        </button>
        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>
          © {new Date().getFullYear()} StudentPlus Teacher
        </div>
      </div>
    </aside>
  );
}

export default function TeacherLayout() {
  const onLogout = () => {
    console.log('[TeacherLayout] Using force complete logout...');

    // ใช้ force logout function ที่แข็งแกร่งกว่า
    forceCompleteLogout();
  };

  return (
    <PDPAProvider>
      <PDPAWrapper>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <ApiStatusBanner />
          <div style={{ display: 'flex', flex: 1 }}>
            <TeacherSidebar onLogout={onLogout} />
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