import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { parentChildrenApi } from "./parentChildrenApi";

export default function ChildrenListPage() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState({});
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const toggle = (id) => setExpanded((m) => ({ ...m, [id]: !m[id] }));

  const goLeaveForm = (childId) => {
    navigate(`/parent/leave/request?childId=${encodeURIComponent(childId)}`);
  };
  const goAttendanceHistory = (childId) => {
    navigate(`/parent/attendance/history?childId=${encodeURIComponent(childId)}`);
  };
  const goLeaveHistory = (childId) => {
    navigate(`/parent/leave/history?childId=${encodeURIComponent(childId)}`);
  };

  // Fetch children data from API
  useEffect(() => {
    const fetchChildren = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await parentChildrenApi.getChildren();

        if (result.success && result.data) {
          setItems(result.data);
        } else {
          setItems([]);
        }
      } catch (err) {
        console.error('[ChildrenListPage] Failed to fetch children:', err);
        setError(err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchChildren();
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
      padding: '24px',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
        color: 'white',
        borderRadius: '20px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 10px 25px rgba(236, 72, 153, 0.15)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 150,
          height: 150,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.5,
        }} />
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          position: 'relative',
          zIndex: 1,
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
              <div style={{ 
                width: 60, 
                height: 60, 
                background: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 28,
              }}>
                👨‍👩‍👧‍👦
              </div>
              <div>
                <h1 style={{ 
                  fontSize: 32, 
                  fontWeight: 700, 
                  margin: 0,
                  background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  รายชื่อบุตรหลาน
                </h1>
                <p style={{ 
                  fontSize: 16, 
                  margin: 0,
                  opacity: 0.9,
                }}>
                  ข้อมูลและจัดการบุตรหลานทั้งหมด
                </p>
              </div>
            </div>
          </div>
          <button 
            onClick={() => navigate('/parent/children/connect')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              padding: '16px 24px',
              borderRadius: '16px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              transition: 'all 0.2s ease',
              backdropFilter: 'blur(10px)',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.3)';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: 18 }}>➕</span>
            <span>เพิ่มบุตรหลาน</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '80px 40px',
          textAlign: 'center',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(5, 150, 105, 0.1)',
        }}>
          <div style={{
            width: 60,
            height: 60,
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #ec4899',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 24px auto',
          }} />
          <h3 style={{
            fontSize: 20,
            fontWeight: 600,
            color: '#1f2937',
            margin: 0,
          }}>กำลังโหลดข้อมูลบุตรหลาน...</h3>
        </div>
      ) : items.length === 0 ? (
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '80px 40px',
          textAlign: 'center',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(5, 150, 105, 0.1)',
        }}>
          <div style={{
            fontSize: 80,
            marginBottom: 24,
            background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
            width: 120,
            height: 120,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px auto',
          }}>👶</div>
          <h3 style={{
            fontSize: 24,
            fontWeight: 700,
            color: '#1f2937',
            margin: '0 0 16px 0',
          }}>ยังไม่มีข้อมูลบุตรหลาน</h3>
          <p style={{
            fontSize: 16,
            color: '#6b7280',
            margin: '0 0 32px 0',
            lineHeight: 1.6,
          }}>
            กดปุ่ม "เพิ่มบุตรหลาน" เพื่อเริ่มเชื่อมต่อบุตรหลานเข้าสู่ระบบ
          </p>
          <button 
            onClick={() => navigate('/parent/children/connect')}
            style={{
              background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
              color: 'white',
              border: 'none',
              padding: '16px 32px',
              borderRadius: '16px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              transition: 'all 0.2s ease',
              boxShadow: '0 6px 20px rgba(5, 150, 105, 0.3)',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 25px rgba(5, 150, 105, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 6px 20px rgba(5, 150, 105, 0.3)';
            }}
          >
            <span>➕</span>
            <span>เพิ่มบุตรหลานคนแรก</span>
          </button>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(450px, 1fr))', 
          gap: 24,
        }}>
          {items.map((child) => (
            <div key={child.id} style={{
              background: 'white',
              borderRadius: '20px',
              padding: '28px',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
              border: '1px solid rgba(5, 150, 105, 0.1)',
              transition: 'all 0.3s ease',
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-4px)';
              e.target.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.08)';
            }}
            >
              <div style={{
                position: 'absolute',
                top: -10,
                right: -10,
                width: 80,
                height: 80,
                background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                borderRadius: '50%',
                opacity: 0.3,
              }} />
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 24,
                position: 'relative',
                zIndex: 1,
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    marginBottom: 16,
                  }}>
                    <div style={{
                      width: 50,
                      height: 50,
                      background: 'linear-gradient(135deg, #ec4899, #db2777)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                      boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
                    }}>
                      👦
                    </div>
                    <div>
                      <div style={{
                        fontSize: 22,
                        fontWeight: 700,
                        color: '#1f2937',
                        marginBottom: 4,
                      }}>{child.name}</div>
                      <div style={{
                        fontSize: 14,
                        color: '#6b7280',
                        marginBottom: 4,
                      }}>ชั้น {child.grade} • รหัส: {child.id}</div>
                      <div style={{
                        fontSize: 14,
                        color: '#ec4899',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}>
                        <span>👩‍🏫</span>
                        <span>{child.teacher}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: 14,
                  fontWeight: 600,
                  background: child.statusToday === 'เข้าเรียน' ? 'linear-gradient(135deg, #dcfce7, #bbf7d0)' : 'linear-gradient(135deg, #fef2f2, #fecaca)',
                  color: child.statusToday === 'เข้าเรียน' ? '#15803d' : '#dc2626',
                  border: `2px solid ${child.statusToday === 'เข้าเรียน' ? '#86efac' : '#fca5a5'}`,
                  boxShadow: `0 4px 12px ${child.statusToday === 'เข้าเรียน' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                }}>
                  <span style={{ fontSize: 16 }}>{child.statusToday === 'เข้าเรียน' ? '✅' : '❌'}</span>
                  <span>{child.statusToday || 'ไม่มีข้อมูล'}</span>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 16,
                marginBottom: 24,
              }}>
                <div style={{
                  background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
                  borderRadius: '16px',
                  padding: '16px',
                  border: '1px solid #bae6fd',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                  }}>
                    <span style={{ fontSize: 18 }}>📊</span>
                    <span style={{ fontSize: 14, color: '#0369a1', fontWeight: 500 }}>อัตราการเข้าเรียน</span>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#1e40af' }}>{child.attendanceRate}</div>
                </div>
                <div style={{
                  background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                  borderRadius: '16px',
                  padding: '16px',
                  border: '1px solid #bbf7d0',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                  }}>
                    <span style={{ fontSize: 18 }}>📅</span>
                    <span style={{ fontSize: 14, color: '#db2777', fontWeight: 500 }}>มาเรียนเดือนนี้</span>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#065f46' }}>{child.monthlyAttendance}</div>
                </div>
                <div style={{
                  background: 'linear-gradient(135deg, #fef3c7, #fed7aa)',
                  borderRadius: '16px',
                  padding: '16px',
                  border: '1px solid #fbbf24',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                  }}>
                    <span style={{ fontSize: 18 }}>🏥</span>
                    <span style={{ fontSize: 14, color: '#d97706', fontWeight: 500 }}>ลาป่วยเดือนนี้</span>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#b45309' }}>{child.sickLeave}</div>
                </div>
                <div style={{
                  background: 'linear-gradient(135deg, #f3e8ff, #e9d5ff)',
                  borderRadius: '16px',
                  padding: '16px',
                  border: '1px solid #c084fc',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                  }}>
                    <span style={{ fontSize: 18 }}>🏠</span>
                    <span style={{ fontSize: 14, color: '#7c3aed', fontWeight: 500 }}>ลากิจเดือนนี้</span>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#5b21b6' }}>{child.personalLeave}</div>
                </div>
              </div>

              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <button
                  onClick={() => toggle(child.id)}
                  style={{
                    background: expanded[child.id] 
                      ? 'linear-gradient(135deg, #ef4444, #dc2626)' 
                      : 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    margin: '0 auto',
                    transition: 'all 0.2s ease',
                    boxShadow: expanded[child.id] 
                      ? '0 4px 12px rgba(239, 68, 68, 0.3)' 
                      : '0 4px 12px rgba(59, 130, 246, 0.3)',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  <span>{expanded[child.id] ? 'ซ่อนเมนู' : 'แสดงเมนู'}</span>
                  <span style={{
                    transform: expanded[child.id] ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease',
                  }}>▼</span>
                </button>
              </div>

              {expanded[child.id] && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: 12,
                  padding: '20px',
                  background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  animation: 'fadeIn 0.3s ease',
                }}>
                  <button 
                    onClick={() => goLeaveForm(child.id)}
                    style={{
                      background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                      color: 'white',
                      border: 'none',
                      padding: '14px 16px',
                      borderRadius: '12px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 16px rgba(59, 130, 246, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
                    }}
                  >
                    <span>📝</span>
                    <span>ส่งใบลา</span>
                  </button>
                  <button 
                    onClick={() => goAttendanceHistory(child.id)}
                    style={{
                      background: 'linear-gradient(135deg, #f472b6, #db2777)',
                      color: 'white',
                      border: 'none',
                      padding: '14px 16px',
                      borderRadius: '12px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                    }}
                  >
                    <span>🕐</span>
                    <span>ประวัติเข้า-ออก</span>
                  </button>
                  <button
                    onClick={() => goLeaveHistory(child.id)}
                    style={{
                      background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                      color: 'white',
                      border: 'none',
                      padding: '14px 16px',
                      borderRadius: '12px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 16px rgba(245, 158, 11, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.3)';
                    }}
                  >
                    <span>📋</span>
                    <span>ประวัติการลา</span>
                  </button>
                  <button
                    onClick={() => navigate(`/parent/children/verify/${child.id}`)}
                    style={{
                      background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                      color: 'white',
                      border: 'none',
                      padding: '14px 16px',
                      borderRadius: '12px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 16px rgba(139, 92, 246, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.3)';
                    }}
                  >
                    <span>🔍</span>
                    <span>ยืนยันบุตรหลาน</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}