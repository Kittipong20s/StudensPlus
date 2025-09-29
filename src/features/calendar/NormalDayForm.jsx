// src/features/calendar/NormalDayForm.jsx
import React, { useEffect, useMemo, useState } from 'react';
import CommonModal from '../../components/CommonModal';
import { Label, Input, Select, Button, Textarea } from '../../components/ui/Controls';
import CalendarApi from './CalendarApi';
import { toast } from '../../hooks/useToast';
import { convertCEtoBE } from '../../utils/dateUtils.js';

// ปีการศึกษา พ.ศ. ล่วงหน้า n ปี
function nextAcademicYears(n = 8) {
  const currentBE = convertCEtoBE(new Date().getFullYear());
  return Array.from({ length: n }, (_, i) => String(currentBE + i));
}
const SEMESTERS = ['ภาคเรียนที่ 1', 'ภาคเรียนที่ 2', 'ฤดูร้อน'];

export default function NormalDayForm({ open, onClose, initialValue, onAdded, onSaved }) {
  const DEFAULT = useMemo(() => ({
    type: 'normal',
    semester: '',
    academic_year: '',
    open_date: '',
    close_date: '',
    time_in: '',
    time_out: '',
    note: '',
  }), []);

  const [v, setV] = useState(DEFAULT);
  const [e, setE] = useState({});

  useEffect(() => {
    setV(initialValue ? { ...DEFAULT, ...initialValue } : DEFAULT);
    setE({});
  }, [initialValue, DEFAULT, open]);

  const years = useMemo(() => nextAcademicYears(8), []);
  const change = (ev) => setV(s => ({ ...s, [ev.target.name]: ev.target.value }));

  const validate = () => {
    const err = {};
    if (!v.semester) err.semester = 'กรุณาเลือกภาคเรียน';
    if (!v.academic_year) err.academic_year = 'กรุณาเลือกปีการศึกษา (พ.ศ.)';
    if (!v.open_date) err.open_date = 'กรุณาเลือกวันเปิดภาคเรียน';
    if (!v.close_date) err.close_date = 'กรุณาเลือกวันปิดภาคเรียน';
    if (v.open_date && v.close_date && v.close_date < v.open_date) {
      err.close_date = 'วันปิดภาคเรียนต้องไม่ก่อนวันเปิดภาคเรียน';
    }
    // ⛔ ให้ตรงกับ BE: ต้องกรอกเวลา และ time_out > time_in
    if (!v.time_in) err.time_in = 'กรุณากำหนดเวลาเข้าเรียน (HH:MM)';
    if (!v.time_out) err.time_out = 'กรุณากำหนดเวลาเลิกเรียน (HH:MM)';
    if (v.time_in && v.time_out && v.time_out <= v.time_in) {
      err.time_out = 'เวลาเลิกต้องมากกว่าเวลาเข้าเรียน';
    }
    return err;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    setE(errs);
    if (Object.keys(errs).length) {
      toast({ title: 'กรอกไม่ครบ', message: 'โปรดตรวจสอบฟิลด์ที่มีกรอบแดง', variant: 'error' });
      return;
    }

    const payload = {
      type: 'normal',
      semester: v.semester,
      academic_year: v.academic_year,
      open_date: v.open_date,
      close_date: v.close_date,
      time_in: v.time_in,
      time_out: v.time_out,
      note: v.note?.trim() || '',
    };

    try {
      if (initialValue?.id) {
        await CalendarApi.updateNormal(initialValue.id, payload);
        toast({ title:'สำเร็จ', message:'อัปเดตเวลาภาคการศึกษาแล้ว', variant:'success' });
      } else {
        await CalendarApi.createNormal(payload);
        toast({ title:'สำเร็จ', message:'บันทึกเวลาภาคการศึกษาแล้ว', variant:'success' });
      }
      onAdded?.();   // หน้า CalendarSettingsPage ใช้ชื่อนี้
      onSaved?.();   // กันกรณีที่ที่อื่นยังเรียก onSaved
      onClose?.();
    } catch (err) {
      console.error(err);
      // แสดงรายละเอียดจาก BE ถ้ามี VALIDATION_ERROR
      const msg =
        err?.payload?.error === 'VALIDATION_ERROR' && err?.payload?.fields
          ? Object.values(err.payload.fields).join('\n')
          : (err?.payload?.error || `บันทึกไม่สำเร็จ (${err?.status || 'net'})`);
      if (err?.payload?.fields) setE(err.payload.fields);
      toast({ title:'ผิดพลาด', message: msg, variant:'error' });
    }
  };

  return (
    <CommonModal
      open={!!open}
      title={initialValue?.id ? 'แก้ไขเวลาภาคการศึกษา' : 'กำหนดเวลาภาคการศึกษา'}
      onClose={onClose}
      actions={<>
        <Button variant="secondary" onClick={onClose}>ยกเลิก</Button>
        <Button onClick={submit}>บันทึก</Button>
      </>}
    >
      <form onSubmit={submit} style={{ display:'grid', gap:12 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <div>
            <Label>ภาคการศึกษา</Label>
            <Select name="semester" value={v.semester} onChange={change}>
              <option value="">— เลือก —</option>
              {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
            </Select>
            {e.semester && <div style={{ color:'red' }}>{e.semester}</div>}
          </div>

          <div>
            <Label>ปีการศึกษา (พ.ศ.)</Label>
            <Select name="academic_year" value={v.academic_year} onChange={change}>
              <option value="">— เลือก —</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </Select>
            {e.academic_year && <div style={{ color:'red' }}>{e.academic_year}</div>}
          </div>

          <div>
            <Label>วันเปิดภาคเรียน</Label>
            <Input type="date" name="open_date" value={v.open_date} onChange={change} />
            {e.open_date && <div style={{ color:'red' }}>{e.open_date}</div>}
          </div>

          <div>
            <Label>วันปิดภาคเรียน</Label>
            <Input type="date" name="close_date" value={v.close_date} onChange={change} />
            {e.close_date && <div style={{ color:'red' }}>{e.close_date}</div>}
          </div>

          <div>
            <Label>เวลาเข้าเรียน</Label>
            <Input type="time" name="time_in" value={v.time_in} onChange={change} placeholder="เช่น 08:00" />
            {e.time_in && <div style={{ color:'red' }}>{e.time_in}</div>}
          </div>

          <div>
            <Label>เวลาเลิกเรียน</Label>
            <Input type="time" name="time_out" value={v.time_out} onChange={change} placeholder="เช่น 15:30" />
            {e.time_out && <div style={{ color:'red' }}>{e.time_out}</div>}
          </div>
        </div>

        <div>
          <Label>หมายเหตุ</Label>
          <Textarea name="note" rows={2} value={v.note} onChange={change} placeholder="ถ้าไม่มีกิจกรรมพิเศษ ให้ใช้เวลานี้เป็นหลัก" />
        </div>
      </form>
    </CommonModal>
  );
}