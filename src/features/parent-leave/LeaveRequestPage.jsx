import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getParentChildren } from '../dashboard/parentApi';
import { leaveApi } from "../../api/leaveApi";
import TextField from "../../components/forms/TextField";
import DatePicker from "../../components/forms/DatePicker";
import TimePicker from "../../components/forms/TimePicker";
import { toast } from "../../hooks/useToast";

export default function LeaveRequestPage() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const preChildId = params.get("childId") || "";

  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    childId: preChildId,
    leaveType: "ลากิจ",
    dateFrom: "",
    dateTo: "",
    halfDay: false,
    timeFrom: "",
    timeTo: "",
    note: "",
  });

  const [attachments, setAttachments] = useState([]);

  useEffect(() => {
    const loadChildren = async () => {
      try {
        const response = await getParentChildren();
        const childrenArray = response.data || response.children || [];
        console.log('📋 LeaveRequestPage: Loaded children:', childrenArray);
        console.log('📋 LeaveRequestPage: Children data structure:', childrenArray.length > 0 ? childrenArray[0] : 'No children');
        setChildren(childrenArray);
      } catch (error) {
        console.error('❌ LeaveRequestPage: Failed to load children:', error);
        setChildren([]);
      } finally {
        setLoading(false);
      }
    };

    loadChildren();
  }, []);

  useEffect(() => {
    // ถ้ามีพารามิเตอร์ childId เข้ามาให้ตั้งค่าอัตโนมัติ
    if (preChildId) setForm(f => ({ ...f, childId: preChildId }));
  }, [preChildId]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  // ฟังก์ชันจัดการไฟล์แนบ
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      const isValid = file.type === 'application/pdf' || file.type.startsWith('image/');
      const isSizeValid = file.size <= 10 * 1024 * 1024; // 10MB
      return isValid && isSizeValid;
    });

    if (validFiles.length !== files.length) {
      toast({
        message: "กรุณาเลือกไฟล์ PDF หรือรูปภาพเท่านั้น และขนาดไม่เกิน 10MB",
        variant: "error"
      });
    }

    const newAttachments = validFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    }));

    setAttachments(prev => [...prev, ...newAttachments]);
    e.target.value = ''; // รีเซ็ต input
  };

  const removeAttachment = (id) => {
    setAttachments(prev => {
      const updated = prev.filter(att => att.id !== id);
      // ลบ preview URL ที่ไม่ใช้แล้ว
      const removed = prev.find(att => att.id === id);
      if (removed && removed.preview) {
        URL.revokeObjectURL(removed.preview);
      }
      return updated;
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (!form.childId) throw new Error("กรุณาเลือกบุตรหลาน");

      // สร้าง FormData สำหรับส่งไฟล์
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        formData.append(key, form[key]);
      });

      // เพิ่มไฟล์แนบ
      attachments.forEach((attachment, index) => {
        formData.append(`attachments[${index}]`, attachment.file);
      });

      await leaveApi.create(formData);
      toast({ message: "ส่งคำร้องลาเรียบร้อย", variant: "success" });
      setForm((f) => ({ ...f, dateFrom: "", dateTo: "", note: "", timeFrom: "", timeTo: "", halfDay: false }));

      // ลบไฟล์แนบและ preview URLs
      attachments.forEach(att => {
        if (att.preview) URL.revokeObjectURL(att.preview);
      });
      setAttachments([]);
    } catch (err) {
      toast({ message: err.message || "ส่งคำร้องไม่สำเร็จ", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}>
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '40px',
          textAlign: 'center',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(5, 150, 105, 0.1)',
        }}>
          <div style={{
            width: 40,
            height: 40,
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #ec4899',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px auto',
          }} />
          <div style={{
            fontSize: 16,
            color: '#6b7280',
            fontWeight: 500,
          }}>กำลังโหลดข้อมูลบุตรหลาน...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
      padding: '24px',
    }}>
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
            📝
          </div>
          <h1 style={{
            fontSize: 32,
            fontWeight: 700,
            margin: '0 0 12px 0',
            background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            ส่งคำร้องลา
          </h1>
          <p style={{
            fontSize: 16,
            margin: 0,
            opacity: 0.9,
            lineHeight: 1.5,
          }}>
            กรอกรายละเอียดการลาของบุตรหลาน
          </p>
        </div>
      </div>

      {/* Form Container */}
      <form onSubmit={submit}>
        {/* Child Selection */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(5, 150, 105, 0.1)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Decorative Background */}
          <div style={{
            position: 'absolute',
            top: -20,
            right: -20,
            width: 100,
            height: 100,
            background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(219, 39, 119, 0.05))',
            borderRadius: '50%',
            zIndex: 0,
          }} />

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 20,
            position: 'relative',
            zIndex: 1,
          }}>
            <div style={{
              width: 40,
              height: 40,
              background: 'linear-gradient(135deg, #ec4899, #db2777)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
            }}>👨‍👩‍👧‍👦</div>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: 0,
            }}>ข้อมูลบุตรหลาน</h3>
            {children.length > 0 && (
              <span style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: 12,
                fontWeight: 600,
                marginLeft: 'auto',
              }}>
                {children.length} คน
              </span>
            )}
          </div>

          <div style={{ position: 'relative', zIndex: 1 }}>
            <label style={{
              display: 'block',
              fontSize: 14,
              fontWeight: 600,
              color: '#374151',
              marginBottom: 12,
            }}>เลือกบุตรหลาน *</label>

            {children.length === 0 ? (
              <div style={{
                background: '#f9fafb',
                border: '2px dashed #d1d5db',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center',
                color: '#6b7280',
              }}>
                <span style={{ fontSize: 24, marginBottom: 8, display: 'block' }}>👶</span>
                ไม่พบข้อมูลบุตรหลาน
              </div>
            ) : (
              <select
                name="childId"
                value={form.childId}
                onChange={(e) => {
                  onChange(e);
                  // Auto-fill student info if needed
                  const selectedChild = children.find(c => (c.student_id || c.id) === e.target.value);
                  if (selectedChild) {
                    console.log('📋 Selected child:', selectedChild);
                  }
                }}
                required
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '16px',
                  background: 'white',
                  transition: 'all 0.2s ease',
                  outline: 'none',
                  boxSizing: 'border-box',
                  appearance: 'none',
                  backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6,9 12,15 18,9\'%3e%3c/polyline%3e%3c/svg%3e")',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 12px center',
                  backgroundSize: '20px',
                  paddingRight: '40px',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#ec4899';
                  e.target.style.boxShadow = '0 0 0 3px rgba(236, 72, 153, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              >
                <option value="">— เลือกบุตรหลาน —</option>
                {children.map((c) => {
                  // API ส่งมาเป็น id และมี field name ที่มีข้อมูลชื่อเต็มอยู่แล้ว
                  const childName = c.name || c.student_name || c.full_name || 'ไม่ระบุชื่อ';
                  const childGrade = c.grade || c.class_level || c.classroom || '';
                  const childId = c.id || c.student_id || c.student_code;

                  console.log('👶 LeaveRequest Child option:', {
                    value: childId,
                    name: childName,
                    hasName: !!c.name,
                    allFields: Object.keys(c),
                    original: c,
                    // Check for database ID fields
                    possibleIds: {
                      id: c.id,
                      student_id: c.student_id,
                      studentId: c.studentId,
                      database_id: c.database_id,
                      ID: c.ID,
                      pk: c.pk,
                      uid: c.uid
                    }
                  });

                  return (
                    <option key={c.id || c.student_id || Math.random()} value={childId}>
                      {childName} {childGrade ? `(ชั้น ${childGrade})` : ''} - รหัส {childId}
                    </option>
                  );
                })}
              </select>
            )}

            {/* Selected Child Info */}
            {form.childId && (
              <div style={{
                marginTop: 12,
                background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
                border: '1px solid #bbf7d0',
                borderRadius: '12px',
                padding: '12px 16px',
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 14,
                  color: '#059669',
                  fontWeight: 500,
                }}>
                  <span>✅</span>
                  <span>เลือกแล้ว: {(() => {
                    const selectedChild = children.find(c => (c.id || c.student_id) === form.childId);
                    if (!selectedChild) return form.childId;

                    // ใช้ field name ที่มีข้อมูลจริง
                    return selectedChild.name || selectedChild.student_name || selectedChild.full_name || form.childId;
                  })()}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Leave Details */}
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
            <span style={{ fontSize: 24 }}>📅</span>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: 0,
            }}>รายละเอียดการลา</h3>
          </div>

          {/* Leave Type */}
          <div style={{ marginBottom: 20 }}>
            <label style={{
              display: 'block',
              fontSize: 14,
              fontWeight: 600,
              color: '#374151',
              marginBottom: 12,
            }}>ประเภทการลา *</label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 12,
            }}>
              {['ลากิจ', 'ลาป่วย'].map(type => (
                <label key={type} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  border: form.leaveType === type ? '2px solid #ec4899' : '2px solid #e5e7eb',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  background: form.leaveType === type ? '#f0fdf4' : 'white',
                }}>
                  <input 
                    type="radio" 
                    name="leaveType" 
                    value={type}
                    checked={form.leaveType === type}
                    onChange={onChange}
                    style={{ display: 'none' }}
                  />
                  <div style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: '2px solid',
                    borderColor: form.leaveType === type ? '#ec4899' : '#e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: form.leaveType === type ? '#ec4899' : 'white',
                  }}>
                    {form.leaveType === type && (
                      <div style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: 'white',
                      }} />
                    )}
                  </div>
                  <span style={{
                    fontSize: 16,
                    fontWeight: 500,
                    color: form.leaveType === type ? '#ec4899' : '#374151',
                  }}>
                    {type === 'ลากิจ' ? '🏠 ลากิจ' : '🏥 ลาป่วย'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
            marginBottom: 20,
          }}>
            <div>
              <DatePicker 
                label="วันที่เริ่ม *" 
                name="dateFrom" 
                value={form.dateFrom} 
                onChange={onChange}
                required
              />
            </div>
            <div>
              <DatePicker 
                label="วันที่สิ้นสุด *" 
                name="dateTo" 
                value={form.dateTo} 
                onChange={onChange}
                required
              />
            </div>
          </div>

          {/* Half Day */}
          <div style={{ marginBottom: 20 }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              cursor: 'pointer',
              padding: '12px 16px',
              borderRadius: '12px',
              border: '2px solid #e5e7eb',
              background: form.halfDay ? '#f0fdf4' : 'white',
              transition: 'all 0.2s ease',
            }}>
              <input 
                type="checkbox" 
                name="halfDay" 
                checked={form.halfDay} 
                onChange={onChange}
                style={{ display: 'none' }}
              />
              <div style={{
                width: 20,
                height: 20,
                borderRadius: '4px',
                border: '2px solid',
                borderColor: form.halfDay ? '#ec4899' : '#e5e7eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: form.halfDay ? '#ec4899' : 'white',
              }}>
                {form.halfDay && (
                  <span style={{ color: 'white', fontSize: 12, fontWeight: 600 }}>✓</span>
                )}
              </div>
              <span style={{
                fontSize: 16,
                fontWeight: 500,
                color: form.halfDay ? '#ec4899' : '#374151',
              }}>⏰ ลาครึ่งวัน</span>
            </label>
          </div>

          {/* Time Range - Show only when halfDay is true */}
          {form.halfDay && (
            <div style={{
              background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
              borderRadius: '12px',
              padding: '16px',
              border: '1px solid #bbf7d0',
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: 16,
              }}>
                <div>
                  <TimePicker 
                    label="เวลาเริ่ม" 
                    name="timeFrom" 
                    value={form.timeFrom} 
                    onChange={onChange}
                  />
                </div>
                <div>
                  <TimePicker 
                    label="เวลาสิ้นสุด" 
                    name="timeTo" 
                    value={form.timeTo} 
                    onChange={onChange}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Additional Notes */}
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
            <span style={{ fontSize: 24 }}>📋</span>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: 0,
            }}>หมายเหตุเพิ่มเติม</h3>
          </div>

          <div>
            <TextField 
              label="เหตุผลการลา / หมายเหตุ" 
              name="note" 
              value={form.note} 
              onChange={onChange}
              placeholder="ระบุเหตุผลหรือรายละเอียดเพิ่มเติม..."
              multiline
              rows={4}
            />
          </div>
        </div>

        {/* File Attachments */}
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
            <span style={{ fontSize: 24 }}>📎</span>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: 0,
            }}>ไฟล์แนบ</h3>
            <span style={{
              background: 'linear-gradient(135deg, #ec4899, #db2777)',
              color: 'white',
              padding: '4px 8px',
              borderRadius: '12px',
              fontSize: 12,
              fontWeight: 600,
              marginLeft: 'auto',
            }}>
              {attachments.length} ไฟล์
            </span>
          </div>

          {/* File Upload Area */}
          <div style={{
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
            border: '2px dashed #d1d5db',
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'center',
            marginBottom: attachments.length > 0 ? 20 : 0,
            transition: 'all 0.2s ease',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileUpload}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'pointer',
                zIndex: 2,
              }}
            />
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              color: '#6b7280',
            }}>
              <div style={{
                width: 48,
                height: 48,
                background: 'linear-gradient(135deg, #ec4899, #db2777)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
              }}>📁</div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
                  คลิกเพื่อเลือกไฟล์ หรือลากไฟล์มาวางที่นี่
                </div>
                <div style={{ fontSize: 14, color: '#9ca3af' }}>
                  รองรับไฟล์ PDF และรูปภาพ (JPG, PNG) ขนาดไม่เกิน 10MB
                </div>
              </div>
            </div>
          </div>

          {/* File List */}
          {attachments.length > 0 && (
            <div style={{
              display: 'grid',
              gap: 12,
            }}>
              {attachments.map((attachment) => (
                <div key={attachment.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  transition: 'all 0.2s ease',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                    {/* File Icon/Preview */}
                    <div style={{
                      width: 40,
                      height: 40,
                      borderRadius: '8px',
                      background: attachment.preview ? `url(${attachment.preview})` : 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: 16,
                      fontWeight: 600,
                    }}>
                      {!attachment.preview && (
                        attachment.type === 'application/pdf' ? '📄' : '🖼️'
                      )}
                    </div>

                    {/* File Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#1f2937',
                        marginBottom: 4,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {attachment.name}
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: '#6b7280',
                        display: 'flex',
                        gap: 8,
                      }}>
                        <span>{attachment.type === 'application/pdf' ? 'PDF' : 'รูปภาพ'}</span>
                        <span>•</span>
                        <span>{formatFileSize(attachment.size)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => removeAttachment(attachment.id)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      border: 'none',
                      background: '#fee2e2',
                      color: '#dc2626',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14,
                      fontWeight: 600,
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = '#fecaca';
                      e.target.style.transform = 'scale(1.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = '#fee2e2';
                      e.target.style.transform = 'scale(1)';
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* File Upload Tips */}
          <div style={{
            background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
            borderRadius: '8px',
            padding: '12px 16px',
            marginTop: 16,
            border: '1px solid #f59e0b',
          }}>
            <div style={{
              fontSize: 12,
              color: '#92400e',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span>💡</span>
              <div>
                <strong>คำแนะนำ:</strong> สำหรับการลาป่วยควรแนบใบรับรองแพทย์
                สำหรับการลากิจอาจแนบเอกสารประกอบ (ถ้ามี)
              </div>
            </div>
          </div>
        </div>

        {/* Form Summary & Submit */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(5, 150, 105, 0.1)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Progress Indicator */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: '#f3f4f6',
          }}>
            <div style={{
              height: '100%',
              background: 'linear-gradient(135deg, #ec4899, #db2777)',
              width: `${(form.childId ? 33 : 0) + (form.dateFrom ? 33 : 0) + (form.dateTo ? 34 : 0)}%`,
              transition: 'width 0.3s ease',
            }} />
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 20,
            paddingTop: 8,
          }}>
            <span style={{ fontSize: 24 }}>📋</span>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#1f2937',
              margin: 0,
            }}>สรุปคำร้องลา</h3>
          </div>

          {/* Form Summary */}
          <div style={{
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: 20,
            border: '1px solid #e2e8f0',
          }}>
            <div style={{
              display: 'grid',
              gap: 12,
              fontSize: 14,
              color: '#374151',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>👨‍👩‍👧‍👦 บุตรหลาน:</span>
                <span style={{ fontWeight: 500, color: form.childId ? '#059669' : '#9ca3af' }}>
                  {form.childId ? (children.find(c => (c.student_id || c.id) === form.childId)?.name || form.childId) : 'ยังไม่เลือก'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>📅 ประเภทการลา:</span>
                <span style={{ fontWeight: 500, color: '#ec4899' }}>
                  {form.leaveType === 'ลากิจ' ? '🏠 ลากิจ' : '🏥 ลาป่วย'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>📅 วันที่ลา:</span>
                <span style={{ fontWeight: 500, color: form.dateFrom && form.dateTo ? '#059669' : '#9ca3af' }}>
                  {form.dateFrom && form.dateTo ?
                    (form.dateFrom === form.dateTo ? form.dateFrom : `${form.dateFrom} ถึง ${form.dateTo}`) :
                    'ยังไม่เลือก'
                  }
                </span>
              </div>
              {form.halfDay && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>⏰ เวลา:</span>
                  <span style={{ fontWeight: 500, color: '#f59e0b' }}>
                    {form.timeFrom && form.timeTo ? `${form.timeFrom} - ${form.timeTo}` : 'ครึ่งวัน'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Validation Checklist */}
          <div style={{
            background: 'linear-gradient(135deg, #fef3c7, #fef3c7)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: 20,
            border: '1px solid #f59e0b',
          }}>
            <div style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#92400e',
              marginBottom: 12,
            }}>
              📝 รายการตรวจสอบ:
            </div>
            <div style={{
              display: 'grid',
              gap: 8,
              fontSize: 13,
            }}>
              {[
                { check: !!form.childId, text: 'เลือกบุตรหลานแล้ว' },
                { check: !!form.dateFrom, text: 'กำหนดวันที่เริ่มลาแล้ว' },
                { check: !!form.dateTo, text: 'กำหนดวันที่สิ้นสุดการลาแล้ว' },
                { check: !form.halfDay || (form.timeFrom && form.timeTo), text: 'กำหนดเวลาลา (ถ้าเลือกครึ่งวัน)' }
              ].map((item, index) => (
                <div key={index} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: item.check ? '#059669' : '#6b7280',
                }}>
                  <span>{item.check ? '✅' : '⏳'}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div style={{ textAlign: 'center' }}>
            <button
              type="submit"
              disabled={submitting || !form.childId || !form.dateFrom || !form.dateTo}
              style={{
                background: (submitting || !form.childId || !form.dateFrom || !form.dateTo)
                  ? '#9ca3af'
                  : 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                color: 'white',
                border: 'none',
                padding: '16px 48px',
                borderRadius: '16px',
                fontSize: '16px',
                fontWeight: 600,
                cursor: (submitting || !form.childId || !form.dateFrom || !form.dateTo)
                  ? 'not-allowed'
                  : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                transition: 'all 0.2s ease',
                boxShadow: (submitting || !form.childId || !form.dateFrom || !form.dateTo)
                  ? 'none'
                  : '0 6px 20px rgba(236, 72, 153, 0.3)',
                minWidth: '200px',
              }}
              onMouseEnter={(e) => {
                if (!(submitting || !form.childId || !form.dateFrom || !form.dateTo)) {
                  e.target.style.transform = 'translateY(-3px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(236, 72, 153, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (!(submitting || !form.childId || !form.dateFrom || !form.dateTo)) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 6px 20px rgba(236, 72, 153, 0.3)';
                }
              }}
            >
              {submitting ? (
                <>
                  <div style={{
                    width: 20,
                    height: 20,
                    border: '2px solid #ffffff',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }} />
                  กำลังส่งคำร้อง...
                </>
              ) : (
                <>
                  <span>📤</span>
                  <span>ส่งคำร้องลา</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Help Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}>
          <span style={{ fontSize: 24 }}>💡</span>
          <h4 style={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1f2937',
            margin: 0,
          }}>คำแนะนำ</h4>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #bbf7d0',
        }}>
          <ul style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'grid',
            gap: 12,
          }}>
            {[
              'กรุณาส่งคำร้องลาล่วงหน้าอย่างน้อย 1 วัน',
              'ใส่เหตุผลการลาให้ชัดเจนเพื่อความรวดเร็วในการอนุมัติ',
              'สำหรับการลาป่วยควรแนบใบรับรองแพทย์ (ถ้ามี)',
              'คำร้องจะถูกส่งไปยังครูประจำชั้นเพื่อพิจารณาอนุมัติ'
            ].map((tip, index) => (
              <li key={index} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                fontSize: 14,
                color: '#374151',
                lineHeight: 1.6,
              }}>
                <span style={{ fontSize: 16, marginTop: 2 }}>
                  {['📅', '✍️', '🏥', '✉️'][index]}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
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