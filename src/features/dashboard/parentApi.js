// src/features/dashboard/parentApi.js
import http from '../../api/http';

export async function getParentChildren() {
  try {
    console.log('📡 API: Calling getParentChildren');

    const response = await http.get('/parent/children');
    console.log('👥 API: Parent children response:', response);

    // Handle different response formats
    const children = Array.isArray(response) ? response :
                    (response.data && Array.isArray(response.data)) ? response.data :
                    (response.children && Array.isArray(response.children)) ? response.children :
                    [];

    console.log('👥 API: Processed children:', children.length, 'children found');

    return {
      data: children,
      children: children
    };
  } catch (error) {
    console.error('❌ API: Error fetching parent children:', error);

    // Fallback to empty data on error
    return {
      data: [],
      children: []
    };
  }
}

export async function getChildDetails(childId) {
  try {
    console.log('📡 API: Calling getChildDetails with childId:', childId);

    const response = await http.get(`/parent/children/${childId}`);
    console.log('👤 API: Child details response:', response);

    return {
      success: true,
      data: response || {}
    };
  } catch (error) {
    console.error('❌ API: Error fetching child details:', error);

    // Fallback to empty object
    return {
      success: false,
      data: {}
    };
  }
}

export async function getChildAttendance(childId, startDate, endDate) {
  try {
    console.log('📡 API: Calling getChildAttendance with childId:', childId, 'startDate:', startDate, 'endDate:', endDate);

    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    const response = await http.get(`/parent/children/${childId}/attendance?${params.toString()}`);
    console.log('📊 API: Child attendance response:', response);

    // Handle different response formats
    const attendance = Array.isArray(response) ? response :
                      (response.data && Array.isArray(response.data)) ? response.data :
                      (response.attendance && Array.isArray(response.attendance)) ? response.attendance :
                      [];

    return {
      success: true,
      data: attendance
    };
  } catch (error) {
    console.error('❌ API: Error fetching child attendance:', error);

    // Fallback to empty data
    return {
      success: false,
      data: []
    };
  }
}

export async function connectChild(studentCode) {
  try {
    console.log('📡 API: Calling connectChild with studentCode:', studentCode);

    const payload = {
      student_code: studentCode
    };

    const response = await http.post('/parent/children/connect', payload);
    console.log('✅ API: Connect child response:', response);

    return {
      success: true,
      message: 'เชื่อมต่อบุตรหลานสำเร็จ',
      data: response
    };
  } catch (error) {
    console.error('❌ API: Error connecting child:', error);
    throw error;
  }
}

export async function disconnectChild(childId) {
  try {
    console.log('📡 API: Calling disconnectChild with childId:', childId);

    const response = await http.delete(`/parent/children/${childId}`);
    console.log('✅ API: Disconnect child response:', response);

    return {
      success: true,
      message: 'ยกเลิกการเชื่อมต่อบุตรหลานสำเร็จ',
      data: response
    };
  } catch (error) {
    console.error('❌ API: Error disconnecting child:', error);
    throw error;
  }
}

export async function searchStudentForConnection(query) {
  try {
    console.log('📡 API: Calling searchStudentForConnection with query:', query);

    const params = new URLSearchParams();
    params.append('q', query);

    const response = await http.get(`/public/students/search?${params.toString()}`);
    console.log('🔍 API: Student search response:', response);

    // Handle different response formats
    const students = Array.isArray(response) ? response :
                    (response.data && Array.isArray(response.data)) ? response.data :
                    (response.students && Array.isArray(response.students)) ? response.students :
                    [];

    return {
      success: true,
      data: students
    };
  } catch (error) {
    console.error('❌ API: Error searching student:', error);

    return {
      success: false,
      data: []
    };
  }
}