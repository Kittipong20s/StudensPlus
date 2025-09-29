import React from 'react';
import { Button } from '../../components/ui/Controls';
import { convertCEtoBE, formatDateThaiShort } from '../../utils/dateUtils.js';

const TYPE_LABEL = {
  normal: 'วันปกติ',
  holiday: 'วันหยุด',
  event: 'กิจกรรมพิเศษ',
};

const TYPE_COLORS = {
  normal: {
    bg: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
    border: '#3b82f6',
    icon: '📚'
  },
  holiday: {
    bg: 'linear-gradient(135deg, #fed7d7 0%, #feb2b2 100%)',
    border: '#ef4444',
    icon: '🎉'
  },
  event: {
    bg: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
    border: '#10b981',
    icon: '🎯'
  }
};

// Helper function to convert CE year to BE year
const toBuddhistYear = (ceYear) => {
  if (!ceYear) return '-';
  const year = parseInt(ceYear);
  return isNaN(year) ? ceYear : `${convertCEtoBE(year)}`;
};

// Helper function to convert date from YYYY-MM-DD to Thai format
const toThaiDate = (dateStr) => {
  if (!dateStr) return '-';
  try {
    return formatDateThaiShort(dateStr);
  } catch (error) {
    return dateStr;
  }
};

export default function CalendarList({ items = [], onView, onEdit, onDelete, dense = true }) {
  if (!items || items.length === 0) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        background: 'rgba(30, 64, 175, 0.02)',
        borderRadius: '16px',
        border: '2px dashed rgba(30, 64, 175, 0.2)',
        minHeight: '200px'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }}>📅</div>
        <div style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#6b7280',
          marginBottom: '8px'
        }}>
          ยังไม่มีข้อมูลปฏิทินการศึกษา
        </div>
        <div style={{ fontSize: '14px', color: '#9ca3af' }}>
          เริ่มต้นโดยการเพิ่มวันปกติ วันหยุด หรือกิจกรรมพิเศษ
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
      gap: '20px',
      padding: '8px'
    }}>
      {items.map((it) => {
        const type = it.type;
        const typeTx = TYPE_LABEL[type] || type;
        const typeStyle = TYPE_COLORS[type] || TYPE_COLORS.normal;

        let nameOrDetail = '-';
        let subtitle = '';
        let dateInfo = '';
        let timeInfo = '';

        if (type === 'normal') {
          nameOrDetail = `${it.semester || '-'}`;
          subtitle = `ปีการศึกษา ${toBuddhistYear(it.academic_year)}`;

          // Date range
          const openDate = toThaiDate(it.open_date);
          const closeDate = toThaiDate(it.close_date);
          dateInfo = openDate !== '-' && closeDate !== '-' ? `${openDate} → ${closeDate}` : `${openDate}`;

          // Time range
          const timeIn = it.time_in || '--:--';
          const timeOut = it.time_out || '--:--';
          timeInfo = timeIn !== '--:--' && timeOut !== '--:--' ? `${timeIn} - ${timeOut} น.` : '';

        } else if (type === 'holiday') {
          nameOrDetail = it.name || '-';
          subtitle = 'วันหยุดราชการ/พิเศษ';

          // Date range
          const startDate = toThaiDate(it.start_date);
          const endDate = toThaiDate(it.end_date);
          dateInfo = endDate && endDate !== '-' ? `${startDate} → ${endDate}` : `${startDate}`;
          timeInfo = ''; // No time for holidays

        } else if (type === 'event') {
          nameOrDetail = it.title || '-';
          subtitle = it.category || 'กิจกรรมพิเศษ';

          // Event date
          dateInfo = toThaiDate(it.date);

          // Event time
          const startTime = it.start_time || '--:--';
          const endTime = it.end_time || '--:--';
          timeInfo = startTime !== '--:--' && endTime !== '--:--' ? `${startTime} - ${endTime} น.` : '';
        }

        return (
          <div
            key={it.id}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '20px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              border: '1px solid rgba(0, 0, 0, 0.06)',
              transition: 'all 0.2s ease',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.12)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';
            }}
          >
            {/* Type Badge */}
            <div style={{
              position: 'absolute',
              top: '0',
              right: '0',
              background: typeStyle.bg,
              padding: '8px 16px',
              borderBottomLeftRadius: '12px',
              border: `1px solid ${typeStyle.border}`,
              borderTop: 'none',
              borderRight: 'none'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                fontWeight: '600',
                color: typeStyle.border
              }}>
                <span>{typeStyle.icon}</span>
                {typeTx}
              </div>
            </div>

            {/* Main Content */}
            <div style={{ marginTop: '8px', marginBottom: '16px' }}>
              <h3 style={{
                margin: '0 0 4px 0',
                fontSize: '18px',
                fontWeight: '600',
                color: '#1f2937',
                lineHeight: '1.3',
                paddingRight: '80px' // Space for badge
              }}>
                {nameOrDetail}
              </h3>

              {subtitle && (
                <div style={{
                  fontSize: '13px',
                  color: '#6b7280',
                  fontWeight: '500',
                  marginBottom: '8px'
                }}>
                  {subtitle}
                </div>
              )}

              {/* Date Information */}
              {dateInfo && dateInfo !== '-' && (
                <div style={{
                  background: 'rgba(30, 64, 175, 0.05)',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  marginBottom: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.1)'
                }}>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6b7280',
                    marginBottom: '2px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    📅 {type === 'normal' ? 'ระยะเวลา' : type === 'holiday' ? 'วันหยุด' : 'วันที่จัดงาน'}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151'
                  }}>
                    {dateInfo}
                  </div>
                </div>
              )}

              {/* Time Information */}
              {timeInfo && (
                <div style={{
                  background: 'rgba(16, 185, 129, 0.05)',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  marginBottom: '8px',
                  border: '1px solid rgba(16, 185, 129, 0.1)'
                }}>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6b7280',
                    marginBottom: '2px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    🕐 {type === 'normal' ? 'เวลาเรียน' : 'เวลากิจกรรม'}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151'
                  }}>
                    {timeInfo}
                  </div>
                </div>
              )}

              {/* Notes Section */}
              {it.note && (
                <div style={{
                  background: 'rgba(245, 158, 11, 0.05)',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(245, 158, 11, 0.1)',
                  marginBottom: '8px'
                }}>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6b7280',
                    marginBottom: '2px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    📝 หมายเหตุ
                  </div>
                  <div style={{
                    fontSize: '13px',
                    color: '#92400e',
                    lineHeight: '1.4'
                  }}>
                    {it.note}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '8px',
              justifyContent: 'flex-end',
              borderTop: '1px solid rgba(0, 0, 0, 0.06)',
              paddingTop: '16px',
              marginTop: '16px'
            }}>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onView?.(it)}
                style={{
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '12px'
                }}
              >
                👁️ ดู
              </Button>
              {onEdit && (
                <Button
                  size="sm"
                  onClick={() => onEdit(it)}
                  style={{
                    borderRadius: '8px',
                    padding: '6px 12px',
                    fontSize: '12px'
                  }}
                >
                  ✏️ แก้ไข
                </Button>
              )}
              {onDelete && (
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => onDelete(it.id)}
                  style={{
                    borderRadius: '8px',
                    padding: '6px 12px',
                    fontSize: '12px'
                  }}
                >
                  🗑️ ลบ
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}