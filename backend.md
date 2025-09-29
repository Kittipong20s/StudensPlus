# StudentPlus Backend API Specification

เอกสารข้อมูลโครงสร้างฐานข้อมูลและ API Endpoints สำหรับระบบจัดการนักเรียนออนไลน์ StudentPlus

## 📋 **Overview**

StudentPlus เป็นระบบจัดการนักเรียนออนไลน์แบบ Multi-Role สำหรับสถานศึกษาไทย ที่รองรับการใช้งาน 3 ระดับผู้ใช้:
- **Admin** - ผู้ดูแลระบบ (เข้าถึงทุกฟีเจอร์)
- **Teacher** - ครูผู้สอน (จัดการชั้นเรียนที่รับผิดชอบ)
- **Parent** - ผู้ปกครอง (ติดตามข้อมูลบุตรหลาน)

## 🔐 **Authentication System**

### User Schema
```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role ENUM('admin', 'teacher', 'parent') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### User Profile Schema
```sql
CREATE TABLE user_profiles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    prefix VARCHAR(20),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    position VARCHAR(100),
    teacher_code VARCHAR(20) UNIQUE NULL, -- สำหรับ role teacher
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Authentication Endpoints
```
POST /auth/login
POST /auth/refresh
GET  /auth/me
POST /auth/logout
```

---

## 🏫 **ADMIN PORTAL - ระบบผู้ดูแล**

### 1. **School Management (โรงเรียน)**

#### School Schema
```sql
CREATE TABLE schools (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    school_code VARCHAR(20) UNIQUE NOT NULL,
    school_name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    education_level ENUM('อนุบาลศึกษา', 'ประถมศึกษา', 'มัธยมศึกษา', 'ทุกระดับการสอน') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
GET    /schools           # ดึงข้อมูลโรงเรียน
POST   /schools           # สร้างข้อมูลโรงเรียน
PUT    /schools/{id}      # แก้ไขข้อมูลโรงเรียน
DELETE /schools/{id}      # ลบข้อมูลโรงเรียน
```

#### Request/Response Data
```json
// POST/PUT Request
{
  "school_code": "SCH001",
  "school_name": "โรงเรียนตัวอย่าง",
  "address": "123 ถนนหลัก เขตพื้นที่ จังหวัดตัวอย่าง 12345",
  "phone": "02-123-4567",
  "education_level": "ประถมศึกษา"
}
```

### 2. **Student Management (นักเรียน)**

#### Student Schema
```sql
CREATE TABLE students (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    national_id VARCHAR(13) UNIQUE NULL,
    student_id VARCHAR(20) UNIQUE NOT NULL,
    prefix VARCHAR(20) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    birth_date DATE NULL,
    education_stage ENUM('อนุบาลศึกษา', 'ประถมศึกษา', 'มัธยมศึกษา') NOT NULL,
    grade VARCHAR(10) NOT NULL,
    room VARCHAR(10) NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    status ENUM('studying', 'transferred', 'graduated', 'dropped') DEFAULT 'studying',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
GET    /students                    # ดึงรายชื่อนักเรียนทั้งหมด
POST   /students                    # เพิ่มนักเรียนใหม่
PUT    /students/{id}               # แก้ไขข้อมูลนักเรียน
DELETE /students/{id}               # ลบข้อมูลนักเรียน
POST   /students/import             # นำเข้าข้อมูลจาก Excel
GET    /students/export             # ส่งออกข้อมูลเป็น Excel
GET    /students/search?q={query}   # ค้นหานักเรียน
```

#### Request/Response Data
```json
// POST/PUT Request
{
  "national_id": "1234567890123",
  "student_id": "STU001",
  "prefix": "เด็กชาย",
  "first_name": "สมชาย",
  "last_name": "ใจดี",
  "birth_date": "2015-05-15",
  "education_stage": "ประถมศึกษา",
  "grade": "ป.1",
  "room": "1",
  "address": "123 ถนนอยุธยา กรุงเทพมหานคร",
  "phone": "081-234-5678",
  "status": "studying"
}
```

