import apiClient from './client';

export const uploadApi = {
  async uploadImages(files: File[]): Promise<{ message: string; urls: string[] }> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });

    const response = await apiClient.post<{ message: string; urls: string[] }>(
      '/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },
};

