import React, { useEffect, useState } from 'react';
import { Input, Select, Button } from '../../components/ui/Controls';
import { toast } from '../../hooks/useToast';
import TeacherApi from './TeacherApi';
import { validateTeacherCode, getTeacherCodeLength, generateTeacherCodeExample } from '../../utils/codeSettings';

const PREFIX_OPTIONS = ['นาย', 'นาง', 'นางสาว', 'ว่าที่ รต.', 'ดร.'];

export default function AddTeacherForm({ initialValue, onSubmit, onCancel }) {
  const [v, setV] = useState({
    teacher_code: '',
    prefix: '',
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    position: '',
  });
  const [e, setE] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialValue) setV({ ...v, ...initialValue });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValue]);

  const change = (ev) => {
    const { name, value } = ev.target;
    setV(s => ({ ...s, [name]: value }));

    // ล้าง error ของฟิลด์นั้นเมื่อเริ่มแก้ไข และตรวจสอบ real-time
    if (e[name]) {
      setE(prev => ({ ...prev, [name]: '' }));
    }

    // ตรวจสอบ real-time สำหรับบางฟิลด์
    setTimeout(() => {
      const newErrors = { ...e };

      if (name === 'email' && value.trim()) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
          newErrors.email = 'รูปแบบอีเมลไม่ถูกต้อง (เช่น user@example.com)';
        } else {
          delete newErrors.email;
        }
      }

      if (name === 'phone' && value.trim()) {
        const phonePattern = /^(\+66|0)[0-9]{8,9}$/;
        const cleanPhone = value.replace(/[-\s]/g, '');
        if (!phonePattern.test(cleanPhone)) {
          newErrors.phone = 'รูปแบบเบอร์โทรไม่ถูกต้อง (เช่น 081-234-5678)';
        } else {
          delete newErrors.phone;
        }
      }

      if (name === 'teacher_code' && value.trim()) {
        const validation = validateTeacherCode(value);
        if (!validation.isValid) {
          newErrors.teacher_code = validation.errorMessage;
        } else {
          delete newErrors.teacher_code;
        }
      }

      setE(newErrors);
    }, 500); // delay เล็กน้อยเพื่อไม่ให้แสดง error ขณะกำลังพิมพ์
  };

  const validate = () => {
    const err = {};

    // ตรวจสอบรหัสครู
    const codeValidation = validateTeacherCode(v.teacher_code);
    if (!codeValidation.isValid) {
      err.teacher_code = codeValidation.errorMessage;
    }

    // ตรวจสอบคำนำหน้า
    if (!v.prefix) {
      err.prefix = 'กรุณาเลือกคำนำหน้าชื่อ';
    }

    // ตรวจสอบชื่อ
    if (!v.first_name?.trim()) {
      err.first_name = 'กรุณากรอกชื่อ';
    } else if (v.first_name.trim().length < 2) {
      err.first_name = 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร';
    } else if (!/^[ก-๙a-zA-Z\s]+$/.test(v.first_name)) {
      err.first_name = 'ชื่อควรประกอบด้วยตัวอักษรไทยหรือภาษาอังกฤษเท่านั้น';
    }

    // ตรวจสอบนามสกุล
    if (!v.last_name?.trim()) {
      err.last_name = 'กรุณากรอกนามสกุล';
    } else if (v.last_name.trim().length < 2) {
      err.last_name = 'นามสกุลต้องมีอย่างน้อย 2 ตัวอักษร';
    } else if (!/^[ก-๙a-zA-Z\s]+$/.test(v.last_name)) {
      err.last_name = 'นามสกุลควรประกอบด้วยตัวอักษรไทยหรือภาษาอังกฤษเท่านั้น';
    }

    // ตรวจสอบเบอร์โทร (ถ้ามีการกรอก)
    if (v.phone?.trim()) {
      const phonePattern = /^(\+66|0)[0-9]{8,9}$/;
      const cleanPhone = v.phone.replace(/[-\s]/g, ''); // ลบ - และ space
      if (!phonePattern.test(cleanPhone)) {
        err.phone = 'รูปแบบเบอร์โทรไม่ถูกต้อง (เช่น 081-234-5678 หรือ 0812345678)';
      }
    }

    // ตรวจสอบอีเมล (ถ้ามีการกรอก)
    if (v.email?.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(v.email)) {
        err.email = 'รูปแบบอีเมลไม่ถูกต้อง (เช่น user@example.com)';
      } else if (v.email.length > 100) {
        err.email = 'อีเมลยาวเกินไป (ไม่เกิน 100 ตัวอักษร)';
      }
    }

    // ตรวจสอบตำแหน่ง (ถ้ามีการกรอก)
    if (v.position?.trim() && v.position.trim().length < 2) {
      err.position = 'ตำแหน่งต้องมีอย่างน้อย 2 ตัวอักษร';
    }

    return err;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    setE(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);

    try {
      const payload = { ...v, prefix: v.prefix };
      await onSubmit(payload);

      // Reset form และ errors เมื่อสำเร็จ
      setV({
        teacher_code: '',
        prefix: '',
        first_name: '',
        last_name: '',
        phone: '',
        email: '',
        position: '',
      });
      setE({});

    } catch (err) {
      // แสดง error ในฟอร์ม
      const errorCode = err?.payload?.code || err?.code;
      const newErrors = {};

      if (errorCode === 'DUP_CODE') {
        newErrors.teacher_code = 'รหัสคุณครูนี้มีอยู่แล้ว กรุณาใช้รหัสอื่น';
      } else if (errorCode === 'DUP_EMAIL') {
        newErrors.email = 'อีเมลนี้มีอยู่แล้ว กรุณาใช้อีเมลอื่น';
      } else {
        newErrors.general = err?.payload?.error || 'บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
      }

      setE(newErrors);
    }

    setSubmitting(false);
  };

  // นับจำนวน errors
  const errorCount = Object.keys(e).filter(key => key !== 'general' && e[key]).length;
  const validCount = Object.keys(v).filter(key =>
    v[key] && !e[key] && ['teacher_code', 'prefix', 'first_name', 'last_name', 'phone', 'email'].includes(key)
  ).length;

  return (
    <form onSubmit={submit} style={{ display:'grid', gap:12 }}>
      {/* สรุปสถานะการกรอกข้อมูล */}
      <div style={{
        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
        border: '1px solid rgba(30, 64, 175, 0.1)',
        borderRadius: '12px',
        padding: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ color: '#059669' }}>✅</span>
            <span style={{ fontSize: '14px', color: '#059669', fontWeight: '500' }}>
              ถูกต้อง: {validCount} ฟิลด์
            </span>
          </div>
          {errorCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ color: '#dc2626' }}>❌</span>
              <span style={{ fontSize: '14px', color: '#dc2626', fontWeight: '500' }}>
                ต้องแก้ไข: {errorCount} ฟิลด์
              </span>
            </div>
          )}
        </div>
        <div style={{
          fontSize: '12px',
          color: '#6b7280',
          fontStyle: 'italic'
        }}>
          {errorCount === 0 ? 'พร้อมบันทึกข้อมูล 🎉' : 'กรุณาแก้ไขข้อผิดพลาดก่อนบันทึก'}
        </div>
      </div>

      {/* แสดงข้อความ error ทั่วไป */}
      {e.general && (
        <div style={{
          background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
          border: '1px solid #fca5a5',
          borderRadius: '12px',
          padding: '16px',
          color: '#dc2626',
          fontSize: '14px',
          fontWeight: '500',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '18px' }}>⚠️</span>
          {e.general}
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            รหัสประจำตัวคุณครู
            {v.teacher_code && !e.teacher_code && (
              <span style={{ color: '#059669', fontSize: '14px' }}>✅</span>
            )}
          </label>
          <Input
            name="teacher_code"
            placeholder={`เช่น ${generateTeacherCodeExample()}`}
            value={v.teacher_code}
            onChange={change}
            style={{
              borderColor: e.teacher_code ? '#dc2626' : v.teacher_code && !e.teacher_code ? '#059669' : undefined
            }}
          />
          {/* แสดงข้อมูลการตั้งค่าปัจจุบัน */}
          <div style={{
            fontSize: '12px',
            color: '#6b7280',
            marginTop: '4px',
            padding: '6px 8px',
            background: '#f8fafc',
            borderRadius: '6px',
            border: '1px solid #e2e8f0'
          }}>
            💡 ตั้งค่าปัจจุบัน: {getTeacherCodeLength()} หลัก (ไม่จำกัดรูปแบบ)
          </div>
          {e.teacher_code && (
            <div style={{
              color: '#dc2626',
              fontSize: '13px',
              fontWeight: '500',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>❌</span> {e.teacher_code}
            </div>
          )}
        </div>

        <div>
          <label>คำนำหน้า</label>
          <Select name="prefix" value={v.prefix} onChange={change}>
            <option value="">— เลือก —</option>
            {PREFIX_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
          </Select>
          {e.prefix && (
            <div style={{
              color: '#dc2626',
              fontSize: '13px',
              fontWeight: '500',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>❌</span> {e.prefix}
            </div>
          )}
        </div>

        <div>
          <label>ชื่อ</label>
          <Input name="first_name" value={v.first_name} onChange={change} />
          {e.first_name && (
            <div style={{
              color: '#dc2626',
              fontSize: '13px',
              fontWeight: '500',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>❌</span> {e.first_name}
            </div>
          )}
        </div>

        <div>
          <label>นามสกุล</label>
          <Input name="last_name" value={v.last_name} onChange={change} />
          {e.last_name && (
            <div style={{
              color: '#dc2626',
              fontSize: '13px',
              fontWeight: '500',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>❌</span> {e.last_name}
            </div>
          )}
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            เบอร์โทร
            {v.phone && !e.phone && (
              <span style={{ color: '#059669', fontSize: '14px' }}>✅</span>
            )}
          </label>
          <Input
            name="phone"
            placeholder="เช่น 081-234-5678"
            value={v.phone}
            onChange={change}
            style={{
              borderColor: e.phone ? '#dc2626' : v.phone && !e.phone ? '#059669' : undefined
            }}
          />
          {e.phone && (
            <div style={{
              color: '#dc2626',
              fontSize: '13px',
              fontWeight: '500',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>❌</span> {e.phone}
            </div>
          )}
          {v.phone && !e.phone && (
            <div style={{
              color: '#059669',
              fontSize: '13px',
              fontWeight: '500',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>✅</span> รูปแบบเบอร์โทรถูกต้อง
            </div>
          )}
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            อีเมล
            {v.email && !e.email && (
              <span style={{ color: '#059669', fontSize: '14px' }}>✅</span>
            )}
          </label>
          <Input
            name="email"
            placeholder="เช่น user001@gmail.com"
            value={v.email}
            onChange={change}
            style={{
              borderColor: e.email ? '#dc2626' : v.email && !e.email ? '#059669' : undefined
            }}
          />
          {e.email && (
            <div style={{
              color: '#dc2626',
              fontSize: '13px',
              fontWeight: '500',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>❌</span> {e.email}
            </div>
          )}
          {v.email && !e.email && (
            <div style={{
              color: '#059669',
              fontSize: '13px',
              fontWeight: '500',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>✅</span> รูปแบบอีเมลถูกต้อง
            </div>
          )}
        </div>

        <div style={{ gridColumn:'1 / -1' }}>
          <label>ตำแหน่ง</label>
          <Input name="position" placeholder="พิมพ์กำหนดเอง" value={v.position} onChange={change} />
          {e.position && (
            <div style={{
              color: '#dc2626',
              fontSize: '13px',
              fontWeight: '500',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>❌</span> {e.position}
            </div>
          )}
        </div>
      </div>

      <div style={{ display:'flex', gap:8 }}>
        <Button
          type="submit"
          disabled={submitting}
          style={{
            opacity: submitting ? 0.6 : 1,
            cursor: submitting ? 'not-allowed' : 'pointer'
          }}
        >
          {submitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
        </Button>
        {onCancel && <Button type="button" variant="secondary" onClick={onCancel}>ยกเลิก</Button>}
      </div>
    </form>
  );
}