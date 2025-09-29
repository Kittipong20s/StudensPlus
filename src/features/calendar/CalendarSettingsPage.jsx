// src/features/calendar/CalendarSettingsPage.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Input } from '../../components/ui/Controls';
import CommonModal from '../../components/CommonModal';
import UsageHelp from '../../components/UsageHelp';
import { toast } from '../../hooks/useToast';

import CalendarApi from './CalendarApi';
import CalendarList from './CalendarList';
import NormalDayForm from './NormalDayForm';
import HolidayForm from './HolidayForm';
import EventForm from './EventForm';

export default function CalendarSettingsPage() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);

  const [showNormal, setShowNormal] = useState(false);
  const [showHoliday, setShowHoliday] = useState(false);
  const [showEvent, setShowEvent] = useState(false);

  const [viewItem, setViewItem] = useState(null);
  const [editor, setEditor] = useState(null);
  const [confirm, setConfirm] = useState(null); // {id, type}

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await CalendarApi.list();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast({ title: 'ผิดพลาด', message: 'โหลดรายการปฏิทินไม่สำเร็จ', variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    if (!q.trim()) return items;
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((it) => {
      const hay = [
        it.type, it.title, it.name, it.semester, it.academic_year, it.note,
        it.open_date, it.close_date, it.date, it.category, it.start_time, it.end_time,
      ].join(' ').toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [items, q]);

  const afterSaved = async () => {
    setShowNormal(false);
    setShowHoliday(false);
    setShowEvent(false);
    setEditor(null);
    await load();
  };

  const onDelete = async () => {
    if (!confirm?.id) return;
    try {
      await CalendarApi.remove(confirm.id, confirm.type);
      toast({ title: 'สำเร็จ', message: 'ลบรายการแล้ว', variant: 'success' });
      setConfirm(null);
      await load();
    } catch (err) {
      console.error(err);
      const msg = err?.payload?.error || `ลบไม่สำเร็จ (${err?.status || 'net'})`;
      toast({ title: 'ผิดพลาด', message: msg, variant: 'error' });
    }
  };

  // ปลอดภัยต่อ CalendarList ที่ส่งมาได้ทั้ง id หรือ object
  const handleAskDelete = (arg) => {
    if (arg && typeof arg === 'object') {
      setConfirm({ id: arg.id, type: arg.type });
      return;
    }
    const found = items.find((x) => String(x.id) === String(arg));
    setConfirm({ id: arg, type: found?.type });
  };

  const renderViewDetail = (it) => {
    if (!it) return null;
    const rows = [];
    if (it.type === 'normal') {
      rows.push(['ประเภท', 'วันปกติ']);
      rows.push(['ภาคการศึกษา', it.semester || '-']);
      rows.push(['ปีการศึกษา', it.academic_year || '-']);
      rows.push(['วันเปิดภาคเรียน', it.open_date || '-']);
      rows.push(['วันปิดภาคเรียน', it.close_date || '-']);
      rows.push(['เวลาเข้าเรียน', it.time_in || '--:--']);
      rows.push(['เวลาเลิกเรียน', it.time_out || '--:--']);
      rows.push(['หมายเหตุ', it.note || '-']);
    } else if (it.type === 'holiday') {
      rows.push(['ประเภท', 'วันหยุด']);
      rows.push(['ชื่อวันหยุด', it.name || '-']);
      rows.push(['วันที่เริ่มต้น', it.start_date || it.open_date || '-']);
      rows.push(['วันที่สิ้นสุด', it.end_date || it.close_date || '(วันเดียว)']);
      rows.push(['หมายเหตุ', it.note || '-']);
    } else if (it.type === 'event') {
      rows.push(['ประเภท', 'กิจกรรมพิเศษ']);
      rows.push(['ชื่อกิจกรรม', it.title || '-']);
      rows.push(['หมวดกิจกรรม', it.category || '-']);
      rows.push(['วันที่จัดกิจกรรม', it.date || '-']);
      rows.push(['เวลาเริ่ม', it.start_time || '--:--']);
      rows.push(['เวลาเลิก', it.end_time || '--:--']);
      rows.push(['หมายเหตุ', it.note || '-']);
    }
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8 }}>
        {rows.map(([k, v], idx) => (
          <React.Fragment key={idx}>
            <div>{k}</div><div>{v}</div>
          </React.Fragment>
        ))}
      </div>
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      padding: '20px'
    }}>
      {/* Header Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
        borderRadius: '20px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 10px 25px rgba(30, 64, 175, 0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glassmorphism decorative elements */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          width: '100px',
          height: '100px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(8px)'
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{
                margin: '0 0 8px 0',
                color: 'white',
                fontSize: '28px',
                fontWeight: '700'
              }}>
                📅 กำหนดปฏิทินการศึกษา
              </h1>
              <p style={{
                margin: 0,
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: '16px'
              }}>
                จัดการปฏิทินการศึกษา วันหยุด และกิจกรรมต่าง ๆ
              </p>
            </div>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center'
            }}>
              <div style={{ position: 'relative' }}>
                <Input
                  placeholder="ค้นหาปฏิทิน: ประเภท ชื่อ ภาคการศึกษา วันเวลา หมายเหตุ..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  style={{
                    width: '400px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    background: 'rgba(255, 255, 255, 0.15)',
                    backdropFilter: 'blur(10px)',
                    color: 'white',
                    padding: '12px 16px 12px 45px',
                    fontSize: '14px',
                    transition: 'all 0.2s ease'
                  }}
                  onFocus={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                    e.target.style.border = '1px solid rgba(255, 255, 255, 0.5)';
                  }}
                  onBlur={(e) => {
                    e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                    e.target.style.border = '1px solid rgba(255, 255, 255, 0.3)';
                  }}
                />
                <span style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '16px',
                  color: 'rgba(255, 255, 255, 0.7)'
                }}>🔍</span>
                {q && (
                  <div style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: '500',
                    background: 'rgba(255, 255, 255, 0.2)',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    backdropFilter: 'blur(5px)'
                  }}>
                    {filtered.length} ผลลัพธ์
                  </div>
                )}
              </div>
              <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap'
              }}>
                <Button
                  variant="secondary"
                  onClick={() => setQ('')}
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    borderRadius: '12px'
                  }}
                >
                  ล้างค้นหา
                </Button>
                <Button
                  variant="secondary"
                  onClick={load}
                  disabled={loading}
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    borderRadius: '12px'
                  }}
                >
                  {loading ? 'กำลังโหลด…' : 'รีเฟรช'}
                </Button>
                <Button
                  onClick={() => setShowNormal(true)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    borderRadius: '12px',
                    fontWeight: '600'
                  }}
                >
                  กำหนดเวลาภาคการศึกษา
                </Button>
                <Button
                  onClick={() => setShowHoliday(true)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    borderRadius: '12px',
                    fontWeight: '600'
                  }}
                >
                  เพิ่มวันหยุด
                </Button>
                <Button
                  onClick={() => setShowEvent(true)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    borderRadius: '12px',
                    fontWeight: '600'
                  }}
                >
                  เพิ่มกิจกรรม
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Usage Help Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(30, 64, 175, 0.1)',
        transition: 'all 0.2s ease'
      }}>
        <UsageHelp
          steps={[
            'คลิกปุ่มด้านบนเพื่อเพิ่ม "ภาคการศึกษา / วันหยุด / กิจกรรม"',
            'ใช้แถบค้นหาเพื่อกรองรายการตามคำที่ต้องการ',
            'คลิกไอคอนดู/แก้ไข/ลบในรายการ (ถ้ามี) เพื่อจัดการ',
          ]}
          notes={[
            'ฝั่ง API ใช้เส้นทาง: /calendar/normals | /calendar/holidays | /calendar/events',
            'บันทึกสำเร็จแล้วระบบจะรีโหลดรายการให้อัตโนมัติ',
          ]}
        />
      </div>

      {/* Calendar List Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(30, 64, 175, 0.1)',
        transition: 'all 0.2s ease'
      }}>

        <div style={{
          background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid rgba(148, 163, 184, 0.2)'
        }}>
          <CalendarList
            items={filtered}
            onView={(it) => setViewItem(it)}
            onEdit={(it) => setEditor(it)}
            onDelete={handleAskDelete} // ✅ รับได้ทั้ง it หรือ id
          />
        </div>
      </div>

      {/* เพิ่มใหม่ */}
      <NormalDayForm open={showNormal} onClose={() => setShowNormal(false)} onAdded={afterSaved} />
      <HolidayForm  open={showHoliday} onClose={() => setShowHoliday(false)} onAdded={afterSaved} />
      <EventForm    open={showEvent}  onClose={() => setShowEvent(false)}  onAdded={afterSaved} />

      {/* แก้ไข */}
      {editor?.type === 'normal'  && <NormalDayForm open initialValue={editor} onClose={() => setEditor(null)} onAdded={afterSaved} />}
      {editor?.type === 'holiday' && <HolidayForm  open initialValue={editor} onClose={() => setEditor(null)} onAdded={afterSaved} />}
      {editor?.type === 'event'   && <EventForm    open initialValue={editor} onClose={() => setEditor(null)} onAdded={afterSaved} />}

      {/* ยืนยันลบ */}
      <CommonModal
        open={!!confirm}
        title="ยืนยันลบรายการ?"
        onClose={() => setConfirm(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)}>ยกเลิก</Button>
            <Button variant="danger" onClick={onDelete}>ยืนยัน</Button>
          </>
        }
      >
        ต้องการลบรายการนี้ใช่หรือไม่
      </CommonModal>

      {/* ดูรายละเอียด */}
      <CommonModal
        open={!!viewItem}
        title="รายละเอียด"
        onClose={() => setViewItem(null)}
        actions={<Button variant="secondary" onClick={() => setViewItem(null)}>ปิด</Button>}
      >
        {renderViewDetail(viewItem)}
      </CommonModal>
    </div>
  );
}