### 3. **Teacher Management (ครูผู้สอน)**

#### Teacher Schema
```sql
CREATE TABLE teachers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    teacher_code VARCHAR(20) UNIQUE NOT NULL,
    prefix VARCHAR(20) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    position VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
GET    /teachers                    # ดึงรายชื่อครูทั้งหมด
POST   /teachers                    # เพิ่มครูใหม่
PUT    /teachers/{id}               # แก้ไขข้อมูลครู
DELETE /teachers/{id}               # ลบข้อมูลครู
POST   /teachers/import             # นำเข้าข้อมูลจาก Excel
GET    /teachers/export             # ส่งออกข้อมูลเป็น Excel
```

#### Request/Response Data
```json
// POST/PUT Request
{
  "teacher_code": "TR001",
  "prefix": "นาย",
  "first_name": "สมชาย",
  "last_name": "ใจดี",
  "phone": "081-234-5678",
  "email": "teacher01@school.com",
  "position": "ครูประจำชั้น ป.1/1"
}
```

### 4. **Homeroom Management (ครูประจำชั้น)**

#### Homeroom Schema
```sql
CREATE TABLE homerooms (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    teacher_id BIGINT REFERENCES teachers(id) ON DELETE SET NULL,
    education_stage ENUM('อนุบาลศึกษา', 'ประถมศึกษา', 'มัธยมศึกษา') NOT NULL,
    grade VARCHAR(10) NOT NULL,
    room VARCHAR(10) NOT NULL,
    academic_year YEAR NOT NULL,
    semester TINYINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_homeroom (education_stage, grade, room, academic_year, semester)
);
```

#### API Endpoints
```
GET    /homerooms                   # ดึงข้อมูลครูประจำชั้นทั้งหมด
POST   /homerooms                   # กำหนดครูประจำชั้น
PUT    /homerooms/{id}              # แก้ไขการกำหนดครูประจำชั้น
DELETE /homerooms/{id}              # ลบการกำหนดครูประจำชั้น
```

#### Request/Response Data
```json
// POST/PUT Request
{
  "teacher_id": 1,
  "education_stage": "ประถมศึกษา",
  "grade": "ป.1",
  "room": "1",
  "academic_year": 2025,
  "semester": 1
}
```

### 5. **Calendar Management (ปฏิทินการศึกษา)**

#### Calendar Schema
```sql
CREATE TABLE calendar_events (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    event_type ENUM('holiday', 'normal_day', 'special_event') NOT NULL,
    academic_year YEAR NOT NULL,
    semester TINYINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
GET    /calendar                    # ดึงปฏิทินการศึกษา
POST   /calendar                    # เพิ่มกิจกรรมในปฏิทิน
PUT    /calendar/{id}               # แก้ไขกิจกรรมในปฏิทิน
DELETE /calendar/{id}               # ลบกิจกรรมในปฏิทิน
GET    /calendar/year/{year}        # ดึงปฏิทินตามปีการศึกษา
```

#### Request/Response Data
```json
// POST/PUT Request
{
  "title": "วันหยุดราชการ",
  "description": "วันเฉลิมพระชนมพรรษา",
  "event_date": "2025-07-28",
  "event_type": "holiday",
  "academic_year": 2025,
  "semester": 1
}
```

### 6. **Student Transfer Management (ย้ายห้องเรียน)**

#### Student Transfer Schema
```sql
CREATE TABLE student_transfers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
    from_education_stage VARCHAR(20),
    from_grade VARCHAR(10),
    from_room VARCHAR(10),
    to_education_stage VARCHAR(20) NOT NULL,
    to_grade VARCHAR(10) NOT NULL,
    to_room VARCHAR(10) NOT NULL,
    transfer_date DATE NOT NULL,
    reason TEXT,
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
GET    /student-transfers           # ดึงประวัติการย้ายห้อง
POST   /student-transfers           # ย้ายนักเรียนหลายคน
POST   /student-transfers/single    # ย้ายนักเรียนคนเดียว
POST   /student-transfers/bulk      # ย้ายนักเรียนทั้งห้อง
```

