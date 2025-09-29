// src/features/settings/codes/CodeLengthSettingsForm.jsx
import React, { useEffect, useState } from 'react';
import { Button, Input, Label } from '../../components/ui/Controls';
import { toast } from '../../hooks/useToast';
import SchoolApi from '../school/schoolDataApi';
import http from '../../api/http';

export default function CodeLengthSettingsForm() {
  const [loading, setLoading] = useState(false);
  const [school, setSchool] = useState(null);
  const [teacherDigits, setTeacherDigits] = useState('');
  const [studentDigits, setStudentDigits] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await SchoolApi.get();
        setSchool(data);
        const cl = data?.code_lengths || {};
        setTeacherDigits(String(cl.teacher_code_digits ?? data?.teacher_code_digits ?? ''));
        setStudentDigits(String(cl.student_code_digits ?? data?.student_code_digits ?? ''));
      } catch {
        toast({ title:'ผิดพลาด', message:'โหลดการตั้งค่าไม่สำเร็จ', variant:'error' });
      } finally { setLoading(false); }
    })();
  }, []);

  const save = async () => {
    try {
      const payload = {
        ...(school || {}),
        teacher_code_digits: Number(teacherDigits) || 0,
        student_code_digits: Number(studentDigits) || 0,
      };
      // Single school system - always use PUT /school without ID
      let updated;
      if (school?.id) {
        // Update existing school (ส่ง payload ไปที่ /school โดยไม่มี ID ใน URL)
        updated = await http.put('/school', payload);
      } else {
        // Create new school if doesn't exist
        updated = await SchoolApi.create(payload);
      }
      localStorage.setItem('school_info', JSON.stringify(updated));
      window.dispatchEvent(new Event('school:updated'));
      setSchool(updated);
      toast({ title:'สำเร็จ', message:'บันทึกการตั้งค่าแล้ว', variant:'success' });
    } catch (error) {
      toast({ title:'ผิดพลาด', message: error?.payload?.error || 'บันทึกไม่สำเร็จ', variant:'error' });
    }
  };

  return (
    <>
      {/* Settings Form Section */}
      <div style={{
        marginBottom: '32px'
      }}>
        <h3 style={{
          margin: '0 0 20px 0',
          color: '#1f2937',
          fontSize: '20px',
          fontWeight: '700',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          🔢 ตั้งค่าจำนวนหลักรหัส
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid rgba(30, 64, 175, 0.1)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <span style={{ fontSize: '20px' }}>👨‍🏫</span>
              <Label style={{ margin: 0, fontWeight: '600', color: '#374151' }}>รหัสคุณครู</Label>
            </div>
            <Input
              type="number"
              min={0}
              step={1}
              value={teacherDigits}
              onChange={(e)=>setTeacherDigits(e.target.value)}
              placeholder="เช่น 6"
              style={{
                borderRadius: '12px',
                border: '2px solid rgba(30, 64, 175, 0.1)',
                padding: '12px 16px',
                fontSize: '16px',
                fontWeight: '500'
              }}
            />
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#6b7280' }}>
              กำหนดจำนวนหลักสำหรับรหัสครู
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid rgba(30, 64, 175, 0.1)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <span style={{ fontSize: '20px' }}>👨‍🎓</span>
              <Label style={{ margin: 0, fontWeight: '600', color: '#374151' }}>รหัสนักเรียน</Label>
            </div>
            <Input
              type="number"
              min={0}
              step={1}
              value={studentDigits}
              onChange={(e)=>setStudentDigits(e.target.value)}
              placeholder="เช่น 6"
              style={{
                borderRadius: '12px',
                border: '2px solid rgba(30, 64, 175, 0.1)',
                padding: '12px 16px',
                fontSize: '16px',
                fontWeight: '500'
              }}
            />
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#6b7280' }}>
              กำหนดจำนวนหลักสำหรับรหัสนักเรียน
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '32px'
      }}>
        <button
          onClick={save}
          disabled={loading}
          style={{
            background: loading ? '#d1d5db' : 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '12px 32px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: loading ? 'none' : '0 4px 15px rgba(30, 64, 175, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 25px rgba(30, 64, 175, 0.3)';
            }
          }}
          onMouseLeave={(e) => {
            if (!loading) {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(30, 64, 175, 0.2)';
            }
          }}
        >
          {loading ? '⏳ กำลังบันทึก…' : '💾 บันทึกการตั้งค่า'}
        </button>
      </div>

      {/* Summary Section */}
      <div style={{
        background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid rgba(30, 64, 175, 0.1)'
      }}>
        <h4 style={{
          margin: '0 0 16px 0',
          color: '#1f2937',
          fontSize: '18px',
          fontWeight: '700',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          📊 สรุปการตั้งค่าปัจจุบัน
        </h4>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.7)',
            borderRadius: '12px',
            padding: '16px',
            border: '1px solid rgba(30, 64, 175, 0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>👨‍🏫</div>
            <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>รหัสครู</div>
            <div style={{ fontSize: '20px', fontWeight: '700', color: '#1e40af' }}>
              {teacherDigits || '0'} หลัก
            </div>
          </div>

          <div style={{
            background: 'rgba(255, 255, 255, 0.7)',
            borderRadius: '12px',
            padding: '16px',
            border: '1px solid rgba(30, 64, 175, 0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>👨‍🎓</div>
            <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>รหัสนักเรียน</div>
            <div style={{ fontSize: '20px', fontWeight: '700', color: '#1e40af' }}>
              {studentDigits || '0'} หลัก
            </div>
          </div>
        </div>

        <div style={{
          marginTop: '16px',
          fontSize: '13px',
          color: '#6b7280',
          textAlign: 'center',
          padding: '12px',
          background: 'rgba(255, 255, 255, 0.5)',
          borderRadius: '8px'
        }}>
          💡 การตั้งค่าจะมีผลหลังจากบันทึกและรีเฟรชหน้าเว็บ
        </div>
      </div>
    </>
  );
}