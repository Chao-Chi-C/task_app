import apiClient from './client';
import type { Notification } from '@/types';

export const notificationsApi = {
  async getNotifications(isRead?: boolean): Promise<{ notifications: Notification[] }> {
    const params = isRead !== undefined ? { isRead } : {};
    const response = await apiClient.get<{ notifications: Notification[] }>('/notifications', { params });
    return response.data;
  },

  async getUnreadCount(): Promise<{ count: number }> {
    const response = await apiClient.get<{ count: number }>('/notifications/unread-count');
    return response.data;
  },

  async markAsRead(id: string): Promise<{ message: string }> {
    const response = await apiClient.put<{ message: string }>(`/notifications/${id}/read`);
    return response.data;
  },

  async markAllAsRead(): Promise<{ message: string }> {
    const response = await apiClient.put<{ message: string }>('/notifications/mark-all-read');
    return response.data;
  },
};

