// src/utils/randomDataGenerator.js
// ฟีเจอร์สำหรับทดสอบระบบ - จะถูกเอาออกในอนาคต

// ชื่อไทยสำหรับนาย
const thaiMaleFirstNames = [
  'สมชาย', 'วิชัย', 'สมบัติ', 'ธนพล', 'นิรันดร์', 'ปัญญา', 'วิทยา', 'ประสิทธิ์',
  'สมศักดิ์', 'วิเชียร', 'นิติ', 'ธีรพงษ์', 'วรพล', 'อำนาจ', 'รัชต', 'สิทธิ',
  'วราวุธ', 'ชานนท์', 'สุวิทย์', 'อนันต์', 'กิตติ', 'ธีระ', 'พิพัฒน์', 'อดิศักดิ์'
];

// ชื่อไทยสำหรับนางสาว
const thaiFemaleFirstNames = [
  'สมใส', 'วิภา', 'สุวรรณา', 'ปรียา', 'นิราศ', 'สุภา', 'วิไล', 'ประภัสสร',
  'สมหวัง', 'วรรณา', 'นิตยา', 'ทิพย์วรรณ', 'วาสนา', 'อำไพ', 'รัชนี', 'สิริ',
  'วราภรณ์', 'ชุติมา', 'สุวรรณี', 'อนันตา', 'กิตติยา', 'ธีรา', 'พิมพ์ใจ', 'อดิศรา'
];

// นามสกุลไทย
const thaiLastNames = [
  'ใจดี', 'มั่นคง', 'สุขสันต์', 'เจริญ', 'รุ่งเรือง', 'ศรีสุข', 'ทองดี', 'แสงจันทร์',
  'วิมลพงศ์', 'ประกายแก้ว', 'เอี่ยมสุด', 'บุญญรัตน์', 'เลิศล้ำ', 'สวัสดิ์', 'กิตติกุล',
  'มีสุข', 'รักษ์ชาติ', 'สมบูรณ์', 'ทิพย์อักษร', 'ศุภเศรษฐ์', 'เจษฎากุล', 'พิทักษ์',
  'อมรกุล', 'ศิริวรรณ', 'บำรุงศรี', 'เพิ่มพูน', 'สุทธิ์', 'วงศ์ใหญ่', 'ปัญญาศิลป์',
  'สีหนาท', 'อินทร์แก้ว', 'วิริยะพงศ์', 'เจริญสุข', 'เทพกุมาร', 'บุญเลิศ'
];

// สร้างที่อยู่แบบสุ่ม
const addresses = [
  '123/45 หมู่ 5 ต.บางพลี อ.บางพลี จ.สมุทรปราการ',
  '88/12 ซอยลาดพร้าว 15 เขตจตุจักร กรุงเทพฯ',
  '456/78 ถนนรามอินทรา แขวงอนุสาวรีย์ เขตบางเขน กรุงเทพฯ',
  '99/1 หมู่ 3 ต.คลองหลวง อ.คลองหลวง จ.ปทุมธานี',
  '777/99 ซอยสุขุมวิท 77 เขตวัฒนา กรุงเทพฯ',
  '321/65 ถนนเจริญกรุง เขตบางรัก กรุงเทพฯ',
  '555/11 หมู่ 7 ต.บางบัวทอง อ.บางบัวทอง จ.นนทบุรี',
  '147/25 ซอยอ่อนนุช 17 เขตสวนหลวง กรุงเทพฯ'
];

// สร้างเลขบัตรประชาชนสุ่ม (13 หลัก)
function generateNationalId() {
  const digits = [];

  // หลักแรก 1-8
  digits.push(Math.floor(Math.random() * 8) + 1);

  // หลัก 2-12 สุ่ม 0-9
  for (let i = 1; i < 12; i++) {
    digits.push(Math.floor(Math.random() * 10));
  }

  // คำนวณหลักตรวจสอบ (หลักที่ 13)
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += digits[i] * (13 - i);
  }
  const checkDigit = (11 - (sum % 11)) % 10;
  digits.push(checkDigit);

  return digits.join('');
}

// สร้างเบอร์โทรสุ่ม
function generatePhoneNumber() {
  const prefixes = ['08', '09', '06'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const remaining = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
  return prefix + remaining;
}

// สร้างวันเกิดสุ่ม (อายุ 15-17 ปี สำหรับ ม.4)
function generateBirthDate() {
  const currentYear = new Date().getFullYear();
  const birthYear = currentYear - Math.floor(Math.random() * 3) - 15; // 2007-2009
  const month = Math.floor(Math.random() * 12) + 1;
  const day = Math.floor(Math.random() * 28) + 1; // ใช้ 28 เพื่อหลีกเลี่ยงปัญหาเดือนกุมภา

  return `${birthYear}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

// ตรวจสอบรหัสนักเรียนที่ใช้แล้ว
let usedStudentCodes = new Set();

// สร้างรหัสนักเรียนไม่ซ้ำ
function generateUniqueStudentId() {
  let studentId;
  let counter = 2; // เริ่มจาก S002

  do {
    studentId = `S${counter.toString().padStart(3, '0')}`;
    counter++;
  } while (usedStudentCodes.has(studentId));

  usedStudentCodes.add(studentId);
  return studentId;
}

// ฟังก์ชันหลักสำหรับสร้างข้อมูลนักเรียนสุ่ม
export function generateRandomStudents(count = 20) {
  const students = [];

  // รีเซ็ต student codes
  usedStudentCodes.clear();

  for (let i = 0; i < count; i++) {
    // สุ่มเลือกเพศ
    const isMale = Math.random() > 0.5;
    const prefix = isMale ? 'นาย' : 'นางสาว';
    const firstNameArray = isMale ? thaiMaleFirstNames : thaiFemaleFirstNames;

    const firstName = firstNameArray[Math.floor(Math.random() * firstNameArray.length)];
    const lastName = thaiLastNames[Math.floor(Math.random() * thaiLastNames.length)];
    const address = addresses[Math.floor(Math.random() * addresses.length)];

    const student = {
      national_id: generateNationalId(),
      student_id: generateUniqueStudentId(),
      prefix: prefix,
      first_name: firstName,
      last_name: lastName,
      birth_date: generateBirthDate(),
      education_stage: 'มัธยมศึกษา',
      grade: 'มัธยม 4',
      room: '1',
      address: address,
      phone: generatePhoneNumber(),
      status: 'กำลังศึกษา'
    };

    students.push(student);
  }

  return students;
}

// รีเซ็ตรหัสนักเรียนที่ใช้แล้ว (สำหรับกรณีเริ่มต้นใหม่)
export function resetUsedStudentCodes() {
  usedStudentCodes.clear();
}