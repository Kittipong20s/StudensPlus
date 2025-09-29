import React, { useEffect, useMemo, useState } from 'react';
import { Button, Input, Select } from '../../components/ui/Controls';
import { toast } from '../../hooks/useToast';
import { convertCEtoBE } from '../../utils/dateUtils.js';

const STAGES = ['อนุบาลศึกษา', 'ประถมศึกษา', 'มัธยมศึกษา'];
const GRADES = {
  'อนุบาลศึกษา': ['อนุบาล 1', 'อนุบาล 2', 'อนุบาล 3'],
  'ประถมศึกษา':  ['ประถม 1', 'ประถม 2', 'ประถม 3', 'ประถม 4', 'ประถม 5', 'ประถม 6'],
  'มัธยมศึกษา':  ['มัธยม 1', 'มัธยม 2', 'มัธยม 3', 'มัธยม 4', 'มัธยม 5', 'มัธยม 6'],
};
const POSITIONS = ['ครูประจำชั้นหลัก', 'ครูประจำชั้นรอง'];
const STATUS_OPTIONS = ['ปฏิบัติงาน', 'เลิกจ้าง', 'เปลี่ยนครูประจำชั้นหลัก', 'เปลี่ยนครูประจำชั้นรอง'];

export default function HomeroomForm({
  initialValue,
  existing = [],
  teachers = [],
  onSubmit,
  onCancel,
}) {
  const thaiYear = String(convertCEtoBE(new Date().getFullYear()));

  const DEFAULT = useMemo(() => ({
    academic_year: thaiYear,       // พ.ศ.
    education_stage: '',
    grade: '',
    room: '',
    position: 'ครูประจำชั้นหลัก',
    teacher_id: '',
    status: 'ปฏิบัติงาน',
    note: '',
  }), [thaiYear]);

  const [v, setV] = useState(DEFAULT);
  const [e, setE] = useState({});

  useEffect(() => {
    if (initialValue) setV({ ...DEFAULT, ...initialValue });
    else setV(DEFAULT);
  }, [initialValue, DEFAULT]);

  const grades = useMemo(
    () => (v.education_stage ? (GRADES[v.education_stage] || []) : []),
    [v.education_stage]
  );

  // helpers
  const onlyDigits = (s) => String(s || '').replace(/\D/g, '');

  const change = (ev) => {
    const { name, value } = ev.target;

    // ถ้าเปลี่ยนระดับการศึกษา → รีเซ็ตชั้น (กันค้างชั้นเดิมผิดกลุ่ม)
    if (name === 'education_stage') {
      setV(s => ({ ...s, education_stage: value, grade: '' }));
      return;
    }

    // บังคับตัวเลขบางช่อง
    if (name === 'academic_year') {
      setV(s => ({ ...s, academic_year: onlyDigits(value).slice(0, 4) }));
      return;
    }
    if (name === 'room') {
      setV(s => ({ ...s, room: onlyDigits(value).slice(0, 3) }));
      return;
    }

    setV(s => ({ ...s, [name]: value }));
  };

  const validate = () => {
    const err = {};
    if (!v.academic_year) err.academic_year = 'กรุณาใส่ปีการศึกษา (พ.ศ.)';
    if (!v.education_stage) err.education_stage = 'กรุณาเลือกระดับ';
    if (!v.grade) err.grade = 'กรุณาเลือกชั้น';
    if (!v.room) err.room = 'กรุณากรอกห้อง';
    if (!v.position) err.position = 'กรุณาเลือกตำแหน่ง';
    if (!v.teacher_id) err.teacher_id = 'กรุณาเลือกครูประจำชั้น';
    if (!v.status) err.status = 'กรุณาเลือกสถานะ';

    // กันซ้ำ: ปี/ชั้น/ห้อง/ตำแหน่ง เดียวกัน (ยกเว้นกำลังแก้ไขตัวเอง)
    const dup = existing.some(x =>
      x?.id !== initialValue?.id &&
      String(x?.academic_year) === String(v.academic_year) &&
      x?.education_stage === v.education_stage &&
      x?.grade === v.grade &&
      String(x?.room) === String(v.room) &&
      x?.position === v.position
    );
    if (dup) err.room = 'มีการกำหนดห้องนี้แล้ว (ปี/ชั้น/ห้อง/ตำแหน่งซ้ำ)';

    return err;
  };

  // จัด payload ให้สะอาดก่อนส่งไป onSubmit/BE
  const normalize = (raw) => {
    const teacherId =
      /^\d+$/.test(String(raw.teacher_id)) ? Number(raw.teacher_id) : String(raw.teacher_id).trim();

    return {
      academic_year: String(raw.academic_year).trim(),    // พ.ศ. เป็นสตริง (ถ้า BE ต้องการเป็น number แปลงได้)
      education_stage: String(raw.education_stage || '').trim(),
      grade: String(raw.grade || '').trim(),
      room: onlyDigits(raw.room),                         // เก็บเป็นเลขล้วน (ถ้า BE เก็บสตริงก็ไม่เป็นไร)
      position: String(raw.position || '').trim(),
      teacher_id: teacherId,                              // รองรับ id แบบ number/สตริง
      status: String(raw.status || '').trim(),
      note: String(raw.note || '').trim(),
      // ถ้ามี id ตอนแก้ไข จะมากับ initialValue อย่าใส่เองที่นี่
    };
  };

  const submit = (ev) => {
    ev.preventDefault();
    const errs = validate();
    setE(errs);
    if (Object.keys(errs).length) {
      toast({ title: 'กรอกไม่ครบ', message: 'โปรดตรวจสอบช่องที่มีกรอบแดง', variant: 'error' });
      return;
    }
    onSubmit?.(normalize(v)); // ส่งแบบ normalize ไปที่ page แล้วค่อยยิง API
  };

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
        <div>
          <label>ปีการศึกษา (พ.ศ.)</label>
          <Input
            name="academic_year"
            value={v.academic_year}
            onChange={change}
            placeholder="เช่น 2568"
            inputMode="numeric"
            maxLength={4}
          />
          {e.academic_year && <div style={{ color: 'red' }}>{e.academic_year}</div>}
        </div>

        <div>
          <label>ระดับการศึกษา</label>
          <Select name="education_stage" value={v.education_stage} onChange={change}>
            <option value="">— เลือก —</option>
            {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
          </Select>
          {e.education_stage && <div style={{ color: 'red' }}>{e.education_stage}</div>}
        </div>

        <div>
          <label>ชั้น</label>
          <Select name="grade" value={v.grade} onChange={change} disabled={!v.education_stage}>
            <option value="">— เลือก —</option>
            {grades.map(g => <option key={g} value={g}>{g}</option>)}
          </Select>
          {e.grade && <div style={{ color: 'red' }}>{e.grade}</div>}
        </div>

        <div>
          <label>ห้อง</label>
          <Input
            name="room"
            value={v.room}
            onChange={change}
            placeholder="ตัวเลข"
            inputMode="numeric"
            maxLength={3}
          />
          {e.room && <div style={{ color: 'red' }}>{e.room}</div>}
        </div>

        <div>
          <label>ตำแหน่ง</label>
          <Select name="position" value={v.position} onChange={change}>
            {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
          </Select>
          {e.position && <div style={{ color: 'red' }}>{e.position}</div>}
        </div>

        <div>
          <label>สถานะ</label>
          <Select name="status" value={v.status} onChange={change}>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </Select>
          {e.status && <div style={{ color: 'red' }}>{e.status}</div>}
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label>ครูประจำชั้น</label>
          <Select name="teacher_id" value={v.teacher_id} onChange={change}>
            <option value="">— เลือกครู —</option>
            {teachers.map(t => (
              <option key={t.id ?? t.teacher_id ?? t.teacher_code} value={t.id ?? t.teacher_id ?? t.teacher_code}>
                {`${t.prefix || ''} ${t.first_name || ''} ${t.last_name || ''}`.trim()}
              </option>
            ))}
          </Select>
          {e.teacher_id && <div style={{ color: 'red' }}>{e.teacher_id}</div>}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <Button type="submit">บันทึก</Button>
        {onCancel && <Button type="button" variant="secondary" onClick={onCancel}>ยกเลิก</Button>}
      </div>
    </form>
  );
}