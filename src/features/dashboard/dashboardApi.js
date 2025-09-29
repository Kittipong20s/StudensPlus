// src/features/dashboard/dashboardApi.js
import http from '../../api/http';

export async function getDailyDashboard(date, classroom) {
  try {
    console.log('📡 API: Calling getDailyDashboard with date:', date, 'classroom:', classroom);

    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (classroom) params.append('classroom', classroom);

    const response = await http.get(`/teacher/dashboard/daily?${params.toString()}`);
    console.log('📊 API: Dashboard response:', response);

    return {
      holiday: response.holiday || { isHoliday: false, name: '' },
      attendance: response.rows || [],
      rows: response.rows || []
    };
  } catch (error) {
    console.error('❌ API: Error fetching daily dashboard:', error);

    // Fallback to empty data on error
    return {
      holiday: { isHoliday: false, name: '' },
      attendance: [],
      rows: []
    };
  }
}

export async function listStudents() {
  try {
    console.log('📡 API: Calling listStudents for teacher');

    // เรียกข้อมูลนักเรียนของครูเฉพาะที่ครูคนนั้นดูแล
    const response = await http.get('/teacher/students');
    console.log('👥 API: Teacher students response:', response);

    // Handle different response formats
    const students = Array.isArray(response) ? response :
                     (response.data && Array.isArray(response.data)) ? response.data :
                     (response.students && Array.isArray(response.students)) ? response.students :
                     [];

    console.log('👥 API: Processed students:', students.length, 'students found');

    return {
      data: students,
      students: students
    };
  } catch (error) {
    console.error('❌ API: Error fetching teacher students:', error);

    // Fallback: try the general students endpoint if teacher-specific fails
    try {
      console.log('📡 API: Fallback to general students endpoint');
      const fallbackResponse = await http.get('/students');
      console.log('👥 API: Fallback students response:', fallbackResponse);

      const students = Array.isArray(fallbackResponse) ? fallbackResponse :
                      (fallbackResponse.data && Array.isArray(fallbackResponse.data)) ? fallbackResponse.data :
                      (fallbackResponse.students && Array.isArray(fallbackResponse.students)) ? fallbackResponse.students :
                      [];

      return {
        data: students,
        students: students
      };
    } catch (fallbackError) {
      console.error('❌ API: Both teacher and general students endpoints failed:', fallbackError);

      // Final fallback to empty data
      return {
        data: [],
        students: []
      };
    }
  }
}

export async function updateStudentStatusForDate(studentId, date, status, note, operator) {
  try {
    console.log('📡 API: Calling updateStudentStatusForDate with:', { studentId, date, status, note, operator });

    const payload = {
      student_id: parseInt(studentId),
      date: date,
      status: status,
      note: note || '',
      operator: operator || '',
      retro: false // assume not retroactive unless specified
    };

    const response = await http.post('/teacher/attendance/mark', payload);
    console.log('✅ API: Attendance mark response:', response);

    return {
      success: true,
      message: 'อัพเดทสถานะเรียบร้อย',
      data: response
    };
  } catch (error) {
    console.error('❌ API: Error updating student status:', error);
    throw error;
  }
}

export async function getTeacherStudents(classroom) {
  try {
    console.log('📡 API: Calling getTeacherStudents with classroom:', classroom);

    const params = new URLSearchParams();
    if (classroom) params.append('classroom', classroom);

    const response = await http.get(`/teacher/students?${params.toString()}`);
    console.log('👥 API: Teacher students response:', response);

    // Handle different response formats
    const students = Array.isArray(response) ? response :
                    (response.data && Array.isArray(response.data)) ? response.data :
                    (response.students && Array.isArray(response.students)) ? response.students :
                    [];

    console.log('👥 API: Processed students:', students.length, 'students found for classroom:', classroom);

    return {
      data: students,
      students: students
    };
  } catch (error) {
    console.error('❌ API: Error fetching teacher students:', error);

    // Fallback: try the general listStudents function
    try {
      console.log('📡 API: Fallback to listStudents function');
      return await listStudents();
    } catch (fallbackError) {
      console.error('❌ API: Both teacher students endpoints failed:', fallbackError);

      // Final fallback to empty data
      return {
        data: [],
        students: []
      };
    }
  }
}

export async function getTeacherClassrooms() {
  try {
    console.log('📡 API: Calling getTeacherClassrooms');

    const response = await http.get('/teacher/classrooms');
    console.log('🏫 API: Teacher classrooms response:', response);

    // Handle different response formats
    const classrooms = Array.isArray(response) ? response :
                      (response.data && Array.isArray(response.data)) ? response.data :
                      (response.classrooms && Array.isArray(response.classrooms)) ? response.classrooms :
                      [];

    console.log('🏫 API: Processed classrooms:', classrooms.length, 'classrooms found');

    return {
      data: classrooms,
      classrooms: classrooms
    };
  } catch (error) {
    console.error('❌ API: Error fetching teacher classrooms:', error);

    // Fallback to empty data on error
    return {
      data: [],
      classrooms: []
    };
  }
}