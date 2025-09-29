// src/utils/codeSettings.js
// Utility functions for reading code length settings

/**
 * อ่านการตั้งค่าจำนวนหลักรหัสจาก localStorage
 * @returns {Object} การตั้งค่าจำนวนหลักรหัส
 */
export const getCodeLengthSettings = () => {
  try {
    const schoolInfo = localStorage.getItem('school_info');
    if (!schoolInfo) {
      return {
        teacherCodeDigits: 6, // default
        studentCodeDigits: 6  // default
      };
    }

    const data = JSON.parse(schoolInfo);
    return {
      teacherCodeDigits: data?.teacher_code_digits || data?.code_lengths?.teacher_code_digits || 6,
      studentCodeDigits: data?.student_code_digits || data?.code_lengths?.student_code_digits || 6
    };
  } catch (error) {
    console.warn('Failed to load code settings:', error);
    return {
      teacherCodeDigits: 6, // fallback default
      studentCodeDigits: 6  // fallback default
    };
  }
};

/**
 * อ่านจำนวนหลักรหัสครูที่ตั้งค่าไว้
 * @returns {number} จำนวนหลักรหัสครู
 */
export const getTeacherCodeLength = () => {
  const settings = getCodeLengthSettings();
  return settings.teacherCodeDigits;
};

/**
 * อ่านจำนวนหลักรหัสนักเรียนที่ตั้งค่าไว้
 * @returns {number} จำนวนหลักรหัสนักเรียน
 */
export const getStudentCodeLength = () => {
  const settings = getCodeLengthSettings();
  return settings.studentCodeDigits;
};

/**
 * สร้างตัวอย่างรหัสครูตามจำนวนหลักที่ตั้งค่าไว้
 * @returns {string} ตัวอย่างรหัสครู
 */
export const generateTeacherCodeExample = () => {
  const length = getTeacherCodeLength();

  if (length <= 1) {
    return '1';
  } else if (length <= 2) {
    return '01';
  } else if (length <= 4) {
    return '0001';
  } else if (length <= 6) {
    return '000001';
  } else {
    // สำหรับจำนวนหลักที่มากกว่า 6
    return '1'.padStart(length, '0');
  }
};

/**
 * สร้างตัวอย่างรหัสนักเรียนตามจำนวนหลักที่ตั้งค่าไว้
 * @returns {string} ตัวอย่างรหัสนักเรียน
 */
export const generateStudentCodeExample = () => {
  const length = getStudentCodeLength();

  if (length <= 2) {
    return 'ST';
  } else if (length <= 4) {
    return 'ST' + '01'.padStart(length - 2, '0');
  } else if (length <= 6) {
    return 'ST' + '2025'.substring(0, length - 2);
  } else {
    const numPart = '2025001'.substring(0, length - 2);
    return 'ST' + numPart.padEnd(length - 2, '0');
  }
};

/**
 * ตรวจสอบรูปแบบรหัสครูว่าถูกต้องหรือไม่
 * @param {string} code รหัสครูที่จะตรวจสอบ
 * @returns {Object} {isValid: boolean, errorMessage: string}
 */
export const validateTeacherCode = (code) => {
  if (!code || !code.trim()) {
    return {
      isValid: false,
      errorMessage: 'กรุณากรอกรหัสประจำตัวคุณครู'
    };
  }

  const requiredLength = getTeacherCodeLength();
  const example = generateTeacherCodeExample();

  if (code.length !== requiredLength) {
    return {
      isValid: false,
      errorMessage: `รหัสครูต้องมีจำนวน ${requiredLength} หลักเท่านั้น (เช่น ${example})`
    };
  }

  return {
    isValid: true,
    errorMessage: ''
  };
};

/**
 * ตรวจสอบรูปแบบรหัสนักเรียนว่าถูกต้องหรือไม่
 * @param {string} code รหัสนักเรียนที่จะตรวจสอบ
 * @returns {Object} {isValid: boolean, errorMessage: string}
 */
export const validateStudentCode = (code) => {
  if (!code || !code.trim()) {
    return {
      isValid: false,
      errorMessage: 'กรุณากรอกรหัสประจำตัวนักเรียน'
    };
  }

  const requiredLength = getStudentCodeLength();
  const example = generateStudentCodeExample();

  if (code.length < requiredLength) {
    return {
      isValid: false,
      errorMessage: `รหัสนักเรียนต้องมีอย่างน้อย ${requiredLength} หลัก (เช่น ${example})`
    };
  }

  // ตรวจสอบรูปแบบ: ขึ้นต้นด้วยตัวอักษร 2 ตัว ตามด้วยตัวเลข
  if (!/^[A-Z]{2}\d+$/.test(code)) {
    return {
      isValid: false,
      errorMessage: `รหัสนักเรียนต้องขึ้นต้นด้วยตัวอักษร 2 ตัว ตามด้วยตัวเลข (เช่น ${example})`
    };
  }

  return {
    isValid: true,
    errorMessage: ''
  };
};