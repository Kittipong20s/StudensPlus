import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "../../hooks/useToast";
import { parentChildrenApi } from "./parentChildrenApi";

export default function ConnectChildPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    studentId: "",
    nationalIdLast4: ""
  });
  const [loading, setLoading] = useState(false);

  const onChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      await parentChildrenApi.connectChild({
        studentId: form.studentId,
        nationalIdLast4: form.nationalIdLast4
      });

      toast({ message: "เชื่อมต่อบุตรหลานสำเร็จ!", variant: "success" });
      setForm({ studentId: "", nationalIdLast4: "" });

      // Navigate back to children list after successful connection
      setTimeout(() => {
        navigate('/parent/children/list');
      }, 1000);

    } catch (error) {
      console.error('[ConnectChildPage] Connection failed:', error);

      let errorMessage = "เกิดข้อผิดพลาดในการเชื่อมต่อ";

      // Check for API error message in different formats
      if (error.payload?.message) {
        errorMessage = error.payload.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message === 'NETWORK_ERROR') {
        errorMessage = "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้";
      } else if (error.status === 409) {
        errorMessage = "นักเรียนคนนี้ถูกเชื่อมต่อไว้แล้ว กรุณาลองใช้รหัสนักเรียนอื่น";
      }

      toast({ message: errorMessage, variant: "error" });
    } finally {
      setLoading(false);
    }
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
            🔗
          </div>
          <h1 style={{
            fontSize: 32,
            fontWeight: 700,
            margin: '0 0 12px 0',
            background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            เชื่อมต่อบุตรหลาน
          </h1>
          <p style={{
            fontSize: 16,
            margin: 0,
            opacity: 0.9,
            lineHeight: 1.5,
          }}>
            เชื่อมบัญชีผู้ปกครองกับบุตรหลานในระบบโรงเรียน
          </p>
        </div>
      </div>

      <div style={{
        maxWidth: '500px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: -10,
          right: -10,
          width: 100,
          height: 100,
          background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
          borderRadius: '50%',
          opacity: 0.3,
        }} />
        
        <form onSubmit={onSubmit} style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ marginBottom: 28 }}>
            <label
              htmlFor="studentId"
              style={{
                display: 'flex',
                fontSize: 16,
                fontWeight: 600,
                color: '#1f2937',
                marginBottom: 12,
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span style={{ fontSize: 18 }}>🎓</span>
              <span>รหัสนักเรียน</span>
            </label>
            <input 
              id="studentId"
              name="studentId" 
              value={form.studentId} 
              onChange={onChange}
              placeholder="กรุณากรอกรหัสนักเรียน"
              required
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px 20px',
                border: '2px solid #e5e7eb',
                borderRadius: '16px',
                fontSize: '16px',
                background: '#fafafa',
                transition: 'all 0.2s ease',
                outline: 'none',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#ec4899';
                e.target.style.background = 'white';
                e.target.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.background = '#fafafa';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
          
          <div style={{ marginBottom: 32 }}>
            <label
              htmlFor="nationalIdLast4"
              style={{
                display: 'flex',
                fontSize: 16,
                fontWeight: 600,
                color: '#1f2937',
                marginBottom: 12,
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span style={{ fontSize: 18 }}>🆔</span>
              <span>เลขท้ายบัตรประชาชน 4 หลัก</span>
            </label>
            <input 
              id="nationalIdLast4"
              name="nationalIdLast4" 
              value={form.nationalIdLast4} 
              onChange={onChange} 
              maxLength={4}
              placeholder="เช่น 1234"
              pattern="[0-9]{4}"
              required
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px 20px',
                border: '2px solid #e5e7eb',
                borderRadius: '16px',
                fontSize: '16px',
                background: '#fafafa',
                transition: 'all 0.2s ease',
                outline: 'none',
                boxSizing: 'border-box',
                letterSpacing: '2px',
                textAlign: 'center',
                fontWeight: 600,
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#ec4899';
                e.target.style.background = 'white';
                e.target.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.background = '#fafafa';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading || !form.studentId.trim() || form.nationalIdLast4.length !== 4}
            style={{
              width: '100%',
              padding: '18px 24px',
              background: (loading || !form.studentId.trim() || form.nationalIdLast4.length !== 4) 
                ? '#9ca3af' 
                : 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '16px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: (loading || !form.studentId.trim() || form.nationalIdLast4.length !== 4) ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              transition: 'all 0.2s ease',
              boxShadow: (loading || !form.studentId.trim() || form.nationalIdLast4.length !== 4) 
                ? 'none' 
                : '0 6px 20px rgba(5, 150, 105, 0.3)',
            }}
            onMouseEnter={(e) => {
              if (!loading && form.studentId.trim() && form.nationalIdLast4.length === 4) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(5, 150, 105, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading && form.studentId.trim() && form.nationalIdLast4.length === 4) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 6px 20px rgba(5, 150, 105, 0.3)';
              }
            }}
          >
            {loading ? (
              <>
                <div style={{
                  width: 20,
                  height: 20,
                  border: '3px solid rgba(255, 255, 255, 0.3)',
                  borderTop: '3px solid white',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }} />
                <span>กำลังเชื่อมต่อ...</span>
              </>
            ) : (
              <>
                <span style={{ fontSize: 18 }}>🔗</span>
                <span>เชื่อมต่อบุตรหลาน</span>
              </>
            )}
          </button>
        </form>
      </div>
      
      <div style={{
        maxWidth: '500px',
        margin: '24px auto 0 auto',
        background: 'linear-gradient(135deg, #fef3c7, #fed7aa)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid #fbbf24',
        boxShadow: '0 4px 12px rgba(245, 158, 11, 0.15)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 16,
        }}>
          <div style={{
            fontSize: 24,
            background: 'rgba(245, 158, 11, 0.2)',
            borderRadius: '50%',
            width: 48,
            height: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>💡</div>
          <div>
            <h4 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#92400e',
              margin: '0 0 8px 0',
            }}>คำแนะนำการใช้งาน</h4>
            <p style={{
              fontSize: 14,
              color: '#78350f',
              margin: 0,
              lineHeight: 1.6,
            }}>
              <strong>รหัสนักเรียน</strong> และ <strong>เลขท้ายบัตรประชาชน</strong> สามารถขอได้จากโรงเรียนหรือครูประจำชั้น
              <br />
              การเชื่อมต่อจะใช้เวลาประมาณ 1-2 นาที
            </p>
          </div>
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