import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { authApi } from "../api/authApi";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);

  // State สำหรับควบคุมการเปิด-ปิดกลุ่มเมนู
  const [reportMenuOpen, setReportMenuOpen] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ไม่ต้องแสดง error เพราะจะ logout อยู่ดี
      console.warn("Logout API failed, but proceeding with local logout");
    }
    clearUser();
    navigate("/login", { replace: true });
  };

  const toggleReportMenu = () => {
    setReportMenuOpen(prev => !prev);
  };

  const toggleSettingsMenu = () => {
    setSettingsMenuOpen(prev => !prev);
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(prev => !prev);
  };

  return (
    <div className="layout dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-icon">👨‍👩‍👧‍👦</span>
            {!sidebarCollapsed && <span className="brand-text">StudentsPlus</span>}
          </div>
          <button 
            className="sidebar-toggle"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? "ขยายเมนู" : "ย่อเมนู"}
          >
            {sidebarCollapsed ? "▶" : "◀"}
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="menu" role="navigation" aria-label="เมนูหลัก">
          {/* หน้าหลัก */}
          <MenuItem 
            to="/dashboard" 
            icon="🏠" 
            collapsed={sidebarCollapsed}
          >
            หน้าหลัก
          </MenuItem>

          {/* กลุ่มเมนู: รายงานสรุป */}
          <MenuGroup
            title="รายงานสรุป"
            icon="📊"
            isOpen={reportMenuOpen}
            onToggle={toggleReportMenu}
            collapsed={sidebarCollapsed}
          >
            <MenuItem to="/attendance/history" icon="🕐" isSubmenu>
              ประวัติเข้า-ออก
            </MenuItem>
            <MenuItem to="/leave/history" icon="📋" isSubmenu>
              ประวัติการลา
            </MenuItem>
          </MenuGroup>

          {/* เมนูเดี่ยว */}
          <MenuItem 
            to="/children/report" 
            icon="👨‍👩‍👧‍👦" 
            collapsed={sidebarCollapsed}
          >
            รายงานบุตรหลาน
          </MenuItem>
          
          <MenuItem 
            to="/leave/request" 
            icon="📝" 
            collapsed={sidebarCollapsed}
          >
            ส่งใบลา
          </MenuItem>
          
          <MenuItem 
            to="/news" 
            icon="📰" 
            collapsed={sidebarCollapsed}
          >
            ข่าวสาร
          </MenuItem>

          {/* กลุ่มเมนู: ตั้งค่า */}
          <MenuGroup
            title="ตั้งค่า"
            icon="⚙️"
            isOpen={settingsMenuOpen}
            onToggle={toggleSettingsMenu}
            collapsed={sidebarCollapsed}
          >
            <MenuItem to="/notifications/inbox" icon="📧" isSubmenu>
              กล่องแจ้งเตือน
            </MenuItem>
            <MenuItem to="/notifications/settings" icon="🔔" isSubmenu>
              การตั้งค่าแจ้งเตือน
            </MenuItem>
            <MenuItem to="/settings/account" icon="👤" isSubmenu>
              บัญชี
            </MenuItem>
            <MenuItem to="/settings/profile" icon="📄" isSubmenu>
              โปรไฟล์
            </MenuItem>
            <MenuItem to="/settings/app" icon="🔧" isSubmenu>
              แอป
            </MenuItem>
            <MenuItem to="/children/connect" icon="🔗" isSubmenu>
              เชื่อมต่อบุตรหลาน
            </MenuItem>
            <MenuItem to="/settings/privacy" icon="🔒" isSubmenu>
              ความเป็นส่วนตัว
            </MenuItem>
          </MenuGroup>
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          {!sidebarCollapsed && (
            <div className="user-info">
              <div className="user-avatar">
                {user?.firstName?.charAt(0) || "U"}
              </div>
              <div className="user-details">
                <div className="user-name">
                  {user?.firstName 
                    ? `${user.firstName} ${user.lastName || ""}`.trim()
                    : "ผู้ปกครอง"
                  }
                </div>
                <div className="user-email">{user?.email}</div>
              </div>
            </div>
          )}
          
          <button 
            className={`logout-btn ${sidebarCollapsed ? 'icon-only' : ''}`}
            onClick={handleLogout}
            aria-label="ออกจากระบบ"
          >
            <span className="logout-icon">🚪</span>
            {!sidebarCollapsed && <span className="logout-text">ออกจากระบบ</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="content">
        <main className="main">
          <Outlet />
        </main>
      </div>

      {/* Mobile Overlay */}
      {!sidebarCollapsed && (
        <div 
          className="mobile-overlay"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

// Component สำหรับรายการเมนูเดี่ยว
function MenuItem({ to, children, icon, collapsed, isSubmenu }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => {
        const baseClass = isSubmenu ? "menu-item submenu-item" : "menu-item";
        return `${baseClass}${isActive ? " active" : ""}`;
      }}
      title={collapsed ? children : undefined}
    >
      <span className="menu-icon" aria-hidden="true">{icon}</span>
      {(!collapsed || isSubmenu) && (
        <span className="menu-text">{children}</span>
      )}
    </NavLink>
  );
}

// Component สำหรับกลุ่มเมนูที่มี submenu
function MenuGroup({ title, icon, isOpen, onToggle, collapsed, children }) {
  if (collapsed) {
    // เมื่อ sidebar ย่อ ให้แสดงเป็น tooltip แทน
    return (
      <div className="menu-group-collapsed" title={title}>
        <button
          type="button"
          className="menu-item menu-group-trigger"
          onClick={onToggle}
        >
          <span className="menu-icon" aria-hidden="true">{icon}</span>
        </button>
        {isOpen && (
          <div className="submenu-popup">
            <div className="submenu-popup-title">{title}</div>
            <div className="submenu-popup-items">
              {children}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="menu-group">
      <button
        type="button"
        className={`menu-item menu-group-trigger ${isOpen ? 'expanded' : ''}`}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-label={`${title} - ${isOpen ? 'ปิดเมนูย่อย' : 'เปิดเมนูย่อย'}`}
      >
        <span className="menu-icon" aria-hidden="true">{icon}</span>
        <span className="menu-text">{title}</span>
        <span className="expand-icon" aria-hidden="true">
          {isOpen ? "▼" : "▶"}
        </span>
      </button>
      
      <div 
        className={`submenu ${isOpen ? 'open' : ''}`}
        role="group"
        aria-label={`${title} submenu`}
      >
        {children}
      </div>
    </div>
  );
}