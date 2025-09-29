// src/features/calendar/EventForm.jsx
import React, { useEffect, useMemo, useState } from 'react';
import CommonModal from '../../components/CommonModal';
import { Label, Input, Button, Textarea, Select } from '../../components/ui/Controls';
import CalendarApi from './CalendarApi';
import { toast } from '../../hooks/useToast';

/** ====== หมวดกิจกรรมพื้นฐาน + เก็บหมวดที่ผู้ใช้เพิ่มใน localStorage ====== */
const BASE_CATS = ['วิชาการ', 'กีฬา', 'ประกวด/ชมรม'];
const CAT_KEY = 'calendar_event_categories';

function loadCategories() {
  try {
    const raw = localStorage.getItem(CAT_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.from(new Set([...BASE_CATS, ...arr.filter(Boolean)]));
  } catch {
    return BASE_CATS.slice();
  }
}
function saveCategories(list) {
  const extras = list.filter((c) => !BASE_CATS.includes(c));
  localStorage.setItem(CAT_KEY, JSON.stringify(extras));
}

export default function EventForm({ open, onClose, initialValue, onAdded }) {
  const DEFAULT = {
    type: 'event',
    title: '',
    category: '',
    date: '',
    start_time: '',
    end_time: '',
    range_start: '',
    range_end: '',
    note: '',
  };

  const [v, setV] = useState(DEFAULT);
  const [e, setE] = useState({});
  const [cats, setCats] = useState(loadCategories());
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCat, setNewCat] = useState('');

  useEffect(() => { if (open) setCats(loadCategories()); }, [open]);

  useEffect(() => {
    if (initialValue) {
      setV({
        type: 'event',
        title: initialValue.title || '',
        category: initialValue.category || '',
        date: initialValue.date || '',
        start_time: initialValue.start_time || '',
        end_time: initialValue.end_time || '',
        range_start: initialValue.range_start || '',
        range_end: initialValue.range_end || '',
        note: initialValue.note || '',
        id: initialValue.id,
      });
    } else {
      setV(DEFAULT);
    }
    setE({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValue, open]);

  const change = (ev) => setV((s) => ({ ...s, [ev.target.name]: ev.target.value }));

  const options = useMemo(() => {
    const base = BASE_CATS.filter((b) => cats.includes(b));
    const added = cats.filter((c) => !BASE_CATS.includes(c));
    return [...base, ...added];
  }, [cats]);

  /** ========== Validation & Submit ========== */
  const validate = () => {
    const err = {};
    if (!v.title.trim()) err.title = 'กรุณากรอกชื่อกิจกรรม';
    const hasSingle = !!v.date;
    const hasRange = !!(v.range_start && v.range_end);
    if (!hasSingle && !hasRange) err.date = 'กรุณาเลือก “วันที่จัดกิจกรรม” หรือ “ช่วงวัน”';
    if (hasRange && v.range_start > v.range_end) err.range_end = 'วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่มต้น';
    if (v.start_time && v.end_time && v.start_time > v.end_time) err.end_time = 'เวลาเลิกต้องไม่ก่อนเวลาเริ่ม';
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

    // payload ที่ BE ใช้จริงสำหรับ Event
    const payload = {
      title: v.title.trim(),
      category: v.category.trim(),      // ไม่บังคับ
      date: v.date || '',
      start_time: v.start_time || '',
      end_time: v.end_time || '',
      // BE ฝั่งคุณตรวจเฉพาะ date; range_* ไม่ได้ใช้ แต่เก็บไว้เผื่ออนาคต
      ...(v.range_start && v.range_end
        ? { range_start: v.range_start, range_end: v.range_end }
        : {}),
      note: v.note?.trim() || '',
    };

    try {
      if (v.id) {
        // ✅ ใช้เมธอด updateEvent ตาม CalendarApi ใหม่
        await CalendarApi.updateEvent(v.id, payload);
        toast({ title: 'สำเร็จ', message: 'อัปเดตกิจกรรมแล้ว', variant: 'success' });
      } else {
        // ✅ ใช้เมธอด createEvent ตาม CalendarApi ใหม่
        await CalendarApi.createEvent(payload);
        toast({ title: 'สำเร็จ', message: 'เพิ่มกิจกรรมแล้ว', variant: 'success' });
      }
      onAdded?.();
      onClose?.();
    } catch (err) {
      console.error(err);
      // โชว์รายละเอียด validation จาก BE ถ้ามี
      const msg =
        err?.payload?.error === 'VALIDATION_ERROR' && err?.payload?.fields
          ? Object.values(err.payload.fields).join('\n')
          : (err?.payload?.error || `บันทึกไม่สำเร็จ (${err?.status || 'net'})`);
      if (err?.payload?.fields) setE(err.payload.fields);
      toast({ title: 'ผิดพลาด', message: msg, variant: 'error' });
    }
  };

  /** ========== “อื่นๆ…”: เพิ่มหมวดใหม่ผ่าน Modal ========== */
  const openAddCategory = () => { setNewCat(''); setShowAddCat(true); };
  const addCategory = () => {
    const name = (newCat || '').trim();
    if (!name) { toast({ title: 'ยังไม่ได้กรอก', message: 'โปรดกรอกชื่อหมวด', variant: 'error' }); return; }
    if (cats.some((c) => c === name)) { toast({ title: 'ซ้ำ', message: 'มีหมวดนี้อยู่แล้ว', variant: 'error' }); return; }
    const next = [...cats, name];
    setCats(next); saveCategories(next);
    setV((s) => ({ ...s, category: name }));
    setShowAddCat(false);
    toast({ title: 'เพิ่มแล้ว', message: `เพิ่มหมวด “${name}”`, variant: 'success' });
  };

  return (
    <>
      <CommonModal
        open={!!open}
        title={v.id ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรม'}
        onClose={onClose}
        actions={
          <>
            <Button variant="secondary" onClick={onClose}>ยกเลิก</Button>
            <Button onClick={submit}>บันทึก</Button>
          </>
        }
      >
        <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
          {/* แถว: ชื่อกิจกรรม + หมวด + ปุ่มอื่นๆ */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12 }}>
            <div>
              <Label>ชื่อกิจกรรม</Label>
              <Input name="title" value={v.title} onChange={change} placeholder="เช่น งานกีฬาสี" />
              {e.title && <div style={{ color: 'red' }}>{e.title}</div>}
            </div>

            <div>
              <Label>หมวดกิจกรรม (ไม่บังคับ)</Label>
              <Select name="category" value={v.category} onChange={change}>
                <option value="">— เลือก —</option>
                {options.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <Button type="button" variant="secondary" onClick={openAddCategory}>
                อื่นๆ…
              </Button>
            </div>
          </div>

          {/* วันเดียว + เวลา */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <Label>วันที่จัดกิจกรรม (วันเดียว)</Label>
              <Input type="date" name="date" value={v.date} onChange={change} />
              {e.date && <div style={{ color: 'red' }}>{e.date}</div>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <Label>เวลา (ถ้ามี)</Label>
                <Input type="time" name="start_time" value={v.start_time} onChange={change} />
              </div>
              <div>
                <Label style={{ visibility: 'hidden' }}>เวลา</Label>
                <Input type="time" name="end_time" value={v.end_time} onChange={change} />
                {e.end_time && <div style={{ color: 'red' }}>{e.end_time}</div>}
              </div>
            </div>
          </div>

          {/* ช่วงวัน (ทาง BE ไม่บังคับ/ไม่ตรวจ แต่เก็บไว้ให้ UI) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <Label>วันที่เริ่มต้น (ช่วง)</Label>
              <Input type="date" name="range_start" value={v.range_start} onChange={change} />
            </div>
            <div>
              <Label>วันที่สิ้นสุด (ช่วง)</Label>
              <Input type="date" name="range_end" value={v.range_end} onChange={change} />
              {e.range_end && <div style={{ color: 'red' }}>{e.range_end}</div>}
            </div>
          </div>

          <div>
            <Label>หมายเหตุ</Label>
            <Textarea rows={3} name="note" value={v.note} onChange={change} />
          </div>
        </form>
      </CommonModal>

      {/* Modal เพิ่มหมวดกิจกรรม (อื่นๆ…) */}
      <CommonModal
        open={showAddCat}
        title="เพิ่มหมวดกิจกรรม"
        onClose={() => setShowAddCat(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowAddCat(false)}>ยกเลิก</Button>
            <Button onClick={addCategory}>เพิ่ม</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 8 }}>
          <Label>ชื่อหมวดใหม่</Label>
          <Input
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            placeholder="เช่น พัฒนาผู้เรียน, จิตอาสา, แนะแนว"
          />
          <div style={{ fontSize: 12, color: '#6b7280' }}>
            ระบบจะจดจำและแสดงให้เลือกในครั้งถัดไปอัตโนมัติ
          </div>
        </div>
      </CommonModal>
    </>
  );
}