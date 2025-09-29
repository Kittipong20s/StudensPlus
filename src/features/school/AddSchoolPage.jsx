import React, { useCallback, useEffect, useState } from 'react';
import Page from '../../components/ui/Page';
import Card from '../../components/ui/Card';
import CommonModal from '../../components/CommonModal';
import { Button } from '../../components/ui/Controls';
import { toast } from '../../hooks/useToast';

import SchoolApi from './schoolDataApi';
import AddSchoolForm from './AddSchoolForm';

// Blue Glassmorphism Design Styles
const pageStyle = {
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
  paddingTop: '24px',
  paddingBottom: '24px'
};

const headerStyle = {
  background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
  borderRadius: '20px',
  padding: '32px',
  marginBottom: '24px',
  color: 'white',
  boxShadow: '0 10px 25px rgba(30, 64, 175, 0.15)',
  position: 'relative',
  overflow: 'hidden'
};

const headerDecorStyle = {
  position: 'absolute',
  width: '200px',
  height: '200px',
  borderRadius: '50%',
  background: 'rgba(255, 255, 255, 0.1)',
  top: '-100px',
  right: '-100px'
};

const headerDecorStyle2 = {
  position: 'absolute',
  width: '150px',
  height: '150px',
  borderRadius: '50%',
  background: 'rgba(255, 255, 255, 0.05)',
  bottom: '-75px',
  left: '-75px'
};

const cardStyle = {
  background: 'white',
  borderRadius: '20px',
  padding: '24px',
  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
  border: '1px solid rgba(30, 64, 175, 0.1)',
  transition: 'all 0.2s ease'
};

const cardHoverStyle = {
  ...cardStyle,
  transform: 'translateY(-2px)',
  boxShadow: '0 12px 35px rgba(0, 0, 0, 0.12)'
};

const buttonStyle = {
  background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
  border: 'none',
  borderRadius: '12px',
  color: 'white',
  padding: '12px 24px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  boxShadow: '0 4px 12px rgba(30, 64, 175, 0.25)'
};

const buttonHoverStyle = {
  ...buttonStyle,
  transform: 'translateY(-1px)',
  boxShadow: '0 6px 16px rgba(30, 64, 175, 0.35)'
};

const secondaryButtonStyle = {
  background: 'white',
  border: '1px solid rgba(30, 64, 175, 0.2)',
  borderRadius: '12px',
  color: '#1e40af',
  padding: '12px 24px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.2s ease'
};

const dataGridStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 2fr',
  gap: '16px',
  alignItems: 'start'
};

const labelStyle = {
  fontWeight: '600',
  color: '#374151',
  fontSize: '14px'
};

const valueStyle = {
  color: '#1f2937',
  fontSize: '14px',
  whiteSpace: 'pre-wrap'
};

const emptyStateStyle = {
  textAlign: 'center',
  padding: '40px',
  color: '#6b7280',
  fontSize: '16px'
};

const hasSchoolData = (d) => !!(d && (d.id != null || d.school_code || d.school_name));

