import apiClient from './client';
import type { Message, Conversation } from '@/types';

export const messagesApi = {
  async sendMessage(data: {
    taskId: string;
    receiverId: string;
    content: string;
  }): Promise<{ message: string; data: Message }> {
    const response = await apiClient.post<{ message: string; data: Message }>('/messages', data);
    return response.data;
  },

  async getTaskMessages(taskId: string): Promise<{ messages: Message[] }> {
    const response = await apiClient.get<{ messages: Message[] }>(`/messages/task/${taskId}`);
    return response.data;
  },

  async getConversations(): Promise<{ conversations: Conversation[] }> {
    const response = await apiClient.get<{ conversations: Conversation[] }>('/messages/conversations');
    return response.data;
  },
};

