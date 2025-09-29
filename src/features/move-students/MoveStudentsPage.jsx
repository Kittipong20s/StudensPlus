import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Input } from '../../components/ui/Controls';
import CommonModal from '../../components/CommonModal';
import UsageHelp from '../../components/UsageHelp';
import { toast } from '../../hooks/useToast';

import MoveApi from './movestudentsApi';
import MoveSingleForm from './MoveSingleForm';
import MoveBulkForm from './MoveAllForm';
import MoveEditDialog from './MoveEditDialog';
import StudentApi from '../students/StudentApi';

function normalizeRow(row) {
  const count = row.count ?? (row.students?.length || 0);
  const fromDisplay =
    row.fromDisplay || `${row.fromYear || ''}–${row.fromGrade || ''}${row.fromRoom ? ` ${row.fromRoom}` : ''}`.trim();
  const toDisplay =
    row.toDisplay || `${row.toYear || ''}–${row.toGrade || ''}${row.toRoom ? ` ${row.toRoom}` : ''}`.trim();
  return { ...row, count, fromDisplay, toDisplay };
}
// แปลงวันที่เป็นรูปแบบ พ.ศ. แบบไทย
const formatDateThai = (dateStr) => {
  if (!dateStr) return '-';

  // จัดการกรณีที่มี timestamp
  let cleanDateStr = dateStr;
  if (dateStr.includes('T')) {
    cleanDateStr = dateStr.split('T')[0];
  }

  // ตรวจสอบรูปแบบ YYYY-MM-DD
  const match = cleanDateStr.match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match) return dateStr; // ถ้าไม่ใช่รูปแบบวันที่ให้คืนค่าเดิม

  const [year, month, day] = match[1].split('-');
  const thaiYear = parseInt(year) + 543;
  const monthNames = [
    '', 'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  return `${parseInt(day)} ${monthNames[parseInt(month)]} ${thaiYear}`;
};


