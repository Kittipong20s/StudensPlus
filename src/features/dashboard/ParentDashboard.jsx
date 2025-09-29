// src/features/dashboard/ParentDashboard.jsx
import React, { useMemo, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getParentChildren } from './parentApi';
import { fetchMe } from '../auth/authApi';

export default function ParentDashboard() {
  const navigate = useNavigate();

  // State for loading data from API
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState([]);
  const [parentInfo, setParentInfo] = useState(null);
  const [notifications, setNotifications] = useState([]);

  // Load parent information and children on component mount
  useEffect(() => {
    const loadParentData = async () => {
      try {
        setLoading(true);
        console.log('🔍 ParentDashboard: Loading parent data...');

        // Load parent information
        const meResponse = await fetchMe();
        console.log('👤 ParentDashboard: Parent info:', meResponse);
        setParentInfo(meResponse);

        // Load children data
        const childrenResponse = await getParentChildren();
        console.log('👥 ParentDashboard: Children data:', childrenResponse);
        console.log('👥 ParentDashboard: Children array:', childrenResponse.children || []);
        console.log('👥 ParentDashboard: Data array:', childrenResponse.data || []);

        // ใช้ data หรือ children ตามที่ API ส่งมา
        const childrenArray = childrenResponse.data || childrenResponse.children || [];
        console.log('👥 ParentDashboard: Final children array:', childrenArray);

        // Alert for debugging
        alert(`Debug: Found ${childrenArray.length} children. Names: ${childrenArray.map(c => c.name).join(', ')}`);

        setChildren(childrenArray);

        // TODO: Load notifications from API
        setNotifications([]);

      } catch (error) {
        console.error('❌ ParentDashboard: Error loading parent data:', error);
        setChildren([]);
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    loadParentData();
  }, []);

  // สถิติต่างๆ
  const totalChildren = children.length;
  const arrivedToday = useMemo(
    () => children.filter((c) => c.statusToday === "เข้าเรียน").length,
    [children]
  );
  const unreadNotifications = notifications.filter((n) => !n.read).length;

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
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
      padding: '24px',
      fontFamily: 'Kanit, sans-serif'
    }}>
      {/* Header Section */}
      <div style={{
        background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
        borderRadius: '20px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 10px 25px rgba(236, 72, 153, 0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative floating elements */}
        <div style={{
          position: 'absolute',
          top: '-20px',
          right: '10%',
          width: '100px',
          height: '100px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          filter: 'blur(20px)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '20%',
          width: '80px',
          height: '80px',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '50%',
          filter: 'blur(15px)',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{
            fontSize: '28px',
            fontWeight: '700',
            color: 'white',
            margin: '0 0 8px 0',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
          }}>
            👋 สวัสดี, {loading ? 'กำลังโหลด...' : (parentInfo?.first_name || parentInfo?.name || 'ผู้ปกครอง')}
          </h1>
          <p style={{
            fontSize: '16px',
            color: 'rgba(255, 255, 255, 0.9)',
            margin: '0'
          }}>
            วันนี้ {today}
          </p>
          {/* Debug info */}
          <div style={{
            fontSize: '12px',
            color: 'rgba(255, 255, 255, 0.7)',
            marginTop: '8px',
            fontFamily: 'monospace'
          }}>
            Debug: Children length = {children.length}, Loading = {loading.toString()}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        <SummaryCard
          title="บุตรหลานทั้งหมด"
          value={totalChildren}
          icon="👨‍👩‍👧‍👦"
          color="#3b82f6"
        />
        <SummaryCard
          title="มาเรียนวันนี้"
          value={arrivedToday}
          icon="✅"
          color="#ec4899"
        />
        <SummaryCard
          title="แจ้งเตือนใหม่"
          value={unreadNotifications}
          icon="🔔"
          color="#f59e0b"
        />
      </div>

      {/* Children Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '32px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        marginBottom: '32px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#1f2937',
            margin: 0
          }}>
            👨‍👩‍👧‍👦 บุตรหลานของฉัน
          </h2>
          <button
            onClick={() => navigate('/children/connect')}
            style={{
              background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 20px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            + เพิ่มบุตรหลาน
          </button>
        </div>

        <div>
          {loading ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: 'white',
              borderRadius: '20px',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
              <div style={{ fontSize: '16px', color: '#6b7280' }}>กำลังโหลดข้อมูลบุตรหลาน...</div>
            </div>
          ) : children.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: 'white',
              borderRadius: '20px',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)'
            }}>
              <div style={{ fontSize: '64px', marginBottom: '24px' }}>👨‍👩‍👧‍👦</div>
              <h3 style={{
                fontSize: '20px',
                fontWeight: '600',
                color: '#1f2937',
                margin: '0 0 8px 0'
              }}>
                ยังไม่มีข้อมูลบุตรหลาน
              </h3>
              <p style={{
                fontSize: '14px',
                color: '#6b7280',
                margin: '0 0 24px 0'
              }}>
                กรุณาเชื่อมต่อบุตรหลานของคุณเพื่อเริ่มใช้งาน
              </p>
              <button
                onClick={() => navigate('/children/connect')}
                style={{
                  background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 24px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
              >
                + เชื่อมต่อบุตรหลาน
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {children.map((child) => (
                <div key={child.id} style={{
                  background: 'white',
                  borderRadius: '20px',
                  padding: '24px',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
                  border: '1px solid rgba(5, 150, 105, 0.1)',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    marginBottom: '20px'
                  }}>
                    <div>
                      <h4 style={{
                        fontSize: '18px',
                        fontWeight: '600',
                        color: '#1f2937',
                        margin: '0 0 8px 0'
                      }}>
                        {child.name || child.full_name || `รหัส ${child.id}`}
                      </h4>
                      <div style={{
                        fontSize: '14px',
                        color: '#6b7280',
                        marginBottom: '8px'
                      }}>
                        {child.grade && child.room ? `ชั้น ${child.grade}/${child.room}` : 'ไม่ระบุชั้นเรียน'}
                        {child.teacher && ` • ครู${child.teacher}`}
                      </div>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: child.statusToday === 'เข้าเรียน' ? '#dcfce7' : '#fee2e2',
                        color: child.statusToday === 'เข้าเรียน' ? '#166534' : '#991b1b',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '500'
                      }}>
                        {child.statusToday === 'เข้าเรียน' ? '✅' : '❌'} {child.statusToday || 'ไม่มีข้อมูล'}
                      </div>
                    </div>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                    gap: '12px'
                  }}>
                    <button
                      onClick={() => goLeaveForm(child.id)}
                      style={{
                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '10px 16px',
                        fontSize: '12px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        textAlign: 'center'
                      }}
                      onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
                      onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                    >
                      📝 ส่งใบลา
                    </button>
                    <button
                      onClick={() => goAttendanceHistory(child.id)}
                      style={{
                        background: 'white',
                        color: '#6b7280',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        padding: '10px 16px',
                        fontSize: '12px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        textAlign: 'center'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.borderColor = '#6b7280';
                        e.target.style.color = '#374151';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.borderColor = '#d1d5db';
                        e.target.style.color = '#6b7280';
                      }}
                    >
                      🕐 ประวัติเข้า-ออก
                    </button>
                    <button
                      onClick={() => goLeaveHistory(child.id)}
                      style={{
                        background: 'white',
                        color: '#6b7280',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        padding: '10px 16px',
                        fontSize: '12px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        textAlign: 'center'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.borderColor = '#6b7280';
                        e.target.style.color = '#374151';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.borderColor = '#d1d5db';
                        e.target.style.color = '#6b7280';
                      }}
                    >
                      📋 ประวัติการลา
                    </button>
                  </div>

                  {/* แสดงข้อมูลเพิ่มเติมถ้ามี */}
                  {(child.attendanceRate || child.monthlyAttendance) && (
                    <div style={{
                      marginTop: '16px',
                      paddingTop: '16px',
                      borderTop: '1px solid #e5e7eb',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                      gap: '12px',
                      fontSize: '12px',
                      color: '#6b7280'
                    }}>
                      {child.attendanceRate && (
                        <div>
                          <div style={{ fontWeight: '500' }}>เปอร์เซ็นต์การเข้าเรียน</div>
                          <div style={{ color: '#ec4899', fontWeight: '600' }}>{child.attendanceRate}</div>
                        </div>
                      )}
                      {child.monthlyAttendance && (
                        <div>
                          <div style={{ fontWeight: '500' }}>เข้าเรียนเดือนนี้</div>
                          <div style={{ color: '#1f2937', fontWeight: '600' }}>{child.monthlyAttendance}</div>
                        </div>
                      )}
                      {child.sickLeave && (
                        <div>
                          <div style={{ fontWeight: '500' }}>ลาป่วย</div>
                          <div style={{ color: '#dc2626', fontWeight: '600' }}>{child.sickLeave}</div>
                        </div>
                      )}
                      {child.personalLeave && (
                        <div>
                          <div style={{ fontWeight: '500' }}>ลากิจ</div>
                          <div style={{ color: '#d97706', fontWeight: '600' }}>{child.personalLeave}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notifications Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '32px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        marginBottom: '32px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#1f2937',
            margin: 0
          }}>
            🔔 การแจ้งเตือนล่าสุด
          </h2>
          <button
            onClick={() => navigate("/notifications/inbox")}
            style={{
              background: 'transparent',
              color: '#ec4899',
              border: '1px solid #ec4899',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '14px',
              fontWeight: '500',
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
            ดูทั้งหมด
          </button>
        </div>

        {loading ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
            <div>กำลังโหลดการแจ้งเตือน...</div>
          </div>
        ) : notifications.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
            <div>ไม่มีการแจ้งเตือน</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notifications.slice(0, 3).map((notification) => (
              <div
                key={notification.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '16px',
                  background: !notification.read ? '#f0fdf4' : '#f9fafb',
                  borderRadius: '12px',
                  border: '1px solid ' + (!notification.read ? '#bbf7d0' : '#e5e7eb'),
                  gap: '12px'
                }}
              >
                <div style={{ fontSize: '24px' }}>
                  {notification.title === 'เข้าโรงเรียน' ? '🏫' : '📢'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '500', color: '#1f2937', marginBottom: '4px' }}>
                    {notification.title}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>
                    {notification.body}
                  </div>
                </div>
                {!notification.read && (
                  <div style={{
                    width: '8px',
                    height: '8px',
                    background: '#ec4899',
                    borderRadius: '50%'
                  }} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '32px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)'
      }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: '600',
          color: '#1f2937',
          margin: '0 0 24px 0'
        }}>
          ⚡ การดำเนินการด่วน
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px'
        }}>
          <button
            onClick={() => navigate('/leave/request')}
            style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📝</div>
            <div style={{ fontWeight: '500' }}>ส่งใบลา</div>
          </button>
          <button
            onClick={() => navigate('/attendance/history')}
            style={{
              background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📊</div>
            <div style={{ fontWeight: '500' }}>ดูประวัติเข้า-ออก</div>
          </button>
          <button
            onClick={() => navigate('/news')}
            style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📰</div>
            <div style={{ fontWeight: '500' }}>ข่าวสาร</div>
          </button>
          <button
            onClick={() => navigate('/settings/profile')}
            style={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚙️</div>
            <div style={{ fontWeight: '500' }}>ตั้งค่า</div>
          </button>
        </div>
      </div>
    </div>
  );
}

// Summary Card Component
function SummaryCard({ title, value, icon, color }) {
  return (
    <div style={{
      background: 'white',
      borderRadius: '20px',
      padding: '24px',
      textAlign: 'center',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
      border: '1px solid rgba(0, 0, 0, 0.04)',
      transition: 'all 0.2s ease',
      cursor: 'default'
    }}
    onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
    onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
    >
      <div style={{ fontSize: '48px', marginBottom: '12px' }}>{icon}</div>
      <div style={{
        fontSize: '32px',
        fontWeight: '700',
        color: color,
        marginBottom: '8px',
        lineHeight: 1
      }}>
        {value}
      </div>
      <div style={{
        fontSize: '16px',
        color: '#6b7280',
        fontWeight: '500'
      }}>
        {title}
      </div>
    </div>
  );
}