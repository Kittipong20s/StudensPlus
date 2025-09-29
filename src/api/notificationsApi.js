import http from './http';

/**
 * Notifications API module
 * Handles communication with backend notifications endpoints
 */

// Get all notifications for current user
export async function getNotifications({ page = 1, limit = 20, is_read = null, type = null } = {}) {
  try {
    console.log('📬 [NotificationsAPI] Fetching notifications...', { page, limit, is_read, type });

    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    if (is_read !== null) {
      params.append('is_read', is_read.toString());
    }

    if (type) {
      params.append('type', type);
    }

    const response = await http.get(`/notifications?${params.toString()}`);
    console.log('📬 [NotificationsAPI] Fetched notifications:', response);

    return {
      success: true,
      notifications: response.data?.items || [],
      pagination: response.data?.pagination || {}
    };
  } catch (error) {
    console.error('📬 [NotificationsAPI] Error fetching notifications:', error);

    // Return mock data as fallback
    return {
      success: false,
      notifications: getMockNotifications(),
      pagination: {
        current_page: 1,
        per_page: 20,
        total: 3,
        last_page: 1
      },
      error: error.message
    };
  }
}

// Get unread notifications count
export async function getUnreadCount() {
  try {
    console.log('📬 [NotificationsAPI] Fetching unread count...');

    const response = await http.get('/notifications/unread-count');
    console.log('📬 [NotificationsAPI] Unread count:', response);

    return {
      success: true,
      unreadCount: response.data?.unread_count || 0
    };
  } catch (error) {
    console.error('📬 [NotificationsAPI] Error fetching unread count:', error);

    // Return mock count as fallback
    return {
      success: false,
      unreadCount: 2,
      error: error.message
    };
  }
}

// Mark notification as read
export async function markNotificationAsRead(notificationId) {
  try {
    console.log('📬 [NotificationsAPI] Marking as read:', notificationId);

    const response = await http.post(`/notifications/${notificationId}/mark-read`);
    console.log('📬 [NotificationsAPI] Marked as read:', response);

    return {
      success: true,
      notification: response.data
    };
  } catch (error) {
    console.error('📬 [NotificationsAPI] Error marking as read:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Mark all notifications as read
export async function markAllNotificationsAsRead() {
  try {
    console.log('📬 [NotificationsAPI] Marking all as read...');

    const response = await http.post('/notifications/mark-all-read');
    console.log('📬 [NotificationsAPI] Marked all as read:', response);

    return {
      success: true,
      message: response.message
    };
  } catch (error) {
    console.error('📬 [NotificationsAPI] Error marking all as read:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Delete notification
export async function deleteNotification(notificationId) {
  try {
    console.log('📬 [NotificationsAPI] Deleting notification:', notificationId);

    const response = await http.delete(`/notifications/${notificationId}`);
    console.log('📬 [NotificationsAPI] Deleted notification:', response);

    return {
      success: true,
      message: response.message
    };
  } catch (error) {
    console.error('📬 [NotificationsAPI] Error deleting notification:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Create notification (Admin only)
export async function createNotification(notificationData) {
  try {
    console.log('📬 [NotificationsAPI] Creating notification:', notificationData);

    const response = await http.post('/notifications', notificationData);
    console.log('📬 [NotificationsAPI] Created notification:', response);

    return {
      success: true,
      notification: response.data
    };
  } catch (error) {
    console.error('📬 [NotificationsAPI] Error creating notification:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Mock data fallback function
function getMockNotifications() {
  return [
    {
      id: 1,
      recipient_type: 'parent',
      recipient_id: 1,
      type: 'attendance',
      title: 'การเข้าเรียน',
      message: 'บุตรหลานเข้าเรียนสาย วันนี้ 08:15 น.',
      data: null,
      is_read: false,
      read_at: null,
      created_at: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      updated_at: new Date(Date.now() - 1000 * 60 * 30),
      // Frontend compatibility fields
      read: false,
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      priority: 'medium',
      icon: '🕐'
    },
    {
      id: 2,
      recipient_type: 'parent',
      recipient_id: 1,
      type: 'announcement',
      title: 'ประกาศโรงเรียน',
      message: 'งานกีฬาสีประจำปี จัดขึ้นวันที่ 15 มกราคม 2568',
      data: null,
      is_read: false,
      read_at: null,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 2),
      // Frontend compatibility fields
      read: false,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      priority: 'high',
      icon: '📢'
    },
    {
      id: 3,
      recipient_type: 'parent',
      recipient_id: 1,
      type: 'leave_status',
      title: 'คำร้องลา',
      message: 'คำร้องลาป่วยของบุตรหลานได้รับการอนุมัติแล้ว',
      data: null,
      is_read: true,
      read_at: new Date(Date.now() - 1000 * 60 * 60 * 12),
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      updated_at: new Date(Date.now() - 1000 * 60 * 60 * 12),
      // Frontend compatibility fields
      read: true,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      priority: 'medium',
      icon: '🏥'
    }
  ];
}

// Helper function to convert backend notification to frontend format
export function convertNotificationFormat(backendNotification) {
  return {
    ...backendNotification,
    // Map backend fields to frontend expected fields
    read: backendNotification.is_read || false,
    timestamp: new Date(backendNotification.created_at),
    // Add frontend-specific fields
    priority: getNotificationPriority(backendNotification.type),
    icon: getNotificationIcon(backendNotification.type)
  };
}

// Helper function to determine notification priority
function getNotificationPriority(type) {
  switch (type) {
    case 'system':
    case 'announcement':
      return 'high';
    case 'attendance_alert':
    case 'leave_status':
      return 'medium';
    default:
      return 'low';
  }
}

// Helper function to get notification icon
function getNotificationIcon(type) {
  switch (type) {
    case 'attendance':
    case 'attendance_alert':
      return '🕐';
    case 'announcement':
    case 'system':
      return '📢';
    case 'leave_status':
      return '🏥';
    default:
      return '🔔';
  }
}