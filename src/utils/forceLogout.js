// src/utils/forceLogout.js
// ล้าง cache อย่างสมบูรณ์และ force logout

import { clearAllData } from '../features/auth/authStorage';

export function forceCompleteLogout() {
  console.log('[ForceLogout] Starting complete logout process...');

  // 1. ล้าง auth storage ทั้งหมด
  clearAllData();

  // 2. ล้าง localStorage ทั้งหมด (ยกเว้น PDPA settings)
  try {
    const keysToKeep = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('pdpa_')) {
        keysToKeep.push({ key, value: localStorage.getItem(key) });
      }
    }

    localStorage.clear();

    // คืนค่า PDPA settings
    keysToKeep.forEach(({ key, value }) => {
      localStorage.setItem(key, value);
    });

    console.log('[ForceLogout] localStorage cleared (kept PDPA settings)');
  } catch (e) {
    console.warn('[ForceLogout] Failed to clear localStorage:', e);
  }

  // 3. ล้าง sessionStorage ทั้งหมด
  try {
    sessionStorage.clear();
    console.log('[ForceLogout] sessionStorage cleared');
  } catch (e) {
    console.warn('[ForceLogout] Failed to clear sessionStorage:', e);
  }

  // 4. ล้าง React components state ด้วย custom event
  try {
    window.dispatchEvent(new CustomEvent('forceLogout', {
      detail: {
        timestamp: Date.now(),
        action: 'complete_logout',
        clearAll: true
      }
    }));
    console.log('[ForceLogout] Force logout event dispatched');
  } catch (e) {
    console.warn('[ForceLogout] Failed to dispatch force logout event:', e);
  }

  // 5. ล้าง memory caches
  try {
    if (window.caches) {
      window.caches.keys().then(names => {
        names.forEach(name => {
          window.caches.delete(name);
        });
        console.log('[ForceLogout] Browser caches cleared');
      });
    }
  } catch (e) {
    console.warn('[ForceLogout] Failed to clear browser caches:', e);
  }

  // 6. ล้าง any global variables ที่อาจเก็บ state
  try {
    if (window.appState) {
      window.appState = {};
    }
    if (window.userCache) {
      window.userCache = {};
    }
    if (window.queryClient) {
      window.queryClient.clear();
      console.log('[ForceLogout] Query client cleared');
    }
  } catch (e) {
    console.warn('[ForceLogout] Failed to clear global state:', e);
  }

  // 7. Force reload page หลังจาก delay เล็กน้อย
  setTimeout(() => {
    console.log('[ForceLogout] Forcing page reload...');

    // ลบ URL hash ถ้ามี
    if (window.location.hash) {
      window.location.hash = '';
    }

    // Force reload with cache bypass
    window.location.replace('/login?t=' + Date.now());
  }, 300);
}

// สำหรับใช้ debug ใน console
if (typeof window !== 'undefined') {
  window.forceCompleteLogout = forceCompleteLogout;
}