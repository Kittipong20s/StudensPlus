// Date utilities for Thai Buddhist Era (พ.ศ.) conversion

// Helper functions for converting between CE and BE
export const convertCEtoBE = (ceYear) => ceYear + 543;
export const convertBEtoCE = (beYear) => beYear - 543;

// Thai month names
export const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

// Thai short month names
export const THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

// Thai day names
export const THAI_DAYS = [
  'อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'
];

// Thai short day names
export const THAI_DAYS_SHORT = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

/**
 * Format date to Thai format with Buddhist Era (พ.ศ.)
 * @param {Date|string} date - Date object or ISO date string
 * @param {Object} options - Formatting options
 * @returns {string} Formatted Thai date string
 */
export function formatDateThai(date, options = {}) {
  const {
    showDay = false,
    shortMonth = false,
    showTime = false,
    separator = ' '
  } = options;

  if (!date) return '';

  // Handle different input types
  let dateObj;
  if (typeof date === 'string') {
    dateObj = new Date(date);
  } else if (date instanceof Date) {
    dateObj = date;
  } else {
    return '';
  }

  // Check if date is valid
  if (isNaN(dateObj.getTime())) return '';

  const day = dateObj.getDate();
  const month = dateObj.getMonth();
  const year = convertCEtoBE(dateObj.getFullYear());
  const dayOfWeek = dateObj.getDay();

  const monthNames = shortMonth ? THAI_MONTHS_SHORT : THAI_MONTHS;

  let result = `${day}${separator}${monthNames[month]}${separator}${year}`;

  // Add day of week if requested
  if (showDay) {
    result = `${THAI_DAYS[dayOfWeek]}${separator}${result}`;
  }

  // Add time if requested
  if (showTime) {
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    result += ` ${hours}:${minutes} น.`;
  }

  return result;
}

/**
 * Format date to short Thai format (e.g., "15 ม.ค. 67")
 * @param {Date|string} date - Date object or ISO date string
 * @returns {string} Short formatted Thai date string
 */
export function formatDateThaiShort(date) {
  if (!date) return '';

  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) return '';

  const day = dateObj.getDate();
  const month = dateObj.getMonth();
  const year = String(convertCEtoBE(dateObj.getFullYear())).slice(-2); // Last 2 digits

  return `${day} ${THAI_MONTHS_SHORT[month]} ${year}`;
}

/**
 * Format relative time in Thai (e.g., "5 นาทีที่แล้ว")
 * @param {Date|string} date - Date object or ISO date string
 * @returns {string} Relative time string in Thai
 */
export function formatRelativeTime(date) {
  if (!date) return '';

  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) return '';

  const now = new Date();
  const diffInSeconds = Math.floor((now - dateObj) / 1000);

  if (diffInSeconds < 60) {
    return 'เมื่อสักครู่';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} นาทีที่แล้ว`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} ชั่วโมงที่แล้ว`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} วันที่แล้ว`;
  } else {
    return formatDateThai(dateObj);
  }
}

/**
 * Get current date in Thai format
 * @param {Object} options - Formatting options
 * @returns {string} Current date in Thai format
 */
export function getCurrentDateThai(options = {}) {
  return formatDateThai(new Date(), options);
}

/**
 * Get current time with Thai format
 * @returns {string} Current time in Thai format (e.g., "14:30 น.")
 */
export function getCurrentTimeThai() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} น.`;
}

/**
 * Parse Thai date string back to Date object (if needed)
 * @param {string} thaiDateStr - Thai date string
 * @returns {Date|null} Date object or null if parsing fails
 */
export function parseThaiDate(thaiDateStr) {
  // This is a basic implementation - can be expanded based on needs
  // For now, we'll focus on display formatting rather than parsing
  return null;
}

/**
 * Format date for display in tables
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date for table display
 */
export function formatDateForTable(date) {
  return formatDateThai(date, { shortMonth: true });
}

/**
 * Format date for form inputs (still in ISO format for backend compatibility)
 * @param {Date|string} date - Date to format
 * @returns {string} ISO date string (YYYY-MM-DD)
 */
export function formatDateForInput(date) {
  if (!date) return '';

  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) return '';

  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * Get academic year in Thai format (e.g., "ปีการศึกษา 2567")
 * @param {Date|string} date - Date to get academic year for
 * @returns {string} Academic year in Thai format
 */
export function getAcademicYearThai(date = new Date()) {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) return '';

  let year = convertCEtoBE(dateObj.getFullYear());

  // Academic year in Thailand typically starts in May
  // If month is before May (0-4), use previous year
  if (dateObj.getMonth() < 4) {
    year = year - 1;
  }

  return `ปีการศึกษา ${year}`;
}