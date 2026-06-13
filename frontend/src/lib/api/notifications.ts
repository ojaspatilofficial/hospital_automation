/**
 * Notifications API
 * Multi-channel notification system (SMS, Email, WhatsApp, Push)
 */

import apiClient, { handleApiError } from './client';

export interface SMSNotification {
  notification_id: string;
  recipient: string; // Phone number
  message: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  provider: 'twilio';
  sent_at?: string;
  delivered_at?: string;
  error_message?: string;
  created_at: string;
}

export interface EmailNotification {
  notification_id: string;
  recipient: string; // Email address
  subject: string;
  body: string;
  html_body?: string;
  attachments?: Array<{
    filename: string;
    content_type: string;
    url: string;
  }>;
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'bounced';
  provider: 'gmail' | 'smtp';
  sent_at?: string;
  delivered_at?: string;
  error_message?: string;
  created_at: string;
}

export interface WhatsAppNotification {
  notification_id: string;
  recipient: string; // WhatsApp number
  message: string;
  media_url?: string;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  provider: 'twilio';
  sent_at?: string;
  delivered_at?: string;
  read_at?: string;
  error_message?: string;
  created_at: string;
}

export interface PushNotification {
  notification_id: string;
  user_id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  priority: 'low' | 'normal' | 'high';
  status: 'pending' | 'sent' | 'failed';
  sent_at?: string;
  error_message?: string;
  created_at: string;
}

export interface NotificationTemplate {
  template_id: string;
  name: string;
  type: 'sms' | 'email' | 'whatsapp' | 'push';
  subject?: string; // For email
  content: string;
  variables: string[]; // e.g., ['patient_name', 'appointment_date']
  created_at: string;
  updated_at: string;
}

export interface ScheduledNotification {
  schedule_id: string;
  notification_type: 'sms' | 'email' | 'whatsapp' | 'push';
  recipient: string;
  content: any;
  scheduled_time: string;
  status: 'scheduled' | 'sent' | 'cancelled' | 'failed';
  created_at: string;
}

/**
 * Send SMS notification
 */
export const sendSMS = async (data: {
  recipient: string;
  message: string;
  patient_id?: string;
  appointment_id?: string;
}): Promise<SMSNotification> => {
  try {
    const response = await apiClient.post('/api/notifications/sms', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Send email notification
 */
export const sendEmail = async (data: {
  recipient: string;
  subject: string;
  body: string;
  html_body?: string;
  attachments?: Array<{
    filename: string;
    content_type: string;
    url: string;
  }>;
  patient_id?: string;
}): Promise<EmailNotification> => {
  try {
    const response = await apiClient.post('/api/notifications/email', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Send WhatsApp notification
 */
export const sendWhatsApp = async (data: {
  recipient: string;
  message: string;
  media_url?: string;
  patient_id?: string;
}): Promise<WhatsAppNotification> => {
  try {
    const response = await apiClient.post('/api/notifications/whatsapp', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Send push notification
 */
export const sendPushNotification = async (data: {
  user_id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  priority?: 'low' | 'normal' | 'high';
}): Promise<PushNotification> => {
  try {
    const response = await apiClient.post('/api/notifications/push', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Send notification from template
 */
export const sendFromTemplate = async (data: {
  template_id: string;
  recipient: string;
  variables: Record<string, string>; // e.g., { patient_name: "John", appointment_date: "2024-01-15" }
  type: 'sms' | 'email' | 'whatsapp' | 'push';
}): Promise<SMSNotification | EmailNotification | WhatsAppNotification | PushNotification> => {
  try {
    const response = await apiClient.post('/api/notifications/template', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get notification status
 */
export const getNotificationStatus = async (
  notificationId: string
): Promise<SMSNotification | EmailNotification | WhatsAppNotification | PushNotification> => {
  try {
    const response = await apiClient.get(`/api/notifications/${notificationId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get notification history
 */
export const getNotificationHistory = async (params?: {
  type?: 'sms' | 'email' | 'whatsapp' | 'push';
  status?: string;
  patient_id?: string;
  date_from?: string;
  date_to?: string;
  limit?: number;
}): Promise<{
  notifications: Array<
    SMSNotification | EmailNotification | WhatsAppNotification | PushNotification
  >;
  total: number;
}> => {
  try {
    const response = await apiClient.get('/api/notifications/history', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Schedule notification
 */
export const scheduleNotification = async (data: {
  notification_type: 'sms' | 'email' | 'whatsapp' | 'push';
  recipient: string;
  content: any;
  scheduled_time: string; // ISO 8601 format
}): Promise<ScheduledNotification> => {
  try {
    const response = await apiClient.post('/api/notifications/schedule', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Cancel scheduled notification
 */
export const cancelScheduledNotification = async (
  scheduleId: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.delete(`/api/notifications/schedule/${scheduleId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get scheduled notifications
 */
export const getScheduledNotifications = async (): Promise<ScheduledNotification[]> => {
  try {
    const response = await apiClient.get('/api/notifications/scheduled');
    return response.data.notifications || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Create notification template
 */
export const createTemplate = async (data: {
  name: string;
  type: 'sms' | 'email' | 'whatsapp' | 'push';
  subject?: string;
  content: string;
  variables: string[];
}): Promise<NotificationTemplate> => {
  try {
    const response = await apiClient.post('/api/notifications/templates', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all templates
 */
export const getTemplates = async (type?: string): Promise<NotificationTemplate[]> => {
  try {
    const response = await apiClient.get('/api/notifications/templates', {
      params: { type },
    });
    return response.data.templates || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get template by ID
 */
export const getTemplateById = async (templateId: string): Promise<NotificationTemplate> => {
  try {
    const response = await apiClient.get(`/api/notifications/templates/${templateId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update template
 */
export const updateTemplate = async (
  templateId: string,
  data: Partial<NotificationTemplate>
): Promise<NotificationTemplate> => {
  try {
    const response = await apiClient.put(`/api/notifications/templates/${templateId}`, data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Delete template
 */
export const deleteTemplate = async (templateId: string): Promise<{ message: string }> => {
  try {
    const response = await apiClient.delete(`/api/notifications/templates/${templateId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Send bulk notifications
 */
export const sendBulkNotifications = async (data: {
  type: 'sms' | 'email' | 'whatsapp' | 'push';
  recipients: string[];
  content: any;
  template_id?: string;
}): Promise<{
  total: number;
  successful: number;
  failed: number;
  notifications: Array<
    SMSNotification | EmailNotification | WhatsAppNotification | PushNotification
  >;
}> => {
  try {
    const response = await apiClient.post('/api/notifications/bulk', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get notification statistics
 */
export const getNotificationStats = async (params?: {
  date_from?: string;
  date_to?: string;
}): Promise<{
  total_sent: number;
  total_delivered: number;
  total_failed: number;
  by_type: {
    sms: number;
    email: number;
    whatsapp: number;
    push: number;
  };
  delivery_rate: number;
}> => {
  try {
    const response = await apiClient.get('/api/notifications/stats', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

export const notificationsAPI = {
  // Send notifications
  sendSMS,
  sendEmail,
  sendWhatsApp,
  sendPushNotification,
  sendFromTemplate,
  sendBulkNotifications,

  // Status and history
  getNotificationStatus,
  getNotificationHistory,

  // Scheduling
  scheduleNotification,
  cancelScheduledNotification,
  getScheduledNotifications,

  // Templates
  createTemplate,
  getTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,

  // Statistics
  getNotificationStats,
};
