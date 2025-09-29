// src/features/students/AddStudentForm.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Label, Input, Select, Button, Textarea } from '../../components/ui/Controls';
import DatePicker from '../../components/forms/DatePicker';
import {
  PREFIXES,
  EDUCATION_STAGES,
  GRADE_OPTIONS,
  STATUS_OPTIONS,
  getSchoolEducationStage,
  validateStudent,
  normalizeStudentRow,
} from './studentSchema';
import CommonModal from '../../components/CommonModal';
import { toast } from '../../hooks/useToast';
import { convertCEtoBE, formatDateThai } from '../../utils/dateUtils.js';

// ----- helpers -----
const dateOnly = (v) => String(v || '').match(/^(\d{4}-\d{2}-\d{2})/)?.[1] || '';

// Convert date to Thai format with Buddhist Era
const formatDateThaiLocal = (dateStr) => {
  if (!dateStr || !dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;
  return formatDateThai(dateStr);
};

function getCodeLimits() {
  try {
    const raw = localStorage.getItem('school_info');
    const school = raw ? JSON.parse(raw) : null;
    const cl = school?.code_lengths || {};
    return {
      teacher: Number(cl.teacher_code_digits) || Number(school?.teacher_code_digits) || 0,
      student: Number(cl.student_code_digits) || Number(school?.student_code_digits) || 0,
    };
  } catch {
    return { teacher: 0, student: 0 };
  }
}

export default function AddStudentForm({ initialValue, onSaved, onCancel }) {
  const DEFAULT = {
    national_id: '',
    student_id: '',
    prefix: '',
    first_name: '',
    last_name: '',
    birth_date: '',
    education_stage: '',
    grade: '',
    room: '',
    address: '',
    phone: '',
    status: '',
  };

  const [v, setV] = useState(DEFAULT);
  const [e, setE] = useState({});
  const [openPreview, setOpenPreview] = useState(false);
  const limits = getCodeLimits();

  // preload ค่าเริ่มต้น/ค่าแก้ไข
  useEffect(() => {
    if (initialValue) {
      const norm = normalizeStudentRow(initialValue);
      setV({ ...norm, birth_date: dateOnly(norm.birth_date) });
    } else {
      const defaultStage = getSchoolEducationStage();
      setV((s) => ({ ...s, education_stage: defaultStage }));
    }
  }, [initialValue]);

  const grades = useMemo(
    () => (v.education_stage ? (GRADE_OPTIONS[v.education_stage] || []) : []),
    [v.education_stage]
  );

  const change = (ev) => {
    const { name, value, type } = ev.target;
    setV((s) => ({
      ...s,
      [name]: type === 'date' ? dateOnly(value) : value,
    }));
  };

  const submit = (ev) => {
    ev.preventDefault();
    const payload = normalizeStudentRow({ ...v, birth_date: dateOnly(v.birth_date) });

    // จำกัดความยาวรหัสนักเรียน
    if (limits.student > 0 && (payload.student_id || '').length > limits.student) {
      setE((prev) => ({ ...prev, student_id: `รหัสใส่เกินจำนวน (ไม่เกิน ${limits.student} ตัว)` }));
      toast({ title: 'รหัสนักเรียนยาวเกิน', message: 'รหัสใส่เกินจำนวน', variant: 'error' });
      return;
    }

    const errs = validateStudent(payload);
    setE(errs);
    if (Object.keys(errs).length) {
      toast({ title: 'กรอกไม่ครบ', message: 'โปรดตรวจสอบฟิลด์ที่มีกรอบแดง', variant: 'error' });
      return;
    }
    setOpenPreview(true);
  };

  const confirm = async () => {
    try {
      await onSaved?.(normalizeStudentRow({ ...v, birth_date: dateOnly(v.birth_date) }));
      setOpenPreview(false);
    } catch {
      toast({ title: 'ผิดพลาด', message: 'บันทึกไม่สำเร็จ', variant: 'error' });
    }
  };

  const reset = () => { setV(DEFAULT); setE({}); };

  return (
    <>
      <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
        {/* แถว: เลขบัตร / รหัสนักเรียน */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <div>
            <Label>เลขบัตรประชาชน</Label>
            <Input name="national_id" value={v.national_id} onChange={change} placeholder="ตัวเลข ≤ 13 หลัก" />
            {e.national_id && <div style={{ color:'red' }}>{e.national_id}</div>}
          </div>

          <div>
            <Label>รหัสนักเรียน</Label>
            <Input
              name="student_id"
              value={v.student_id}
              onChange={change}
              placeholder="เช่น STU001"
              maxLength={limits.student > 0 ? limits.student : undefined}
            />
            {e.student_id && <div style={{ color:'red' }}>{e.student_id}</div>}
          </div>
        </div>

        {/* แถว: คำนำหน้า / ชื่อ / นามสกุล */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
          <div>
            <Label>คำนำหน้า</Label>
            <Select name="prefix" value={v.prefix} onChange={change}>
              <option value="">— เลือก —</option>
              {PREFIXES.map((p) => <option key={p} value={p}>{p}</option>)}
            </Select>
            {e.prefix && <div style={{ color:'red' }}>{e.prefix}</div>}
          </div>

          <div>
            <Label>ชื่อ</Label>
            <Input name="first_name" value={v.first_name} onChange={change} />
            {e.first_name && <div style={{ color:'red' }}>{e.first_name}</div>}
          </div>

          <div>
            <Label>นามสกุล</Label>
            <Input name="last_name" value={v.last_name} onChange={change} />
            {e.last_name && <div style={{ color:'red' }}>{e.last_name}</div>}
          </div>
        </div>

        {/* วันเกิด */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr', gap:12 }}>
          <div style={{ maxWidth:420 }}>
            <Label>วันเกิด (พ.ศ.)</Label>
            <DatePicker name="birth_date" value={dateOnly(v.birth_date)} onChange={change} />
            {e.birth_date && <div style={{ color:'red' }}>{e.birth_date}</div>}
          </div>
        </div>

        {/* ระดับ/ชั้น/ห้อง */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
          <div>
            <Label>ระดับการศึกษา</Label>
            <Select name="education_stage" value={v.education_stage} onChange={change}>
              <option value="">— เลือก —</option>
              {EDUCATION_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
            {e.education_stage && <div style={{ color:'red' }}>{e.education_stage}</div>}
          </div>

          <div>
            <Label>ชั้น</Label>
            <Select name="grade" value={v.grade} onChange={change} disabled={!v.education_stage}>
              <option value="">— เลือก —</option>
              {(v.education_stage ? grades : []).map((g) => <option key={g} value={g}>{g}</option>)}
            </Select>
            {e.grade && <div style={{ color:'red' }}>{e.grade}</div>}
          </div>

          <div>
            <Label>ห้อง</Label>
            <Input name="room" value={v.room} onChange={change} placeholder="ตัวเลข" />
            {e.room && <div style={{ color:'red' }}>{e.room}</div>}
          </div>
        </div>

        {/* ที่อยู่ */}
        <div>
          <Label>ที่อยู่</Label>
          <Textarea name="address" value={v.address} onChange={change} rows={3} />
          {e.address && <div style={{ color:'red' }}>{e.address}</div>}
        </div>

        {/* เบอร์โทร / สถานะ */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <div>
            <Label>เบอร์โทร</Label>
            <Input name="phone" value={v.phone} onChange={change} placeholder="ตัวอย่าง 081-234-5678" />
            {e.phone && <div style={{ color:'red' }}>{e.phone}</div>}
          </div>
          <div>
            <Label>สถานะ</Label>
            <Select name="status" value={v.status} onChange={change}>
              <option value="">— เลือก —</option>
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
            {e.status && <div style={{ color:'red' }}>{e.status}</div>}
          </div>
        </div>

        <div style={{ display:'flex', gap:8 }}>
          <Button type="submit">บันทึกข้อมูล</Button>
          <Button type="button" variant="secondary" onClick={reset}>ล้างข้อมูล</Button>
          {onCancel && <Button type="button" variant="secondary" onClick={onCancel}>ยกเลิก</Button>}
        </div>
      </form>

      {/* พรีวิวก่อนบันทึก */}
      <CommonModal
        open={openPreview}
        title="ยืนยันข้อมูลนักเรียน"
        onClose={() => setOpenPreview(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setOpenPreview(false)}>ยกเลิก</Button>
            <Button onClick={confirm}>บันทึก</Button>
          </>
        }
      >
        <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:8 }}>
          <div>เลขบัตรประชาชน</div><div>{v.national_id || '-'}</div>
          <div>รหัสนักเรียน</div><div>{v.student_id || '-'}</div>
          <div>ชื่อ–นามสกุล</div><div>{`${v.prefix ? v.prefix + ' ' : ''}${v.first_name} ${v.last_name}`}</div>
          <div>วันเกิด</div><div>{dateOnly(v.birth_date) ? formatDateThaiLocal(dateOnly(v.birth_date)) : '-'}</div>
          <div>ระดับการศึกษา</div><div>{v.education_stage || '-'}</div>
          <div>ชั้น–ห้อง</div><div>{`${v.grade || '-'} / ${v.room || '-'}`}</div>
          <div>ที่อยู่</div><div style={{ whiteSpace:'pre-wrap' }}>{v.address || '-'}</div>
          <div>เบอร์โทร</div><div>{v.phone || '-'}</div>
          <div>สถานะ</div><div>{v.status || '-'}</div>
        </div>
      </CommonModal>
    </>
  );
}