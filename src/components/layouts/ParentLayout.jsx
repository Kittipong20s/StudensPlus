// src/components/layouts/ParentLayout.jsx
import React, { useState } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import { PARENT_ROUTES, PARENT_NAV_ITEMS } from '../../app/roleRoutes';
import { clearAllData } from '../../features/auth/authStorage';
import ToastHost from '../ToastHost';
import ApiStatusBanner from '../ApiStatusBanner';
import { NotificationProvider } from '../../contexts/NotificationContext';
import NotificationIcon from '../notifications/NotificationIcon';
import NotificationDropdown from '../notifications/NotificationDropdown';
import { PDPAProvider } from '../../contexts/PDPAContext';
import PDPAWrapper from '../pdpa/PDPAWrapper';
import { getThemeColors } from '../../utils/themeColors';

function ParentSidebar({ onLogout }) {
  const location = useLocation();
  const [openGroups, setOpenGroups] = useState({});
  const theme = getThemeColors('parent');

  const toggleGroup = (key) => setOpenGroups(s => ({ ...s, [key]: !s[key] }));

  return (
    <aside
      className="parent-sidebar"
      style={{
        width: 260,
        background: theme.gradient,
        color: '#ffffff',
        minHeight: '100vh', 
        maxHeight: '100vh', 
        position: 'sticky', 
        top: 0, 
        left: 0,
        padding: 0, 
        display: 'flex', 
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '4px 0 20px rgba(0, 0, 0, 0.1)',
      }}
    >
      <div
        style={{
          fontWeight: 700,
          fontSize: 20,
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(10px)',
          color: '#ffffff',
          padding: '16px 20px',
          borderRadius: 0,
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          position: 'relative',
          overflow: 'visible',
          minHeight: '80px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}
        title="StudentPlus Parent"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
            <span style={{ fontSize: 24 }}>👨‍👩‍👧‍👦</span>
            <span>StudentPlus</span>
          </div>

          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '48px',
            height: '48px',
            flexShrink: 0,
            marginRight: '4px'
          }}>
            <NotificationIcon />
          </div>
        </div>
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4, textAlign: 'center' }}>ระบบผู้ปกครอง</div>
      </div>

      <nav 
        style={{ 
          display: 'flex', 
          flexDirection: 'column',
          gap: 4, 
          flex: 1, 
          overflowY: 'auto', 
          padding: '16px 12px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {PARENT_NAV_ITEMS.map((item) => {
          if (item.path) {
            const getItemIcon = (label) => {
              if (label.includes('หน้าแรก')) return '🏠';
              if (label.includes('ประวัติการเข้า')) return '📅';
              if (label.includes('ข่าวสาร')) return '📰';
              return '📋';
            };

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                style={({ isActive }) => ({
                  color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.8)',
                  background: isActive 
                    ? 'rgba(255, 255, 255, 0.2)' 
                    : 'transparent',
                  padding: '12px 16px', 
                  borderRadius: 12, 
                  textDecoration: 'none', 
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  fontSize: 14,
                  fontWeight: isActive ? 600 : 400,
                  transition: 'all 0.2s ease',
                  border: isActive ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid transparent',
                  ':hover': {
                    background: 'rgba(255, 255, 255, 0.1)',
                  }
                })}
                onMouseEnter={(e) => {
                  if (!e.target.classList.contains('active')) {
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!e.target.classList.contains('active')) {
                    e.target.style.background = 'transparent';
                  }
                }}
              >
                <span style={{ fontSize: 18 }}>{getItemIcon(item.label)}</span>
                <span>{item.label}</span>
              </NavLink>
            );
          }

          if (item.children?.length) {
            const isOpen = openGroups[item.key];
            const anyChildActive = item.children.some((c) => location.pathname.startsWith(c.path));

            const getGroupIcon = (label) => {
              if (label.includes('บุตรหลาน')) return '👨‍👩‍👧‍👦';
              if (label.includes('การลา')) return '📝';
              if (label.includes('การแจ้งเตือน')) return '🔔';
              if (label.includes('การตั้งค่า')) return '⚙️';
              return '📁';
            };

            return (
              <div key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <button
                  type="button" 
                  onClick={() => toggleGroup(item.key)} 
                  className="nav-link"
                  style={{
                    color: anyChildActive ? '#ffffff' : 'rgba(255, 255, 255, 0.8)',
                    background: anyChildActive 
                      ? 'rgba(255, 255, 255, 0.2)' 
                      : 'transparent',
                    padding: '12px 16px', 
                    borderRadius: 12, 
                    textAlign: 'left',
                    border: anyChildActive ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid transparent',
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 12,
                    fontSize: 14,
                    fontWeight: anyChildActive ? 600 : 400,
                    transition: 'all 0.2s ease',
                    width: '100%',
                    justifyContent: 'space-between',
                  }}
                  onMouseEnter={(e) => {
                    if (!anyChildActive) {
                      e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!anyChildActive) {
                      e.target.style.background = 'transparent';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 18 }}>{getGroupIcon(item.label)}</span>
                    <span>{item.label}</span>
                  </div>
                  <span style={{ 
                    display: 'inline-block', 
                    transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)', 
                    transition: 'transform 0.2s ease',
                    fontSize: 12,
                    opacity: 0.7,
                  }}>▶</span>
                </button>
                {isOpen && (
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column',
                    gap: 2, 
                    paddingLeft: 30,
                    marginTop: 4,
                  }}>
                    {item.children.map((sub) => {
                      const getSubIcon = (label) => {
                        if (label.includes('เชื่อมต่อ')) return '🔗';
                        if (label.includes('รายชื่อ')) return '👥';
                        if (label.includes('รายงาน')) return '📊';
                        if (label.includes('ส่งคำร้อง')) return '✍️';
                        if (label.includes('ประวัติการลา')) return '📋';
                        if (label.includes('กล่องข้อความ')) return '💬';
                        if (label.includes('ตั้งค่าการแจ้งเตือน')) return '🔕';
                        if (label.includes('ข้อมูลส่วนตัว')) return '👤';
                        if (label.includes('ตั้งค่าแอป')) return '🎛️';
                        if (label.includes('ความเป็นส่วนตัว')) return '🔒';
                        if (label.includes('บัญชีผู้ใช้')) return '👨‍💼';
                        return '•';
                      };

                      return (
                        <NavLink
                          key={sub.path}
                          to={sub.path}
                          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                          style={({ isActive }) => ({
                            color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.7)',
                            background: isActive 
                              ? 'rgba(255, 255, 255, 0.15)' 
                              : 'transparent',
                            padding: '10px 16px', 
                            borderRadius: 10, 
                            textDecoration: 'none', 
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            fontSize: 13,
                            fontWeight: isActive ? 500 : 400,
                            transition: 'all 0.2s ease',
                            border: isActive ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid transparent',
                          })}
                          onMouseEnter={(e) => {
                            if (!e.target.classList.contains('active')) {
                              e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                              e.target.style.color = 'rgba(255, 255, 255, 0.9)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!e.target.classList.contains('active')) {
                              e.target.style.background = 'transparent';
                              e.target.style.color = 'rgba(255, 255, 255, 0.7)';
                            }
                          }}
                        >
                          <span style={{ fontSize: 14 }}>{getSubIcon(sub.label)}</span>
                          <span>{sub.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }
          return null;
        })}
      </nav>

      <div style={{ 
        marginTop: 'auto', 
        padding: '16px 12px',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      }}>
        <button 
          onClick={onLogout}
          style={{
            width: '100%',
            background: 'rgba(220, 38, 38, 0.2)',
            color: '#ffffff',
            border: '1px solid rgba(220, 38, 38, 0.3)',
            padding: '12px 16px',
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'rgba(220, 38, 38, 0.3)';
            e.target.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'rgba(220, 38, 38, 0.2)';
            e.target.style.transform = 'translateY(0)';
          }}
        >
          <span>🚪</span>
          <span>ออกจากระบบ</span>
        </button>
        <div style={{ 
          fontSize: 11, 
          opacity: 0.6, 
          marginTop: 12,
          textAlign: 'center',
          color: 'rgba(255, 255, 255, 0.7)',
        }}>
          © {new Date().getFullYear()} StudentPlus Parent
        </div>
      </div>
    </aside>
  );
}

export default function ParentLayout() {
  const onLogout = () => {
    clearAllData();
    window.location.href = '/login';
  };

  return (
    <PDPAProvider>
      <NotificationProvider>
        <PDPAWrapper>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <ApiStatusBanner />
            <div style={{ display: 'flex', flex: 1 }}>
              <ParentSidebar onLogout={onLogout} />
              <main style={{ flex: 1, padding: 16 }}>
                <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                  <ToastHost />
                  <Outlet />
                </div>
              </main>
            </div>
            {/* Notification Dropdown - Render at top level */}
            <NotificationDropdown />
          </div>
        </PDPAWrapper>
      </NotificationProvider>
    </PDPAProvider>
  );
}