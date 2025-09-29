// src/utils/apiHelpers.js
import { toast } from '../hooks/useToast';

export function handleApiError(error, context = '') {
  console.error(`[${context}] API Error:`, error);
  
  const status = error?.status ?? 0;
  const message = error?.payload?.error || error?.payload?.message || error?.message || 'เกิดข้อผิดพลาด';
  
  switch (status) {
    case 0:
      return {
        title: 'เครือข่ายขัดข้อง',
        message: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่อ',
        variant: 'error',
        shouldRedirect: false
      };
    
    case 401:
      return {
        title: 'เซสชันหมดอายุ',
        message: 'กรุณาล็อกอินใหม่',
        variant: 'error',
        shouldRedirect: true,
        redirectTo: '/login'
      };
    
    case 403:
      return {
        title: 'ไม่มีสิทธิ์',
        message: 'คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้',
        variant: 'error',
        shouldRedirect: false
      };
    
    case 404:
      return {
        title: 'ไม่พบข้อมูล',
        message: 'ยังไม่มีข้อมูลในระบบ',
        variant: 'warning',
        shouldRedirect: false
      };
    
    case 500:
      return {
        title: 'เซิร์ฟเวอร์ขัดข้อง',
        message: 'ระบบกำลังมีปัญหา กรุณาลองใหม่ในภายหลัง',
        variant: 'error',
        shouldRedirect: false
      };
    
    default:
      return {
        title: `เกิดข้อผิดพลาด (${status})`,
        message,
        variant: 'error',
        shouldRedirect: false
      };
  }
}

export function showApiError(error, context = '') {
  const errorInfo = handleApiError(error, context);
  
  toast({
    title: errorInfo.title,
    message: errorInfo.message,
    variant: errorInfo.variant
  });
  
  if (errorInfo.shouldRedirect) {
    setTimeout(() => {
      window.location.href = errorInfo.redirectTo;
    }, 2000);
  }
  
  return errorInfo;
}

export function normalizeApiResponse(response) {
  if (!response) return [];
  
  // Handle different API response formats
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.results)) return response.results;
  
  return [];
}

export async function withApiErrorHandling(apiCall, context = '', options = {}) {
  const { fallback = [], showError = true } = options;

  try {
    const response = await apiCall();
    console.log(`[${context}] API Response:`, response); // Debug log

    // Improved response handling
    let data = normalizeApiResponse(response);

    return {
      success: true,
      data: data,
      error: null,
      usingMock: false
    };
  } catch (error) {
    console.error(`[${context}] API Error:`, error); // Debug log

    const errorInfo = handleApiError(error, context);

    if (showError) {
      showApiError(error, context);
    }

    // Try to use mock data as fallback
    let mockData = fallback;
    try {
      const mockFallback = await import('../utils/mockFallback');
      if (mockFallback.default && typeof mockFallback.default.getStudents === 'function') {
        mockData = mockFallback.default.getStudents();
      }
    } catch (mockError) {
      console.log(`[${context}] Mock fallback not available:`, mockError);
    }

    return {
      success: false,
      data: mockData,
      error: errorInfo,
      usingMock: true
    };
  }
}