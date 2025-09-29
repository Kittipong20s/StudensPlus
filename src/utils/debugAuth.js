// src/utils/debugAuth.js
// Debug helper สำหรับตรวจสอบปัญหา Auth และ Cache

import { getToken, getUser, clearAllData } from '../features/auth/authStorage';
import { clearComponentCache, forceComponentReload } from './cacheManager';

/**
 * แสดงสถานะ Auth ปัจจุบัน
 */
export function showAuthStatus() {
  console.log('=== AUTH STATUS ===');
  console.log('Token:', getToken() ? `${getToken().slice(0, 20)}...` : 'No token');
  console.log('User:', getUser());

  // แสดง localStorage keys ที่เกี่ยวข้องกับ auth
  const authKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (
      key.startsWith('auth_') ||
      key.startsWith('pdpa_') ||
      key.includes('token') ||
      key.includes('user')
    )) {
      authKeys.push(`${key}: ${localStorage.getItem(key)?.slice(0, 50)}...`);
    }
  }
  console.log('Auth localStorage keys:', authKeys);
}

/**
 * แสดงสถานะ Cache ปัจจุบัน
 */
export function showCacheStatus() {
  console.log('=== CACHE STATUS ===');
  const cacheKeys = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (
      key.startsWith('student_') ||
      key.startsWith('teacher_') ||
      key.startsWith('homeroom_') ||
      key.startsWith('dashboard_') ||
      key.includes('_cache') ||
      key.includes('att_overrides_')
    )) {
      cacheKeys.push(key);
    }
  }

  console.log(`Found ${cacheKeys.length} cache keys:`, cacheKeys);
  return cacheKeys;
}

/**
 * ล้าง Auth และ Cache อย่างสมบูรณ์
 */
export function forceCleanAll() {
  console.log('=== FORCE CLEAN ALL ===');

  showAuthStatus();
  showCacheStatus();

  console.log('Clearing all auth data...');
  clearAllData();

  console.log('Clearing component cache...');
  clearComponentCache();

  console.log('Force component reload...');
  forceComponentReload();

  setTimeout(() => {
    console.log('=== AFTER CLEANUP ===');
    showAuthStatus();
    showCacheStatus();
    console.log('✅ Force cleanup completed!');
  }, 1000);
}

/**
 * เปรียบเทียบ Token และ User ก่อน/หลัง Login
 */
export function compareAuthStates(beforeState, afterState) {
  console.log('=== AUTH COMPARISON ===');
  console.log('Before:', beforeState);
  console.log('After:', afterState);

  if (beforeState.token === afterState.token) {
    console.warn('⚠️ WARNING: Token ไม่เปลี่ยน - อาจมี cache issue');
  }

  if (beforeState.user?.id === afterState.user?.id) {
    console.warn('⚠️ WARNING: User ID ไม่เปลี่ยน - อาจมี cache issue');
  }

  if (beforeState.user?.username === afterState.user?.username) {
    console.warn('⚠️ WARNING: Username ไม่เปลี่ยน - อาจมี cache issue');
  }
}

/**
 * แสดงข้อมูลทั้งหมดใน localStorage
 */
export function showAllLocalStorage() {
  console.log('=== ALL LOCALSTORAGE ===');
  const allData = {};

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      const value = localStorage.getItem(key);
      allData[key] = value?.length > 100 ? `${value.slice(0, 100)}...` : value;
    }
  }

  console.table(allData);
  return allData;
}

/**
 * แสดงข้อมูลทั้งหมดใน sessionStorage
 */
export function showAllSessionStorage() {
  console.log('=== ALL SESSIONSTORAGE ===');
  const allData = {};

  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);
    if (key) {
      const value = sessionStorage.getItem(key);
      allData[key] = value?.length > 100 ? `${value.slice(0, 100)}...` : value;
    }
  }

  console.table(allData);
  return allData;
}

/**
 * ล้างทุกอย่างยกเว้น PDPA
 */
export function emergencyCleanup() {
  console.log('=== EMERGENCY CLEANUP ===');

  // เก็บ PDPA settings
  const pdpaKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('pdpa_')) {
      pdpaKeys.push({ key, value: localStorage.getItem(key) });
    }
  }

  // ล้างทั้งหมด
  localStorage.clear();
  sessionStorage.clear();

  // คืน PDPA
  pdpaKeys.forEach(({ key, value }) => {
    localStorage.setItem(key, value);
  });

  console.log('✅ Emergency cleanup completed!');
  console.log('Kept PDPA keys:', pdpaKeys);

  // Force reload
  setTimeout(() => {
    window.location.replace('/login?emergency=' + Date.now());
  }, 1000);
}

// Export สำหรับใช้ใน browser console
window.debugAuth = {
  showAuthStatus,
  showCacheStatus,
  forceCleanAll,
  compareAuthStates,
  showAllLocalStorage,
  showAllSessionStorage,
  emergencyCleanup
};

console.log('🔍 Debug Auth Tools loaded! ใช้ window.debugAuth ใน console');
console.log('🆘 Emergency cleanup: window.debugAuth.emergencyCleanup()');
console.log('📊 Show all storage: window.debugAuth.showAllLocalStorage()');