#### Request/Response Data
```json
// POST Request - Single Transfer
{
  "student_id": 1,
  "to_education_stage": "ประถมศึกษา",
  "to_grade": "ป.2",
  "to_room": "1",
  "transfer_date": "2025-05-01",
  "reason": "เลื่อนชั้น"
}

// POST Request - Bulk Transfer
{
  "from_education_stage": "ประถมศึกษา",
  "from_grade": "ป.1",
  "from_room": "1",
  "to_education_stage": "ประถมศึกษา",
  "to_grade": "ป.2",
  "to_room": "1",
  "transfer_date": "2025-05-01",
  "reason": "เลื่อนชั้นปีการศึกษาใหม่"
}
```

### 7. **Announcement Management (ประกาศ)**

#### Announcement Schema
```sql
CREATE TABLE announcements (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    target_audience ENUM('all', 'teachers', 'parents', 'students') DEFAULT 'all',
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP NULL,
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
GET    /announcements               # ดึงประกาศทั้งหมด
POST   /announcements               # สร้างประกาศใหม่
PUT    /announcements/{id}          # แก้ไขประกาศ
DELETE /announcements/{id}          # ลบประกาศ
POST   /announcements/{id}/publish  # เผยแพร่ประกาศ
```

#### Request/Response Data
```json
// POST/PUT Request
{
  "title": "ประกาศเปิดภาคเรียนใหม่",
  "content": "แจ้งกำหนดการเปิดภาคเรียนที่ 1 ปีการศึกษา 2025",
  "priority": "high",
  "target_audience": "all",
  "is_published": true
}
```

### 8. **Teacher Account Management (จัดการบัญชีครู)**

#### API Endpoints
```
GET    /teacher-accounts            # ดึงรายชื่อบัญชีครู
POST   /teacher-accounts            # สร้างบัญชีครู
PUT    /teacher-accounts/{id}       # แก้ไขบัญชีครู
DELETE /teacher-accounts/{id}       # ลบบัญชีครู
POST   /teacher-accounts/{id}/reset-password  # รีเซ็ตรหัสผ่าน
```

#### Request/Response Data
```json
// POST Request
{
  "teacher_id": 1,
  "username": "teacher01",
  "email": "teacher01@school.com",
  "password": "temp123456",
  "is_active": true
}
```

### 9. **System Settings (การตั้งค่าระบบ)**

#### Code Length Settings Schema
```sql
CREATE TABLE code_settings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    teacher_code_digits TINYINT DEFAULT 3,
    student_code_digits TINYINT DEFAULT 3,
    updated_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
GET    /settings/codes              # ดึงการตั้งค่าจำนวนหลักรหัส
PUT    /settings/codes              # แก้ไขการตั้งค่าจำนวนหลักรหัส
```

### 10. **Leave Report System (สรุปรายงาน)**

#### API Endpoints
```
GET    /reports/students/count      # จำนวนนักเรียนตามระดับ
GET    /reports/teachers/count      # จำนวนครูตามตำแหน่ง
GET    /reports/attendance/summary  # สรุปการเข้าเรียน
GET    /reports/leave/summary       # สรุปการลา
```

#### Response Data
```json
// GET /reports/students/count
{
  "total": 500,
  "by_education_stage": {
    "อนุบาลศึกษา": 120,
    "ประถมศึกษา": 280,
    "มัธยมศึกษา": 100
  },
  "by_grade": {
    "อ.1": 60,
    "อ.2": 60,
    "ป.1": 50,
    // ...
  }
}
```

