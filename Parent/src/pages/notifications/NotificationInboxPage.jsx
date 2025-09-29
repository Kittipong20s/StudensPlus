import React, { useState } from "react";

export default function NotificationInboxPage() {
  const [items, setItems] = useState([
    { 
      id: 101, 
      title: "การเข้าเรียน", 
      body: "ด.ช. ตัวอย่าง หนึ่ง เข้าโรงเรียนเวลา 07:43 น.", 
      time: "10 นาทีที่แล้ว",
      type: "attendance",
      read: false 
    },
    { 
      id: 102, 
      title: "ข่าวสารโรงเรียน", 
      body: "ประกาศวันหยุดพิเศษ 31 มกราคม 2568",
      time: "1 วันที่แล้ว",
      type: "news",
      read: true 
    },
    { 
      id: 103, 
      title: "คำร้องลาได้รับการอนุมัติ", 
      body: "คำร้องลาป่วยวันที่ 15-16 ม.ค. ได้รับการอนุมัติแล้ว",
      time: "2 วันที่แล้ว",
      type: "leave",
      read: true 
    }
  ]);
  
  const markAsRead = (id) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, read: true } : item
    ));
  };
  
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'attendance': return '📍';
      case 'news': return '📢';
      case 'leave': return '📄';
      default: return '🔔';
    }
  };

  const unreadCount = items.filter(item => !item.read).length;

  const markAllAsRead = () => {
    setItems(prev => prev.map(item => ({ ...item, read: true })));
  };

  return (
    <div className="notification-inbox-page">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">🔔 กล่องแจ้งเตือน</h1>
          <p className="page-subtitle">
            ดูการแจ้งเตือนและข่าวสารต่างๆ ({unreadCount} ข้อความใหม่)
          </p>
        </div>
        <div className="header-actions">
          {unreadCount > 0 && (
            <button 
              className="btn btn-outline"
              onClick={markAllAsRead}
            >
              อ่านทั้งหมด
            </button>
          )}
        </div>
      </div>

      <div className="notifications-container">
        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3 className="empty-title">ไม่มีการแจ้งเตือน</h3>
            <p className="empty-description">
              เมื่อมีการแจ้งเตือนใหม่จะแสดงที่นี่
            </p>
          </div>
        ) : (
          <div className="notifications-list">
            {items.map(notification => (
              <div 
                key={notification.id} 
                className={`notification-card ${!notification.read ? 'unread' : 'read'}`}
                onClick={() => markAsRead(notification.id)}
              >
                <div className="notification-icon-wrapper">
                  <div className={`notification-type-icon ${notification.type}`}>
                    {getNotificationIcon(notification.type)}
                  </div>
                  {!notification.read && <div className="unread-indicator"></div>}
                </div>
                
                <div className="notification-content">
                  <div className="notification-header">
                    <h4 className="notification-title">
                      {notification.title}
                    </h4>
                    <span className="notification-time">
                      {notification.time}
                    </span>
                  </div>
                  <p className="notification-body">
                    {notification.body}
                  </p>
                  <div className="notification-meta">
                    <span className={`notification-type-badge ${notification.type}`}>
                      {notification.type === 'attendance' ? 'เข้าเรียน' : 
                       notification.type === 'news' ? 'ข่าวสาร' : 
                       notification.type === 'leave' ? 'คำร้องลา' : 'อื่นๆ'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="settings-card">
        <div className="settings-header">
          <div className="settings-content">
            <h3 className="settings-title">⚙️ การตั้งค่าการแจ้งเตือน</h3>
            <p className="settings-description">
              จัดการประเภทการแจ้งเตือนที่คุณต้องการได้รับ
            </p>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => window.location.href = '/notifications/settings'}
          >
            ตั้งค่า
          </button>
        </div>
        
        <div className="settings-preview">
          <div className="setting-item">
            <span className="setting-icon">📍</span>
            <span className="setting-text">การเข้า-ออกของบุตรหลาน</span>
            <span className="setting-status enabled">เปิด</span>
          </div>
          <div className="setting-item">
            <span className="setting-icon">📄</span>
            <span className="setting-text">สถานะคำร้องลา</span>
            <span className="setting-status enabled">เปิด</span>
          </div>
          <div className="setting-item">
            <span className="setting-icon">📢</span>
            <span className="setting-text">ข่าวสารจากโรงเรียน</span>
            <span className="setting-status enabled">เปิด</span>
          </div>
        </div>
      </div>
    </div>
  );
}