// src/features/homeroom/HomeroomAssignPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import Page from '../../components/ui/Page';
import Card from '../../components/ui/Card';
import { Button, Input } from '../../components/ui/Controls';
import CommonModal from '../../components/CommonModal';
import { toast } from '../../hooks/useToast';
import UsageHelp from '../../components/UsageHelp';
import { ROUTES } from '../../app/routes';

import HomeroomApi from './HomeroomApi';
import TeacherApi from '../teachers/TeacherApi';
import HomeroomForm from './HomeroomForm';
import HomeroomTable from './HomeroomTable';
import { GRADE_OPTIONS, POSITIONS_HM } from './homeroomSchema';

const DEBUG = String(import.meta.env.VITE_API_DEBUG || '0') === '1';

export default function HomeroomAssignPage() {
  // เพิ่ม CSS animation สำหรับ loading spinner
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);
  const [rows, setRows] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showHelp, setShowHelp] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const [q, setQ] = useState('');

  // Filter states
  const [gradeFilter, setGradeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [positionFilter, setPositionFilter] = useState('');

  // ---------- utils ----------
  const asArray = (res) =>
    Array.isArray(res) ? res :
    Array.isArray(res?.data) ? res.data :
    Array.isArray(res?.items) ? res.items : [];

  const fullName = (t) =>
    [`${t?.prefix || ''}`.trim(), `${t?.first_name || ''}`.trim(), `${t?.last_name || ''}`.trim()]
      .filter(Boolean)
      .join(' ') || t?.email || t?.phone || '-';

  const buildTeacherMap = (list) => {
    const m = new Map();
    for (const t of list) {
      const key1 = t?.id ?? null;
      const key2 = t?.teacher_id ?? null;
      const key3 = t?.teacher_code ?? t?.code ?? null;
      const val = fullName(t);
      if (key1 != null) m.set(String(key1), val);
      if (key2 != null) m.set(String(key2), val);
      if (key3 != null) m.set(String(key3), val);
    }
    return m;
  };

  // ---------- load ----------
  const load = async () => {
    setLoading(true);
    try {
      const [hRes, tRes] = await Promise.allSettled([
        HomeroomApi.list(),
        TeacherApi.list(),
      ]);

      let homerooms = [];
      if (hRes.status === 'fulfilled') {
        homerooms = asArray(hRes.value);
      } else {
        const e = hRes.reason;
        const st = e?.status ?? 0;
        const msg = e?.payload?.error || e?.message || 'โหลดข้อมูลไม่สำเร็จ';
        if (st === 401) {
          toast({ title: 'เซสชันหมดอายุ', message: 'กรุณาล็อกอินใหม่', variant: 'error' });
          window.location.href = ROUTES.LOGIN;
          return;
        }
        if (st === 403) {
          toast({ title: 'ไม่มีสิทธิ์', message: 'บัญชีนี้ยังเข้าใช้ข้อมูลครูประจำชั้นไม่ได้', variant: 'error' });
        } else {
          toast({ title: `โหลดไม่สำเร็จ (${st})`, message: msg, variant: 'error' });
        }
      }

      let tList = [];
      if (tRes.status === 'fulfilled') {
        tList = asArray(tRes.value);
      } else {
        const e = tRes.reason;
        const st = e?.status ?? 0;
        const msg = e?.payload?.error || e?.message || 'โหลดรายชื่อครูไม่สำเร็จ';
        if (st === 401) {
          toast({ title: 'เซสชันหมดอายุ', message: 'กรุณาล็อกอินใหม่', variant: 'error' });
          window.location.href = ROUTES.LOGIN;
          return;
        }
        if (st === 403) {
          toast({ title: 'ไม่มีสิทธิ์บางส่วน', message: 'ไม่สามารถดึงรายชื่อครูได้ (403) แต่ยังแสดงรายการครูประจำชั้นได้', variant: 'error' });
        } else {
          toast({ title: `โหลดรายชื่อครูไม่สำเร็จ (${st})`, message: msg, variant: 'error' });
        }
      }

      const map = buildTeacherMap(tList);
      const merged = homerooms.map((r) => {
        const key1 = r?.teacher_id != null ? String(r.teacher_id) : null;
        const key2 = r?.teacher_code ?? r?.code ?? null;
        const name =
          (key1 && map.get(key1)) ||
          (key2 && map.get(String(key2))) ||
          '-';
        return { ...r, teacher_name: name };
      });

      setTeachers(tList);
      setRows(merged);
    } catch (err) {
      const st = err?.status ?? 0;
      const msg = err?.payload?.error || err?.message || 'โหลดข้อมูลไม่สำเร็จ';
      toast({ title: `โหลดไม่สำเร็จ (${st})`, message: msg, variant: 'error' });
      if (DEBUG) console.debug('[HomeroomAssignPage] load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // ---------- search and filter ----------
  const filtered = useMemo(() => {
    let result = [...rows]; // สร้าง copy เพื่อป้องกันการแก้ไขตัวเดิม

    if (DEBUG) {
      console.debug('[HomeroomAssignPage] Filter debug:', {
        totalRows: rows.length,
        q: q,
        gradeFilter: gradeFilter,
        statusFilter: statusFilter,
        positionFilter: positionFilter,
        sampleData: rows.slice(0, 2) // แสดงข้อมูลตัวอย่าง 2 รายการ
      });
    }

    // Text search - ค้นหาข้อความทั่วไป
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length > 0) {
      result = result.filter(it => {
        // สร้างข้อความสำหรับค้นหาด้วยการจัดการ null/undefined
        const searchFields = [
          it.academic_year,
          it.education_stage,
          it.grade,
          it.room,
          it.position,
          it.teacher_name,
          it.status,
          it.note
        ];

        const searchText = searchFields
          .map(field => String(field || '').trim())
          .filter(text => text.length > 0)
          .join(' ')
          .toLowerCase();

        // ตรวจสอบว่าทุกคำค้นหาอยู่ในข้อความหรือไม่
        const matches = terms.every(term => {
          return searchText.includes(term.toLowerCase());
        });

        if (DEBUG && matches && terms.length > 0) {
          console.debug('Search match found:', {
            searchTerms: terms,
            matchedText: searchText,
            item: { id: it.id, grade: it.grade, teacher_name: it.teacher_name }
          });
        }

        return matches;
      });
    }

    // Grade filter - กรองตามชั้นเรียน
    if (gradeFilter) {
      const beforeGrade = result.length;
      result = result.filter(it => {
        const match = String(it.grade || '').trim() === gradeFilter;
        return match;
      });
      if (DEBUG) {
        console.debug(`Grade filter "${gradeFilter}": ${beforeGrade} -> ${result.length}`);
      }
    }

    // Status filter - กรองตามสถานะ
    if (statusFilter) {
      const beforeStatus = result.length;
      result = result.filter(it => {
        const match = String(it.status || '').trim() === statusFilter;
        return match;
      });
      if (DEBUG) {
        console.debug(`Status filter "${statusFilter}": ${beforeStatus} -> ${result.length}`);
      }
    }

    // Position filter - กรองตามตำแหน่ง
    if (positionFilter) {
      const beforePosition = result.length;
      result = result.filter(it => {
        const match = String(it.position || '').trim() === positionFilter;
        return match;
      });
      if (DEBUG) {
        console.debug(`Position filter "${positionFilter}": ${beforePosition} -> ${result.length}`);
      }
    }

    if (DEBUG) {
      console.debug('[HomeroomAssignPage] Final filtered result:', {
        originalCount: rows.length,
        filteredCount: result.length,
        appliedFilters: {
          search: terms.join(' '),
          grade: gradeFilter,
          status: statusFilter,
          position: positionFilter
        }
      });
    }

    return result;
  }, [q, rows, gradeFilter, statusFilter, positionFilter]);

  // ---------- CRUD ----------
  const create = async (payload) => {
    try {
      await HomeroomApi.create(payload);
      toast({ title: 'สำเร็จ', message: 'บันทึกสำเร็จ', variant: 'success' });
      setShowCreate(false);
      await load();
    } catch (err) {
      const st = err?.status ?? 0;
      const msg = err?.payload?.error || err?.message || 'บันทึกข้อมูลไม่สำเร็จ';
      if (st === 401) {
        toast({ title: 'เซสชันหมดอายุ', message: 'กรุณาล็อกอินใหม่', variant: 'error' });
        window.location.href = ROUTES.LOGIN;
        return;
      }
      toast({ title: 'ผิดพลาด', message: msg, variant: 'error' });
    }
  };

  const update = async (payload) => {
    try {
      await HomeroomApi.update(editItem.id, payload);
      toast({ title: 'สำเร็จ', message: 'อัปเดตสำเร็จ', variant: 'success' });
      setEditItem(null);
      await load();
    } catch (err) {
      const st = err?.status ?? 0;
      const msg = err?.payload?.error || err?.message || 'บันทึกข้อมูลไม่สำเร็จ';
      if (st === 401) {
        toast({ title: 'เซสชันหมดอายุ', message: 'กรุณาล็อกอินใหม่', variant: 'error' });
        window.location.href = ROUTES.LOGIN;
        return;
      }
      toast({ title: 'ผิดพลาด', message: msg, variant: 'error' });
    }
  };

  const remove = async () => {
    try {
      await HomeroomApi.remove(confirmId);
      toast({ title: 'สำเร็จ', message: 'ลบข้อมูลแล้ว', variant: 'success' });
    } catch (err) {
      const st = err?.status ?? 0;
      const msg = err?.payload?.error || err?.message || 'ลบไม่สำเร็จ';
      if (st === 401) {
        toast({ title: 'เซสชันหมดอายุ', message: 'กรุณาล็อกอินใหม่', variant: 'error' });
        window.location.href = ROUTES.LOGIN;
        return;
      }
      toast({ title: 'ผิดพลาด', message: msg, variant: 'error' });
    }
    setConfirmId(null);
    await load();
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
        padding: '24px',
      }}
    >
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
            borderRadius: '20px',
            padding: '32px',
            marginBottom: '24px',
            boxShadow: '0 10px 25px rgba(30, 64, 175, 0.15)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Decorative circles */}
          <div
            style={{
              position: 'absolute',
              top: '-20px',
              right: '-20px',
              width: '100px',
              height: '100px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '-30px',
              left: '-30px',
              width: '80px',
              height: '80px',
              background: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '50%',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <h1
              style={{
                color: 'white',
                margin: '0',
                fontSize: '28px',
                fontWeight: '700',
              }}
            >
              กำหนดครูประจำชั้น
            </h1>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setShowHelp(v => !v)}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  color: 'white',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  backdropFilter: 'blur(10px)',
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.25)';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                {showHelp ? 'ปิดวิธีการใช้งาน' : 'วิธีการใช้งาน'}
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                style={{
                  background: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  color: '#1e40af',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                }}
              >
                + เพิ่มการกำหนด
              </button>
              <button
                type="button"
                onClick={load}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  color: 'white',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  backdropFilter: 'blur(10px)',
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.25)';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                รีเฟรช
              </button>
            </div>
          </div>
        </div>
        {/* Usage Help Card */}
        {showHelp && (
          <div
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: '24px',
              marginBottom: '24px',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
              border: '1px solid rgba(30, 64, 175, 0.1)',
            }}
          >
            <UsageHelp
              steps={[
                'กด "+ เพิ่มการกำหนด" เพื่อเปิดแบบฟอร์ม',
                'กรอก ปีการศึกษา (พ.ศ.), ระดับ, ชั้น, ห้อง, ตำแหน่ง, สถานะ และเลือกครู',
                'กดบันทึก — ระบบจะกันซ้ำ ปี/ชั้น/ห้อง/ตำแหน่ง ที่ซ้ำกับรายการเดิม',
              ]}
              notes={[
                'ค้นหาได้ด้วย ปี / ระดับ / ชั้น / ห้อง / ครู / ตำแหน่ง / สถานะ',
              ]}
            />
          </div>
        )}

        {/* Enhanced Search & Filter Section */}
        <div style={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          border: '1px solid rgba(30, 64, 175, 0.08)',
          boxShadow: '0 2px 8px rgba(30, 64, 175, 0.05)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <span style={{ fontSize: '20px' }}>🔍</span>
            <h3 style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: '600',
              color: '#1e40af'
            }}>
              ค้นหาและกรองข้อมูลครูประจำชั้น
            </h3>
          </div>

          {/* Search Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            gap: '12px',
            marginBottom: '16px',
            alignItems: 'center'
          }}>
            <div style={{ position: 'relative' }}>
              <Input
                placeholder="พิมพ์ปีการศึกษา ชั้น ห้อง ชื่อครู หรือข้อมูลอื่นๆ เพื่อค้นหา..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                style={{
                  borderRadius: '12px',
                  border: '2px solid rgba(30, 64, 175, 0.1)',
                  padding: '14px 16px 14px 40px',
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  background: 'white'
                }}
              />
              <span style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '16px',
                color: '#6b7280'
              }}>🔍</span>
              {(q || gradeFilter || statusFilter || positionFilter) && (
                <div style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: filtered.length > 0 ? '#059669' : '#dc2626',
                  fontSize: '12px',
                  fontWeight: '600',
                  background: filtered.length > 0 ? 'rgba(5, 150, 105, 0.1)' : 'rgba(220, 38, 38, 0.1)',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: `1px solid ${filtered.length > 0 ? 'rgba(5, 150, 105, 0.2)' : 'rgba(220, 38, 38, 0.2)'}`
                }}>
                  {filtered.length > 0 ? `🎯 ${filtered.length} รายการ` : '❌ ไม่พบข้อมูล'}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {setQ(''); setGradeFilter(''); setStatusFilter(''); setPositionFilter('');}}
              disabled={!q && !gradeFilter && !statusFilter && !positionFilter}
              style={{
                background: (q || gradeFilter || statusFilter || positionFilter) ? 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)' : '#e5e7eb',
                color: (q || gradeFilter || statusFilter || positionFilter) ? 'white' : '#9ca3af',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 20px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: (q || gradeFilter || statusFilter || positionFilter) ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s ease',
                minWidth: '100px'
              }}
            >
              ล้างทั้งหมด
            </button>
          </div>

          {/* Filter Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr auto',
            gap: '12px',
            alignItems: 'center'
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                กรองตามชั้น:
              </label>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  fontSize: '14px',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="">ทุกชั้น</option>
                {Object.values(GRADE_OPTIONS).flat().map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                กรองตามตำแหน่ง:
              </label>
              <select
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  fontSize: '14px',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="">ทุกตำแหน่ง</option>
                {POSITIONS_HM.map(position => (
                  <option key={position} value={position}>{position}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                กรองตามสถานะ:
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  fontSize: '14px',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="">ทุกสถานะ</option>
                <option value="active">ใช้งานอยู่</option>
                <option value="inactive">ไม่ใช้งาน</option>
                <option value="pending">รอการอนุมัติ</option>
              </select>
            </div>

            <div style={{
              fontSize: '12px',
              color: '#6b7280',
              textAlign: 'center',
              padding: '8px',
              marginTop: '16px'
            }}>
              <div>💡 เคล็ดลับ:</div>
              <div>• ค้นหาได้หลายคำ</div>
              <div>• กรองได้หลายเงื่อนไข</div>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div
          style={{
            background: 'white',
            borderRadius: '20px',
            padding: '24px',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
            border: '1px solid rgba(30, 64, 175, 0.1)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 12px 35px rgba(0, 0, 0, 0.12)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.08)';
          }}
        >
          {loading ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px',
              color: '#6b7280'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid #1e40af',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
                <span>กำลังโหลดข้อมูลครูประจำชั้น...</span>
              </div>
            </div>
          ) : filtered.length === 0 && (q || gradeFilter || statusFilter || positionFilter) ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '60px 20px',
              color: '#6b7280',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
              <h3 style={{
                margin: '0 0 8px 0',
                fontSize: '18px',
                fontWeight: '600',
                color: '#374151'
              }}>
                ไม่พบข้อมูลที่ค้นหา
              </h3>
              <p style={{
                margin: '0 0 20px 0',
                fontSize: '14px',
                color: '#6b7280',
                maxWidth: '400px'
              }}>
                ลองปรับเปลี่ยนคำค้นหาหรือเงื่อนไขการกรองข้อมูล หรือล้างตัวกรองเพื่อดูข้อมูลทั้งหมด
              </p>
              <button
                type="button"
                onClick={() => {setQ(''); setGradeFilter(''); setStatusFilter(''); setPositionFilter('');}}
                style={{
                  background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
              >
                🔄 ล้างตัวกรองทั้งหมด
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '60px 20px',
              color: '#6b7280',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
              <h3 style={{
                margin: '0 0 8px 0',
                fontSize: '18px',
                fontWeight: '600',
                color: '#374151'
              }}>
                ยังไม่มีข้อมูลครูประจำชั้น
              </h3>
              <p style={{
                margin: '0 0 20px 0',
                fontSize: '14px',
                color: '#6b7280',
                maxWidth: '400px'
              }}>
                เริ่มต้นโดยการเพิ่มการกำหนดครูประจำชั้นสำหรับห้องเรียนต่างๆ
              </p>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                style={{
                  background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
              >
                + เพิ่มการกำหนดแรก
              </button>
            </div>
          ) : (
            <>
              {(q || gradeFilter || statusFilter || positionFilter) && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '16px',
                  padding: '12px 16px',
                  background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
                  borderRadius: '8px',
                  border: '1px solid rgba(5, 150, 105, 0.2)',
                  fontSize: '14px'
                }}>
                  <span style={{ color: '#059669' }}>🎯</span>
                  <span style={{ color: '#065f46', fontWeight: '500' }}>
                    แสดงผล {filtered.length} รายการ จากทั้งหมด {rows.length} รายการ
                  </span>
                  {q && (
                    <span style={{
                      background: 'rgba(5, 150, 105, 0.1)',
                      color: '#065f46',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      ค้นหา: "{q}"
                    </span>
                  )}
                  {gradeFilter && (
                    <span style={{
                      background: 'rgba(5, 150, 105, 0.1)',
                      color: '#065f46',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      ชั้น: {gradeFilter}
                    </span>
                  )}
                  {positionFilter && (
                    <span style={{
                      background: 'rgba(5, 150, 105, 0.1)',
                      color: '#065f46',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      ตำแหน่ง: {positionFilter}
                    </span>
                  )}
                  {statusFilter && (
                    <span style={{
                      background: 'rgba(5, 150, 105, 0.1)',
                      color: '#065f46',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      สถานะ: {statusFilter}
                    </span>
                  )}
                </div>
              )}
              <HomeroomTable
                data={filtered}
                onView={(r) => setViewItem(r)}
                onEdit={(r) => setEditItem(r)}
                onDelete={(id) => setConfirmId(id)}
              />
            </>
          )}
        </div>
      </div>

      {/* เพิ่ม */}
      <CommonModal
        open={showCreate}
        title="เพิ่มการกำหนดครูประจำชั้น"
        onClose={() => setShowCreate(false)}
        actions={<Button variant="secondary" onClick={() => setShowCreate(false)}>ยกเลิก</Button>}
      >
        <HomeroomForm
          teachers={teachers}
          existing={rows}
          onSubmit={create}
          onCancel={() => setShowCreate(false)}
        />
      </CommonModal>

      {/* แก้ไข */}
      <CommonModal
        open={!!editItem}
        title="แก้ไขการกำหนดครูประจำชั้น"
        onClose={() => setEditItem(null)}
        actions={<Button variant="secondary" onClick={() => setEditItem(null)}>ยกเลิก</Button>}
      >
        {editItem && (
          <HomeroomForm
            initialValue={editItem}
            teachers={teachers}
            existing={rows}
            onSubmit={update}
            onCancel={() => setEditItem(null)}
          />
        )}
      </CommonModal>

      {/* ดู */}
      <CommonModal
        open={!!viewItem}
        title="รายละเอียดการกำหนด"
        onClose={() => setViewItem(null)}
        actions={<Button variant="secondary" onClick={() => setViewItem(null)}>ปิด</Button>}
      >
        {viewItem && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 2fr',
            gap: '12px',
            padding: '8px 0'
          }}>
            <div style={{ fontWeight: '600', color: '#374151' }}>ปีการศึกษา</div>
            <div style={{ color: '#1f2937' }}>{viewItem.academic_year || '-'}</div>
            <div style={{ fontWeight: '600', color: '#374151' }}>ระดับ</div>
            <div style={{ color: '#1f2937' }}>{viewItem.education_stage || '-'}</div>
            <div style={{ fontWeight: '600', color: '#374151' }}>ชั้น</div>
            <div style={{ color: '#1f2937' }}>{viewItem.grade || '-'}</div>
            <div style={{ fontWeight: '600', color: '#374151' }}>ห้อง</div>
            <div style={{ color: '#1f2937' }}>{viewItem.room || '-'}</div>
            <div style={{ fontWeight: '600', color: '#374151' }}>ตำแหน่ง</div>
            <div style={{ color: '#1f2937' }}>{viewItem.position || '-'}</div>
            <div style={{ fontWeight: '600', color: '#374151' }}>ครูประจำชั้น</div>
            <div style={{ color: '#1f2937' }}>{viewItem.teacher_name || '-'}</div>
            <div style={{ fontWeight: '600', color: '#374151' }}>สถานะ</div>
            <div style={{ color: '#1f2937' }}>{viewItem.status || '-'}</div>
            {viewItem.note ? (
              <>
                <div style={{ fontWeight: '600', color: '#374151' }}>หมายเหตุ</div>
                <div style={{ color: '#1f2937' }}>{viewItem.note}</div>
              </>
            ) : null}
          </div>
        )}
      </CommonModal>

      {/* ลบ */}
      <CommonModal
        open={!!confirmId}
        title="ยืนยันลบรายการ?"
        onClose={() => setConfirmId(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmId(null)}>ยกเลิก</Button>
            <Button variant="danger" onClick={remove}>ยืนยัน</Button>
          </>
        }
      >
        ต้องการลบรายการนี้ใช่หรือไม่
      </CommonModal>
    </div>
  );
}