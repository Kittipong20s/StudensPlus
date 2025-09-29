import React from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../contexts/NotificationContext";

export default function NotificationInboxPage() {
  const navigate = useNavigate();
  const {
    notifications: items,
    markAsRead,
    markAllAsRead,
    unreadCount,
    removeNotification
  } = useNotifications();
  
  
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'attendance': return '📍';
      case 'news': return '📢';
      case 'leave': return '📄';
      default: return '🔔';
    }
  };


  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
      padding: '24px',
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
        color: 'white',
        borderRadius: '20px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 10px 25px rgba(5, 150, 105, 0.15)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: -30,
          left: -30,
          width: 120,
          height: 120,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.5,
        }} />
        <div style={{
          position: 'absolute',
          bottom: -20,
          right: -20,
          width: 100,
          height: 100,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.3,
        }} />
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          position: 'relative',
          zIndex: 1,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              width: 60, 
              height: 60, 
              background: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              position: 'relative',
            }}>
              🔔
              {unreadCount > 0 && (
                <div style={{
                  position: 'absolute',
                  top: -5,
                  right: -5,
                  background: '#ef4444',
                  color: 'white',
                  borderRadius: '50%',
                  width: 24,
                  height: 24,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  border: '2px solid white',
                }}>
                  {unreadCount}
                </div>
              )}
            </div>
            <div>
              <h1 style={{ 
                fontSize: 32, 
                fontWeight: 700, 
                margin: 0,
                background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: 8,
              }}>
                กล่องแจ้งเตือน
              </h1>
              <p style={{ 
                fontSize: 16, 
                margin: 0,
                opacity: 0.9,
              }}>
                ดูการแจ้งเตือนและข่าวสารต่างๆ ({unreadCount} ข้อความใหม่)
              </p>
            </div>
          </div>
          
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                padding: '12px 20px',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'all 0.2s ease',
                backdropFilter: 'blur(10px)',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <span>✓</span>
              <span>อ่านทั้งหมด</span>
            </button>
          )}
        </div>
      </div>

      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
        minHeight: '400px',
      }}>
        {items.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '60px 20px',
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: 80,
              marginBottom: 20,
              background: 'linear-gradient(135deg, #f3f4f6, #e5e7eb)',
              width: 120,
              height: 120,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>📭</div>
            <h3 style={{
              fontSize: 20,
              fontWeight: 700,
              color: '#1f2937',
              margin: '0 0 8px 0',
            }}>ไม่มีการแจ้งเตือน</h3>
            <p style={{
              fontSize: 16,
              color: '#6b7280',
              margin: 0,
            }}>เมื่อมีการแจ้งเตือนใหม่จะแสดงที่นี่</p>
          </div>
        ) : (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 24,
            }}>
              <span style={{ fontSize: 20 }}>💬</span>
              <h3 style={{
                fontSize: 18,
                fontWeight: 700,
                color: '#1f2937',
                margin: 0,
              }}>การแจ้งเตือน ({items.length} รายการ)</h3>
            </div>

            <div style={{
              display: 'grid',
              gap: 16,
            }}>
              {items.map(notification => (
                <div
                  key={notification.id}
                  onClick={() => markAsRead(notification.id)}
                  style={{
                    background: !notification.read
                      ? 'linear-gradient(135deg, #fef3c7, #fed7aa)'
                      : 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                    border: !notification.read
                      ? '2px solid #fbbf24'
                      : '1px solid #e2e8f0',
                    borderRadius: '16px',
                    padding: '20px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: -10,
                    right: -10,
                    width: 60,
                    height: 60,
                    background: notification.type === 'attendance' 
                      ? 'rgba(34, 197, 94, 0.1)' 
                      : notification.type === 'news' 
                      ? 'rgba(59, 130, 246, 0.1)' 
                      : 'rgba(245, 158, 11, 0.1)',
                    borderRadius: '50%',
                    opacity: 0.5,
                  }} />
                  
                  <div style={{
                    display: 'flex',
                    gap: 16,
                    position: 'relative',
                    zIndex: 1,
                  }}>
                    <div style={{
                      width: 50,
                      height: 50,
                      background: notification.type === 'attendance' 
                        ? 'linear-gradient(135deg, #f472b6, #e879f9)' 
                        : notification.type === 'news' 
                        ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' 
                        : 'linear-gradient(135deg, #f59e0b, #d97706)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                      color: 'white',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                      flexShrink: 0,
                      position: 'relative',
                    }}>
                      {getNotificationIcon(notification.type)}
                      {!notification.read && (
                        <div style={{
                          position: 'absolute',
                          top: -3,
                          right: -3,
                          width: 12,
                          height: 12,
                          background: '#ef4444',
                          borderRadius: '50%',
                          border: '2px solid white',
                        }} />
                      )}
                    </div>
                    
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: 8,
                      }}>
                        <h4 style={{
                          fontSize: 16,
                          fontWeight: 700,
                          color: !notification.read ? '#92400e' : '#1f2937',
                          margin: 0,
                        }}>
                          {notification.title}
                        </h4>
                        <span style={{
                          fontSize: 12,
                          color: !notification.read ? '#78350f' : '#6b7280',
                          flexShrink: 0,
                          marginLeft: 12,
                        }}>
                          {new Date(notification.timestamp).toLocaleString('th-TH', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>

                      <p style={{
                        fontSize: 14,
                        color: !notification.read ? '#78350f' : '#374151',
                        margin: '0 0 12px 0',
                        lineHeight: 1.5,
                      }}>
                        {notification.message}
                      </p>
                      
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: 12,
                          fontWeight: 500,
                          background: notification.type === 'attendance'
                            ? 'rgba(34, 197, 94, 0.1)'
                            : notification.type === 'news'
                            ? 'rgba(59, 130, 246, 0.1)'
                            : 'rgba(245, 158, 11, 0.1)',
                          color: notification.type === 'attendance'
                            ? '#15803d'
                            : notification.type === 'news'
                            ? '#1d4ed8'
                            : '#d97706',
                        }}>
                          <span>{getNotificationIcon(notification.type)}</span>
                          <span>
                            {notification.type === 'attendance' ? 'เข้าเรียน' :
                             notification.type === 'news' ? 'ข่าวสาร' :
                             notification.type === 'leave' ? 'คำร้องลา' : 'อื่นๆ'}
                          </span>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeNotification(notification.id);
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#9ca3af',
                            cursor: 'pointer',
                            fontSize: 14,
                            padding: '4px',
                            borderRadius: '4px',
                            transition: 'all 0.2s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.color = '#ef4444';
                            e.target.style.background = 'rgba(239, 68, 68, 0.1)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.color = '#9ca3af';
                            e.target.style.background = 'transparent';
                          }}
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 24,
        }}>
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 8,
            }}>
              <span style={{ fontSize: 24 }}>⚙️</span>
              <h3 style={{
                fontSize: 20,
                fontWeight: 700,
                color: '#1f2937',
                margin: 0,
              }}>การตั้งค่าการแจ้งเตือน</h3>
            </div>
            <p style={{
              fontSize: 14,
              color: '#6b7280',
              margin: 0,
            }}>จัดการประเภทการแจ้งเตือนที่คุณต้องการได้รับ</p>
          </div>
          <button
            onClick={() => navigate('/parent/notifications/settings')}
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 16px rgba(5, 150, 105, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.3)';
            }}
          >
            <span>⚙️</span>
            <span>ตั้งค่า</span>
          </button>
        </div>
        
        <div style={{
          display: 'grid',
          gap: 12,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '12px 16px',
            background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
            borderRadius: '12px',
            border: '1px solid #bae6fd',
          }}>
            <div style={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #f472b6, #e879f9)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
            }}>📍</div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#0369a1' }}>
                การเข้า-ออกของบุตรหลาน
              </span>
            </div>
            <span style={{
              padding: '4px 12px',
              background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
              color: '#15803d',
              borderRadius: '20px',
              fontSize: 12,
              fontWeight: 600,
              border: '1px solid #86efac',
            }}>เปิด</span>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '12px 16px',
            background: 'linear-gradient(135deg, #fef3c7, #fed7aa)',
            borderRadius: '12px',
            border: '1px solid #fbbf24',
          }}>
            <div style={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
            }}>📄</div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#d97706' }}>
                สถานะคำร้องลา
              </span>
            </div>
            <span style={{
              padding: '4px 12px',
              background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
              color: '#15803d',
              borderRadius: '20px',
              fontSize: 12,
              fontWeight: 600,
              border: '1px solid #86efac',
            }}>เปิด</span>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '12px 16px',
            background: 'linear-gradient(135deg, #f3e8ff, #e9d5ff)',
            borderRadius: '12px',
            border: '1px solid #c084fc',
          }}>
            <div style={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
            }}>📢</div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#7c3aed' }}>
                ข่าวสารจากโรงเรียน
              </span>
            </div>
            <span style={{
              padding: '4px 12px',
              background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
              color: '#15803d',
              borderRadius: '20px',
              fontSize: 12,
              fontWeight: 600,
              border: '1px solid #86efac',
            }}>เปิด</span>
          </div>
        </div>
      </div>
    </div>
  );
}