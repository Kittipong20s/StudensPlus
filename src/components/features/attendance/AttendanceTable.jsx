import React from "react";
import { useUserTheme } from "../../../utils/themeColors";

export default function AttendanceTable({ rows = [] }) {
  const { colors } = useUserTheme();
  if (!rows || rows.length === 0) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 20px',
        textAlign: 'center',
      }}>
        <div style={{
          fontSize: 64,
          marginBottom: 24,
          background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
          width: 100,
          height: 100,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>📊</div>
        <h3 style={{
          fontSize: 20,
          fontWeight: 600,
          color: '#6b7280',
          margin: 0,
        }}>ไม่มีข้อมูลการเข้า-ออก</h3>
        <p style={{
          fontSize: 14,
          color: '#9ca3af',
          margin: '8px 0 0 0',
        }}>ลองเปลี่ยนตัวกรองหรือช่วงวันที่</p>
      </div>
    );
  }

  // Format time display with better formatting
  const formatTime = (timeStr) => {
    if (!timeStr || timeStr === "-") return "-";
    try {
      // Handle different time formats
      const time = new Date(`2000-01-01 ${timeStr}`);
      return time.toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    } catch {
      return timeStr;
    }
  };

  // Format date display
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Get status styling
  const getStatusStyle = (status) => {
    const baseStyle = {
      padding: '6px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 600,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
    };

    switch (status?.toLowerCase()) {
      case 'เข้าเรียน':
      case 'present':
        return {
          ...baseStyle,
          background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
          color: '#15803d',
          border: '1px solid #86efac',
        };
      case 'ลา':
      case 'leave':
        return {
          ...baseStyle,
          background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
          color: '#d97706',
          border: '1px solid #fbbf24',
        };
      case 'ขาด':
      case 'absent':
        return {
          ...baseStyle,
          background: 'linear-gradient(135deg, #fef2f2, #fecaca)',
          color: '#dc2626',
          border: '1px solid #fca5a5',
        };
      default:
        return {
          ...baseStyle,
          background: 'linear-gradient(135deg, #f3f4f6, #e5e7eb)',
          color: '#6b7280',
          border: '1px solid #d1d5db',
        };
    }
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'เข้าเรียน':
      case 'present':
        return '✅';
      case 'ลา':
      case 'leave':
        return '🏥';
      case 'ขาด':
      case 'absent':
        return '❌';
      default:
        return '❓';
    }
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{
        width: '100%',
        borderCollapse: 'separate',
        borderSpacing: 0,
        fontSize: '14px',
      }}>
        <thead>
          <tr style={{
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          }}>
            <th style={{
              padding: '16px 12px',
              textAlign: 'left',
              fontWeight: 600,
              color: '#374151',
              borderBottom: '2px solid #e5e7eb',
              fontSize: '14px',
              position: 'sticky',
              top: 0,
              background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
              zIndex: 10,
            }}>
              📅 วันที่
            </th>
            <th style={{
              padding: '16px 12px',
              textAlign: 'left',
              fontWeight: 600,
              color: '#374151',
              borderBottom: '2px solid #e5e7eb',
              fontSize: '14px',
              position: 'sticky',
              top: 0,
              background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
              zIndex: 10,
            }}>
              👤 รหัสนักเรียน
            </th>
            <th style={{
              padding: '16px 12px',
              textAlign: 'center',
              fontWeight: 600,
              color: '#374151',
              borderBottom: '2px solid #e5e7eb',
              fontSize: '14px',
              position: 'sticky',
              top: 0,
              background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
              zIndex: 10,
            }}>
              📊 สถานะ
            </th>
            <th style={{
              padding: '16px 12px',
              textAlign: 'center',
              fontWeight: 600,
              color: '#374151',
              borderBottom: '2px solid #e5e7eb',
              fontSize: '14px',
              position: 'sticky',
              top: 0,
              background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
              zIndex: 10,
            }}>
              🟢 เวลาเข้า
            </th>
            <th style={{
              padding: '16px 12px',
              textAlign: 'center',
              fontWeight: 600,
              color: '#374151',
              borderBottom: '2px solid #e5e7eb',
              fontSize: '14px',
              position: 'sticky',
              top: 0,
              background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
              zIndex: 10,
            }}>
              🔴 เวลาออก
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, index) => (
            <tr
              key={r.id}
              style={{
                background: index % 2 === 0 ? 'white' : 'linear-gradient(135deg, #fefefe, #fdfdfd)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, #f0fdf4, #ecfdf5)';
                e.currentTarget.style.transform = 'scale(1.01)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = index % 2 === 0 ? 'white' : 'linear-gradient(135deg, #fefefe, #fdfdfd)';
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <td style={{
                padding: '16px 12px',
                borderBottom: '1px solid #f3f4f6',
                color: '#1f2937',
                fontWeight: 500,
              }}>
                {formatDate(r.date)}
              </td>
              <td style={{
                padding: '16px 12px',
                borderBottom: '1px solid #f3f4f6',
                color: colors.primary,
                fontWeight: 600,
                fontFamily: 'monospace',
              }}>
                {r.childId}
              </td>
              <td style={{
                padding: '16px 12px',
                borderBottom: '1px solid #f3f4f6',
                textAlign: 'center',
              }}>
                <span style={getStatusStyle(r.status)}>
                  <span>{getStatusIcon(r.status)}</span>
                  <span>{r.status || 'ไม่ระบุ'}</span>
                </span>
              </td>
              <td style={{
                padding: '16px 12px',
                borderBottom: '1px solid #f3f4f6',
                textAlign: 'center',
                fontFamily: 'monospace',
                fontWeight: 600,
              }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  borderRadius: '12px',
                  background: r.checkIn && r.checkIn !== "-"
                    ? 'linear-gradient(135deg, #dcfce7, #bbf7d0)'
                    : 'linear-gradient(135deg, #f3f4f6, #e5e7eb)',
                  color: r.checkIn && r.checkIn !== "-"
                    ? '#15803d'
                    : '#6b7280',
                  border: `1px solid ${r.checkIn && r.checkIn !== "-" ? '#86efac' : '#d1d5db'}`,
                }}>
                  <span style={{ fontSize: 16 }}>
                    {r.checkIn && r.checkIn !== "-" ? '🟢' : '⚫'}
                  </span>
                  <span>{formatTime(r.checkIn)}</span>
                </div>
              </td>
              <td style={{
                padding: '16px 12px',
                borderBottom: '1px solid #f3f4f6',
                textAlign: 'center',
                fontFamily: 'monospace',
                fontWeight: 600,
              }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  borderRadius: '12px',
                  background: r.checkOut && r.checkOut !== "-"
                    ? 'linear-gradient(135deg, #fecaca, #fca5a5)'
                    : 'linear-gradient(135deg, #f3f4f6, #e5e7eb)',
                  color: r.checkOut && r.checkOut !== "-"
                    ? '#dc2626'
                    : '#6b7280',
                  border: `1px solid ${r.checkOut && r.checkOut !== "-" ? '#fca5a5' : '#d1d5db'}`,
                }}>
                  <span style={{ fontSize: 16 }}>
                    {r.checkOut && r.checkOut !== "-" ? '🔴' : '⚫'}
                  </span>
                  <span>{formatTime(r.checkOut)}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}