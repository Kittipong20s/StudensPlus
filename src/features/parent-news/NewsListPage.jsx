import React, { useState } from "react";

export default function NewsListPage() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [items] = useState([
    { 
      id: "n1", 
      title: "ปฐมนิเทศภาคเรียนที่ 1/2568", 
      date: "2025-01-15",
      summary: "กำหนดการปฐมนิเทศนักเรียนใหม่และผู้ปกครองสำหรับภาคเรียนที่ 1",
      pinned: true 
    },
    { 
      id: "n2", 
      title: "ขอความร่วมมือส่งแบบฟอร์มสุขภาพ", 
      date: "2025-01-10",
      summary: "กรุณาส่งแบบฟอร์มตรวจสุขภาพประจำปีการศึกษา 2568 ภายในวันที่ 31 มกราคม 2568",
      pinned: false 
    },
    { 
      id: "n3", 
      title: "ประกาศปิดเรียนวันหยุดพิเศษ", 
      date: "2025-01-05",
      summary: "ประกาศปิดการเรียนการสอนในวันที่ 31 มกราคม 2568 เนื่องจากวันหยุดพิเศษ",
      pinned: false 
    }
  ]);

  const search = e => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      setLoading(false);
    }, 800);
  };

  const filteredItems = items.filter(item => 
    item.title.toLowerCase().includes(q.toLowerCase()) ||
    item.summary.toLowerCase().includes(q.toLowerCase())
  );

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
        textAlign: 'center',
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
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <div style={{
            width: 80,
            height: 80,
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 36,
            marginBottom: 20,
          }}>
            📰
          </div>
          <h1 style={{
            fontSize: 32,
            fontWeight: 700,
            margin: '0 0 12px 0',
            background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            ข่าวสารและประกาศ
          </h1>
          <p style={{
            fontSize: 16,
            margin: 0,
            opacity: 0.9,
            lineHeight: 1.5,
          }}>
            ติดตามข่าวสารและประกาศสำคัญจากโรงเรียน
          </p>
        </div>
      </div>

      {/* Search Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>🔍</span>
          <h3 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1f2937',
            margin: 0,
          }}>ค้นหาข่าวสาร</h3>
        </div>

        <form onSubmit={search}>
          <div style={{
            display: 'flex',
            gap: 16,
            alignItems: 'end',
          }}>
            <div style={{ flex: 1 }}>
              <input 
                placeholder="ค้นหาข่าวสาร..." 
                value={q} 
                onChange={e => setQ(e.target.value)}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '16px',
                  background: 'white',
                  transition: 'all 0.2s ease',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#ec4899';
                  e.target.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              style={{
                background: loading ? '#9ca3af' : 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 16px rgba(5, 150, 105, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.3)';
                }
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: 16,
                    height: 16,
                    border: '2px solid #ffffff',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }} />
                  ค้นหา...
                </>
              ) : (
                <>
                  <span>🔍</span>
                  <span>ค้นหา</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* News List Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
        minHeight: '400px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 24,
        }}>
          <span style={{ fontSize: 20 }}>📄</span>
          <h3 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1f2937',
            margin: 0,
          }}>รายการข่าวสาร ({filteredItems.length} รายการ)</h3>
        </div>
        
        {filteredItems.length > 0 ? (
          <div style={{
            display: 'grid',
            gap: 16,
          }}>
            {filteredItems.map(item => (
              <div 
                key={item.id} 
                style={{
                  background: item.pinned 
                    ? 'linear-gradient(135deg, #fef3c7, #fed7aa)' 
                    : 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                  border: item.pinned 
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
                {item.pinned && (
                  <div style={{
                    position: 'absolute',
                    top: -10,
                    right: -10,
                    width: 60,
                    height: 60,
                    background: 'rgba(251, 191, 36, 0.2)',
                    borderRadius: '50%',
                    opacity: 0.5,
                  }} />
                )}
                
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 12,
                  position: 'relative',
                  zIndex: 1,
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 8,
                  }}>
                    {item.pinned && (
                      <div style={{
                        background: '#fbbf24',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '8px',
                        fontSize: 12,
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}>
                        📌 สำคัญ
                      </div>
                    )}
                    <h4 style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: '#1f2937',
                      margin: 0,
                    }}>{item.title}</h4>
                  </div>
                  
                  <div style={{
                    fontSize: 14,
                    color: '#6b7280',
                    fontWeight: 500,
                    textAlign: 'right',
                  }}>
                    📅 {new Date(item.date).toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                </div>
                
                <p style={{
                  fontSize: 15,
                  color: '#374151',
                  lineHeight: 1.6,
                  margin: 0,
                  position: 'relative',
                  zIndex: 1,
                }}>{item.summary}</p>
              </div>
            ))}
          </div>
        ) : (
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
            }}>📰</div>
            <h3 style={{
              fontSize: 20,
              fontWeight: 700,
              color: '#1f2937',
              margin: '0 0 8px 0',
            }}>
              {q ? `ไม่พบข่าวสารที่ตรงกับ "${q}"` : 'ไม่มีข่าวสารในขณะนี้'}
            </h3>
            <p style={{
              fontSize: 16,
              color: '#6b7280',
              margin: 0,
            }}>
              {q ? 'ลองค้นหาด้วยคำอื่นหรือตรวจสอบการสะกด' : 'ข่าวสารจะแสดงที่นี่เมื่อโรงเรียนประกาศ'}
            </p>
          </div>
        )}
      </div>

      {/* Help Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>💡</span>
          <h3 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1f2937',
            margin: 0,
          }}>เกี่ยวกับข่าวสาร</h3>
        </div>
        
        <div style={{
          background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #bbf7d0',
        }}>
          <ul style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'grid',
            gap: 12,
          }}>
            <li style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 14,
              color: '#374151',
              lineHeight: 1.6,
            }}>
              <span style={{ fontSize: 20 }}>📌</span>
              <span>ข่าวที่มีหมุดคือข่าวสำคัญที่ต้องติดตาม</span>
            </li>
            <li style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 14,
              color: '#374151',
              lineHeight: 1.6,
            }}>
              <span style={{ fontSize: 20 }}>🔍</span>
              <span>สามารถค้นหาข่าวสารได้โดยพิมพ์คำที่ต้องการ</span>
            </li>
            <li style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 14,
              color: '#374151',
              lineHeight: 1.6,
            }}>
              <span style={{ fontSize: 20 }}>🔔</span>
              <span>เปิดการแจ้งเตือนเพื่อไม่พลาดข่าวสำคัญ</span>
            </li>
          </ul>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}