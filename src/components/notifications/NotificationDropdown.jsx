import React, { useEffect, useRef, useState } from 'react';
import { useNotifications } from '../../contexts/NotificationContext';
import { useUserTheme } from '../../utils/themeColors';

export default function NotificationDropdown() {
  const {
    notifications,
    unreadCount,
    showNotifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
    closeNotifications
  } = useNotifications();

  const { colors } = useUserTheme();

  // Debug logging
  console.log('🔽 NotificationDropdown render');
  console.log('showNotifications:', showNotifications);
  console.log('notifications length:', notifications.length);
  console.log('unreadCount:', unreadCount);

  const dropdownRef = useRef(null);
  const [position, setPosition] = useState({ right: 0, left: 'auto' });

  // Calculate dropdown position to prevent overflow
  useEffect(() => {
    if (showNotifications && dropdownRef.current) {
      // สำหรับ sidebar ใช้ fixed position เพื่อไม่ให้โดน background ทับ
      // แสดงทางขวาของ sidebar (260px) ด้วย margin 20px
      setPosition({
        right: 'auto',
        left: '280px', // 260px sidebar + 20px margin
        top: '80px',   // ตำแหน่งจากด้านบน
      });
    }
  }, [showNotifications]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        closeNotifications();
      }
    };

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications, closeNotifications]);

  // Debug: Always show for testing
  console.log('🔽 Should show dropdown?', showNotifications);

  if (!showNotifications) {
    console.log('❌ Dropdown hidden because showNotifications is false');
    return null;
  }

  console.log('✅ Dropdown should be visible now!');

  const formatTime = (timestamp) => {
    const now = new Date();
    const diff = now - new Date(timestamp);
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'เมื่อสักครู่';
    if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
    if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
    return `${days} วันที่แล้ว`;
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return {
          background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
          border: '#fca5a5',
          color: '#dc2626'
        };
      case 'medium':
        return {
          background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
          border: '#fbbf24',
          color: '#d97706'
        };
      default:
        return {
          background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
          border: '#bae6fd',
          color: '#0369a1'
        };
    }
  };

  return (
    <div
      ref={dropdownRef}
      style={{
        position: 'fixed',
        top: position.top || '80px',
        left: position.left || '280px',
        width: 380,
        maxHeight: 500,
        background: 'white',
        borderRadius: '20px',
        boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        zIndex: 99999, // เพิ่ม z-index ให้สูงมากขึ้น
        overflow: 'hidden',
        animation: 'fadeInScale 0.3s ease',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)', // รองรับ Safari
        isolation: 'isolate', // สร้าง stacking context ใหม่
      }}
    >
      {/* Header */}
      <div style={{
        padding: '20px 24px 16px 24px',
        borderBottom: '1px solid #f3f4f6',
        background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <span style={{ fontSize: 24 }}>🔔</span>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: 0,
            }}>
              การแจ้งเตือน
            </h3>
          </div>

          <button
            onClick={closeNotifications}
            style={{
              background: 'transparent',
              border: 'none',
              padding: '4px',
              borderRadius: '8px',
              cursor: 'pointer',
              color: '#6b7280',
              fontSize: 20,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(107, 114, 128, 0.1)';
              e.target.style.color = '#374151';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = '#6b7280';
            }}
          >
            ✕
          </button>
        </div>

        {unreadCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              fontSize: 14,
              color: colors.primary,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <span style={{
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                color: 'white',
                borderRadius: '12px',
                padding: '2px 8px',
                fontSize: 12,
              }}>
                {unreadCount}
              </span>
              <span>ข้อความใหม่</span>
            </div>

            <button
              onClick={markAllAsRead}
              style={{
                background: 'transparent',
                border: `1px solid ${colors.primary}`,
                color: colors.primary,
                padding: '4px 12px',
                borderRadius: '8px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = colors.primary;
                e.target.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'transparent';
                e.target.style.color = colors.primary;
              }}
            >
              อ่านทั้งหมด
            </button>
          </div>
        )}
      </div>

      {/* Notifications List */}
      <div style={{
        maxHeight: 360,
        overflowY: 'auto',
      }}>
        {notifications.length === 0 ? (
          <div style={{
            padding: '40px 20px',
            textAlign: 'center',
            color: '#6b7280',
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>
              ไม่มีการแจ้งเตือน
            </div>
          </div>
        ) : (
          notifications.map((notification) => {
            const priorityStyle = getPriorityColor(notification.priority);
            return (
              <div
                key={notification.id}
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid #f3f4f6',
                  background: !notification.read
                    ? 'linear-gradient(135deg, #f0fdf4, #ecfdf5)'
                    : 'white',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                }}
                onClick={() => markAsRead(notification.id)}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #f9fafb, #f3f4f6)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = !notification.read
                    ? 'linear-gradient(135deg, #f0fdf4, #ecfdf5)'
                    : 'white';
                }}
              >
                {!notification.read && (
                  <div style={{
                    position: 'absolute',
                    left: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 8,
                    height: 8,
                    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                    borderRadius: '50%',
                  }} />
                )}

                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  paddingLeft: !notification.read ? 16 : 0,
                }}>
                  <div style={{
                    fontSize: 20,
                    padding: '4px',
                    borderRadius: '8px',
                    ...priorityStyle,
                    border: `1px solid ${priorityStyle.border}`,
                  }}>
                    {notification.icon}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#1f2937',
                      marginBottom: 4,
                    }}>
                      {notification.title}
                    </div>

                    <div style={{
                      fontSize: 13,
                      color: '#4b5563',
                      lineHeight: 1.4,
                      marginBottom: 8,
                    }}>
                      {notification.message}
                    </div>

                    <div style={{
                      fontSize: 12,
                      color: '#6b7280',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}>
                      <span>{formatTime(notification.timestamp)}</span>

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
                          padding: '2px',
                          transition: 'color 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.color = '#ef4444';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.color = '#9ca3af';
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid #f3f4f6',
          background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          textAlign: 'center',
        }}>
          <button
            style={{
              background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryHover})`,
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(5, 150, 105, 0.3)',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 2px 8px rgba(5, 150, 105, 0.3)';
            }}
          >
            ดูทั้งหมด
          </button>
        </div>
      )}

      <style>{`
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(-10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </div>
  );
}