export default function AddSchoolPage() {
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [buttonHover, setButtonHover] = useState('');

  const syncLocal = (data) => {
    try {
      if (hasSchoolData(data)) {
        localStorage.setItem('school_info', JSON.stringify(data || {}));
      } else {
        localStorage.removeItem('school_info');
      }
      window.dispatchEvent(new Event('school:updated'));
    } catch (err) {
      // non-fatal: บางเคสที่ localStorage ถูกบล็อก/เต็ม
      if (import.meta.env?.DEV) console.warn('[school] syncLocal failed:', err);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await SchoolApi.get();
      setSchool(data);
      syncLocal(data);
    } catch (err) {
      console.error('[AddSchoolPage] Load error:', err);

      let errorMsg = 'ไม่สามารถโหลดข้อมูลโรงเรียนได้';
      if (err.message === 'NON_JSON_RESPONSE') {
        errorMsg = 'เซิร์ฟเวอร์ส่งข้อมูลไม่ถูกต้อง - กรุณาแจ้ง Backend Developer';
      } else if (err.status === 401) {
        errorMsg = 'กรุณาเข้าสู่ระบบใหม่';
      } else if (err.status === 0) {
        errorMsg = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้';
      }

      toast({
        title: 'ผิดพลาด',
        message: `${errorMsg} (${err?.status || err?.message || 'net'})`,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Listen for school updates from other components (like CodeLengthSettingsForm)
  useEffect(() => {
    const handleSchoolUpdate = () => {
      load(); // Reload data when school is updated
    };

    window.addEventListener('school:updated', handleSchoolUpdate);
    return () => {
      window.removeEventListener('school:updated', handleSchoolUpdate);
    };
  }, [load]);

  const onCreate = async (payload) => {
    try {
      const created = await SchoolApi.create(payload);
      toast({ title: 'สำเร็จ', message: 'บันทึกตั้งค่าโรงเรียนแล้ว', variant: 'success' });
      setOpenForm(false); setEditing(false);
      setSchool(created); syncLocal(created);
    } catch (err) {
      console.error(err);
      const msg = err?.status === 409 || err?.payload?.error === 'EXISTS'
        ? 'มีข้อมูลโรงเรียนอยู่แล้ว'
        : (err?.payload?.error || 'บันทึกไม่สำเร็จ');
      toast({ title: 'ผิดพลาด', message: msg, variant: 'error' });
    }
  };

  const onUpdate = async (payload) => {
    try {
      const updated = await SchoolApi.update(payload);
      toast({ title: 'สำเร็จ', message: 'อัปเดตข้อมูลโรงเรียนแล้ว', variant: 'success' });
      setOpenForm(false); setEditing(false);
      setSchool(updated); syncLocal(updated);
    } catch (err) {
      console.error(err);
      toast({ title: 'ผิดพลาด', message: err?.payload?.error || 'อัปเดตไม่สำเร็จ', variant: 'error' });
    }
  };

  const hasData = hasSchoolData(school);

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
        {/* Glassmorphism Header */}
        <div style={headerStyle}>
          <div style={headerDecorStyle}></div>
          <div style={headerDecorStyle2}></div>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h1 style={{
              fontSize: '32px',
              fontWeight: '700',
              margin: '0 0 8px 0',
              textShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              ตั้งค่าโรงเรียน
            </h1>
            <p style={{
              fontSize: '16px',
              opacity: '0.9',
              margin: '0 0 24px 0'
            }}>
              จัดการข้อมูลโรงเรียนและการตั้งค่าระบบ
            </p>

            {/* Header Actions */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                style={buttonHover === 'refresh' ? buttonHoverStyle : secondaryButtonStyle}
                onMouseEnter={() => setButtonHover('refresh')}
                onMouseLeave={() => setButtonHover('')}
                onClick={load}
                disabled={loading}
              >
                {loading ? '🔄 กำลังโหลด…' : '🔄 รีเฟรช'}
              </button>

              {!hasData ? (
                <button
                  style={buttonHover === 'add' ? buttonHoverStyle : buttonStyle}
                  onMouseEnter={() => setButtonHover('add')}
                  onMouseLeave={() => setButtonHover('')}
                  onClick={() => { setEditing(false); setOpenForm(true); }}
                >
                  ➕ ตั้งค่าโรงเรียน
                </button>
              ) : (
                <button
                  style={buttonHover === 'edit' ? buttonHoverStyle : buttonStyle}
                  onMouseEnter={() => setButtonHover('edit')}
                  onMouseLeave={() => setButtonHover('')}
                  onClick={() => { setEditing(true); setOpenForm(true); }}
                >
                  ✏️ แก้ไขข้อมูลโรงเรียน
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div
          style={isHovered ? cardHoverStyle : cardStyle}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {!hasData ? (
            <div style={emptyStateStyle}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏫</div>
              <h3 style={{ margin: '0 0 8px 0', color: '#374151' }}>ยังไม่มีข้อมูลโรงเรียน</h3>
              <p style={{ margin: 0 }}>กดปุ่ม "ตั้งค่าโรงเรียน" เพื่อบันทึกข้อมูลครั้งแรก</p>
            </div>
          ) : (
            <div>
              <h2 style={{
                fontSize: '20px',
                fontWeight: '700',
                color: '#1e40af',
                margin: '0 0 20px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                🏫 ข้อมูลโรงเรียน
              </h2>

              <div style={dataGridStyle}>
                <div style={labelStyle}>รหัสโรงเรียน</div>
                <div style={valueStyle}>{school.school_code || '-'}</div>

                <div style={labelStyle}>ชื่อโรงเรียน</div>
                <div style={valueStyle}>{school.school_name || '-'}</div>

                <div style={labelStyle}>ที่อยู่</div>
                <div style={valueStyle}>{school.address || '-'}</div>

                <div style={labelStyle}>เบอร์โทรศัพท์</div>
                <div style={valueStyle}>{school.phone || '-'}</div>

                <div style={labelStyle}>ระดับการสอน</div>
                <div style={valueStyle}>{school.education_level || '-'}</div>

                <div style={labelStyle}>จำนวนหลักรหัสครู</div>
                <div style={valueStyle}>{school.code_lengths?.teacher_code_digits ?? school.teacher_code_digits ?? 0}</div>

                <div style={labelStyle}>จำนวนหลักรหัสนักเรียน</div>
                <div style={valueStyle}>{school.code_lengths?.student_code_digits ?? school.student_code_digits ?? 0}</div>
              </div>
            </div>
          )}
        </div>

        {/* Modal */}
        {openForm && (
          <CommonModal
            open={openForm}
            title={editing ? 'แก้ไขข้อมูลโรงเรียน' : 'ตั้งค่าโรงเรียน'}
            onClose={() => { setOpenForm(false); setEditing(false); }}
            actions={<Button variant="secondary" onClick={() => { setOpenForm(false); setEditing(false); }}>ปิด</Button>}
          >
            <AddSchoolForm
              initialValue={editing ? school : undefined}
              onSaved={editing ? onUpdate : onCreate}
              onCancel={() => { setOpenForm(false); setEditing(false); }}
            />
          </CommonModal>
        )}
      </div>
    </div>
  );
}