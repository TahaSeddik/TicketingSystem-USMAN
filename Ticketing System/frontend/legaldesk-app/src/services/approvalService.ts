import api from './api';
import {
  ApiResponse,
  ApprovalSummary,
  CreateApprovalRequest,
  UpdateApprovalStatusRequest,
  ApprovalStatusUpdateResult,
  EmailFormatDTO,
} from '../types';

export const approvalService = {
  getByWorkOrderId: async (workOrderId: number): Promise<ApiResponse<ApprovalSummary>> => {
    const response = await api.get<ApiResponse<ApprovalSummary>>(`/approvals/workorder/${workOrderId}`);
    return response.data;
  },

  create: async (data: CreateApprovalRequest): Promise<ApiResponse<boolean>> => {
    const response = await api.post<ApiResponse<boolean>>('/approvals', data);
    return response.data;
  },

  updateStatus: async (approvalId: number, data: UpdateApprovalStatusRequest): Promise<ApiResponse<ApprovalStatusUpdateResult>> => {
    const response = await api.patch<ApiResponse<ApprovalStatusUpdateResult>>(`/approvals/${approvalId}/status`, data);
    return response.data;
  },

  getEmailFormats: async (): Promise<ApiResponse<EmailFormatDTO[]>> => {
    const response = await api.get<ApiResponse<EmailFormatDTO[]>>('/approvals/email-formats');
    return response.data;
  },

  getEmailFormatByType: async (formatType: string): Promise<ApiResponse<EmailFormatDTO>> => {
    const response = await api.get<ApiResponse<EmailFormatDTO>>(`/approvals/email-formats/${formatType}`);
    return response.data;
  },
};
