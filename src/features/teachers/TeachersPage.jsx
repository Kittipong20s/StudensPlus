// src/features/teachers/TeachersPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from '../../hooks/useToast';
import { withApiErrorHandling } from '../../utils/apiHelpers';

import TeacherApi from './TeacherApi';
import TeacherTable from './TeacherTable';
import AddTeacherForm from './AddTeacherForm';
import ImportDialog from './ImportDialog';
import UsageHelp from '../../components/UsageHelp';

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingMockData, setUsingMockData] = useState(false);

  const [q, setQ] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // ---- โหลดรายการครู ----
  useEffect(() => {
    let alive = true;
    
    const loadTeachers = async () => {
      setLoading(true);
      
      const result = await withApiErrorHandling(
        () => TeacherApi.list(),
        'TeachersPage.loadTeachers',
        {
          fallback: [],
          showError: true
        }
      );
      
      if (alive) {
        setTeachers(result.data);
        setUsingMockData(result.usingMock || false);
        setLoading(false);
      }
    };
    
    loadTeachers();
    return () => { alive = false; };
  }, []);

  const reload = async () => {
    setLoading(true);
    
    const result = await withApiErrorHandling(
      () => TeacherApi.list(),
      'TeachersPage.reload',
      {
        fallback: [],
        showError: true
      }
    );
    
    setTeachers(result.data);
    setUsingMockData(result.usingMock || false);
    setLoading(false);
  };

  // ---- ค้นหา ----
  const filtered = useMemo(() => {
    const safe = (v) => (v ?? '').toString().toLowerCase();
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return teachers;
    return teachers.filter(t => {
      const hay = [
        t.teacher_code, t.prefix, t.first_name, t.last_name, t.position, t.email, t.phone
      ].map(safe).join(' ');
      return terms.every(term => hay.includes(term));
    });
  }, [q, teachers]);

  // ---- CRUD ----
  const onCreate = async (payload) => {
    await TeacherApi.create(payload);
    toast({ title: 'สำเร็จ', message: 'บันทึกข้อมูลคุณครูเรียบร้อยแล้ว', variant: 'success' });
    setShowForm(false);
    setEditing(null);
    await reload();
  };

  const onUpdate = async (payload) => {
    await TeacherApi.update(editing.id, payload);
    toast({ title: 'สำเร็จ', message: 'อัปเดตข้อมูลคุณครูเรียบร้อยแล้ว', variant: 'success' });
    setShowForm(false);
    setEditing(null);
    await reload();
  };

  const onDelete = async () => {
    try {
      await TeacherApi.remove(confirmId);
      toast({ title: 'สำเร็จ', message: 'ลบข้อมูลแล้ว', variant: 'success' });
      setConfirmId(null);
      await reload();
    } catch (err) {
      const msg = err?.payload?.error || 'ลบไม่สำเร็จ';
      toast({ title: 'ผิดพลาด', message: msg, variant: 'error' });
    }
  };

  const onImported = async (rows) => {
    for (const r of rows) {
      // สร้างทีละรายการ ถ้าบางแถวพังจะข้ามไป
      await TeacherApi.create(r).catch(() => {});
    }
    toast({ title: 'สำเร็จ', message: `นำเข้าแล้ว ${rows.length} รายการ`, variant: 'success' });
    setShowImport(false);
    await reload();
  };

  // ---- ดาวน์โหลดเทมเพลต CSV ----
  const downloadTemplate = () => {
    const header = ['ID','Prefix','FirstName','LastName','Phone','Email','Role'].join(',');
    const sample = [
      'TR202500123,นาย,สมชาย,ใจดี,081-234-5678,somchai.j@example.com,ครูผู้สอน',
      'TR202500124,นางสาว,ศิริมา,ทองดี,089-111-2222,sirima.t@example.com,ครูผู้ช่วย',
    ].join('\n');
    const blob = new Blob([header + '\n' + sample], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'teacher_import_template.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      padding: '24px'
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
        {/* Decorative glassmorphism circles */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '150px',
          height: '150px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          backdropFilter: 'blur(10px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          width: '100px',
          height: '100px',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '50%',
          backdropFilter: 'blur(10px)'
        }} />

        <div style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <h1 style={{
            color: 'white',
            fontSize: '28px',
            fontWeight: '700',
            margin: 0,
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
          }}>รายชื่อคุณครู</h1>

          <div style={{ display:'flex', gap:12, alignItems:'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setShowHelp(s => !s)}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '12px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                backdropFilter: 'blur(10px)'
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
              วิธีการใช้งาน
            </button>
            <button
              type="button"
              onClick={() => { setEditing({}); setShowForm(true); }}
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                color: '#1e40af',
                border: 'none',
                borderRadius: '12px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'white';
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.9)';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
              }}
            >
              + เพิ่มคุณครู
            </button>
            <button
              type="button"
              onClick={() => setShowImport(true)}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '12px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                backdropFilter: 'blur(10px)'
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
              นำเข้า
            </button>
            <button
              type="button"
              onClick={downloadTemplate}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '12px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                backdropFilter: 'blur(10px)'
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
              ดาวน์โหลดเทมเพลต
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '32px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(30, 64, 175, 0.1)',
        maxWidth: '1280px',
        margin: '0 auto'
      }}>
        {usingMockData && (
          <div style={{
            background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
            color: '#92400e',
            padding: '16px',
            borderRadius: '12px',
            marginBottom: '24px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 4px 12px rgba(251, 191, 36, 0.2)',
            border: '1px solid rgba(245, 158, 11, 0.3)'
          }}>
            <span style={{ fontSize: '18px' }}>⚠️</span>
            <span style={{ flex: 1, fontWeight: '500' }}>กำลังแสดงข้อมูลตัวอย่าง เนื่องจากไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้</span>
            <button
              type="button"
              onClick={reload}
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                color: '#d97706',
                border: 'none',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'white';
                e.target.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.9)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              ลองเชื่อมต่อใหม่
            </button>
          </div>
        )}
        
        {/* Enhanced Search Section */}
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
            <span style={{
              fontSize: '20px',
              background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
              borderRadius: '8px',
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>🔍</span>
            <h3 style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: '600',
              color: '#1e40af'
            }}>
              ค้นหาข้อมูลคุณครู
            </h3>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto auto',
            gap: '12px',
            alignItems: 'center'
          }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="พิมพ์ชื่อ นามสกุล รหัส ตำแหน่ง อีเมล หรือเบอร์โทร เพื่อค้นหา..."
                value={q}
                onChange={(e)=>setQ(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px 16px 14px 40px',
                  borderRadius: '12px',
                  border: '2px solid rgba(30, 64, 175, 0.1)',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'all 0.2s ease',
                  background: 'white',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(30, 64, 175, 0.4)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(30, 64, 175, 0.1), 0 4px 12px rgba(0, 0, 0, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(30, 64, 175, 0.1)';
                  e.target.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.05)';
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
            </div>

            {q && (
              <div style={{
                background: 'rgba(30, 64, 175, 0.1)',
                borderRadius: '8px',
                padding: '8px 12px',
                fontSize: '13px',
                color: '#1e40af',
                fontWeight: '500',
                whiteSpace: 'nowrap'
              }}>
                พบ {filtered.length} รายการ
              </div>
            )}

            <button
              type="button"
              onClick={()=>setQ('')}
              disabled={!q}
              style={{
                background: q ? 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)' : '#e5e7eb',
                color: q ? 'white' : '#9ca3af',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 20px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: q ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s ease',
                boxShadow: q ? '0 4px 12px rgba(30, 64, 175, 0.2)' : 'none',
                minWidth: '100px'
              }}
              onMouseEnter={(e) => {
                if (q) {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(30, 64, 175, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (q) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(30, 64, 175, 0.2)';
                }
              }}
            >
              {q ? 'ล้างค้นหา' : 'ค้นหา'}
            </button>
          </div>

          {/* Search Tips */}
          <div style={{
            marginTop: '16px',
            fontSize: '12px',
            color: '#6b7280',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <span>💡 เคล็ดลับ:</span>
            <span>• ค้นหาได้หลายคำ เช่น "นาย สมชาย"</span>
            <span>• ค้นหาด้วยรหัส เช่น "TR2025"</span>
            <span>• ค้นหาด้วยอีเมล เช่น "@gmail.com"</span>
          </div>
        </div>

        {showHelp && (
          <div style={{
            background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            border: '1px solid rgba(30, 64, 175, 0.1)',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '24px',
            boxShadow: '0 4px 12px rgba(30, 64, 175, 0.05)'
          }}>
            <UsageHelp
              steps={[
                'กด "+ เพิ่มคุณครู" เพื่อเปิดฟอร์ม',
                'กรอกข้อมูลให้ครบ ระบบตรวจอีเมล/รหัสซ้ำ และจำนวนหลักรหัสตามที่ตั้งค่าโรงเรียน',
                'ตรวจสอบข้อมูลในหน้าต่างยืนยัน แล้วกด "บันทึก"',
              ]}
              notes={[
                'คุณสามารถนำเข้ารายชื่อครูจากไฟล์ .csv/.xlsx ได้ที่ปุ่ม "นำเข้า"',
                'กดที่หัวตารางเพื่อเรียง หรือค้นหาด้วยหลายคำ (AND) ได้',
              ]}
            />
          </div>
        )}

        <div style={{
          background: 'rgba(30, 64, 175, 0.02)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(30, 64, 175, 0.05)'
        }}>
          {loading ? (
            <div style={{
              padding: 32,
              textAlign: 'center',
              color: '#6b7280',
              fontSize: '16px'
            }}>กำลังโหลดข้อมูล…</div>
          ) : (
            <TeacherTable
              items={filtered}
              onView={(row)=>setPreview(row)}
              onEdit={(row)=>{ setEditing(row); setShowForm(true); }}
              onDelete={(id)=>setConfirmId(id)}
            />
          )}
        </div>
      </div>

      {/* ฟอร์มเพิ่ม/แก้ไข */}
      {showForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '24px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            border: '1px solid rgba(30, 64, 175, 0.1)'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
              padding: '24px',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                color: 'white',
                fontSize: '20px',
                fontWeight: '600',
                margin: 0
              }}>
                {editing?.id ? 'แก้ไขคุณครู' : 'เพิ่มคุณครู'}
              </h2>
              <button
                onClick={()=>{ setShowForm(false); setEditing(null); }}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ padding: '24px' }}>
              <AddTeacherForm
                initialValue={editing?.id ? editing : undefined}
                onSubmit={editing?.id ? onUpdate : onCreate}
                onCancel={()=>{ setShowForm(false); setEditing(null); }}
              />
            </div>
          </div>
        </div>
      )}

      {/* พรีวิว */}
      {preview && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '24px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
            maxWidth: '500px',
            width: '100%',
            border: '1px solid rgba(30, 64, 175, 0.1)'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
              padding: '24px',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                color: 'white',
                fontSize: '20px',
                fontWeight: '600',
                margin: 0
              }}>
                ข้อมูลคุณครู
              </h2>
              <button
                onClick={()=>setPreview(null)}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                }}
              >
                ✕
              </button>
            </div>
            <div style={{
              padding: '24px',
              display: 'grid',
              gridTemplateColumns: '120px 1fr',
              gap: '12px',
              fontSize: '14px'
            }}>
              <div style={{ fontWeight: '600', color: '#374151' }}>รหัส</div>
              <div style={{ color: '#6b7280' }}>{preview.teacher_code || '-'}</div>
              <div style={{ fontWeight: '600', color: '#374151' }}>คำนำหน้า</div>
              <div style={{ color: '#6b7280' }}>{preview.prefix || '-'}</div>
              <div style={{ fontWeight: '600', color: '#374151' }}>ชื่อ</div>
              <div style={{ color: '#6b7280' }}>{preview.first_name || '-'}</div>
              <div style={{ fontWeight: '600', color: '#374151' }}>นามสกุล</div>
              <div style={{ color: '#6b7280' }}>{preview.last_name || '-'}</div>
              <div style={{ fontWeight: '600', color: '#374151' }}>เบอร์โทร</div>
              <div style={{ color: '#6b7280' }}>{preview.phone || '-'}</div>
              <div style={{ fontWeight: '600', color: '#374151' }}>อีเมล</div>
              <div style={{ color: '#6b7280' }}>{preview.email || '-'}</div>
              <div style={{ fontWeight: '600', color: '#374151' }}>ตำแหน่ง</div>
              <div style={{ color: '#6b7280' }}>{preview.position || '-'}</div>
            </div>
          </div>
        </div>
      )}

      {/* ลบ */}
      {confirmId && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '24px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
            maxWidth: '400px',
            width: '100%',
            border: '1px solid rgba(239, 68, 68, 0.1)'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              padding: '24px',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px'
            }}>
              <h2 style={{
                color: 'white',
                fontSize: '20px',
                fontWeight: '600',
                margin: 0
              }}>
                ยืนยันลบข้อมูล?
              </h2>
            </div>
            <div style={{ padding: '24px' }}>
              <p style={{
                margin: '0 0 24px 0',
                color: '#374151',
                fontSize: '16px'
              }}>
                ต้องการลบคุณครูนี้ใช่หรือไม่
              </p>
              <div style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end'
              }}>
                <button
                  onClick={()=>setConfirmId(null)}
                  style={{
                    background: 'rgba(107, 114, 128, 0.1)',
                    color: '#6b7280',
                    border: '1px solid rgba(107, 114, 128, 0.2)',
                    borderRadius: '12px',
                    padding: '10px 20px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'rgba(107, 114, 128, 0.15)';
                    e.target.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(107, 114, 128, 0.1)';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  ยกเลิก
                </button>
                <button
                  onClick={onDelete}
                  style={{
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '10px 20px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(239, 68, 68, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                  }}
                >
                  ลบ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* นำเข้า */}
      {showImport && (
        <ImportDialog
          onClose={()=>setShowImport(false)}
          onImported={onImported}
        />
      )}
    </div>
  );
}