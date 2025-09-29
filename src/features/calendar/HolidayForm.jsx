// src/features/calendar/HolidayForm.jsx
import React, { useEffect, useMemo, useState } from 'react';
import CommonModal from '../../components/CommonModal';
import { Label, Input, Button, Textarea, Select } from '../../components/ui/Controls';
import CalendarApi from './CalendarApi';
import { toast } from '../../hooks/useToast';

/** ประเภทวันหยุดพื้นฐาน + จดจำที่ผู้ใช้เพิ่มใน localStorage */
const BASE_TYPES = ['ราชการ/นักขัตฤกษ์', 'หยุดพิเศษของโรงเรียน', 'กิจกรรมภายใน'];
const TYPE_KEY = 'calendar_holiday_types';

function loadTypes() {
  try {
    const raw = localStorage.getItem(TYPE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.from(new Set([...BASE_TYPES, ...arr.filter(Boolean)]));
  } catch {
    return BASE_TYPES.slice();
  }
}
function saveTypes(list) {
  const extras = list.filter((t) => !BASE_TYPES.includes(t));
  localStorage.setItem(TYPE_KEY, JSON.stringify(extras));
}

export default function HolidayForm({ open, onClose, initialValue, onAdded }) {
  const DEFAULT = {
    type: 'holiday',
    holiday_type: '',
    name: '',
    start_date: '',
    end_date: '',
    note: '',
  };

  const [v, setV] = useState(DEFAULT);
  const [e, setE] = useState({});

  const [types, setTypes] = useState(loadTypes());
  const [showAddType, setShowAddType] = useState(false);
  const [newType, setNewType] = useState('');

  useEffect(() => { if (open) setTypes(loadTypes()); }, [open]);

  useEffect(() => {
    if (initialValue) {
      setV({
        id: initialValue.id,
        type: 'holiday',
        holiday_type: initialValue.holiday_type || '',
        name: initialValue.name || '',
        start_date: initialValue.start_date || '',
        end_date: initialValue.end_date || '',
        note: initialValue.note || '',
      });
    } else {
      setV(DEFAULT);
    }
    setE({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValue, open]);

  const change = (ev) => setV((s) => ({ ...s, [ev.target.name]: ev.target.value }));

  const options = useMemo(() => {
    const base = BASE_TYPES.filter((b) => types.includes(b));
    const added = types.filter((t) => !BASE_TYPES.includes(t));
    return [...base, ...added];
  }, [types]);

  /** ===== Validate & Submit ===== */
  const validate = () => {
    const err = {};
    if (!v.holiday_type) err.holiday_type = 'กรุณาเลือกประเภทวันหยุด';
    if (!v.name.trim()) err.name = 'กรุณากรอกชื่อวันหยุด';
    if (!v.start_date) err.start_date = 'กรุณาเลือกวันที่เริ่มต้น';
    if (v.end_date && v.start_date && v.end_date < v.start_date) {
      err.end_date = 'วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น';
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

    // payload ที่ส่งให้ BE (BE จะตั้ง type=holiday เองอยู่แล้ว; ใส่ไปก็ไม่เป็นไร)
    const payload = {
      type: 'holiday',
      holiday_type: v.holiday_type, // FE เก็บไว้ใช้กรอง/แสดงผล (ถ้า BE ไม่รองรับจะถูกละไว้)
      name: v.name.trim(),
      start_date: v.start_date,
      end_date: v.end_date || '',
      note: v.note?.trim() || '',
    };

    try {
      if (v.id) {
        // ✅ ใช้เมธอดที่ถูกต้อง
        await CalendarApi.updateHoliday(v.id, payload);
        toast({ title: 'สำเร็จ', message: 'อัปเดตวันหยุดแล้ว', variant: 'success' });
      } else {
        // ✅ ใช้เมธอดที่ถูกต้อง
        await CalendarApi.createHoliday(payload);
        toast({ title: 'สำเร็จ', message: 'เพิ่มวันหยุดแล้ว', variant: 'success' });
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

  /** ===== “อื่นๆ…” เพิ่มประเภทวันหยุด ===== */
  const openAddType = () => { setNewType(''); setShowAddType(true); };
  const addType = () => {
    const name = (newType || '').trim();
    if (!name) { toast({ title: 'ยังไม่ได้กรอก', message: 'โปรดกรอกชื่อประเภท', variant: 'error' }); return; }
    if (types.some((t) => t === name)) { toast({ title: 'ซ้ำ', message: 'มีประเภทนี้อยู่แล้ว', variant: 'error' }); return; }
    const next = [...types, name];
    setTypes(next);
    saveTypes(next);
    setV((s) => ({ ...s, holiday_type: name }));
    setShowAddType(false);
    toast({ title: 'เพิ่มแล้ว', message: `เพิ่มประเภท “${name}”`, variant: 'success' });
  };

  return (
    <>
      <CommonModal
        open={!!open}
        title={v.id ? 'แก้ไขวันหยุด' : 'เพิ่มวันหยุด'}
        onClose={onClose}
        actions={
          <>
            <Button variant="secondary" onClick={onClose}>ยกเลิก</Button>
            <Button onClick={submit}>บันทึก</Button>
          </>
        }
      >
        <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
          {/* ประเภท + อื่นๆ + ชื่อวันหยุด */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12 }}>
            <div>
              <Label>ประเภทวันหยุด</Label>
              <Select name="holiday_type" value={v.holiday_type} onChange={change}>
                <option value="">— เลือก —</option>
                {options.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Select>
              {e.holiday_type && <div style={{ color: 'red' }}>{e.holiday_type}</div>}
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <Button type="button" variant="secondary" onClick={openAddType}>อื่นๆ…</Button>
            </div>

            <div>
              <Label>ชื่อวันหยุด</Label>
              <Input name="name" value={v.name} onChange={change} placeholder="เช่น วันแม่, ปิดเรียนพิเศษ" />
              {e.name && <div style={{ color: 'red' }}>{e.name}</div>}
            </div>
          </div>

          {/* วันที่เริ่ม–สิ้นสุด */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <Label>วันที่เริ่มต้น</Label>
              <Input type="date" name="start_date" value={v.start_date} onChange={change} />
              {e.start_date && <div style={{ color: 'red' }}>{e.start_date}</div>}
            </div>
            <div>
              <Label>วันที่สิ้นสุด (ถ้ามี)</Label>
              <Input type="date" name="end_date" value={v.end_date} onChange={change} />
              {e.end_date && <div style={{ color: 'red' }}>{e.end_date}</div>}
            </div>
          </div>

          <div>
            <Label>หมายเหตุ</Label>
            <Textarea rows={3} name="note" value={v.note} onChange={change} placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)" />
          </div>

          <div style={{ fontSize: 12, color: '#6b7280' }}>
            * วันหยุดที่กำหนดไว้จะไม่ถูกนับรวมกับระบบขาด/ลา/มาสาย
          </div>
        </form>
      </CommonModal>

      {/* Modal เพิ่มประเภทวันหยุด */}
      <CommonModal
        open={showAddType}
        title="เพิ่มประเภทวันหยุด"
        onClose={() => setShowAddType(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowAddType(false)}>ยกเลิก</Button>
            <Button onClick={addType}>เพิ่ม</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 8 }}>
          <Label>ชื่อประเภทใหม่</Label>
          <Input
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            placeholder="เช่น งานโรงเรียน, พิเศษ, กิจกรรมชุมชน"
          />
          <div style={{ fontSize: 12, color: '#6b7280' }}>
            ระบบจะบันทึกประเภทนี้ไว้ให้เลือกในครั้งถัดไปอัตโนมัติ
          </div>
        </div>
      </CommonModal>
    </>
  );
}