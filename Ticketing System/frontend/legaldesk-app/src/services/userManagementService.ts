import api from './api';
import {
  ApiResponse,
  UserListRequest,
  UserListResponse,
  UserListItem,
  CreateUserRequest,
  UpdateUserRequest,
  ResetPasswordRequest,
  RoleItem,
  RoleSelectItem,
  CreateRoleRequest,
  UpdateRoleRequest,
  PermissionGroup,
} from '../types';

export const userManagementService = {
  // User endpoints
  getUsers: async (params: UserListRequest): Promise<ApiResponse<UserListResponse>> => {
    const response = await api.get<ApiResponse<UserListResponse>>('/users', { params });
    return response.data;
  },

  getUserById: async (id: number): Promise<ApiResponse<UserListItem>> => {
    const response = await api.get<ApiResponse<UserListItem>>(`/users/${id}`);
    return response.data;
  },

  createUser: async (data: CreateUserRequest): Promise<ApiResponse<number>> => {
    const response = await api.post<ApiResponse<number>>('/users', data);
    return response.data;
  },

  updateUser: async (id: number, data: UpdateUserRequest): Promise<ApiResponse<boolean>> => {
    const response = await api.put<ApiResponse<boolean>>(`/users/${id}`, data);
    return response.data;
  },

  resetPassword: async (id: number, data: ResetPasswordRequest): Promise<ApiResponse<boolean>> => {
    const response = await api.patch<ApiResponse<boolean>>(`/users/${id}/password`, data);
    return response.data;
  },

  toggleActive: async (id: number, isActive: boolean): Promise<ApiResponse<boolean>> => {
    const response = await api.patch<ApiResponse<boolean>>(`/users/${id}/active`, { isActive });
    return response.data;
  },

  // Role endpoints
  getRoles: async (): Promise<ApiResponse<RoleItem[]>> => {
    const response = await api.get<ApiResponse<RoleItem[]>>('/roles');
    return response.data;
  },

  getActiveRoles: async (): Promise<ApiResponse<RoleSelectItem[]>> => {
    const response = await api.get<ApiResponse<RoleSelectItem[]>>('/roles/active');
    return response.data;
  },

  createRole: async (data: CreateRoleRequest): Promise<ApiResponse<number>> => {
    const response = await api.post<ApiResponse<number>>('/roles', data);
    return response.data;
  },

  updateRole: async (id: number, data: UpdateRoleRequest): Promise<ApiResponse<boolean>> => {
    const response = await api.put<ApiResponse<boolean>>(`/roles/${id}`, data);
    return response.data;
  },

  deleteRole: async (id: number): Promise<ApiResponse<boolean>> => {
    const response = await api.delete<ApiResponse<boolean>>(`/roles/${id}`);
    return response.data;
  },

  getRoleById: async (id: number): Promise<ApiResponse<RoleItem>> => {
    const response = await api.get<ApiResponse<RoleItem>>(`/roles/${id}`);
    return response.data;
  },

  getPermissions: async (): Promise<ApiResponse<PermissionGroup[]>> => {
    const response = await api.get<ApiResponse<PermissionGroup[]>>('/roles/permissions');
    return response.data;
  },
};