export default function MoveStudentsPage() {
  // ====== ประวัติ & ตาราง ======
  const [q, setQ] = useState('');              // ค้นหาในประวัติ
  const [history, setHistory] = useState([]);  // ทั้งหมด (จาก API)
  const [loading, setLoading] = useState(false);

  // เลือกหลายแถว + ยืนยันลบหลายแถว
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [confirmBulk, setConfirmBulk] = useState(false);

  // แบ่งหน้า
  const PAGE_SIZE = 10;
  const [page, setPage] = useState(1);

  // ป๊อปอัป: ดูรายละเอียด / แก้ไข / ลบเดี่ยว
  const [preview, setPreview] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  // ป๊อปอัป: ฟอร์มเพิ่มรายการ (รายบุคคล/ทั้งหมด)
  const [openSingle, setOpenSingle] = useState(false);
  const [openBulk, setOpenBulk] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await MoveApi.list();
      setHistory((Array.isArray(list) ? list : []).map(normalizeRow));
      setPage(1);
      setSelectedIds(new Set());
    } catch (error) {
      toast({ title: 'ผิดพลาด', message: error?.payload?.error || 'โหลดประวัติการย้ายไม่สำเร็จ', variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ฟิลเตอร์จากช่องค้นหา
  const filtered = useMemo(() => {
    if (!q.trim()) return history;
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return history.filter(h => {
      const hay = [
        h.moveDate, h.fromDisplay, h.toDisplay, h.note, h.type,
        ...(h.students || []).map(s => `${s.student_id || ''} ${s.first_name || ''} ${s.last_name || ''}`)
      ].join(' ').toLowerCase();
      return terms.every(t => hay.includes(t));
    });
  }, [history, q]);

  // ทำให้ page ไม่เกินจำนวนหน้าจริง
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (page > totalPages) setPage(totalPages);
  }, [filtered.length, page]);

  // slice เฉพาะหน้า
  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  // เรียกเมื่อฟอร์มย้ายสำเร็จ → reload
  const onMoved = async () => { await load(); setOpenSingle(false); setOpenBulk(false); };

  const onUpdate = async (id, patch) => {
    try {
      await MoveApi.update(id, patch);
      toast({ title: 'สำเร็จ', message: 'อัปเดตสำเร็จ', variant: 'success' });
      setEditing(null);
      await load();
    } catch (error) {
      toast({ title: 'ผิดพลาด', message: error?.payload?.error || 'อัปเดตไม่สำเร็จ', variant: 'error' });
    }
  };

  // ลบเดี่ยว
  const onDelete = async () => {
    try {
      await MoveApi.remove(confirmId);
      toast({ title: 'สำเร็จ', message: 'ลบรายการแล้ว', variant: 'success' });
      setConfirmId(null);
      await load();
    } catch (error) {
      toast({ title: 'ลบไม่สำเร็จ', message: error?.payload?.error || 'ลองตรวจเส้นทาง /moves/:id', variant: 'error' });
    }
  };

  // ====== เลือก/ไม่เลือกแถว (หน้านี้) ======
  const isChecked = (id) => selectedIds.has(id);
  const toggleRow = (id, checked) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (checked) next.add(id); else next.delete(id);
      return next;
    });
  };
  const pageAllIds = paged.map(r => r.id);
  const allPageChecked = pageAllIds.length > 0 && pageAllIds.every(id => selectedIds.has(id));
  const toggleAllOnPage = (checked) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (checked) pageAllIds.forEach(id => next.add(id));
      else pageAllIds.forEach(id => next.delete(id));
      return next;
    });
  };

  // ลบหลายแถว
  const bulkDelete = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    try {
      await Promise.allSettled(ids.map(id => MoveApi.remove(id)));
      toast({ title: 'สำเร็จ', message: `ลบ ${ids.length} รายการแล้ว`, variant: 'success' });
      setConfirmBulk(false);
      setSelectedIds(new Set());
      await load();
    } catch (error) {
      toast({ title: 'ลบไม่ครบ', message: error?.payload?.error || error?.message || 'เกิดข้อผิดพลาด', variant: 'error' });
    }
  };

  // ====== เติมรายชื่อนักเรียนตอนกด “ดู” (แก้ dependency warning) ======
  const shouldHydrate = useMemo(() => {
    // ต้องมี id และยังไม่มี students ให้โหลด
    return Boolean(preview?.id) && !(Array.isArray(preview?.students) && preview.students.length > 0);
  }, [preview]);

  useEffect(() => {
    if (!shouldHydrate) return;

    (async () => {
      try {
        if (typeof MoveApi.detail === 'function' && preview?.id) {
          const detail = await MoveApi.detail(preview.id);
          let students = detail?.students || [];

          // ถ้าได้มาเป็นแค่ {id} → เติมชื่อจาก StudentApi
          if (students.length && !students[0]?.first_name) {
            const ids = students.map(s => (typeof s === 'object' ? s.id : s)).filter(Boolean);
            let detailed = [];
            if (typeof StudentApi.getMany === 'function') {
              detailed = await StudentApi.getMany(ids);
            } else {
              detailed = (await Promise.all(ids.map(id => StudentApi.get(id).catch(()=>null)))).filter(Boolean);
            }
            students = detailed;
          }

          setPreview(p => (p && p.id === preview.id ? { ...p, students } : p));
        }
      } catch {
        /* เงียบไว้ */
      }
    })();
  }, [shouldHydrate, preview?.id]); // ✅ ไม่มีคำเตือนเรื่อง preview.students แล้ว

  // ====== UI ======
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)'
    }}>
      {/* Header Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
        borderRadius: '20px',
        margin: '24px',
        marginBottom: '32px',
        padding: '32px',
        boxShadow: '0 10px 25px rgba(30, 64, 175, 0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative elements */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.05)',
          pointerEvents: 'none'
        }} />

        <h1 style={{
          color: 'white',
          fontSize: '28px',
          fontWeight: '700',
          margin: 0,
          marginBottom: '16px',
          textShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          ย้ายนักเรียนระหว่างห้อง
        </h1>

        {/* Action buttons */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center'
        }}>
          {/* ปุ่มเปิดฟอร์ม (ป๊อปอัป) */}
          <button
            onClick={()=>setOpenSingle(true)}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '12px',
              color: 'white',
              padding: '12px 20px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 25px rgba(0,0,0,0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            + ย้ายรายบุคคล
          </button>
          <button
            onClick={()=>setOpenBulk(true)}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '12px',
              color: 'white',
              padding: '12px 20px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 25px rgba(0,0,0,0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            + ย้ายทั้งหมด
          </button>

          {/* ค้นหา/รีเฟรช */}
          <input
            type="text"
            placeholder="ค้นหาในประวัติ (วันที่/เดิม/ใหม่/หมายเหตุ/ชื่อ)"
            value={q}
            onChange={(e)=>{ setQ(e.target.value); setPage(1); }}
            style={{
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '14px',
              width: '320px',
              outline: 'none',
              transition: 'all 0.2s ease'
            }}
            onFocus={(e) => {
              e.target.style.boxShadow = '0 0 0 3px rgba(30, 64, 175, 0.1)';
              e.target.style.borderColor = 'rgba(30, 64, 175, 0.3)';
            }}
            onBlur={(e) => {
              e.target.style.boxShadow = 'none';
              e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)';
            }}
          />
          <button
            onClick={()=>{ setQ(''); setPage(1); }}
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '12px',
              color: 'white',
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.15)';
            }}
          >
            ล้างค้นหา
          </button>
          <button
            onClick={load}
            disabled={loading}
            style={{
              background: loading ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '12px',
              color: loading ? 'rgba(255, 255, 255, 0.6)' : 'white',
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              if (!loading) e.target.style.background = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseLeave={(e) => {
              if (!loading) e.target.style.background = 'rgba(255, 255, 255, 0.15)';
            }}
          >
            {loading ? 'กำลังโหลด…' : 'รีเฟรช'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ padding: '0 24px', paddingBottom: '24px' }}>
        {/* Usage Help Card */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(30, 64, 175, 0.1)'
        }}>
          <h3 style={{
            color: '#1e40af',
            fontSize: '18px',
            fontWeight: '600',
            margin: '0 0 16px 0'
          }}>
            วิธีใช้งาน
          </h3>
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{
              color: '#374151',
              fontSize: '14px',
              fontWeight: '600',
              margin: '0 0 8px 0'
            }}>
              ขั้นตอน:
            </h4>
            <ul style={{
              margin: 0,
              paddingLeft: '20px',
              color: '#6b7280',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              <li>กดปุ่ม "ย้ายรายบุคคล" หรือ "ย้ายทั้งหมด" เพื่อเปิดฟอร์ม (ป๊อปอัป)</li>
              <li>ยืนยันการย้ายแล้ว รายการจะถูกบันทึกใน "ประวัติการย้าย" ด้านล่าง</li>
            </ul>
          </div>
          <div>
            <h4 style={{
              color: '#374151',
              fontSize: '14px',
              fontWeight: '600',
              margin: '0 0 8px 0'
            }}>
              หมายเหตุ:
            </h4>
            <ul style={{
              margin: 0,
              paddingLeft: '20px',
              color: '#6b7280',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              <li>ประวัติจะแบ่งหน้า 10 แถว/หน้า และสามารถติ๊กเลือกลบหลายรายการได้</li>
            </ul>
          </div>
        </div>

      {/* ===== ฟอร์ม (ป๊อปอัป) ===== */}
      <CommonModal open={openSingle} title="ย้ายรายบุคคล" onClose={()=>setOpenSingle(false)}
        actions={<Button variant="secondary" onClick={()=>setOpenSingle(false)}>ปิด</Button>}>
        <div style={{ paddingTop: 4 }}>
          <MoveSingleForm onMoved={onMoved} />
        </div>
      </CommonModal>

      <CommonModal open={openBulk} title="ย้ายทั้งหมด" onClose={()=>setOpenBulk(false)}
        actions={<Button variant="secondary" onClick={()=>setOpenBulk(false)}>ปิด</Button>}>
        <div style={{ paddingTop: 4 }}>
          <MoveBulkForm onMoved={onMoved} />
        </div>
      </CommonModal>

        {/* ===== ตารางประวัติ ===== */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(30, 64, 175, 0.1)',
          transition: 'all 0.2s ease'
        }}>
          {/* แถบเครื่องมือของ "ตาราง" */}
          <div style={{ display:'flex', gap: 12, marginBottom: 20 }}>
            <button
              onClick={()=>setConfirmBulk(true)}
              disabled={selectedIds.size === 0}
              title="ลบรายการที่เลือก"
              style={{
                background: selectedIds.size === 0 ? '#f3f4f6' : 'linear-gradient(135deg, #ef4444, #dc2626)',
                color: selectedIds.size === 0 ? '#9ca3af' : 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: selectedIds.size === 0 ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: selectedIds.size === 0 ? 'none' : '0 2px 8px rgba(239, 68, 68, 0.2)'
              }}
              onMouseEnter={(e) => {
                if (selectedIds.size > 0) {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedIds.size > 0) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 2px 8px rgba(239, 68, 68, 0.2)';
                }
              }}
            >
              ลบที่เลือก ({selectedIds.size})
            </button>
          </div>

          <div style={{
            overflowX: 'auto',
            borderRadius: '12px',
            maxWidth: '100%'
          }}>
            <table style={{
              width: '100%',
              minWidth: '900px',
              borderCollapse: 'collapse',
              backgroundColor: 'white',
              fontSize: '14px',
              tableLayout: 'fixed'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc' }}>
                  <th style={{
                    padding: '12px',
                    textAlign: 'center',
                    fontWeight: '600',
                    color: '#374151',
                    borderBottom: '2px solid #e5e7eb',
                    width: '60px'
                  }}>
                    <input
                      type="checkbox"
                      checked={allPageChecked}
                      onChange={(e)=>toggleAllOnPage(e.target.checked)}
                      disabled={paged.length === 0}
                      aria-label="เลือกทั้งหน้า"
                      style={{
                        width: '16px',
                        height: '16px',
                        accentColor: '#1e40af',
                        cursor: paged.length === 0 ? 'not-allowed' : 'pointer'
                      }}
                    />
                  </th>
                  <th style={{
                    padding: '12px',
                    fontWeight: '600',
                    color: '#374151',
                    borderBottom: '2px solid #e5e7eb',
                    textAlign: 'left',
                    width: '120px'
                  }}>📅 วันที่ย้าย</th>
                  <th style={{
                    padding: '12px',
                    fontWeight: '600',
                    color: '#374151',
                    borderBottom: '2px solid #e5e7eb',
                    textAlign: 'left',
                    width: '140px'
                  }}>📂 ห้องเดิม</th>
                  <th style={{
                    padding: '12px',
                    fontWeight: '600',
                    color: '#374151',
                    borderBottom: '2px solid #e5e7eb',
                    textAlign: 'left',
                    width: '140px'
                  }}>🎯 ห้องใหม่</th>
                  <th style={{
                    padding: '12px',
                    fontWeight: '600',
                    color: '#374151',
                    borderBottom: '2px solid #e5e7eb',
                    textAlign: 'left',
                    width: '250px'
                  }}>👥 รายชื่อนักเรียน</th>
                  <th style={{
                    padding: '12px',
                    fontWeight: '600',
                    color: '#374151',
                    borderBottom: '2px solid #e5e7eb',
                    textAlign: 'center',
                    width: '100px'
                  }}>📊 จำนวน</th>
                  <th style={{
                    padding: '12px',
                    fontWeight: '600',
                    color: '#374151',
                    borderBottom: '2px solid #e5e7eb',
                    textAlign: 'left',
                    width: '200px'
                  }}>📝 หมายเหตุ</th>
                  <th style={{
                    padding: '12px',
                    fontWeight: '600',
                    color: '#374151',
                    borderBottom: '2px solid #e5e7eb',
                    textAlign: 'center',
                    width: '180px'
                  }}>⚙️ การจัดการ</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{
                      textAlign: 'center',
                      padding: '40px 16px',
                      color: '#6b7280',
                      fontSize: '16px',
                      fontWeight: '500'
                    }}>
                      — ยังไม่มีรายการ —
                    </td>
                  </tr>
                ) : paged.map((row, index) => (
                  <tr key={row.id} style={{
                    backgroundColor: index % 2 === 0 ? 'white' : '#f9fafb',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = index % 2 === 0 ? 'white' : '#f9fafb';
                  }}>
                    <td style={{
                      padding: '12px',
                      textAlign: 'center',
                      borderBottom: '1px solid #e5e7eb'
                    }}>
                      <input
                        type="checkbox"
                        checked={isChecked(row.id)}
                        onChange={(e)=>toggleRow(row.id, e.target.checked)}
                        aria-label={`เลือกแถว ${row.id}`}
                        style={{
                          width: '16px',
                          height: '16px',
                          accentColor: '#1e40af',
                          cursor: 'pointer'
                        }}
                      />
                    </td>
                    <td style={{
                      padding: '12px',
                      borderBottom: '1px solid #e5e7eb'
                    }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #e0f2fe, #b3e5fc)',
                        padding: '8px 12px',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: '600',
                        color: '#0277bd',
                        border: '1px solid #03a9f420',
                        textAlign: 'center',
                        minWidth: '120px'
                      }}>
                        📅 {formatDateThai(row.moveDate)}
                      </div>
                    </td>
                    <td style={{
                      padding: '12px',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb'
                    }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #fef3c7, #fed7aa)',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: '500',
                        color: '#92400e',
                        border: '1px solid #f59e0b20'
                      }}>
                        📚 {row.fromDisplay || '-'}
                      </div>
                    </td>
                    <td style={{
                      padding: '12px',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb'
                    }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: '500',
                        color: '#065f46',
                        border: '1px solid #10b98120'
                      }}>
                        🎯 {row.toDisplay || '-'}
                      </div>
                    </td>
                    <td style={{
                      padding: '12px',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb',
                      maxWidth: '250px'
                    }}>
                      {row.students && row.students.length > 0 ? (
                        <div style={{
                          maxHeight: '80px',
                          overflowY: 'auto',
                          fontSize: '13px',
                          lineHeight: '1.4'
                        }}>
                          {row.students.slice(0, 3).map((student, idx) => (
                            <div key={student.id || idx} style={{
                              background: '#f8fafc',
                              padding: '4px 8px',
                              margin: '2px 0',
                              borderRadius: '6px',
                              border: '1px solid #e2e8f0',
                              color: '#475569'
                            }}>
                              👤 {student.student_id ? `[${student.student_id}] ` : ''}
                              {`${student.first_name || ''} ${student.last_name || ''}`.trim() || 'ไม่ระบุชื่อ'}
                            </div>
                          ))}
                          {row.students.length > 3 && (
                            <div style={{
                              textAlign: 'center',
                              color: '#6b7280',
                              fontSize: '12px',
                              fontStyle: 'italic',
                              marginTop: '4px'
                            }}>
                              และอีก {row.students.length - 3} คน...
                            </div>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>
                          ไม่มีข้อมูลนักเรียน
                        </span>
                      )}
                    </td>
                    <td style={{
                      padding: '12px',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb',
                      textAlign: 'center'
                    }}>
                      <div style={{
                        background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#1e40af',
                        border: '1px solid #3b82f620',
                        minWidth: '50px',
                        display: 'inline-block'
                      }}>
                        {row.count || (row.students ? row.students.length : 0)} คน
                      </div>
                    </td>
                    <td style={{
                      padding: '12px',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb',
                      maxWidth: '150px'
                    }}>
                      {row.note ? (
                        <div style={{
                          background: '#fefce8',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#854d0e',
                          border: '1px solid #fbbf2420',
                          maxHeight: '60px',
                          overflowY: 'auto',
                          lineHeight: '1.4'
                        }}>
                          📝 {row.note}
                        </div>
                      ) : (
                        <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>-</span>
                      )}
                    </td>
                    <td style={{
                      padding: '12px',
                      textAlign: 'center',
                      borderBottom: '1px solid #e5e7eb'
                    }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                        <button
                          onClick={()=>setPreview(row)}
                          style={{
                            background: 'linear-gradient(135deg, #1e40af, #1e3a8a)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '6px 12px',
                            fontSize: '12px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-1px)';
                            e.target.style.boxShadow = '0 4px 8px rgba(30, 64, 175, 0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = 'none';
                          }}
                        >
                          ดู
                        </button>
                        <button
                          onClick={()=>setEditing(row)}
                          style={{
                            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '6px 12px',
                            fontSize: '12px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-1px)';
                            e.target.style.boxShadow = '0 4px 8px rgba(245, 158, 11, 0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = 'none';
                          }}
                        >
                          แก้ไข
                        </button>
                        <button
                          onClick={()=>setConfirmId(row.id)}
                          style={{
                            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '6px 12px',
                            fontSize: '12px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-1px)';
                            e.target.style.boxShadow = '0 4px 8px rgba(239, 68, 68, 0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = 'none';
                          }}
                        >
                          ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* แถบแบ่งหน้า */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '20px',
            paddingTop: '20px',
            borderTop: '1px solid #e5e7eb'
          }}>
            <div style={{
              color: '#6b7280',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              แสดง {paged.length ? ((page - 1) * PAGE_SIZE + 1) : 0}
              –{Math.min(page * PAGE_SIZE, filtered.length)} จาก {filtered.length} รายการ
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                onClick={()=>setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                style={{
                  background: page <= 1 ? '#f3f4f6' : 'white',
                  color: page <= 1 ? '#9ca3af' : '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: page <= 1 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (page > 1) {
                    e.target.style.borderColor = '#1e40af';
                    e.target.style.color = '#1e40af';
                  }
                }}
                onMouseLeave={(e) => {
                  if (page > 1) {
                    e.target.style.borderColor = '#d1d5db';
                    e.target.style.color = '#374151';
                  }
                }}
              >
                ก่อนหน้า
              </button>
              <span style={{
                padding: '8px 12px',
                color: '#374151',
                fontSize: '14px',
                fontWeight: '600',
                minWidth: '80px',
                textAlign: 'center'
              }}>
                หน้า {page} / {totalPages}
              </span>
              <button
                onClick={()=>setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                style={{
                  background: page >= totalPages ? '#f3f4f6' : 'white',
                  color: page >= totalPages ? '#9ca3af' : '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (page < totalPages) {
                    e.target.style.borderColor = '#1e40af';
                    e.target.style.color = '#1e40af';
                  }
                }}
                onMouseLeave={(e) => {
                  if (page < totalPages) {
                    e.target.style.borderColor = '#d1d5db';
                    e.target.style.color = '#374151';
                  }
                }}
              >
                ถัดไป
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ดูรายละเอียด */}
      <CommonModal
        open={!!preview}
        title="รายละเอียดการย้าย"
        onClose={()=>setPreview(null)}
        actions={<Button onClick={()=>setPreview(null)}>ปิด</Button>}
      >
        {preview && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:8 }}>
            <div>วันที่ย้าย</div><div>{formatDateThai(preview.moveDate)}</div>
            <div>ประเภท</div><div>{preview.type === 'bulk' ? 'ย้ายทั้งหมด' : 'ย้ายรายบุคคล'}</div>
            <div>เดิม</div><div>{preview.fromDisplay || '-'}</div>
            <div>ใหม่</div><div>{preview.toDisplay || '-'}</div>
            <div>หมายเหตุ</div><div>{preview.note || '-'}</div>

            <div style={{ gridColumn:'1 / -1', marginTop:8 }}>รายการนักเรียน</div>
            <div style={{ gridColumn:'1 / -1' }}>
              {!preview.students || preview.students.length === 0 ? '— ไม่มีข้อมูลนักเรียน —' : (
                <ul style={{ margin:0, paddingLeft:18 }}>
                  {preview.students.map(s => (
                    <li key={s.id || s.student_id}>
                      {s.student_id ? `[${s.student_id}] ` : ''}{`${s.first_name || ''} ${s.last_name || ''}`.trim()}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </CommonModal>

      {/* แก้ไข (ใช้ฟอร์มแบบย้ายทั้งหมดเพื่อปรับแก้ payload ได้) */}
      {editing && (
        <MoveEditDialog
          item={editing}
          onClose={()=>setEditing(null)}
          onSaved={(patch)=>onUpdate(editing.id, patch)}
        />
      )}

      {/* ลบเดี่ยว */}
      <CommonModal
        open={!!confirmId}
        title="ยืนยันลบรายการ?"
        onClose={()=>setConfirmId(null)}
        actions={<>
          <Button variant="secondary" onClick={()=>setConfirmId(null)}>ยกเลิก</Button>
          <Button variant="danger" onClick={onDelete}>ยืนยัน</Button>
        </>}
      >
        ต้องการลบรายการนี้ใช่หรือไม่
      </CommonModal>

      {/* ลบหลายแถว */}
      <CommonModal
        open={confirmBulk}
        title="ยืนยันลบรายการที่เลือก?"
        onClose={()=>setConfirmBulk(false)}
        actions={<>
          <Button variant="secondary" onClick={()=>setConfirmBulk(false)}>ยกเลิก</Button>
          <Button variant="danger" onClick={bulkDelete}>ยืนยันลบ {selectedIds.size} รายการ</Button>
        </>}
      >
        คุณได้เลือก {selectedIds.size} รายการ ต้องการลบทั้งหมดหรือไม่
      </CommonModal>
    </div>
  );
}