ฃ# StudentPlus API Connection Setup

## 🚀 **Quick Start**

### 1. Environment Configuration
StudentPlus frontend ตอนนี้เชื่อมต่อกับ API ที่: `https://06787fa88fc1.ngrok-free.app`

ตั้งค่าใน `.env`:
```env
VITE_API_BASE_URL=https://06787fa88fc1.ngrok-free.app
VITE_API_DEBUG=1
```

### 2. API Endpoints ที่พร้อมใช้งาน

#### Authentication
- `POST /auth/login` - เข้าสู่ระบบ
- `GET /auth/me` - ข้อมูลผู้ใช้ปัจจุบัน
- `POST /auth/refresh` - รีเฟรช token

#### Admin Portal
- `GET /schools` - ข้อมูลโรงเรียน
- `GET /students` - รายชื่อนักเรียน
- `GET /teachers` - รายชื่อครู
- `GET /homerooms` - ข้อมูลครูประจำชั้น
- `GET /calendar` - ปฏิทินการศึกษา
- `GET /announcements` - ประกาศ

#### Teacher Portal
- `GET /attendances` - การเข้าเรียน
- `GET /leave-requests` - คำร้องลา

#### Parent Portal
- `GET /notifications` - การแจ้งเตือน

## 🔧 **Development Features**

### Debug Mode
เปิด `VITE_API_DEBUG=1` เพื่อดู:
- HTTP request/response logs
- API error details
- Token information

### API-Only Mode
ระบบได้ถูกปรับให้เชื่อมต่อกับ Real API เท่านั้น:
1. **Real API Only** → เชื่อมต่อกับ ngrok เท่านั้น
2. **No Mock Fallback** → ไม่มีระบบ fallback ไป mock data แล้ว

### Demo Accounts
```javascript
// Admin (✅ Working)
username: 'Admin'
password: '1234'

// Teacher (❌ Not Available Yet)
username: 'teacher01'
password: 'teacher123'

// Parent (❌ Not Available Yet)
username: 'parent01'
password: 'parent123'
```

## 📋 **Testing API Connection**

### 1. Login Test
ไปที่ http://localhost:5174/ และ:
1. เลือก role ที่ต้องการ
2. ใช้ demo account login
3. ดู console log สำหรับการเชื่อมต่อ API

### 2. Browser Console
ตรวจสอบใน Browser Developer Tools:
```
[API] Attempting Real API login... /auth/login
[HTTP →] POST https://06787fa88fc1.ngrok-free.app/auth/login
```

## 🛠️ **API Development Notes**

### Request Headers
```javascript
{
  'Accept': 'application/json',
  'Content-Type': 'application/json',
  'Authorization': 'Bearer {token}',
  'ngrok-skip-browser-warning': 'true'
}
```

### Response Format Expected
```json
{
  "success": true,
  "data": {},
  "message": "Success"
}
```

### Error Format Expected
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message in Thai"
  }
}
```

## 🔧 **Backend Developer Guide**

### Authentication Flow
1. `POST /auth/login` → returns `{token, refresh_token, user}`
2. Subsequent requests include `Authorization: Bearer {token}`
3. 401 response triggers automatic refresh

### Required Endpoints (Priority Order)

#### High Priority
1. `POST /auth/login` - Basic authentication
2. `GET /auth/me` - User profile
3. `GET /students` - Student listing
4. `GET /teachers` - Teacher listing

#### Medium Priority
5. `GET /schools` - School information
6. `GET /homerooms` - Homeroom assignments
7. `POST /students` - Create student
8. `POST /teachers` - Create teacher

#### Low Priority
9. Calendar, Announcements, Reports
10. File upload endpoints

### CORS Configuration
```javascript
// Required for ngrok
app.use(cors({
  origin: ['http://localhost:5174', 'http://localhost:5173'],
  credentials: true
}));
```

## 🔍 **Troubleshooting**

### Common Issues

#### 1. CORS Errors
**Problem**: `Access-Control-Allow-Origin` errors
**Solution**: Configure CORS on backend server

#### 2. Network Timeout
**Problem**: Request timeout after 10 seconds
**Solution**: Check ngrok tunnel is active

#### 3. Invalid JSON Response
**Problem**: Receiving HTML instead of JSON
**Solution**: Ensure API returns proper JSON content-type

#### 4. Authentication Failures
**Problem**: 401 Unauthorized
**Solution**: Check token format and authentication logic

### Debug Commands
```bash
# Test API directly
curl -X POST https://06787fa88fc1.ngrok-free.app/auth/login \
  -H "Content-Type: application/json" \
  -H "ngrok-skip-browser-warning: true" \
  -d '{"username":"Admin","password":"1234"}'

# Check if API is responding
curl https://06787fa88fc1.ngrok-free.app/health
```

## 📝 **API Documentation Reference**

ดูรายละเอียดครบถ้วนใน `backend.md` สำหรับ:
- Database schema ทั้งหมด
- API endpoints ทุกตัว
- Request/Response examples
- Security requirements

---

**อัพเดตล่าสุด:** 15 กันยายน 2025
**API URL:** https://06787fa88fc1.ngrok-free.app
