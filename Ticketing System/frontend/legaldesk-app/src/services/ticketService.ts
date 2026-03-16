import api from './api';
import {
  ApiResponse,
  WorkOrderListRequest,
  WorkOrderListResponse,
  WorkOrderDetail,
  CreateWorkOrderRequest,
  UpdateWorkOrderRequest,
  UpdateStatusRequest,
  ConversationListItem,
  ConversationDetail,
  WorkOrderUpdateHistoryDetail,
  WorkOrderOnHoldHistoryDetail,
  AttachmentItem,
} from '../types';

export const ticketService = {
  getList: async (params: WorkOrderListRequest): Promise<ApiResponse<WorkOrderListResponse>> => {
    const response = await api.get<ApiResponse<WorkOrderListResponse>>('/workorders', { params });
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<WorkOrderDetail>> => {
    const response = await api.get<ApiResponse<WorkOrderDetail>>(`/workorders/${id}`);
    return response.data;
  },

  create: async (data: CreateWorkOrderRequest): Promise<ApiResponse<number>> => {
    const response = await api.post<ApiResponse<number>>('/workorders', data);
    return response.data;
  },

  update: async (id: number, data: UpdateWorkOrderRequest): Promise<ApiResponse<boolean>> => {
    const response = await api.put<ApiResponse<boolean>>(`/workorders/${id}`, data);
    return response.data;
  },

  updateStatus: async (id: number, data: UpdateStatusRequest): Promise<ApiResponse<boolean>> => {
    const response = await api.patch<ApiResponse<boolean>>(`/workorders/${id}/status`, data);
    return response.data;
  },

  getConversations: async (workOrderId: number): Promise<ApiResponse<ConversationListItem[]>> => {
    const response = await api.get<ApiResponse<ConversationListItem[]>>(`/workorders/${workOrderId}/conversations`);
    return response.data;
  },

  getConversationById: async (conversationId: number): Promise<ApiResponse<ConversationDetail>> => {
    const response = await api.get<ApiResponse<ConversationDetail>>(`/conversations/${conversationId}`);
    return response.data;
  },

  getUpdateHistory: async (workOrderId: number): Promise<ApiResponse<WorkOrderUpdateHistoryDetail[]>> => {
    const response = await api.get<ApiResponse<WorkOrderUpdateHistoryDetail[]>>(`/workorders/${workOrderId}/history`);
    return response.data;
  },

  getOnHoldHistory: async (workOrderId: number): Promise<ApiResponse<WorkOrderOnHoldHistoryDetail[]>> => {
    const response = await api.get<ApiResponse<WorkOrderOnHoldHistoryDetail[]>>(`/workorders/${workOrderId}/onhold-history`);
    return response.data;
  },

  getAttachments: async (workOrderId: number): Promise<ApiResponse<AttachmentItem[]>> => {
    const response = await api.get<ApiResponse<AttachmentItem[]>>(`/workorders/${workOrderId}/attachments`);
    return response.data;
  },

  getConversationAttachments: async (conversationId: number, workOrderId: number): Promise<ApiResponse<AttachmentItem[]>> => {
    const response = await api.get<ApiResponse<AttachmentItem[]>>(`/conversations/${conversationId}/attachments`, {
      params: { workOrderId },
    });
    return response.data;
  },

  uploadAttachments: async (workOrderId: number, files: File[]): Promise<ApiResponse<boolean>> => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    const response = await api.post<ApiResponse<boolean>>(
      `/workorders/${workOrderId}/attachments`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },

  replyToConversation: async (data: FormData): Promise<ApiResponse<number>> => {
    const response = await api.post<ApiResponse<number>>('/conversations/reply', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
