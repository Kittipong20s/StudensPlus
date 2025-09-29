import React, { useState, useEffect } from 'react';

export default function PDPAModal({ isOpen, onAccept, onDecline, userType = 'parent' }) {
  const [scrolledToBottom, setScrolledToBottom] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Reset scroll state when modal opens
      setScrolledToBottom(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 5;
    setScrolledToBottom(isAtBottom);
  };

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      await onAccept();
    } finally {
      setIsAccepting(false);
    }
  };

  const getUserTypeText = () => {
    switch (userType) {
      case 'teacher':
        return {
          title: 'ข้อตกลงการใช้งานระบบสำหรับครู',
          description: 'เพื่อใช้งานระบบ StudentPlus ในฐานะครู',
          icon: '👩‍🏫'
        };
      case 'parent':
        return {
          title: 'ข้อตกลงการใช้งานระบบสำหรับผู้ปกครอง',
          description: 'เพื่อใช้งานระบบ StudentPlus ในฐานะผู้ปกครอง',
          icon: '👨‍👩‍👧‍👦'
        };
      case 'admin':
        return {
          title: 'ข้อตกลงการใช้งานระบบสำหรับผู้ดูแลระบบ',
          description: 'เพื่อใช้งานระบบ StudentPlus ในฐานะผู้ดูแลระบบ',
          icon: '👨‍💼'
        };
      default:
        return {
          title: 'ข้อตกลงการใช้งานระบบ StudentPlus',
          description: 'เพื่อใช้งานระบบ StudentPlus',
          icon: '📋'
        };
    }
  };

  const userText = getUserTypeText();

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '20px',
      animation: 'fadeIn 0.3s ease',
    }}>
      <div style={{
        background: 'white',
        borderRadius: '24px',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        animation: 'slideIn 0.3s ease',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
          color: 'white',
          padding: '24px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            top: -10,
            right: -10,
            width: 60,
            height: 60,
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            opacity: 0.5,
          }} />
          <div style={{
            position: 'absolute',
            bottom: -15,
            left: -15,
            width: 80,
            height: 80,
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            opacity: 0.3,
          }} />

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{userText.icon}</div>
            <h2 style={{
              fontSize: 24,
              fontWeight: 700,
              margin: 0,
              marginBottom: 8,
            }}>
              {userText.title}
            </h2>
            <p style={{
              fontSize: 16,
              margin: 0,
              opacity: 0.9,
            }}>
              {userText.description}
            </p>
          </div>
        </div>

        {/* Content */}
        <div
          onScroll={handleScroll}
          style={{
            padding: '32px',
            flex: 1,
            overflowY: 'auto',
            fontSize: '16px',
            lineHeight: 1.7,
            color: '#1f2937',
            background: 'linear-gradient(135deg, #fefefe, #fdfdfd)',
          }}
        >
          <div style={{
            background: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
            border: '2px solid #fbbf24',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '24px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>⚠️</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#92400e', margin: '0 0 8px 0' }}>
              สำคัญ: กรุณาอ่านข้อตกลงให้ครบถ้วน
            </h3>
            <p style={{ fontSize: 14, color: '#78350f', margin: 0 }}>
              โปรดเลื่อนลงและอ่านข้อมูลทั้งหมดก่อนยอมรับข้อตกลง
            </p>
          </div>

          <h3 style={{ fontSize: 20, fontWeight: 700, color: '#059669', marginBottom: 16, marginTop: 0 }}>
            🔒 นโยบายความเป็นส่วนตัว (Privacy Policy)
          </h3>

          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 12 }}>
              1. การเก็บรวบรวมข้อมูลส่วนบุคคล
            </h4>
            <p style={{ marginBottom: 16, paddingLeft: 16 }}>
              ระบบ StudentPlus เก็บรวบรวมข้อมูลส่วนบุคคลดังต่อไปนี้:
            </p>
            <ul style={{ paddingLeft: 32, marginBottom: 16 }}>
              <li>ข้อมูลส่วนตัว: ชื่อ-นามสกุล, หมายเลขบัตรประชาชน, วันเกิด</li>
              <li>ข้อมูลการติดต่อ: ที่อยู่, หมายเลขโทรศัพท์, อีเมล</li>
              <li>ข้อมูลการศึกษา: ข้อมูลนักเรียน, ผลการเรียน, การเข้าเรียน</li>
              <li>ข้อมูลระบบ: บันทึกการใช้งาน, IP Address</li>
            </ul>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 12 }}>
              2. วัตถุประสงค์ในการใช้ข้อมูล
            </h4>
            <ul style={{ paddingLeft: 32, marginBottom: 16 }}>
              <li>การบริหารจัดการข้อมูลการศึกษาและการเรียนการสอน</li>
              <li>การติดตามผลการเรียนและพัฒนาการของนักเรียน</li>
              <li>การสื่อสารระหว่างโรงเรียน ครู และผู้ปกครอง</li>
              <li>การปรับปรุงและพัฒนาระบบให้ดีขึ้น</li>
              <li>การปฏิบัติตามกฎหมายและระเบียบที่เกี่ยวข้อง</li>
            </ul>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 12 }}>
              3. การเปิดเผยข้อมูลส่วนบุคคล
            </h4>
            <p style={{ marginBottom: 16, paddingLeft: 16 }}>
              เราจะไม่เปิดเผยข้อมูลส่วนบุคคลของท่านให้แก่บุคคลที่สาม ยกเว้นในกรณี:
            </p>
            <ul style={{ paddingLeft: 32, marginBottom: 16 }}>
              <li>ได้รับความยินยอมจากท่านแล้ว</li>
              <li>เป็นการปฏิบัติตามกฎหมาย หรือคำสั่งของหน่วยงานราชการ</li>
              <li>เพื่อปกป้องสิทธิ ทรัพย์สิน หรือความปลอดภัยของโรงเรียน</li>
              <li>ในกรณีฉุกเฉินที่เกี่ยวข้องกับความปลอดภัยของนักเรียน</li>
            </ul>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 12 }}>
              4. การรักษาความปลอดภัยของข้อมูล
            </h4>
            <p style={{ marginBottom: 16, paddingLeft: 16 }}>
              เรามีมาตรการรักษาความปลอดภัยข้อมูลดังนี้:
            </p>
            <ul style={{ paddingLeft: 32, marginBottom: 16 }}>
              <li>การเข้ารหัสข้อมูลด้วยเทคโนโลยี SSL/TLS</li>
              <li>การควบคุมการเข้าถึงข้อมูลด้วยระบบยืนยันตัวตน</li>
              <li>การสำรองข้อมูลอย่างสม่ำเสมอ</li>
              <li>การติดตามและตรวจสอบการใช้งานระบบ</li>
            </ul>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 12 }}>
              5. สิทธิของเจ้าของข้อมูลส่วนบุคคล
            </h4>
            <p style={{ marginBottom: 16, paddingLeft: 16 }}>
              ท่านมีสิทธิดังต่อไปนี้:
            </p>
            <ul style={{ paddingLeft: 32, marginBottom: 16 }}>
              <li>สิทธิในการถอนความยินยอม</li>
              <li>สิทธิในการเข้าถึงข้อมูล</li>
              <li>สิทธิในการแก้ไขข้อมูล</li>
              <li>สิทธิในการลบข้อมูล</li>
              <li>สิทธิในการระงับการใช้ข้อมูล</li>
              <li>สิทธิในการโอนย้ายข้อมูล</li>
            </ul>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
            border: '2px solid #86efac',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '24px',
          }}>
            <h4 style={{ fontSize: 16, fontWeight: 600, color: '#15803d', marginBottom: 12, marginTop: 0 }}>
              🤝 ข้อตกลงการใช้งาน
            </h4>
            <p style={{ marginBottom: 12 }}>
              การใช้งานระบบ StudentPlus ถือว่าท่านยอมรับและตกลงตามเงื่อนไขต่อไปนี้:
            </p>
            <ul style={{ paddingLeft: 20, margin: 0 }}>
              <li>ใช้งานระบบตามวัตถุประสงค์ที่กำหนดเท่านั้น</li>
              <li>รักษาความลับของข้อมูลรหัสผ่านและข้อมูลส่วนตัว</li>
              <li>ไม่นำข้อมูลไปใช้ในทางที่ผิดกฎหมายหรือสร้างความเสียหาย</li>
              <li>แจ้งให้ทราบทันทีหากพบการใช้งานที่ผิดปกติ</li>
            </ul>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
            border: '2px solid #fca5a5',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '0',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 24, marginBottom: 12 }}>📞</div>
            <h4 style={{ fontSize: 16, fontWeight: 600, color: '#dc2626', marginBottom: 8, marginTop: 0 }}>
              ติดต่อเรา
            </h4>
            <p style={{ fontSize: 14, color: '#991b1b', margin: 0 }}>
              หากมีคำถามเกี่ยวกับนโยบายนี้ กรุณาติดต่อ: <br />
              <strong>โรงเรียนของท่าน</strong><br />
              Email: privacy@school.ac.th<br />
              โทร: 02-XXX-XXXX
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{
          padding: '24px',
          borderTop: '1px solid #e5e7eb',
          background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          display: 'flex',
          gap: 16,
          justifyContent: 'center',
        }}>
          <button
            onClick={onDecline}
            disabled={isAccepting}
            style={{
              background: 'linear-gradient(135deg, #6b7280, #4b5563)',
              color: 'white',
              border: 'none',
              padding: '14px 32px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: isAccepting ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(107, 114, 128, 0.3)',
              opacity: isAccepting ? 0.6 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
            onMouseEnter={(e) => {
              if (!isAccepting) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 16px rgba(107, 114, 128, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isAccepting) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(107, 114, 128, 0.3)';
              }
            }}
          >
            <span>❌</span>
            <span>ไม่ยอมรับ</span>
          </button>

          <button
            onClick={handleAccept}
            disabled={!scrolledToBottom || isAccepting}
            style={{
              background: scrolledToBottom && !isAccepting
                ? 'linear-gradient(135deg, #059669, #047857)'
                : 'linear-gradient(135deg, #9ca3af, #6b7280)',
              color: 'white',
              border: 'none',
              padding: '14px 32px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: (scrolledToBottom && !isAccepting) ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s ease',
              boxShadow: scrolledToBottom && !isAccepting
                ? '0 6px 20px rgba(5, 150, 105, 0.4)'
                : '0 4px 12px rgba(156, 163, 175, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
            onMouseEnter={(e) => {
              if (scrolledToBottom && !isAccepting) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(5, 150, 105, 0.5)';
              }
            }}
            onMouseLeave={(e) => {
              if (scrolledToBottom && !isAccepting) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 6px 20px rgba(5, 150, 105, 0.4)';
              }
            }}
          >
            <span>{isAccepting ? '⏳' : '✅'}</span>
            <span>
              {isAccepting ? 'กำลังยอมรับ...' :
                !scrolledToBottom ? 'อ่านให้จบก่อน' : 'ยอมรับข้อตกลง'}
            </span>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideIn {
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