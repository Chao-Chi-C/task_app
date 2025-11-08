import apiClient from './client';
import type { Task } from '@/types';

export interface TasksResponse {
  tasks: Task[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const tasksApi = {
  async getTasks(params?: {
    category?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<TasksResponse> {
    const response = await apiClient.get<TasksResponse>('/tasks', { params });
    return response.data;
  },

  async getTaskDetail(id: string): Promise<{ task: Task }> {
    const response = await apiClient.get<{ task: Task }>(`/tasks/${id}`);
    return response.data;
  },

  async createTask(data: {
    title: string;
    description: string;
    category?: string;
    tags?: string[];
    imageUrls?: string[];
  }): Promise<{ message: string; task: Task }> {
    const response = await apiClient.post<{ message: string; task: Task }>('/tasks', data);
    return response.data;
  },

  async acceptTask(id: string): Promise<{ message: string; task: Task }> {
    const response = await apiClient.post<{ message: string; task: Task }>(`/tasks/${id}/accept`);
    return response.data;
  },

  async completeTask(id: string): Promise<{ message: string; task: Task }> {
    const response = await apiClient.post<{ message: string; task: Task }>(`/tasks/${id}/complete`);
    return response.data;
  },

  async getMyPublishedTasks(): Promise<TasksResponse> {
    const response = await apiClient.get<TasksResponse>('/tasks/my/published');
    return response.data;
  },

  async getMyAcceptedTasks(): Promise<TasksResponse> {
    const response = await apiClient.get<TasksResponse>('/tasks/my/accepted');
    return response.data;
  },
};

