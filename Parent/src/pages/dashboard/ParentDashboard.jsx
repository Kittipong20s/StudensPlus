import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import ChildCard from "../../components/features/children/ChildCard";

// 🔧 MOCK DATA: ทดสอบก่อนเชื่อม API จริง
const mockChildren = [
  { id: "STU001", name: "ด.ช. ตัวอย่าง หนึ่ง", grade: "ป.5/1", statusToday: "เข้าเรียน" },
  { id: "STU002", name: "ด.ช. ตัวอย่าง สอง",   grade: "ป.5/2", statusToday: "เข้าเรียน" },
];

const mockNotifications = [
  { id: 101, title: "เข้าโรงเรียน", body: "ด.ช. ตัวอย่าง หนึ่ง เข้า 07:42 น.", read: false },
  { id: 102, title: "ข่าว", body: "ประกาศปฐมนิเทศวันจันทร์หน้า", read: true },
];

export default function ParentDashboard() {
  const navigate = useNavigate();

  // สถิติต่างๆ
  const totalChildren = mockChildren.length;
  const arrivedToday = useMemo(
    () => mockChildren.filter((c) => c.statusToday === "เข้าเรียน").length,
    []
  );
  const unreadNotifications = mockNotifications.filter((n) => !n.read).length;

  // วันที่ปัจจุบัน
  const today = new Date().toLocaleDateString('th-TH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const goLeaveForm = (childId) => {
    navigate(`/leave/request?childId=${encodeURIComponent(childId)}`);
  };
  const goAttendanceHistory = (childId) => {
    navigate(`/attendance/history?childId=${encodeURIComponent(childId)}`);
  };
  const goLeaveHistory = (childId) => {
    navigate(`/leave/history?childId=${encodeURIComponent(childId)}`);
  };

  return (
    <div className="dashboard-page">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1 className="dashboard-title">👋 สวัสดี, ผู้ปกครอง</h1>
          <p className="dashboard-date">วันนี้ {today}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <SummaryCard 
          title="บุตรหลานทั้งหมด" 
          value={totalChildren} 
          icon="👨‍👩‍👧‍👦"
          color="primary"
        />
        <SummaryCard 
          title="มาเรียนวันนี้" 
          value={arrivedToday} 
          icon="✅"
          color="success"
        />
        <SummaryCard 
          title="แจ้งเตือนใหม่" 
          value={unreadNotifications}
          icon="🔔"
          color="warning"
        />
      </div>

      {/* Children Section */}
      <section className="children-section">
        <div className="section-header">
          <h2 className="section-title">👨‍👩‍👧‍👦 บุตรหลานของฉัน</h2>
          <button 
            className="btn btn-outline"
            onClick={() => navigate('/children/connect')}
          >
            + เพิ่มบุตรหลาน
          </button>
        </div>
        
        <div className="children-grid">
          {mockChildren.map((child) => (
            <div key={child.id} className="child-card">
              <div className="child-info">
                <div className="child-name">{child.name}</div>
                <div className="child-grade">ชั้น {child.grade}</div>
                <div className={`child-status ${child.statusToday === 'เข้าเรียน' ? 'present' : 'absent'}`}>
                  {child.statusToday === 'เข้าเรียน' ? '✅' : '❌'} {child.statusToday || 'ไม่มีข้อมูล'}
                </div>
              </div>

              <div className="child-actions">
                <button 
                  className="action-btn primary"
                  onClick={() => goLeaveForm(child.id)}
                >
                  📝 ส่งใบลา
                </button>
                <button 
                  className="action-btn secondary"
                  onClick={() => goAttendanceHistory(child.id)}
                >
                  🕐 ประวัติเข้า-ออก
                </button>
                <button 
                  className="action-btn secondary"
                  onClick={() => goLeaveHistory(child.id)}
                >
                  📋 ประวัติการลา
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Notifications Section */}
      <section className="notifications-section">
        <div className="section-header">
          <h2 className="section-title">🔔 การแจ้งเตือนล่าสุด</h2>
          <button 
            className="btn btn-outline"
            onClick={() => navigate("/notifications/inbox")}
          >
            ดูทั้งหมด
          </button>
        </div>
        
        <div className="notifications-card">
          {mockNotifications.length === 0 ? (
            <div className="no-notifications">
              <span className="no-notification-icon">📭</span>
              <span>ไม่มีการแจ้งเตือน</span>
            </div>
          ) : (
            <div className="notifications-list">
              {mockNotifications.slice(0, 3).map((notification) => (
                <div 
                  key={notification.id} 
                  className={`notification-item ${!notification.read ? 'unread' : ''}`}
                >
                  <div className="notification-icon">
                    {notification.title === 'เข้าโรงเรียน' ? '🏫' : '📢'}
                  </div>
                  <div className="notification-content">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-body">{notification.body}</div>
                  </div>
                  {!notification.read && <div className="unread-dot"></div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="quick-actions">
        <h2 className="section-title">⚡ การดำเนินการด่วน</h2>
        <div className="quick-actions-grid">
          <button 
            className="quick-action-card"
            onClick={() => navigate('/leave/request')}
          >
            <div className="quick-action-icon">📝</div>
            <div className="quick-action-text">ส่งใบลา</div>
          </button>
          <button 
            className="quick-action-card"
            onClick={() => navigate('/attendance/history')}
          >
            <div className="quick-action-icon">📊</div>
            <div className="quick-action-text">ดูประวัติเข้า-ออก</div>
          </button>
          <button 
            className="quick-action-card"
            onClick={() => navigate('/news')}
          >
            <div className="quick-action-icon">📰</div>
            <div className="quick-action-text">ข่าวสาร</div>
          </button>
          <button 
            className="quick-action-card"
            onClick={() => navigate('/settings/profile')}
          >
            <div className="quick-action-icon">⚙️</div>
            <div className="quick-action-text">ตั้งค่า</div>
          </button>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({ title, value, icon, color }) {
  return (
    <div className={`summary-card ${color}`}>
      <div className="summary-icon">{icon}</div>
      <div className="summary-content">
        <div className="summary-value">{value}</div>
        <div className="summary-title">{title}</div>
      </div>
    </div>
  );
}