---

## 👨‍🏫 **TEACHER PORTAL - ระบบครู**

### 1. **Teacher Dashboard (หน้าแรกครู)**

#### Teacher Info API
```
GET /teachers/me/info               # ข้อมูลครูที่ล็อกอิน
GET /teachers/me/homeroom           # ชั้นประจำที่ดูแล
GET /teachers/me/students           # นักเรียนในความรับผิดชอบ
```

#### Response Data
```json
// GET /teachers/me/info
{
  "id": 1,
  "teacher_code": "TR001",
  "full_name": "นาย สมชาย ใจดี",
  "position": "ครูประจำชั้น ป.1/1",
  "homeroom": {
    "education_stage": "ประถมศึกษา",
    "grade": "ป.1",
    "room": "1",
    "student_count": 30
  }
}
```

### 2. **Student Management for Teachers (จัดการนักเรียนสำหรับครู)**

#### API Endpoints
```
GET /teachers/me/students                    # นักเรียนในความรับผิดชอบ
GET /teachers/me/students/{id}               # ข้อมูลนักเรียนคนหนึ่ง
PUT /teachers/me/students/{id}/notes         # บันทึกหมายเหตุนักเรียน
```

### 3. **Attendance Management (การเข้าชั้นเรียน)**

#### Attendance Schema
```sql
CREATE TABLE attendances (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
    teacher_id BIGINT REFERENCES teachers(id) ON DELETE SET NULL,
    attendance_date DATE NOT NULL,
    status ENUM('present', 'absent', 'late', 'sick_leave', 'personal_leave') NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_attendance (student_id, attendance_date)
);
```

#### API Endpoints
```
GET    /attendances/date/{date}     # การเข้าเรียนตามวันที่
POST   /attendances                 # บันทึกการเข้าเรียน
PUT    /attendances/{id}            # แก้ไขการเข้าเรียน
GET    /attendances/student/{id}    # ประวัติการเข้าเรียนของนักเรียน
```

### 4. **Leave Request Management (จัดการคำร้องลา)**

#### Leave Request Schema
```sql
CREATE TABLE leave_requests (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
    requester_type ENUM('parent', 'student') NOT NULL,
    requester_id BIGINT NOT NULL,
    leave_type ENUM('sick', 'personal', 'family', 'emergency') NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    reviewed_by BIGINT REFERENCES teachers(id),
    reviewed_at TIMESTAMP NULL,
    review_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
GET    /leave-requests/pending      # คำร้องลารอพิจารณา
POST   /leave-requests/{id}/approve # อนุมัติคำร้องลา
POST   /leave-requests/{id}/reject  # ปฏิเสธคำร้องลา
GET    /leave-requests/history      # ประวัติการพิจารณา
```

### 5. **Teacher Announcements (ประกาศสำหรับครู)**

#### API Endpoints
```
GET    /announcements/teacher       # ประกาศสำหรับครู
POST   /announcements/teacher       # สร้างประกาศ (ส่งให้ผู้ปกครอง)
```

### 6. **Teacher Profile Management (จัดการโปรไฟล์ครู)**

#### API Endpoints
```
GET    /teachers/me/profile         # ข้อมูลโปรไฟล์
PUT    /teachers/me/profile         # แก้ไขโปรไฟล์
POST   /teachers/me/change-password # เปลี่ยนรหัสผ่าน
```

---

## 👨‍👩‍👧‍👦 **PARENT PORTAL - ระบบผู้ปกครอง**

### 1. **Parent Registration (สมัครสมาชิกผู้ปกครอง)**

#### Parent Schema
```sql
CREATE TABLE parents (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    national_id VARCHAR(13) UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    occupation VARCHAR(100),
    pdpa_accepted BOOLEAN DEFAULT FALSE,
    pdpa_accepted_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
POST /auth/register/parent          # สมัครสมาชิกผู้ปกครอง
POST /auth/verify-otp               # ยืนยัน OTP
```

