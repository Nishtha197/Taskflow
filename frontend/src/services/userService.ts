import api from './api';
import { User } from '../types';

export const userService = {
  async getProfile(): Promise<User> {
    const response = await api.get<{ success: boolean; user: User }>('/users/profile');
    return response.data.user;
  },

  async updateProfile(name: string): Promise<User> {
    const response = await api.put<{ success: boolean; message: string; user: User }>(
      '/users/profile',
      { name }
    );
    return response.data.user;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<string> {
    const response = await api.put<{ success: boolean; message: string }>(
      '/users/change-password',
      { currentPassword, newPassword }
    );
    return response.data.message;
  },
};
