import React, { useState } from 'react';
import Page from '../../components/ui/Page.jsx';
import Card from '../../components/ui/Card.jsx';
import { Button, Input, Label } from '../../components/ui/Controls.jsx';
import { toast } from '../../hooks/useToast.js';
import useMe from '../../hooks/useMe';
import { changePassword } from './profileApi.js';

export default function ProfileSettingsPage(){
  const { me, loading } = useMe();

  // ฟอร์มเปลี่ยนรหัสผ่านเท่านั้น
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [saving, setSaving] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const refreshProfile = () => {
    sessionStorage.removeItem('me');
    console.log('🔄 Profile: Cleared cache and reloading...');
    window.location.reload();
  };

  // API data mapping - displays only data provided by the backend API

  // รองรับ API response structure ที่แตกต่างกัน
  const teacher = me?.teacher || me || {};
  const homeroom = me?.homeroom || me?.classrooms?.[0] || {};

  // Debug: แสดงข้อมูลเพื่อตรวจสอบโครงสร้าง API
  console.log('🔍 Profile Debug - me object:', me);
  console.log('🔍 Profile Debug - teacher object:', teacher);
  console.log('🔍 Profile Debug - me.classrooms array:', me?.classrooms);
  console.log('🔍 Profile Debug - homeroom object:', homeroom);

  // ตรวจสอบว่าเป็น Admin account หรือไม่
  const isAdmin = me?.role === 'admin';

  // API-only prefix mapping
  const prefix = teacher.prefix || me?.prefix || teacher.title || me?.title ||
                (isAdmin ? '' : '');

  // API-only name mapping
  const first = teacher.first_name || me?.first_name || teacher.name?.split(' ')[0] ||
               (isAdmin ? me?.username : '');

  const last = teacher.last_name || me?.last_name || teacher.name?.split(' ').slice(1).join(' ') ||
              '';

  // API-only email mapping
  const email = teacher.email || me?.email || teacher.contact_email || me?.contact_email ||
               (isAdmin ? 'admin@school.com' : '-');

  // API-only phone mapping
  const phone = teacher.phone || me?.phone || teacher.mobile || me?.mobile ||
               teacher.contact_phone || me?.contact_phone ||
               '-';

  // API-only room mapping (หลัก)
  const room = homeroom.code ||
               (homeroom.grade && homeroom.room ? `${homeroom.grade}/${homeroom.room}` : '') ||
               teacher.homeroom || me?.homeroom ||
               teacher.classroom || me?.classroom ||
               // Try from classrooms array - main classroom
               (me?.classrooms?.find(c => c.role === 'main')?.code) ||
               (me?.classrooms?.find(c => c.role === 'main')?.grade && me?.classrooms?.find(c => c.role === 'main')?.room ?
                `${me?.classrooms?.find(c => c.role === 'main')?.grade}/${me?.classrooms?.find(c => c.role === 'main')?.room}` : '') ||
               (me?.classrooms?.[0]?.code) ||
               (me?.classrooms?.[0]?.grade && me?.classrooms?.[0]?.room ?
                `${me?.classrooms?.[0]?.grade}/${me?.classrooms?.[0]?.room}` : '') ||
               (isAdmin ? 'ห้องแอดมิน' : '-');

  // API-only secondary room mapping (รอง)
  const secondaryRoom = // First try secondaryHomeroom object (new structure)
                       (me?.secondaryHomeroom?.code) ||
                       // Try from classrooms array - secondary/assistant classroom
                       (me?.classrooms?.find(c => c.role === 'secondary' || c.role === 'assistant')?.code) ||
                       (me?.classrooms?.find(c => c.role === 'secondary' || c.role === 'assistant')?.grade &&
                        me?.classrooms?.find(c => c.role === 'secondary' || c.role === 'assistant')?.room ?
                        `${me?.classrooms?.find(c => c.role === 'secondary' || c.role === 'assistant')?.grade}/${me?.classrooms?.find(c => c.role === 'secondary' || c.role === 'assistant')?.room}` : '') ||
                       // Fallback to teacher object properties
                       teacher.secondary_homeroom || teacher.assistant_homeroom ||
                       teacher.secondary_classroom || teacher.assistant_classroom ||
                       // Try other possible field names
                       teacher.homeroom_secondary || teacher.classroom_secondary ||
                       '-';

  // Debug: แสดงข้อมูลห้องประจำรอง
  console.log('🔍 Profile Debug - secondaryRoom value:', secondaryRoom);
  console.log('🔍 Profile Debug - me.secondaryHomeroom:', me?.secondaryHomeroom);
  console.log('🔍 Profile Debug - secondary classroom from array:', me?.classrooms?.find(c => c.role === 'secondary' || c.role === 'assistant'));

  const statusText = teacher.is_active === false ? 'ปิดใช้งาน' : 'เปิดใช้งาน';

  // Fields showing '-' indicate that the API didn't provide that specific data

  const onChangePassword = async (e)=>{
    e.preventDefault();
    if (!currentPw || !newPw || !confirmPw){
      toast({ title:'กรอกข้อมูลไม่ครบ', message:'กรุณากรอกรหัสผ่านทุกช่อง', variant:'error' });
      return;
    }
    if (newPw.length < 4){
      toast({ title:'รหัสผ่านสั้นเกินไป', message:'กรุณาตั้งรหัสผ่านอย่างน้อย 4 ตัวอักษร', variant:'error' });
      return;
    }
    if (newPw !== confirmPw){
      toast({ title:'ยืนยันรหัสผ่านไม่ตรงกัน', message:'กรุณาตรวจสอบรหัสผ่านใหม่อีกครั้ง', variant:'error' });
      return;
    }

    setSaving(true);
    try{
      await changePassword(currentPw, newPw);
      toast({ title:'เปลี่ยนรหัสผ่านสำเร็จ', message:'รหัสผ่านใหม่ถูกบันทึกแล้ว', variant:'success' });
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    }catch(err){
      console.error('Change password error:', err);
      const msg = err?.message || 
                  err?.payload?.error || 
                  err?.payload?.message || 
                  'ไม่สามารถเปลี่ยนรหัสผ่านได้ กรุณาตรวจสอบรหัสผ่านเดิม';
      toast({ title:'เกิดข้อผิดพลาด', message: String(msg), variant:'error' });
    }finally{
      setSaving(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 25%, #ecfdf5 75%, #d1fae5 100%)',
      padding: '24px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Enhanced Header Section - Teacher Theme */}
      <div style={{
        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #059669 75%, #047857 100%)',
        borderRadius: '24px',
        padding: '40px',
        marginBottom: '32px',
        boxShadow: '0 20px 40px rgba(5, 150, 105, 0.2), 0 8px 16px rgba(0, 0, 0, 0.1)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Enhanced Glassmorphism decorative elements */}
        <div style={{
          position: 'absolute',
          top: '-60px',
          right: '-60px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 70%)',
          backdropFilter: 'blur(15px)',
          animation: 'float 6s ease-in-out infinite'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-40px',
          left: '-40px',
          width: '140px',
          height: '140px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.03) 70%)',
          backdropFilter: 'blur(12px)',
          animation: 'float 8s ease-in-out infinite reverse'
        }} />
        <div style={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(8px)',
          animation: 'float 10s ease-in-out infinite'
        }} />

        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>👤</div>
          <h1 style={{
            margin: '0 0 12px 0',
            color: 'white',
            fontSize: '32px',
            fontWeight: '800',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            letterSpacing: '-0.02em'
          }}>
            โปรไฟล์ & รหัสผ่าน
          </h1>
          <p style={{
            margin: 0,
            color: 'rgba(255, 255, 255, 0.95)',
            fontSize: '18px',
            fontWeight: '500',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
          }}>
            {isAdmin ? 'จัดการข้อมูลผู้ดูแลระบบและความปลอดภัยของบัญชี' : 'จัดการข้อมูลส่วนตัวและความปลอดภัยของบัญชี'}
          </p>
        </div>
      </div>

      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(5deg); }
          }
        `}
      </style>

      {/* Enhanced Profile Section - Teacher Theme */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 10px 30px rgba(14, 165, 233, 0.12), 0 4px 6px rgba(0, 0, 0, 0.05)',
        border: '1px solid rgba(14, 165, 233, 0.15)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20
        }}>
          <h3 style={{
            margin: 0,
            color: '#1f2937',
            fontSize: '18px',
            fontWeight: '700'
          }}>
            {isAdmin ? '🛡️ โปรไฟล์ผู้ดูแลระบบ (อ่านอย่างเดียว)' : '👨‍🏫 โปรไฟล์คุณครู (อ่านอย่างเดียว)'}
          </h3>
          <button
            onClick={refreshProfile}
            disabled={loading}
            style={{
              background: loading ? '#d1d5db' : 'linear-gradient(135deg, #6b7280, #4b5563)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
          >
            {loading ? '⏳ กำลังโหลด…' : '🔄 รีเฟรช'}
          </button>
        </div>

        {loading ? (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#6b7280',
            fontSize: '16px'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
            กำลังโหลดข้อมูลโปรไฟล์…
          </div>
        ) : !me ? (
          <div style={{
            color: '#ef4444',
            textAlign: 'center',
            padding: '20px',
            background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
            borderRadius: '12px',
            border: '1px solid rgba(239, 68, 68, 0.2)'
          }}>
            ⚠️ ไม่สามารถโหลดข้อมูลโปรไฟล์ได้ กรุณาล็อกอินใหม่
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
            padding: '16px',
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
            borderRadius: '12px',
            border: '1px solid rgba(148, 163, 184, 0.2)'
          }}>
            <KV k="คำนำหน้า" v={prefix || '-'} />
            <KV k="ชื่อ" v={first || '-'} />
            <KV k="นามสกุล" v={last || '-'} />
            <KV k="อีเมล" v={email} />
            <KV k="เบอร์โทรศัพท์" v={phone} />
            <KV k="ห้องประจำ (หลัก)" v={room || '-'} />
            <KV k="ห้องประจำ (รอง)" v={secondaryRoom} />
            <KV k="สถานะบัญชี" v={statusText} />
          </div>
        )}

        <div style={{
          marginTop: 16,
          padding: '12px 16px',
          background: 'linear-gradient(135deg, #fef3c7, #fed7aa)',
          borderRadius: '8px',
          border: '1px solid rgba(245, 158, 11, 0.2)',
          fontSize: '13px',
          color: '#92400e',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '16px' }}>💡</span>
          {isAdmin ? 'หากต้องการแก้ไขข้อมูลผู้ดูแลระบบ โปรดติดต่อทีมพัฒนาระบบ' : 'ข้อมูลที่แสดงมาจาก API เท่านั้น หากแสดง "-" หมายความว่า API ไม่มีข้อมูลนั้น'}
        </div>
      </div>

      {/* Password Change Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 10px 30px rgba(14, 165, 233, 0.12), 0 4px 6px rgba(0, 0, 0, 0.05)',
        border: '1px solid rgba(14, 165, 233, 0.15)'
      }}>
        <h3 style={{
          marginTop: 0,
          marginBottom: 20,
          color: '#1f2937',
          fontSize: '18px',
          fontWeight: '700'
        }}>
          🔐 เปลี่ยนรหัสผ่าน
        </h3>

        <form onSubmit={onChangePassword}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginBottom: '24px'
          }}>
            <div>
              <Label htmlFor="current-password">รหัสผ่านเดิม</Label>
              <Input
                id="current-password"
                name="current-password"
                type={showPw ? 'text' : 'password'}
                value={currentPw}
                onChange={e=>setCurrentPw(e.target.value)}
                autoComplete="current-password"
                style={{
                  borderRadius: '12px',
                  border: '2px solid rgba(30, 64, 175, 0.1)',
                  padding: '12px 16px'
                }}
              />
            </div>
            <div>
              <Label htmlFor="new-password">รหัสผ่านใหม่</Label>
              <Input
                id="new-password"
                name="new-password"
                type={showPw ? 'text' : 'password'}
                value={newPw}
                onChange={e=>setNewPw(e.target.value)}
                autoComplete="new-password"
                style={{
                  borderRadius: '12px',
                  border: '2px solid rgba(30, 64, 175, 0.1)',
                  padding: '12px 16px'
                }}
              />
            </div>
            <div>
              <Label htmlFor="confirm-password">ยืนยันรหัสผ่านใหม่</Label>
              <Input
                id="confirm-password"
                name="confirm-password"
                type={showPw ? 'text' : 'password'}
                value={confirmPw}
                onChange={e=>setConfirmPw(e.target.value)}
                autoComplete="new-password"
                style={{
                  borderRadius: '12px',
                  border: '2px solid rgba(30, 64, 175, 0.1)',
                  padding: '12px 16px'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={()=>setShowPw(s=>!s)}
              style={{
                background: 'linear-gradient(135deg, #6b7280, #4b5563)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {showPw ? '🙈 ซ่อนรหัส' : '👁️ แสดงรหัส'}
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                background: saving ? '#d1d5db' : 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #059669 75%, #047857 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: saving ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: saving ? 'none' : '0 2px 8px rgba(14, 165, 233, 0.2)'
              }}
            >
              {saving ? '🔄 กำลังบันทึก…' : '✅ เปลี่ยนรหัสผ่าน'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}

function KV({ k, v }) {
  return (
    <div style={{
      background: 'rgba(255, 255, 255, 0.7)',
      border: '1px solid rgba(30, 64, 175, 0.1)',
      borderRadius: '8px',
      padding: '12px'
    }}>
      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>{k}</div>
      <div style={{ fontWeight: '600', color: '#1f2937' }}>{v || '-'}</div>
    </div>
  );
}