### 2. **Child Connection (เชื่อมต่อบุตรหลาน)**

#### Parent-Child Relationship Schema
```sql
CREATE TABLE parent_children (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    parent_id BIGINT REFERENCES parents(id) ON DELETE CASCADE,
    student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
    relationship ENUM('father', 'mother', 'guardian', 'relative') NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_parent_child (parent_id, student_id)
);
```

#### API Endpoints
```
POST   /parents/me/children/connect  # เชื่อมต่อบุตรหลาน
GET    /parents/me/children          # รายชื่อบุตรหลาน
DELETE /parents/me/children/{id}     # ยกเลิกการเชื่อมต่อ
```

#### Request/Response Data
```json
// POST /parents/me/children/connect
{
  "student_id": "STU001",
  "student_name": "เด็กชาย สมชาย ทองดี",
  "birth_date": "2015-05-15",
  "relationship": "father"
}
```

### 3. **Attendance History (ประวัติการเข้า-ออก)**

#### API Endpoints
```
GET /parents/me/children/{id}/attendance        # ประวัติการเข้าเรียน
GET /parents/me/children/{id}/attendance/summary # สรุปการเข้าเรียน
```

#### Response Data
```json
// GET attendance/summary
{
  "student_id": 1,
  "month": "2025-01",
  "total_days": 20,
  "present_days": 18,
  "absent_days": 1,
  "late_days": 1,
  "attendance_rate": 90
}
```

### 4. **Leave Request System (ระบบขอลา)**

#### API Endpoints
```
POST /parents/me/leave-requests      # ส่งคำร้องลา
GET  /parents/me/leave-requests      # ประวัติคำร้องลา
GET  /parents/me/leave-requests/{id} # รายละเอียดคำร้องลา
```

#### Request Data
```json
// POST leave request
{
  "student_id": 1,
  "leave_type": "sick",
  "start_date": "2025-01-15",
  "end_date": "2025-01-15",
  "reason": "ไข้หวัด ต้องไปหาหมอ",
  "documents": ["medical_certificate.pdf"]
}
```

### 5. **Notification System (ระบบแจ้งเตือน)**

#### Notification Schema
```sql
CREATE TABLE notifications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    recipient_type ENUM('parent', 'teacher', 'admin') NOT NULL,
    recipient_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('announcement', 'leave_status', 'attendance_alert', 'system') NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    related_id BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### API Endpoints
```
GET    /notifications               # การแจ้งเตือนทั้งหมด
PUT    /notifications/{id}/read     # ทำเครื่องหมายอ่านแล้ว
DELETE /notifications/{id}          # ลบการแจ้งเตือน
GET    /notifications/settings      # ตั้งค่าการแจ้งเตือน
PUT    /notifications/settings      # แก้ไขการตั้งค่า
```

### 6. **News & Announcements (ข่าวสาร)**

#### API Endpoints
```
GET /news                           # ข่าวสารทั้งหมด
GET /news/{id}                      # รายละเอียดข่าว
GET /announcements/parent           # ประกาศสำหรับผู้ปกครอง
```

### 7. **Parent Profile Management (จัดการโปรไฟล์)**

#### API Endpoints
```
GET /parents/me/profile             # ข้อมูลโปรไฟล์
PUT /parents/me/profile             # แก้ไขโปรไฟล์
POST /parents/me/change-password    # เปลี่ยนรหัสผ่าน
DELETE /parents/me/account          # ลบบัญชี
```

### 8. **App Settings (ตั้งค่าแอป)**

#### Parent Settings Schema
```sql
CREATE TABLE parent_settings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    parent_id BIGINT REFERENCES parents(id) ON DELETE CASCADE,
    notification_attendance BOOLEAN DEFAULT TRUE,
    notification_announcements BOOLEAN DEFAULT TRUE,
    notification_leave_status BOOLEAN DEFAULT TRUE,
    language VARCHAR(5) DEFAULT 'th',
    theme VARCHAR(10) DEFAULT 'light',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## 🔌 **API Common Specifications**

