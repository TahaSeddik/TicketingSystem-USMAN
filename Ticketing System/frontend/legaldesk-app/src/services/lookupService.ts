import api from './api';
import { ApiResponse, LookupItem, Technician, Requester, StatusReasonDefinition } from '../types';

export const lookupService = {
  getStatuses: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await api.get<ApiResponse<LookupItem[]>>('/lookup/statuses');
    return response.data;
  },

  getActiveStatuses: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await api.get<ApiResponse<LookupItem[]>>('/lookup/statuses/active');
    return response.data;
  },

  getStatusReasons: async (statusId: number): Promise<ApiResponse<StatusReasonDefinition[]>> => {
    const response = await api.get<ApiResponse<StatusReasonDefinition[]>>(`/lookup/statusreasons/${statusId}`);
    return response.data;
  },

  getPriorities: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await api.get<ApiResponse<LookupItem[]>>('/lookup/priorities');
    return response.data;
  },

  getCategories: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await api.get<ApiResponse<LookupItem[]>>('/lookup/categories');
    return response.data;
  },

  getSubCategories: async (categoryId: number): Promise<ApiResponse<LookupItem[]>> => {
    const response = await api.get<ApiResponse<LookupItem[]>>(`/lookup/subcategories/${categoryId}`);
    return response.data;
  },

  getTechnicians: async (): Promise<ApiResponse<Technician[]>> => {
    const response = await api.get<ApiResponse<Technician[]>>('/lookup/technicians');
    return response.data;
  },

  getTechnicianGroups: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await api.get<ApiResponse<LookupItem[]>>('/lookup/techniciangroups');
    return response.data;
  },

  searchRequesters: async (search: string): Promise<ApiResponse<Requester[]>> => {
    const response = await api.get<ApiResponse<Requester[]>>('/lookup/requesters', { params: { search } });
    return response.data;
  },

  getAllRequesters: async (): Promise<ApiResponse<Requester[]>> => {
    const response = await api.get<ApiResponse<Requester[]>>('/lookup/requesters/all');
    return response.data;
  },

  getRequesterByEmail: async (email: string): Promise<ApiResponse<Requester | null>> => {
    const response = await api.get<ApiResponse<Requester | null>>('/lookup/requesters/by-email', { params: { email } });
    return response.data;
  },

  getSites: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await api.get<ApiResponse<LookupItem[]>>('/lookup/sites');
    return response.data;
  },

  getRequestTypes: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await api.get<ApiResponse<LookupItem[]>>('/lookup/requesttypes');
    return response.data;
  },

  getModes: async (): Promise<ApiResponse<LookupItem[]>> => {
    const response = await api.get<ApiResponse<LookupItem[]>>('/lookup/modes');
    return response.data;
  },
};
