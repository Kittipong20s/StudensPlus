import { useState } from "react";
import { getUser } from "../auth/authStorage";
import { toast } from "../../hooks/useToast";

export default function AccountPage() {
  const user = getUser();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChangePassword = () => {
    toast({ message: "ระบบจะส่งลิงก์เปลี่ยนรหัสผ่านไปยังอีเมลของคุณ", variant: "info" });
  };

  const handleExportData = () => {
    setLoading(true);
    setTimeout(() => {
      toast({ message: "ส่งออกข้อมูลสำเร็จ! กรุณาตรวจสอบอีเมล", variant: "success" });
      setLoading(false);
    }, 2000);
  };

  const handleDeleteAccount = () => {
    setLoading(true);
    setTimeout(() => {
      toast({ message: "ลบบัญชีสำเร็จ", variant: "success" });
      setLoading(false);
      setShowDeleteModal(false);
    }, 1500);
  };

  const handleTransferAccount = () => {
    setLoading(true);
    setTimeout(() => {
      toast({ message: "ส่งคำขอโอนสิทธิ์สำเร็จ", variant: "success" });
      setLoading(false);
      setShowTransferModal(false);
    }, 1500);
  };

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
        boxShadow: '0 10px 25px rgba(5, 150, 105, 0.15)',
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
            🔧
          </div>
          <h1 style={{
            fontSize: 32,
            fontWeight: 700,
            margin: '0 0 12px 0',
            background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            การจัดการบัญชี
          </h1>
          <p style={{
            fontSize: 16,
            margin: 0,
            opacity: 0.9,
            lineHeight: 1.5,
          }}>
            จัดการข้อมูลบัญชีและการเชื่อมต่อบุตรหลาน
          </p>
        </div>
      </div>

      {/* Account Overview */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '32px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          marginBottom: 24,
        }}>
          <div style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #ec4899, #db2777)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 32,
            fontWeight: 700,
            color: 'white',
            boxShadow: '0 8px 25px rgba(5, 150, 105, 0.3)',
          }}>
            {user?.email?.charAt(0).toUpperCase() || "U"}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{
              fontSize: 24,
              fontWeight: 700,
              color: '#1f2937',
              margin: '0 0 8px 0',
            }}>{user?.name || "ไม่ระบุชื่อ"}</h2>
            <p style={{
              fontSize: 16,
              color: '#6b7280',
              margin: '0 0 8px 0',
            }}>{user?.email}</p>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
              color: '#166534',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: 14,
              fontWeight: 600,
              border: '1px solid #22c55e',
            }}>
              <span>✅</span>
              <span>บัญชีใช้งานได้</span>
            </div>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 16,
          padding: '20px',
          background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
          borderRadius: '12px',
          border: '1px solid #bbf7d0',
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              fontSize: 28,
              fontWeight: 700,
              color: '#ec4899',
              marginBottom: 4,
            }}>2</div>
            <div style={{
              fontSize: 14,
              color: '#6b7280',
              fontWeight: 500,
            }}>บุตรหลานที่เชื่อมต่อ</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              fontSize: 28,
              fontWeight: 700,
              color: '#ec4899',
              marginBottom: 4,
            }}>30</div>
            <div style={{
              fontSize: 14,
              color: '#6b7280',
              fontWeight: 500,
            }}>วันที่ใช้งาน</div>
          </div>
        </div>
      </div>

      {/* Security Section */}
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
          <span style={{ fontSize: 24 }}>🔐</span>
          <div>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: '0 0 4px 0',
            }}>ความปลอดภัย</h3>
            <p style={{
              fontSize: 14,
              color: '#6b7280',
              margin: 0,
            }}>จัดการการรักษาความปลอดภัยบัญชีของคุณ</p>
          </div>
        </div>
        
        <div style={{
          display: 'grid',
          gap: 16,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
              }}>🔑</div>
              <div>
                <h4 style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#1f2937',
                  margin: '0 0 4px 0',
                }}>เปลี่ยนรหัสผ่าน</h4>
                <p style={{
                  fontSize: 14,
                  color: '#6b7280',
                  margin: 0,
                }}>อัพเดทรหัสผ่านเพื่อความปลอดภัย</p>
              </div>
            </div>
            <button 
              onClick={handleChangePassword}
              style={{
                background: 'white',
                color: '#ec4899',
                border: '2px solid #ec4899',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#ec4899';
                e.target.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'white';
                e.target.style.color = '#ec4899';
              }}
            >
              เปลี่ยนรหัส
            </button>
          </div>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
            opacity: 0.7,
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
              }}>📱</div>
              <div>
                <h4 style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#1f2937',
                  margin: '0 0 4px 0',
                }}>การยืนยันตัวตนแบบ 2 ขั้นตอน</h4>
                <p style={{
                  fontSize: 14,
                  color: '#6b7280',
                  margin: 0,
                }}>เพิ่มความปลอดภัยด้วย OTP</p>
              </div>
            </div>
            <button 
              disabled
              style={{
                background: '#f3f4f6',
                color: '#9ca3af',
                border: '2px solid #e5e7eb',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'not-allowed',
              }}
            >
              เร็วๆ นี้
            </button>
          </div>
        </div>
      </div>

      {/* Data Management Section */}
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
          <span style={{ fontSize: 24 }}>📊</span>
          <div>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: '0 0 4px 0',
            }}>จัดการข้อมูล</h3>
            <p style={{
              fontSize: 14,
              color: '#6b7280',
              margin: 0,
            }}>ส่งออกหรือจัดการข้อมูลส่วนตัวของคุณ</p>
          </div>
        </div>
        
        <div style={{
          display: 'grid',
          gap: 16,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
              }}>📥</div>
              <div>
                <h4 style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#1f2937',
                  margin: '0 0 4px 0',
                }}>ส่งออกข้อมูล</h4>
                <p style={{
                  fontSize: 14,
                  color: '#6b7280',
                  margin: 0,
                }}>ดาวน์โหลดข้อมูลบุตรหลานและประวัติการใช้งาน</p>
              </div>
            </div>
            <button 
              onClick={handleExportData}
              disabled={loading}
              style={{
                background: loading ? '#9ca3af' : 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: 14,
                    height: 14,
                    border: '2px solid #ffffff',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }} />
                  กำลังส่งออก...
                </>
              ) : (
                "ส่งออกข้อมูล"
              )}
            </button>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
              }}>🔄</div>
              <div>
                <h4 style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#1f2937',
                  margin: '0 0 4px 0',
                }}>ซิงค์ข้อมูล</h4>
                <p style={{
                  fontSize: 14,
                  color: '#6b7280',
                  margin: 0,
                }}>อัพเดทข้อมูลล่าสุดจากโรงเรียน</p>
              </div>
            </div>
            <button 
              style={{
                background: 'white',
                color: '#ec4899',
                border: '2px solid #ec4899',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#ec4899';
                e.target.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'white';
                e.target.style.color = '#ec4899';
              }}
            >
              ซิงค์ตอนนี้
            </button>
          </div>
        </div>
      </div>

      {/* Account Transfer Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(251, 191, 36, 0.2)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>↔️</span>
          <div>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: '0 0 4px 0',
            }}>โอนสิทธิ์บัญชี</h3>
            <p style={{
              fontSize: 14,
              color: '#6b7280',
              margin: 0,
            }}>โอนสิทธิ์เชื่อมต่อบุตรหลานไปยังบัญชีอื่น</p>
          </div>
        </div>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px',
          borderRadius: '12px',
          border: '1px solid #fbbf24',
          background: 'linear-gradient(135deg, #fef3c7, #fed7aa)',
          marginBottom: 16,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #fde68a, #f59e0b)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
            }}>👥</div>
            <div>
              <h4 style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#92400e',
                margin: '0 0 4px 0',
              }}>โอนสิทธิ์ให้ผู้ปกครองคนอื่น</h4>
              <p style={{
                fontSize: 14,
                color: '#78350f',
                margin: 0,
              }}>โอนสิทธิ์การดูแลบุตรหลานไปยังอีเมลอื่น</p>
            </div>
          </div>
          <button 
            onClick={() => setShowTransferModal(true)}
            style={{
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 2px 8px rgba(245, 158, 11, 0.3)';
            }}
          >
            โอนสิทธิ์
          </button>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          padding: '16px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #fefbf3, #fef3c7)',
          border: '1px solid #fde68a',
        }}>
          <div style={{
            width: 24,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
          }}>⚠️</div>
          <div>
            <h5 style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#92400e',
              margin: '0 0 8px 0',
            }}>ข้อควรระวัง</h5>
            <p style={{
              fontSize: 14,
              color: '#78350f',
              lineHeight: 1.5,
              margin: 0,
            }}>
              การโอนสิทธิ์จะส่งผลให้คุณไม่สามารถเข้าถึงข้อมูลบุตรหลานได้อีก 
              และผู้รับสิทธิ์จะมีสิทธิ์เต็มในการจัดการข้อมูล
            </p>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '32px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(239, 68, 68, 0.2)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>⚠️</span>
          <div>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: '0 0 4px 0',
            }}>โซนอันตราย</h3>
            <p style={{
              fontSize: 14,
              color: '#6b7280',
              margin: 0,
            }}>การดำเนินการเหล่านี้ไม่สามารถย้อนกลับได้</p>
          </div>
        </div>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px',
          borderRadius: '12px',
          border: '1px solid #ef4444',
          background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
          marginBottom: 16,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #fca5a5, #ef4444)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
            }}>🗑️</div>
            <div>
              <h4 style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#dc2626',
                margin: '0 0 4px 0',
              }}>ลบบัญชีถาวร</h4>
              <p style={{
                fontSize: 14,
                color: '#991b1b',
                margin: 0,
              }}>ลบบัญชีและข้อมูลทั้งหมดอย่างถาวร</p>
            </div>
          </div>
          <button 
            onClick={() => setShowDeleteModal(true)}
            style={{
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 2px 8px rgba(239, 68, 68, 0.3)';
            }}
          >
            ลบบัญชี
          </button>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          padding: '16px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #fef7f7, #fef2f2)',
          border: '1px solid #fca5a5',
        }}>
          <div style={{
            width: 24,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
          }}>🚨</div>
          <div>
            <h5 style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#dc2626',
              margin: '0 0 8px 0',
            }}>คำเตือน</h5>
            <p style={{
              fontSize: 14,
              color: '#991b1b',
              lineHeight: 1.5,
              margin: 0,
            }}>
              การลบบัญชีจะเป็นการลบข้อมูลทั้งหมดอย่างถาวร 
              รวมถึงประวัติการเข้า-ออก คำร้องลา และข้อมูลบุตรหลานทั้งหมด
            </p>
          </div>
        </div>
      </div>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div 
          onClick={() => setShowDeleteModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div 
            onClick={e => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: '16px',
              maxWidth: '500px',
              width: '100%',
              maxHeight: '90vh',
              overflow: 'auto',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
            }}
          >
            <div style={{
              padding: '24px 24px 0 24px',
              borderBottom: '1px solid #e5e7eb',
            }}>
              <h3 style={{
                fontSize: 20,
                fontWeight: 700,
                color: '#1f2937',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>🗑️ ยืนยันการลบบัญชี</h3>
            </div>
            <div style={{
              padding: '24px',
            }}>
              <p style={{
                fontSize: 16,
                color: '#dc2626',
                fontWeight: 600,
                margin: '0 0 16px 0',
                padding: '12px',
                background: '#fef2f2',
                borderRadius: '8px',
                border: '1px solid #fca5a5',
              }}>
                คุณแน่ใจหรือไม่ที่จะลบบัญชีนี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้
              </p>
              <div style={{
                background: '#f9fafb',
                borderRadius: '8px',
                padding: '16px',
                border: '1px solid #e5e7eb',
              }}>
                <h5 style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#374151',
                  margin: '0 0 12px 0',
                }}>ข้อมูลที่จะถูกลบ:</h5>
                <ul style={{
                  fontSize: 14,
                  color: '#6b7280',
                  lineHeight: 1.6,
                  margin: 0,
                  paddingLeft: 20,
                }}>
                  <li>ข้อมูลบุตรหลานทั้งหมด</li>
                  <li>ประวัติการเข้า-ออกโรงเรียน</li>
                  <li>คำร้องลาและประวัติการลา</li>
                  <li>การแจ้งเตือนและการตั้งค่า</li>
                </ul>
              </div>
            </div>
            <div style={{
              display: 'flex',
              gap: 12,
              padding: '0 24px 24px 24px',
              justifyContent: 'flex-end',
            }}>
              <button 
                onClick={() => setShowDeleteModal(false)}
                disabled={loading}
                style={{
                  background: 'white',
                  color: '#6b7280',
                  border: '2px solid #e5e7eb',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.borderColor = '#6b7280';
                    e.target.style.color = '#374151';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.color = '#6b7280';
                  }
                }}
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleDeleteAccount}
                disabled={loading}
                style={{
                  background: loading ? '#9ca3af' : 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 2px 8px rgba(239, 68, 68, 0.3)';
                  }
                }}
              >
                {loading ? (
                  <>
                    <div style={{
                      width: 14,
                      height: 14,
                      border: '2px solid #ffffff',
                      borderTop: '2px solid transparent',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                    }} />
                    กำลังลบ...
                  </>
                ) : (
                  "ลบบัญชีถาวร"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Account Modal */}
      {showTransferModal && (
        <div 
          onClick={() => setShowTransferModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div 
            onClick={e => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: '16px',
              maxWidth: '500px',
              width: '100%',
              maxHeight: '90vh',
              overflow: 'auto',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
            }}
          >
            <div style={{
              padding: '24px 24px 0 24px',
              borderBottom: '1px solid #e5e7eb',
            }}>
              <h3 style={{
                fontSize: 20,
                fontWeight: 700,
                color: '#1f2937',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>👥 โอนสิทธิ์บัญชี</h3>
            </div>
            <div style={{
              padding: '24px',
            }}>
              <p style={{
                fontSize: 16,
                color: '#374151',
                margin: '0 0 16px 0',
                lineHeight: 1.5,
              }}>
                กรอกอีเมลของผู้ที่คุณต้องการโอนสิทธิ์การดูแลบุตรหลาน
              </p>
              <div style={{ marginBottom: 16 }}>
                <label style={{
                  display: 'block',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: 8,
                }}>อีเมลผู้รับสิทธิ์ *</label>
                <input
                  type="email"
                  placeholder="example@email.com"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '16px',
                    background: 'white',
                    transition: 'all 0.2s ease',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#f59e0b';
                    e.target.style.boxShadow = '0 0 0 3px rgba(245, 158, 11, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              <div style={{
                background: 'linear-gradient(135deg, #fefbf3, #fef3c7)',
                borderRadius: '8px',
                padding: '16px',
                border: '1px solid #fde68a',
              }}>
                <h5 style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#92400e',
                  margin: '0 0 12px 0',
                }}>ผลของการโอนสิทธิ์:</h5>
                <ul style={{
                  fontSize: 14,
                  color: '#78350f',
                  lineHeight: 1.6,
                  margin: 0,
                  paddingLeft: 20,
                }}>
                  <li>คุณจะไม่สามารถเข้าถึงข้อมูลบุตรหลานได้</li>
                  <li>ผู้รับสิทธิ์จะสามารถเข้าถึงข้อมูลทั้งหมด</li>
                  <li>คำร้องลาและการแจ้งเตือนจะส่งไปยังผู้รับสิทธิ์</li>
                </ul>
              </div>
            </div>
            <div style={{
              display: 'flex',
              gap: 12,
              padding: '0 24px 24px 24px',
              justifyContent: 'flex-end',
            }}>
              <button 
                onClick={() => setShowTransferModal(false)}
                disabled={loading}
                style={{
                  background: 'white',
                  color: '#6b7280',
                  border: '2px solid #e5e7eb',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.borderColor = '#6b7280';
                    e.target.style.color = '#374151';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.color = '#6b7280';
                  }
                }}
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleTransferAccount}
                disabled={loading}
                style={{
                  background: loading ? '#9ca3af' : 'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)',
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 2px 8px rgba(245, 158, 11, 0.3)';
                  }
                }}
              >
                {loading ? (
                  <>
                    <div style={{
                      width: 14,
                      height: 14,
                      border: '2px solid #ffffff',
                      borderTop: '2px solid transparent',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                    }} />
                    กำลังส่งคำขอ...
                  </>
                ) : (
                  "ส่งคำขอโอนสิทธิ์"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}