### Authentication Headers
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
Accept: application/json
```

### Standard Response Format
```json
{
  "success": true,
  "data": {},
  "message": "Success",
  "timestamp": "2025-01-15T10:30:00Z"
}
```

### Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "ข้อมูลไม่ถูกต้อง",
    "details": {
      "first_name": "กรุณากรอกชื่อ"
    }
  },
  "timestamp": "2025-01-15T10:30:00Z"
}
```

### Pagination Format
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "current_page": 1,
      "per_page": 20,
      "total": 100,
      "last_page": 5
    }
  }
}
```

### File Upload Endpoints
```
POST /upload/documents              # อัปโหลดเอกสาร
POST /upload/images                 # อัปโหลดรูปภาพ
POST /upload/excel                  # อัปโหลดไฟล์ Excel
```

---

## 📊 **Database Indexes & Performance**

### Recommended Indexes
```sql
-- User authentication
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Student queries
CREATE INDEX idx_students_student_id ON students(student_id);
CREATE INDEX idx_students_grade_room ON students(grade, room);
CREATE INDEX idx_students_education_stage ON students(education_stage);

-- Teacher queries
CREATE INDEX idx_teachers_teacher_code ON teachers(teacher_code);

-- Attendance queries
CREATE INDEX idx_attendances_student_date ON attendances(student_id, attendance_date);
CREATE INDEX idx_attendances_date ON attendances(attendance_date);

-- Leave requests
CREATE INDEX idx_leave_requests_student ON leave_requests(student_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);

-- Notifications
CREATE INDEX idx_notifications_recipient ON notifications(recipient_type, recipient_id);
CREATE INDEX idx_notifications_unread ON notifications(recipient_type, recipient_id, is_read);
```

---

## 🛡️ **Security Considerations**

### Data Protection
- JWT tokens ควรมี expiration time (24 hours)
- Password hashing ด้วย bcrypt หรือ Argon2
- Input validation และ sanitization
- SQL injection protection
- CORS configuration
- Rate limiting

### Role-based Access Control
```javascript
// Middleware example
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};
```

### File Upload Security
- File type validation
- File size limits
- Virus scanning
- Secure file storage

---

## 📈 **Performance Recommendations**

### Database Optimization
- Connection pooling
- Query optimization
- Proper indexing
- Database caching (Redis)

### API Optimization
- Response caching
- Compression (gzip)
- CDN for static files
- API rate limiting

### Monitoring
- Error logging
- Performance monitoring
- Database slow query logs
- API response time tracking

---

## 🚀 **Deployment Configuration**

### Environment Variables
```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=studentplus
DB_USER=studentplus_user
DB_PASSWORD=secure_password

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# File Storage
UPLOAD_PATH=/uploads
MAX_FILE_SIZE=10MB

# Email (for notifications)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=noreply@school.com
MAIL_PASSWORD=email_password

# SMS (for OTP)
SMS_API_KEY=your_sms_api_key
SMS_SENDER=SchoolSystem
```

---

## 📝 **API Testing Checklist**

### Authentication Tests
- [ ] User registration
- [ ] User login
- [ ] Token refresh
- [ ] Role-based access

### CRUD Operations
- [ ] Create operations
- [ ] Read operations with pagination
- [ ] Update operations
- [ ] Delete operations
- [ ] Search functionality

### File Operations
- [ ] File upload
- [ ] File download
- [ ] Excel import/export

### Error Handling
- [ ] Validation errors
- [ ] Authentication errors
- [ ] Authorization errors
- [ ] Server errors

---

**สร้างโดย:** StudentPlus Development Team
**อัพเดตล่าสุด:** 15 มกราคม 2025
**เวอร์ชั่น:** 1.0.0