import React, { useEffect, useState, useCallback, useMemo } from 'react';
import CommonModal from '../../components/CommonModal';
import { toast } from '../../hooks/useToast';

const EDUCATION_LEVELS = [
  { value: 'kindergarten', label: 'อนุบาลศึกษา' },
  { value: 'primary', label: 'ประถมศึกษา' },
  { value: 'secondary', label: 'มัธยมศึกษา' },
  { value: 'all', label: 'ทุกระดับการสอน' }
];

/** ทำเป็นคอนสแตนต์ระดับโมดูล (ไม่ใช่ useMemo) เพื่อความนิ่ง และไม่ติดลินต์ */
const DEFAULT_SCHOOL = {
  school_code: '',
  school_name: '',
  address: '',
  phone: '',
  education_level: '',
};

export default function AddSchoolForm({ initialValue, onSaved, onCancel }) {
  const [v, setV] = useState(DEFAULT_SCHOOL);
  const [e, setE] = useState({});
  const [openPreview, setOpenPreview] = useState(false);


  const initialValueString = useMemo(() => JSON.stringify(initialValue), [initialValue]);

  useEffect(() => {
    if (!initialValue) {
      setV(DEFAULT_SCHOOL);
      setE({});
      return;
    }
    setV({
      school_code: initialValue.school_code || '',
      school_name: initialValue.school_name || '',
      address: initialValue.address || '',
      phone: initialValue.phone || '',
      education_level: initialValue.education_level || '',
    });
    setE({});
  }, [initialValueString]);

  const change = useCallback((ev) => {
    setV(s => ({ ...s, [ev.target.name]: ev.target.value }));
  }, []);

  const validate = () => {
    const err = {};
    const nameThNum = /^[ก-๙A-Za-z0-9\s]{1,200}$/;  // ตรงกับ backend
    const codeThEnNum = /^[ก-๙A-Za-z0-9]{1,20}$/;     // ตรงกับ backend
    const addrRule = /^[ก-๙A-Za-z0-9\s.,/-]{1,500}$/; // ตรงกับ backend
    const phoneRule = /^[0-9\- ]{1,15}$/;              // ตรงกับ backend

    if (!v.school_code || !codeThEnNum.test(v.school_code)) err.school_code = 'กรุณากรอกรหัสโรงเรียน (ไทย-อังกฤษ-ตัวเลข ไม่เกิน 20 ตัว)';
    if (!v.school_name || !nameThNum.test(v.school_name)) err.school_name = 'กรุณากรอกชื่อโรงเรียน (ไทย-อังกฤษ-ตัวเลข ไม่เกิน 200 ตัว)';
    if (!v.address || !addrRule.test(v.address)) err.address = 'กรุณากรอกที่อยู่ (อนุญาต ., / , - ไม่เกิน 500 ตัว)';
    if (!v.phone || !phoneRule.test(v.phone)) err.phone = 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (ตัวเลข, -, ช่องว่าง ไม่เกิน 15 ตัว)';
    if (!v.education_level || !EDUCATION_LEVELS.some(level => level.value === v.education_level)) err.education_level = 'กรุณาเลือกระดับการสอน';

    return err;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const errs = validate();
    setE(errs);
    if (Object.keys(errs).length) {
      toast({ title: 'กรอกไม่ครบ', message: 'โปรดตรวจสอบฟิลด์ที่มีกรอบแดง', variant: 'error' });
      return;
    }
    setOpenPreview(true);
  };

  const confirm = async () => {
    // ❗️ moved teacher_code_digits / student_code_digits ไปหน้า Settings แล้ว
    await onSaved?.({ ...v });
    setOpenPreview(false);
  };

  const reset = () => { setV(DEFAULT_SCHOOL); setE({}); };

  return (
    <>
      <form onSubmit={submit} className="card" style={{ display: 'grid', gap: 12, maxWidth: 720 }}>
        <h3 style={{ margin: 0 }}>{initialValue ? 'แก้ไขการตั้งค่าโรงเรียน' : 'ตั้งค่าโรงเรียน'}</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
          <div>
            <label>รหัสโรงเรียน</label>
            <input
              className="input"
              name="school_code"
              value={v.school_code || ''}
              onChange={change}
            />
            {e.school_code && <div style={{ color: 'red' }}>{e.school_code}</div>}
          </div>

          <div>
            <label>ชื่อโรงเรียน</label>
            <input
              className="input"
              name="school_name"
              value={v.school_name || ''}
              onChange={change}
            />
            {e.school_name && <div style={{ color: 'red' }}>{e.school_name}</div>}
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label>ที่อยู่</label>
            <textarea
              className="input"
              name="address"
              rows={3}
              value={v.address || ''}
              onChange={change}
            />
            {e.address && <div style={{ color: 'red' }}>{e.address}</div>}
          </div>

          <div>
            <label>เบอร์โทรศัพท์</label>
            <input
              className="input"
              name="phone"
              value={v.phone || ''}
              onChange={change}
              placeholder="เช่น 081-234-5678"
            />
            {e.phone && <div style={{ color: 'red' }}>{e.phone}</div>}
          </div>

          <div>
            <label>ระดับการสอน</label>
            <select
              className="input"
              name="education_level"
              value={v.education_level || ''}
              onChange={change}
            >
              <option value="">— เลือก —</option>
              {EDUCATION_LEVELS.map((lv) => <option key={lv.value} value={lv.value}>{lv.label}</option>)}
            </select>
            {e.education_level && <div style={{ color: 'red' }}>{e.education_level}</div>}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" type="submit">บันทึกข้อมูล</button>
          <button className="btn secondary" type="button" onClick={reset}>ล้างข้อมูล</button>
          {onCancel && <button className="btn secondary" type="button" onClick={onCancel}>ยกเลิก</button>}
        </div>
      </form>

      <CommonModal
        open={openPreview}
        title="ยืนยันข้อมูลโรงเรียน"
        onClose={() => setOpenPreview(false)}
        actions={<>
          <button className="btn secondary" onClick={() => setOpenPreview(false)}>ยกเลิก</button>
          <button className="btn" onClick={confirm}>บันทึก</button>
        </>}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8 }}>
          <div>รหัสโรงเรียน</div><div>{v.school_code}</div>
          <div>ชื่อโรงเรียน</div><div>{v.school_name}</div>
          <div>ที่อยู่</div><div style={{ whiteSpace: 'pre-wrap' }}>{v.address}</div>
          <div>เบอร์โทรศัพท์</div><div>{v.phone}</div>
          <div>ระดับการสอน</div><div>{v.education_level}</div>
          <div>จำนวนหลักรหัสครู</div><div>{v.teacher_code_digits === 0 ? 'ไม่บังคับ' : v.teacher_code_digits}</div>
          <div>จำนวนหลักรหัสนักเรียน</div><div>{v.student_code_digits === 0 ? 'ไม่บังคับ' : v.student_code_digits}</div>
        </div>
      </CommonModal>
    </>
  );
}