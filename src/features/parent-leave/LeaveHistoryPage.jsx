import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { leaveApi } from "../../api/leaveApi";
import { getParentChildren } from "../dashboard/parentApi";
import StatusChip from "../../components/features/leave/StatusChip";

export default function LeaveHistoryPage() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const preChildId = params.get("childId") || "";

  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState(preChildId);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    console.log('🔄 LeaveHistory: กำลังโหลดรายชื่อบุตรหลาน...');
    getParentChildren().then(response => {
      console.log('📦 LeaveHistory: Response จาก getParentChildren:', response);
      const childrenData = response.children || response.data || [];

      console.log('👶 LeaveHistory: ข้อมูลบุตรหลานที่ได้:', childrenData);
      console.log('📊 LeaveHistory: จำนวนบุตรหลาน:', childrenData.length);

      // แสดงรายละเอียดแต่ละคน
      childrenData.forEach((child, index) => {
        console.log(`👦 บุตรหลานคนที่ ${index + 1}:`, {
          id: child.id,
          student_id: child.student_id,
          student_code: child.student_code,
          name: child.name,
          student_name: child.student_name,
          first_name: child.first_name,
          last_name: child.last_name,
          full_object: child
        });
      });

      setChildren(childrenData);
    }).catch(error => {
      console.error('❌ LeaveHistory: ไม่สามารถโหลดข้อมูลบุตรหลานได้:', error);
      setChildren([]);
    });
  }, []);

  useEffect(() => {
    console.log('🔄 LeaveHistory: กำลังโหลดข้อมูลประวัติการลา สำหรับ childId:', childId);
    setLoading(true);

    leaveApi.history(childId)
      .then(data => {
        console.log('✅ LeaveHistory: ได้รับข้อมูลประวัติการลา:', data);
        setRows(data);
      })
      .catch(error => {
        console.error('❌ LeaveHistory: เกิดข้อผิดพลาดในการโหลดข้อมูล:', error);
        setRows([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [childId]);

  const handleCancelRequest = async (leaveId) => {
    try {
      setCancelling(leaveId);
      console.log('🚫 กำลังยกเลิกคำร้องลา:', leaveId);

      await leaveApi.cancel(leaveId);

      // โหลดข้อมูลใหม่หลังจากยกเลิก
      setLoading(true);
      const updatedRows = await leaveApi.history(childId);
      setRows(updatedRows);

      console.log('✅ ยกเลิกคำร้องลาสำเร็จ');
    } catch (error) {
      console.error('❌ เกิดข้อผิดพลาดในการยกเลิกคำร้อง:', error);
      alert('เกิดข้อผิดพลาดในการยกเลิกคำร้อง กรุณาลองใหม่อีกครั้ง');
    } finally {
      setCancelling(null);
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
      padding: '24px',
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
        color: 'white',
        borderRadius: '20px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 10px 25px rgba(236, 72, 153, 0.15)',
        position: 'relative',
        overflow: 'hidden',
        textAlign: 'center',
      }}>
        <div style={{
          position: 'absolute',
          top: -30,
          left: -30,
          width: 120,
          height: 120,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.5,
        }} />
        <div style={{
          position: 'absolute',
          bottom: -20,
          right: -20,
          width: 100,
          height: 100,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.3,
        }} />

        <div style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <div style={{
            width: 80,
            height: 80,
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 36,
            marginBottom: 20,
          }}>
            📋
          </div>
          <h1 style={{
            fontSize: 32,
            fontWeight: 700,
            margin: '0 0 12px 0',
            background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            ประวัติการลา
          </h1>
          <p style={{
            fontSize: 16,
            margin: 0,
            opacity: 0.9,
            lineHeight: 1.5,
          }}>
            ติดตามสถานะคำร้องลาของบุตรหลาน
          </p>
        </div>
      </div>

      {/* Filter Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>🔍</span>
          <h3 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1f2937',
            margin: 0,
          }}>เลือกบุตรหลาน</h3>
        </div>

        <select
          value={childId}
          onChange={e => {
            const selectedValue = e.target.value;
            console.log('🔄 LeaveHistory: เปลี่ยนการเลือกบุตรหลาน:', selectedValue);
            console.log('🔄 LeaveHistory: Event target:', e.target);
            console.log('🔄 LeaveHistory: All children data:', children);

            setChildId(selectedValue);

            // Debug: แสดงข้อมูลเด็กที่เลือก
            const selectedChild = children.find(c => (c.student_id || c.id || c.student_code) === selectedValue);
            console.log('👶 LeaveHistory: Selected child data:', selectedChild);
          }}
          style={{
            width: '100%',
            maxWidth: '400px',
            padding: '12px 16px',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            fontSize: '16px',
            background: 'white',
            transition: 'all 0.2s ease',
            outline: 'none',
            boxSizing: 'border-box',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#ec4899';
            e.target.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e5e7eb';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">— บุตรหลานทั้งหมด —</option>
          {children.map(c => {
            // API ส่งมาเป็น id (เช่น 'S000') แทน student_id
            const childValue = c.id || c.student_id || c.student_code;

            // API มี field name ที่มีข้อมูลชื่อเต็มอยู่แล้ว
            const childName = c.name || c.student_name || c.full_name || 'ไม่ระบุชื่อ';

            console.log('👶 LeaveHistory Child option:', {
              value: childValue,
              name: childName,
              hasName: !!c.name,
              original: c,
              keys: Object.keys(c)
            });

            return (
              <option key={c.id || c.student_id || Math.random()} value={childValue}>
                {childName} ({childValue})
              </option>
            );
          })}
        </select>
      </div>

      {/* Content */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
        minHeight: '400px',
      }}>
        {loading ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '60px 20px',
            textAlign: 'center',
          }}>
            <div style={{
              width: 40,
              height: 40,
              border: '4px solid #e5e7eb',
              borderTop: '4px solid #ec4899',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: 20,
            }} />
            <div style={{
              fontSize: 16,
              color: '#6b7280',
              fontWeight: 500,
            }}>กำลังโหลดข้อมูล...</div>
          </div>
        ) : rows.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '60px 20px',
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: 80,
              marginBottom: 20,
              background: 'linear-gradient(135deg, #f3f4f6, #e5e7eb)',
              width: 120,
              height: 120,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>📭</div>
            <h3 style={{
              fontSize: 20,
              fontWeight: 700,
              color: '#1f2937',
              margin: '0 0 8px 0',
            }}>ยังไม่มีคำร้องลา</h3>
            <p style={{
              fontSize: 16,
              color: '#6b7280',
              margin: '0 0 12px 0',
            }}>
              {childId ?
                `ไม่พบประวัติคำร้องลาสำหรับ ${children.find(c => (c.student_id || c.id) === childId)?.name || childId}` :
                'ประวัติคำร้องลาจะแสดงที่นี่เมื่อมีการส่งคำร้อง'
              }
            </p>
            <div style={{
              fontSize: 14,
              color: '#9ca3af',
              background: '#f9fafb',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
            }}>
              🔍 การกรอง: {childId ? `เด็กคนที่เลือก (${childId})` : 'แสดงทั้งหมด'}
            </div>
          </div>
        ) : (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 24,
            }}>
              <span style={{ fontSize: 20 }}>📝</span>
              <h3 style={{
                fontSize: 18,
                fontWeight: 700,
                color: '#1f2937',
                margin: 0,
              }}>ประวัติคำร้องลา ({rows.length} รายการ)</h3>
            </div>

            <div style={{
              display: 'grid',
              gap: 16,
            }}>
              {rows.map(r => {
                // หาข้อมูลเด็กจาก studentId หรือ childId
                // หาข้อมูลเด็ก - backend ส่ง studentId เป็น number (1=S000, 2=S001, 3=S002)
                const childInfo = children.find(c => {
                  const childId = c.id || c.student_id || c.student_code;
                  const recordId = r.studentId || r.childId;

                  // ถ้า recordId เป็นตัวเลข (1, 2, 3) ให้แปลงเป็น student code
                  if (typeof recordId === 'number') {
                    // Backend: 1=S000, 2=S001, 3=S002
                    const expectedCode = `S${String(recordId - 1).padStart(3, '0')}`;
                    return childId === expectedCode;
                  }

                  // String matching สำหรับกรณีอื่น
                  return childId === recordId || String(childId) === String(recordId);
                });

                console.log('🔍 LeaveHistory: Matching child for record:', {
                  record: r,
                  recordStudentId: r.studentId,
                  recordStudentIdType: typeof r.studentId,
                  recordChildId: r.childId,
                  foundChild: childInfo,
                  foundChildName: childInfo?.name,
                  foundChildId: childInfo?.id,
                  allChildren: children.map((c, index) => ({
                    index: index,
                    name: c.name,
                    id: c.id,
                    student_id: c.student_id
                  })),
                  matchingLogic: typeof r.studentId === 'number' ?
                    `Numeric mapping: ${r.studentId} -> S${String(r.studentId - 1).padStart(3, '0')}` :
                    'Direct string matching',
                  expectedCode: typeof r.studentId === 'number' ? `S${String(r.studentId - 1).padStart(3, '0')}` : 'N/A',
                  matchingResult: childInfo ? `✅ Found: ${childInfo.name} (${childInfo.id})` : '❌ NOT FOUND'
                });

                // สร้างชื่อจาก field name ที่มีข้อมูลจริง
                const childName = childInfo?.name || childInfo?.student_name || childInfo?.full_name || 'ไม่ทราบชื่อ';
                const childCode = childInfo?.id || childInfo?.student_id || childInfo?.student_code || r.studentId || r.childId || 'ไม่ทราบรหัส';

                return (
                  <div
                    key={r.id}
                    style={{
                      background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '20px',
                      transition: 'all 0.2s ease',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: -10,
                      right: -10,
                      width: 60,
                      height: 60,
                      background: 'rgba(59, 130, 246, 0.1)',
                      borderRadius: '50%',
                      opacity: 0.5,
                    }} />

                    {/* Student Info Header */}
                    <div style={{
                      background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      marginBottom: 16,
                      border: '1px solid #93c5fd',
                      position: 'relative',
                      zIndex: 1,
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}>
                        <div style={{
                          width: 32,
                          height: 32,
                          background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 16,
                          color: 'white',
                        }}>👶</div>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: '#1e40af',
                            marginBottom: 2,
                          }}>
                            {childName}
                          </div>
                          <div style={{
                            fontSize: 13,
                            color: '#64748b',
                            fontWeight: 500,
                          }}>
                            รหัสนักเรียน: {childCode}
                          </div>
                        </div>
                        <div style={{
                          fontSize: 12,
                          background: 'rgba(59, 130, 246, 0.1)',
                          color: '#3b82f6',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontWeight: 600,
                        }}>
                          คำร้อง #{r.id}
                        </div>
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: 16,
                      position: 'relative',
                      zIndex: 1,
                    }}>
                      <div>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          marginBottom: 8,
                        }}>
                          <span style={{ fontSize: 18 }}>
                            {r.leaveType === 'ลาป่วย' ? '🏥' : '🏠'}
                          </span>
                          <h4 style={{
                            fontSize: 18,
                            fontWeight: 700,
                            color: '#1f2937',
                            margin: 0,
                          }}>{r.leaveType}</h4>
                        </div>
                        <div style={{
                          fontSize: 16,
                          fontWeight: 600,
                          color: '#374151',
                          marginBottom: 4,
                        }}>
                          📅 {r.dateFrom} {r.dateTo && r.dateTo !== r.dateFrom ? `– ${r.dateTo}` : ""}
                        </div>
                        {r.halfDay && (
                          <div style={{
                            fontSize: 14,
                            color: '#6b7280',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                          }}>
                            <span>⏰</span>
                            <span>ครึ่งวัน: {r.timeFrom || "-"} – {r.timeTo || "-"}</span>
                          </div>
                        )}
                      </div>

                      <div style={{
                        textAlign: 'right',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: 8
                      }}>
                        <StatusChip status={r.status} />
                        {r.status === "รออนุมัติ" && (
                          <button
                            onClick={() => handleCancelRequest(r.id)}
                            disabled={cancelling === r.id}
                            style={{
                            background: cancelling === r.id
                              ? 'linear-gradient(135deg, #9ca3af, #6b7280)'
                              : 'linear-gradient(135deg, #ef4444, #dc2626)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '6px 12px',
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: cancelling === r.id ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                          }}
                          onMouseEnter={(e) => {
                            if (cancelling !== r.id) {
                              e.target.style.transform = 'scale(1.05)';
                              e.target.style.boxShadow = '0 4px 8px rgba(239, 68, 68, 0.3)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (cancelling !== r.id) {
                              e.target.style.transform = 'scale(1)';
                              e.target.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                            }
                          }}
                        >
                          {cancelling === r.id ? (
                            <>
                              <div style={{
                                width: 12,
                                height: 12,
                                border: '2px solid transparent',
                                borderTop: '2px solid white',
                                borderRadius: '50%',
                                animation: 'spin 1s linear infinite'
                              }} />
                              กำลังยกเลิก...
                            </>
                          ) : (
                            <>
                              🚫 ยกเลิก
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {r.note && (
                    <div style={{
                      background: 'white',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      border: '1px solid #e5e7eb',
                      position: 'relative',
                      zIndex: 1,
                    }}>
                      <div style={{
                        fontSize: 12,
                        color: '#6b7280',
                        marginBottom: 4,
                        fontWeight: 500,
                      }}>📝 หมายเหตุ:</div>
                      <div style={{
                        fontSize: 14,
                        color: '#374151',
                        lineHeight: 1.5,
                      }}>{r.note}</div>
                    </div>
                  )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}