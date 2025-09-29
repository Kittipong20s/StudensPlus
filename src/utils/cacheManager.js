// src/utils/cacheManager.js
// จัดการการล้าง cache ข้อมูลเมื่อเปลี่ยนผู้ใช้

/**
 * ล้าง React component state และ localStorage cache
 * ใช้เมื่อออกจากระบบหรือเปลี่ยนผู้ใช้
 */
export function clearComponentCache() {
  // ลบ localStorage keys ที่เกี่ยวข้องกับ app data
  const keysToRemove = [];

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && shouldRemoveKey(key)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => {
      try {
        localStorage.removeItem(key);
        console.log('[Cache] Removed:', key);
      } catch (e) {
        console.warn('[Cache] Failed to remove:', key, e);
      }
    });

    console.log(`[Cache] Cleared ${keysToRemove.length} cached items`);
  } catch (e) {
    console.warn('[Cache] Error clearing cache:', e);
  }
}

/**
 * ตรวจสอบว่า key ควรถูกลบหรือไม่
 */
function shouldRemoveKey(key) {
  const patterns = [
    // Teacher Dashboard cache
    'att_overrides_',
    'teacher_dashboard_',
    'daily_dashboard_',

    // Student data cache
    'student_list_',
    'student_data_',
    'student_cache_',

    // Teacher data cache
    'teacher_list_',
    'teacher_data_',
    'teacher_cache_',

    // Homeroom cache
    'homeroom_',
    'classroom_',

    // School data cache
    'school_info',
    'school_data',

    // General app cache
    'api_cache_',
    'dashboard_',
    '_cache',
    'last_fetch_',
    'data_timestamp_'
  ];

  return patterns.some(pattern => key.includes(pattern));
}

/**
 * ล้าง cache เฉพาะ user-specific data
 * เก็บ global settings ไว้
 */
export function clearUserSpecificCache() {
  const keysToRemove = [];

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && isUserSpecificKey(key)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.warn('[Cache] Failed to remove user-specific key:', key, e);
      }
    });

    console.log(`[Cache] Cleared ${keysToRemove.length} user-specific items`);
  } catch (e) {
    console.warn('[Cache] Error clearing user-specific cache:', e);
  }
}

function isUserSpecificKey(key) {
  const userSpecificPatterns = [
    'att_overrides_',
    'teacher_dashboard_',
    'daily_dashboard_',
    'student_list_',
    'teacher_list_',
    'homeroom_assignments_',
    'user_preferences_'
  ];

  return userSpecificPatterns.some(pattern => key.includes(pattern));
}

/**
 * Force reload React components by clearing their cached data
 */
export function forceComponentReload() {
  // ส่งสัญญาณให้ components reload ข้อมูล
  window.dispatchEvent(new CustomEvent('userChanged', {
    detail: { timestamp: Date.now() }
  }));

  // ล้าง cache ข้อมูล
  clearUserSpecificCache();
}