import api from './api';
import {
  ApiResponse,
  SLAItem,
  CreateSLARequest,
  UpdateSLARequest,
  Holiday,
  CreateHolidayRequest,
  WorkingHours,
} from '../types';

export const slaService = {
  getAll: async (): Promise<ApiResponse<SLAItem[]>> => {
    const response = await api.get<ApiResponse<SLAItem[]>>('/sla');
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<SLAItem>> => {
    const response = await api.get<ApiResponse<SLAItem>>(`/sla/${id}`);
    return response.data;
  },

  create: async (data: CreateSLARequest): Promise<ApiResponse<number>> => {
    const response = await api.post<ApiResponse<number>>('/sla', data);
    return response.data;
  },

  update: async (id: number, data: UpdateSLARequest): Promise<ApiResponse<boolean>> => {
    const response = await api.put<ApiResponse<boolean>>(`/sla/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<boolean>> => {
    const response = await api.delete<ApiResponse<boolean>>(`/sla/${id}`);
    return response.data;
  },

  // Holiday endpoints
  getHolidays: async (): Promise<ApiResponse<Holiday[]>> => {
    const response = await api.get<ApiResponse<Holiday[]>>('/holidays');
    return response.data;
  },

  createHoliday: async (data: CreateHolidayRequest): Promise<ApiResponse<number>> => {
    const response = await api.post<ApiResponse<number>>('/holidays', data);
    return response.data;
  },

  deleteHoliday: async (id: number): Promise<ApiResponse<boolean>> => {
    const response = await api.delete<ApiResponse<boolean>>(`/holidays/${id}`);
    return response.data;
  },

  // Working hours endpoints
  getWorkingHours: async (): Promise<ApiResponse<WorkingHours>> => {
    const response = await api.get<ApiResponse<WorkingHours>>('/holidays/workinghours');
    return response.data;
  },

  updateWorkingHours: async (data: WorkingHours): Promise<ApiResponse<boolean>> => {
    const response = await api.put<ApiResponse<boolean>>('/holidays/workinghours', data);
    return response.data;
  },
};
