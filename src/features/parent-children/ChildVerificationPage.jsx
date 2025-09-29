import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { parentChildrenApi } from "./parentChildrenApi";

export default function ChildVerificationPage() {
  const navigate = useNavigate();
  const { childId } = useParams();
  const [searchParams] = useSearchParams();
  const [child, setChild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showUnlinkModal, setShowUnlinkModal] = useState(false);
  const [unlinkReason, setUnlinkReason] = useState("");
  const [unlinkReasonOther, setUnlinkReasonOther] = useState("");
  const [unlinkingLoading, setUnlinkingLoading] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const UNLINK_REASONS = [
    "ไม่ใช่บุตรหลานของฉัน",
    "ข้อมูลไม่ถูกต้อง",
    "เชื่อมต่อผิดบัญชี",
    "บุตรหลานโอนย้ายโรงเรียนแล้ว",
    "ไม่ต้องการใช้งานแล้ว",
    "อื่นๆ (โปรดระบุ)"
  ];

  // Fetch child data from API
  useEffect(() => {
    const fetchChild = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get childId from params or search params
        const id = childId || searchParams.get('childId');
        if (!id) {
          throw new Error('ไม่พบรหัสบุตรหลาน');
        }

        const result = await parentChildrenApi.getChildById(id);

        if (result.success && result.data) {
          setChild(result.data);
        } else {
          throw new Error('ไม่พบข้อมูลบุตรหลาน');
        }
      } catch (err) {
        console.error('[ChildVerificationPage] Failed to fetch child:', err);
        setError(err.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
      } finally {
        setLoading(false);
      }
    };

    fetchChild();
  }, [childId, searchParams]);

  const handleConfirmChild = async () => {
    try {
      setIsConfirming(true);

      const result = await parentChildrenApi.confirmChild(child.id);

      if (result.success) {
        // แสดงข้อความสำเร็จและกลับไปหน้ารายชื่อบุตรหลาน
        alert('ยืนยันความเป็นบุตรหลานเรียบร้อยแล้ว');
        navigate('/parent/children');
      } else {
        throw new Error(result.message || 'ไม่สามารถยืนยันได้');
      }
    } catch (err) {
      console.error('[ChildVerificationPage] Failed to confirm child:', err);
      alert('เกิดข้อผิดพลาดในการยืนยัน: ' + err.message);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleUnlinkChild = async () => {
    try {
      setUnlinkingLoading(true);

      const finalReason = unlinkReason === "อื่นๆ (โปรดระบุ)"
        ? unlinkReasonOther.trim()
        : unlinkReason;

      if (!finalReason) {
        alert('กรุณาระบุเหตุผลในการยกเลิกการเชื่อมต่อ');
        return;
      }

      const result = await parentChildrenApi.unlinkChild(child.id, finalReason);

      if (result.success) {
        // แสดงข้อความสำเร็จและกลับไปหน้ารายชื่อบุตรหลาน
        alert('ยกเลิกการเชื่อมต่อบุตรหลานเรียบร้อยแล้ว');
        navigate('/parent/children');
      } else {
        throw new Error(result.message || 'ไม่สามารถยกเลิกการเชื่อมต่อได้');
      }
    } catch (err) {
      console.error('[ChildVerificationPage] Failed to unlink child:', err);
      alert('เกิดข้อผิดพลาดในการยกเลิกการเชื่อมต่อ: ' + err.message);
    } finally {
      setUnlinkingLoading(false);
    }
  };

  const closeUnlinkModal = () => {
    setShowUnlinkModal(false);
    setUnlinkReason("");
    setUnlinkReasonOther("");
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
        padding: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '80px 40px',
          textAlign: 'center',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(5, 150, 105, 0.1)',
          maxWidth: '400px',
          width: '100%',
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
      </div>
    );
  }

  if (error || !child) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
        padding: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '80px 40px',
          textAlign: 'center',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(5, 150, 105, 0.1)',
          maxWidth: '400px',
          width: '100%',
        }}>
          <div style={{
            fontSize: 80,
            marginBottom: 24,
            background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
            width: 120,
            height: 120,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px auto',
          }}>❌</div>
          <h3 style={{
            fontSize: 24,
            fontWeight: 700,
            color: '#dc2626',
            margin: '0 0 16px 0',
          }}>เกิดข้อผิดพลาด</h3>
          <p style={{
            fontSize: 16,
            color: '#6b7280',
            margin: '0 0 32px 0',
            lineHeight: 1.6,
          }}>
            {error || 'ไม่พบข้อมูลบุตรหลาน'}
          </p>
          <button
            onClick={() => navigate('/parent/children')}
            style={{
              background: 'linear-gradient(135deg, #6b7280, #4b5563)',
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
              boxShadow: '0 6px 20px rgba(107, 114, 128, 0.3)',
            }}
          >
            กลับไปหน้ารายชื่อ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
      padding: '24px',
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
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
                🔍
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
                  ยืนยันความเป็นบุตรหลาน
                </h1>
                <p style={{
                  fontSize: 16,
                  margin: 0,
                  opacity: 0.9,
                }}>
                  กรุณายืนยันว่าเป็นบุตรหลานของท่านหรือไม่
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate('/parent/children')}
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
          >
            <span>←</span>
            <span>กลับ</span>
          </button>
        </div>
      </div>

      {/* Child Information Card */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
        margin: '0 auto',
        maxWidth: '600px',
        position: 'relative',
        overflow: 'hidden',
      }}>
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

        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Student Profile */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            marginBottom: 40,
          }}>
            <div style={{
              width: 120,
              height: 120,
              background: 'linear-gradient(135deg, #ec4899, #db2777)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 48,
              marginBottom: 24,
              boxShadow: '0 8px 25px rgba(5, 150, 105, 0.3)',
            }}>
              👦
            </div>

            <h2 style={{
              fontSize: 32,
              fontWeight: 700,
              color: '#1f2937',
              margin: '0 0 8px 0',
            }}>
              {child.name}
            </h2>

            <div style={{
              fontSize: 18,
              color: '#6b7280',
              marginBottom: 8,
            }}>
              รหัสนักเรียน: {child.id}
            </div>

            <div style={{
              fontSize: 16,
              color: '#ec4899',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 16,
            }}>
              <span>🏫</span>
              <span>ชั้น {child.grade}</span>
              <span>•</span>
              <span>👩‍🏫 {child.teacher}</span>
            </div>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 24px',
              borderRadius: '20px',
              fontSize: 16,
              fontWeight: 600,
              background: child.statusToday === 'เข้าเรียน' ? 'linear-gradient(135deg, #dcfce7, #bbf7d0)' : 'linear-gradient(135deg, #fef2f2, #fecaca)',
              color: child.statusToday === 'เข้าเรียน' ? '#15803d' : '#dc2626',
              border: `2px solid ${child.statusToday === 'เข้าเรียน' ? '#86efac' : '#fca5a5'}`,
              boxShadow: `0 6px 20px ${child.statusToday === 'เข้าเรียน' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
            }}>
              <span style={{ fontSize: 20 }}>{child.statusToday === 'เข้าเรียน' ? '✅' : '❌'}</span>
              <span>สถานะวันนี้: {child.statusToday || 'ไม่มีข้อมูล'}</span>
            </div>
          </div>

          {/* Verification Question */}
          <div style={{
            background: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: 32,
            border: '2px solid #fbbf24',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 32, marginBottom: 16 }}>❓</div>
            <h3 style={{
              fontSize: 24,
              fontWeight: 700,
              color: '#92400e',
              margin: '0 0 12px 0',
            }}>
              นักเรียนคนนี้เป็นบุตรหลานของท่านหรือไม่?
            </h3>
            <p style={{
              fontSize: 16,
              color: '#78350f',
              margin: 0,
              lineHeight: 1.6,
            }}>
              กรุณาตรวจสอบข้อมูลให้ถูกต้องก่อนยืนยัน<br />
              หากไม่ใช่บุตรหลานของท่าน สามารถยกเลิกการเชื่อมต่อได้
            </p>
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
          }}>
            <button
              onClick={handleConfirmChild}
              disabled={isConfirming}
              style={{
                background: isConfirming
                  ? 'linear-gradient(135deg, #9ca3af, #6b7280)'
                  : 'linear-gradient(135deg, #ec4899, #db2777)',
                color: 'white',
                border: 'none',
                padding: '20px 24px',
                borderRadius: '16px',
                fontSize: '18px',
                fontWeight: 700,
                cursor: isConfirming ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                transition: 'all 0.2s ease',
                boxShadow: isConfirming
                  ? '0 6px 20px rgba(156, 163, 175, 0.3)'
                  : '0 8px 25px rgba(5, 150, 105, 0.4)',
                opacity: isConfirming ? 0.7 : 1,
              }}
              onMouseEnter={(e) => {
                if (!isConfirming) {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 12px 35px rgba(5, 150, 105, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isConfirming) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 8px 25px rgba(5, 150, 105, 0.4)';
                }
              }}
            >
              <span style={{ fontSize: 24 }}>✅</span>
              <span>{isConfirming ? 'กำลังยืนยัน...' : 'ใช่ เป็นบุตรหลานของฉัน'}</span>
            </button>

            <button
              onClick={() => setShowUnlinkModal(true)}
              disabled={isConfirming}
              style={{
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                color: 'white',
                border: 'none',
                padding: '20px 24px',
                borderRadius: '16px',
                fontSize: '18px',
                fontWeight: 700,
                cursor: isConfirming ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                transition: 'all 0.2s ease',
                boxShadow: '0 8px 25px rgba(239, 68, 68, 0.4)',
                opacity: isConfirming ? 0.5 : 1,
              }}
              onMouseEnter={(e) => {
                if (!isConfirming) {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 12px 35px rgba(239, 68, 68, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isConfirming) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 8px 25px rgba(239, 68, 68, 0.4)';
                }
              }}
            >
              <span style={{ fontSize: 24 }}>❌</span>
              <span>ไม่ใช่ ยกเลิกการเชื่อมต่อ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Unlink Modal */}
      {showUnlinkModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '24px',
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px',
            maxWidth: '500px',
            width: '100%',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
            animation: 'fadeInScale 0.3s ease',
          }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
              <h3 style={{
                fontSize: 24,
                fontWeight: 700,
                color: '#dc2626',
                margin: '0 0 12px 0',
              }}>
                ยกเลิกการเชื่อมต่อบุตรหลาน
              </h3>
              <p style={{
                fontSize: 16,
                color: '#6b7280',
                margin: 0,
                lineHeight: 1.6,
              }}>
                กรุณาระบุเหตุผลในการยกเลิกการเชื่อมต่อ
              </p>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#374151',
                marginBottom: 12,
              }}>
                เหตุผลในการยกเลิกการเชื่อมต่อ: <span style={{ color: '#dc2626' }}>*</span>
              </div>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                marginBottom: 16,
              }}>
                {UNLINK_REASONS.map((reason, index) => (
                  <label
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px',
                      borderRadius: '12px',
                      border: '2px solid transparent',
                      background: unlinkReason === reason
                        ? 'linear-gradient(135deg, #fef2f2, #fee2e2)'
                        : 'linear-gradient(135deg, #f9fafb, #f3f4f6)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      borderColor: unlinkReason === reason ? '#fca5a5' : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (unlinkReason !== reason) {
                        e.target.style.background = 'linear-gradient(135deg, #f3f4f6, #e5e7eb)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (unlinkReason !== reason) {
                        e.target.style.background = 'linear-gradient(135deg, #f9fafb, #f3f4f6)';
                      }
                    }}
                  >
                    <input
                      type="radio"
                      name="unlinkReason"
                      value={reason}
                      checked={unlinkReason === reason}
                      onChange={(e) => setUnlinkReason(e.target.value)}
                      style={{
                        width: 16,
                        height: 16,
                        accentColor: '#dc2626',
                      }}
                    />
                    <span style={{
                      fontSize: 14,
                      color: '#374151',
                      fontWeight: unlinkReason === reason ? 600 : 400,
                    }}>
                      {reason}
                    </span>
                  </label>
                ))}
              </div>

              {unlinkReason === "อื่นๆ (โปรดระบุ)" && (
                <textarea
                  value={unlinkReasonOther}
                  onChange={(e) => setUnlinkReasonOther(e.target.value)}
                  placeholder="กรุณาระบุเหตุผลอื่นๆ..."
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '12px',
                    border: '2px solid #e5e7eb',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    resize: 'none',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#dc2626';
                    e.target.style.boxShadow = '0 0 0 3px rgba(220, 38, 38, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              )}
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 16,
            }}>
              <button
                onClick={closeUnlinkModal}
                disabled={unlinkingLoading}
                style={{
                  background: 'linear-gradient(135deg, #6b7280, #4b5563)',
                  color: 'white',
                  border: 'none',
                  padding: '16px 24px',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 600,
                  cursor: unlinkingLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  opacity: unlinkingLoading ? 0.5 : 1,
                }}
              >
                ยกเลิก
              </button>

              <button
                onClick={handleUnlinkChild}
                disabled={unlinkingLoading || !unlinkReason}
                style={{
                  background: unlinkingLoading || !unlinkReason
                    ? 'linear-gradient(135deg, #9ca3af, #6b7280)'
                    : 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: 'white',
                  border: 'none',
                  padding: '16px 24px',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: 600,
                  cursor: (unlinkingLoading || !unlinkReason) ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  opacity: (unlinkingLoading || !unlinkReason) ? 0.5 : 1,
                }}
              >
                {unlinkingLoading ? 'กำลังยกเลิก...' : 'ยืนยันยกเลิก'}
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

        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(20px);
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