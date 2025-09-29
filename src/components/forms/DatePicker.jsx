import { useState, useEffect, useRef } from "react";
import { useUserTheme } from "../../utils/themeColors";

// Helper functions for Thai Buddhist Era
const convertCEtoBE = (ceYear) => ceYear + 543;
const convertBEtoCE = (beYear) => beYear - 543;

export default function DatePicker({
  name,
  value,
  onChange,
  style = {}
}) {
  const { colors } = useUserTheme();
  const [showCalendar, setShowCalendar] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(convertCEtoBE(new Date().getFullYear()));
  const calendarRef = useRef(null);

  // Parse existing value
  useEffect(() => {
    if (value && value.match(/^\d{4}-\d{2}-\d{2}$/)) {
      setSelectedDate(value);
      const [ceYear, month] = value.split('-');
      setCurrentMonth(parseInt(month) - 1);
      setCurrentYear(convertCEtoBE(parseInt(ceYear)));
    }
  }, [value]);

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setShowCalendar(false);
        setShowYearPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatDateThai = (dateStr) => {
    if (!dateStr || !dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return 'เลือกวันที่';

    const [year, month, day] = dateStr.split('-');
    const thaiYear = parseInt(year) + 543;
    const monthNames = [
      'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
      'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];

    return `${parseInt(day)} ${monthNames[parseInt(month) - 1]} ${thaiYear}`;
  };

  const handleDateSelect = (day) => {
    const ceYear = convertBEtoCE(currentYear);
    const dateString = `${ceYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    setSelectedDate(dateString);
    setShowCalendar(false);

    if (onChange) {
      onChange({
        target: {
          name,
          value: dateString,
          type: 'date'
        }
      });
    }
  };

  const getDaysInMonth = (month, year) => {
    return new Date(convertBEtoCE(year), month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(convertBEtoCE(year), month, 1).getDay();
  };

  const renderYearPicker = () => {
    const currentYear = convertCEtoBE(new Date().getFullYear());
    const startYear = currentYear - 80; // 80 years ago
    const endYear = currentYear + 10; // 10 years in the future
    const years = [];

    for (let year = endYear; year >= startYear; year--) {
      years.push(year);
    }

    return (
      <div
        ref={calendarRef}
        style={{
          position: 'absolute',
          top: '100%',
          left: '0',
          right: '0',
          background: 'white',
          border: '1px solid rgba(30, 64, 175, 0.2)',
          borderRadius: '12px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
          padding: '16px',
          zIndex: 1001,
          minWidth: '280px',
          maxHeight: '300px',
          overflow: 'auto'
        }}
      >
        <div style={{
          textAlign: 'center',
          fontSize: '16px',
          fontWeight: '600',
          color: '#1e40af',
          marginBottom: '16px'
        }}>
          เลือกปี พ.ศ.
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '8px'
        }}>
          {years.map(year => (
            <button
              key={year}
              type="button"
              onClick={() => {
                setCurrentYear(year);
                setShowYearPicker(false);
              }}
              style={{
                padding: '8px 12px',
                border: currentYear === year ? '2px solid #1e40af' : '1px solid rgba(30, 64, 175, 0.2)',
                borderRadius: '6px',
                background: currentYear === year ? 'rgba(30, 64, 175, 0.1)' : 'white',
                color: currentYear === year ? '#1e40af' : '#374151',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: currentYear === year ? '600' : '400',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                if (currentYear !== year) {
                  e.target.style.background = '#f3f4f6';
                }
              }}
              onMouseOut={(e) => {
                if (currentYear !== year) {
                  e.target.style.background = 'white';
                }
              }}
            >
              {year}
            </button>
          ))}
        </div>

        <div style={{ marginTop: '12px', textAlign: 'center' }}>
          <button
            type="button"
            onClick={() => setShowYearPicker(false)}
            style={{
              background: '#e5e7eb',
              color: '#6b7280',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 12px',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            ปิด
          </button>
        </div>
      </div>
    );
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth, currentYear);
    const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
    const days = [];

    const monthNames = [
      'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
      'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const ceYear = convertBEtoCE(currentYear);
      const dateString = `${ceYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isSelected = selectedDate === dateString;

      days.push(
        <button
          key={day}
          type="button"
          onClick={() => handleDateSelect(day)}
          style={{
            width: '32px',
            height: '32px',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            background: isSelected ? '#1e40af' : 'transparent',
            color: isSelected ? 'white' : '#374151',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={(e) => {
            if (!isSelected) {
              e.target.style.background = '#f3f4f6';
            }
          }}
          onMouseOut={(e) => {
            if (!isSelected) {
              e.target.style.background = 'transparent';
            }
          }}
        >
          {day}
        </button>
      );
    }

    return (
      <div
        ref={calendarRef}
        style={{
          position: 'absolute',
          top: '100%',
          left: '0',
          right: '0',
          background: 'white',
          border: '1px solid rgba(30, 64, 175, 0.2)',
          borderRadius: '12px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
          padding: '16px',
          zIndex: 1000,
          minWidth: '280px'
        }}
      >
        {/* Calendar Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <button
            type="button"
            onClick={() => {
              if (currentMonth === 0) {
                setCurrentMonth(11);
                setCurrentYear(currentYear - 1);
              } else {
                setCurrentMonth(currentMonth - 1);
              }
            }}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '18px',
              color: '#6b7280',
              padding: '4px 8px',
              borderRadius: '4px'
            }}
          >
            ‹
          </button>

          <button
            type="button"
            onClick={() => setShowYearPicker(true)}
            style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#1e40af',
              textAlign: 'center',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '6px',
              transition: 'background-color 0.2s ease'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(30, 64, 175, 0.1)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'none';
            }}
          >
            {monthNames[currentMonth]} {currentYear}
          </button>

          <button
            type="button"
            onClick={() => {
              if (currentMonth === 11) {
                setCurrentMonth(0);
                setCurrentYear(currentYear + 1);
              } else {
                setCurrentMonth(currentMonth + 1);
              }
            }}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '18px',
              color: '#6b7280',
              padding: '4px 8px',
              borderRadius: '4px'
            }}
          >
            ›
          </button>
        </div>

        {/* Weekday Headers */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '2px',
          marginBottom: '8px'
        }}>
          {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(day => (
            <div
              key={day}
              style={{
                textAlign: 'center',
                fontSize: '12px',
                color: '#6b7280',
                fontWeight: '500',
                padding: '4px'
              }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '2px'
        }}>
          {days}
        </div>

        {/* Today Button */}
        <div style={{ marginTop: '12px', textAlign: 'center' }}>
          <button
            type="button"
            onClick={() => {
              const today = new Date();
              const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
              setSelectedDate(todayString);
              setCurrentMonth(today.getMonth());
              setCurrentYear(convertCEtoBE(today.getFullYear()));
              setShowCalendar(false);

              if (onChange) {
                onChange({
                  target: {
                    name,
                    value: todayString,
                    type: 'date'
                  }
                });
              }
            }}
            style={{
              background: colors.gradient,
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 12px',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            วันนี้
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{ position: 'relative', ...style }}>
      <button
        type="button"
        onClick={() => {
          setShowCalendar(!showCalendar);
          setShowYearPicker(false);
        }}
        style={{
          width: '100%',
          padding: '12px 16px',
          borderRadius: '8px',
          border: '1px solid rgba(30, 64, 175, 0.2)',
          fontSize: '14px',
          background: 'white',
          textAlign: 'left',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          transition: 'all 0.2s ease'
        }}
        onMouseOver={(e) => {
          e.target.style.borderColor = 'rgba(30, 64, 175, 0.4)';
        }}
        onMouseOut={(e) => {
          e.target.style.borderColor = 'rgba(30, 64, 175, 0.2)';
        }}
      >
        <span style={{
          color: selectedDate ? '#374151' : '#9ca3af'
        }}>
          {formatDateThai(selectedDate)}
        </span>
        <span style={{
          fontSize: '16px',
          color: '#6b7280',
          transform: showCalendar ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s ease'
        }}>
          📅
        </span>
      </button>

      {showYearPicker && renderYearPicker()}
      {showCalendar && !showYearPicker && renderCalendar()}
    </div>
  );
}