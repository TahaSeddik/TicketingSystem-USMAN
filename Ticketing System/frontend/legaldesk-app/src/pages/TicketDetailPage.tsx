import React, { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import DOMPurify from 'dompurify';
import {
  Card,
  Tag,
  Button,
  Space,
  Typography,
  Spin,
  Modal,
  Form,
  Select,
  Input,
  message,
  List,
  Empty,
  Row,
  Col,
  Upload,
  Table,
} from 'antd';
import type { UploadFile } from 'antd';
import {
  ArrowLeftOutlined,
  EditOutlined,
  MailOutlined,
  ClockCircleOutlined,
  UserOutlined,
  CheckCircleOutlined,
  SendOutlined,
  SolutionOutlined,
  UploadOutlined,
  PaperClipOutlined,
  DeleteOutlined,
  PlusOutlined,
  HistoryOutlined,
  PauseCircleOutlined,
  DownloadOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { ticketService } from '../services/ticketService';
import { lookupService } from '../services/lookupService';
import { approvalService } from '../services/approvalService';
import { usePermission } from '../hooks/usePermission';
import { useAuth } from '../context/AuthContext';
import {
  WorkOrderDetail,
  LookupItem,
  ConversationListItem,
  ConversationDetail,
  UpdateStatusRequest,
  Requester,
  ApprovalSummary,
  ApproverItem,
  UpdateApprovalStatusRequest,
  WorkOrderUpdateHistoryDetail,
  WorkOrderOnHoldHistoryDetail,
  StatusReasonDefinition,
  AttachmentItem,
} from '../types';
import { exportToExcel } from '../utils/exportExcel';

const { Title, Text } = Typography;
const { TextArea } = Input;

// ===== Design System Constants =====
const COLORS = {
  navy: '#1e293b',
  navyLight: '#334155',
  navyMuted: '#475569',
  brand: '#1890ff',
  brandLight: '#e6f4ff',
  brandBorder: '#91caff',
  success: '#10b981',
  successLight: '#ecfdf5',
  successBorder: '#a7f3d0',
  warning: '#f59e0b',
  warningLight: '#fffbeb',
  warningBorder: '#fde68a',
  danger: '#ef4444',
  dangerLight: '#fef2f2',
  dangerBorder: '#fecaca',
  bg: '#f8fafc',
  bgCard: '#ffffff',
  bgMuted: '#f1f5f9',
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
  textPrimary: '#0f172a',
  textSecondary: '#64748b',
  textTertiary: '#94a3b8',
  incomingBg: '#f0f9ff',
  incomingBorder: '#bae6fd',
  outgoingBg: '#f0fdf4',
  outgoingBorder: '#bbf7d0',
};

const SHADOWS = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
  header: '0 4px 20px rgba(30, 41, 59, 0.12)',
};

const RADIUS = {
  sm: 6,
  md: 8,
  lg: 12,
};

const getFileTypeInfo = (fileName: string): { icon: string; color: string; bgColor: string } => {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const fileTypes: Record<string, { icon: string; color: string; bgColor: string }> = {
    pdf:  { icon: 'PDF',  color: '#dc2626', bgColor: '#fef2f2' },
    doc:  { icon: 'DOC',  color: '#2563eb', bgColor: '#eff6ff' },
    docx: { icon: 'DOC',  color: '#2563eb', bgColor: '#eff6ff' },
    xls:  { icon: 'XLS',  color: '#16a34a', bgColor: '#f0fdf4' },
    xlsx: { icon: 'XLS',  color: '#16a34a', bgColor: '#f0fdf4' },
    ppt:  { icon: 'PPT',  color: '#ea580c', bgColor: '#fff7ed' },
    pptx: { icon: 'PPT',  color: '#ea580c', bgColor: '#fff7ed' },
    png:  { icon: 'IMG',  color: '#7c3aed', bgColor: '#f5f3ff' },
    jpg:  { icon: 'IMG',  color: '#7c3aed', bgColor: '#f5f3ff' },
    jpeg: { icon: 'IMG',  color: '#7c3aed', bgColor: '#f5f3ff' },
    gif:  { icon: 'IMG',  color: '#7c3aed', bgColor: '#f5f3ff' },
    zip:  { icon: 'ZIP',  color: '#ca8a04', bgColor: '#fefce8' },
    rar:  { icon: 'ZIP',  color: '#ca8a04', bgColor: '#fefce8' },
    txt:  { icon: 'TXT',  color: '#64748b', bgColor: '#f8fafc' },
    msg:  { icon: 'MSG',  color: '#0891b2', bgColor: '#ecfeff' },
    eml:  { icon: 'EML',  color: '#0891b2', bgColor: '#ecfeff' },
  };
  return fileTypes[ext] || { icon: 'FILE', color: '#64748b', bgColor: '#f8fafc' };
};

// Shared sidebar card styles
const sidebarCardStyle: React.CSSProperties = {
  marginBottom: 16,
  borderRadius: RADIUS.md,
  border: `1px solid ${COLORS.border}`,
  boxShadow: SHADOWS.sm,
  overflow: 'hidden',
};

const sidebarCardHeadStyle: React.CSSProperties = {
  background: COLORS.bgMuted,
  borderBottom: `1px solid ${COLORS.border}`,
  padding: '12px 20px',
  minHeight: 'auto',
};

const TicketDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { canChangeStatus, canAddResolution, canSendApproval } = usePermission();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [ticket, setTicket] = useState<WorkOrderDetail | null>(null);
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [statuses, setStatuses] = useState<LookupItem[]>([]);

  // Status change modal
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [statusForm] = Form.useForm();
  const [statusLoading, setStatusLoading] = useState(false);
  const watchedStatusId = Form.useWatch('statusId', statusForm);
  const [statusReasons, setStatusReasons] = useState<StatusReasonDefinition[]>([]);
  const [statusReasonsLoading, setStatusReasonsLoading] = useState(false);

  // Conversation modal
  const [convModalVisible, setConvModalVisible] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<ConversationDetail | null>(null);
  const [convLoading, setConvLoading] = useState(false);
  const [convCache, setConvCache] = useState<Record<number, ConversationDetail>>({});

  // Resolution modal
  const [resolutionModalVisible, setResolutionModalVisible] = useState(false);
  const [resolutionForm] = Form.useForm();
  const [resolutionLoading, setResolutionLoading] = useState(false);

  // Approval modal
  const [approvalModalVisible, setApprovalModalVisible] = useState(false);
  const [approvalForm] = Form.useForm();
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [recipientOptions, setRecipientOptions] = useState<Requester[]>([]);
  const [recipientSearching, setRecipientSearching] = useState(false);
  const [approvalFiles, setApprovalFiles] = useState<UploadFile[]>([]);
  const [approvalRecipients, setApprovalRecipients] = useState<Array<{ id: string; recipientEmail: string | null; sequence: number }>>([]);

  // Approval tracking
  const [approvalSummary, setApprovalSummary] = useState<ApprovalSummary | null>(null);
  const [approvalTrackingLoading, setApprovalTrackingLoading] = useState(false);

  // Approval action modal (approve/reject)
  const [approvalActionModalVisible, setApprovalActionModalVisible] = useState(false);
  const [approvalActionForm] = Form.useForm();
  const [approvalActionLoading, setApprovalActionLoading] = useState(false);
  const [approvalActionType, setApprovalActionType] = useState<'Approved' | 'Rejected'>('Approved');
  const [approvalActionId, setApprovalActionId] = useState<number | null>(null);

  // History modal
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [historyData, setHistoryData] = useState<WorkOrderUpdateHistoryDetail[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // OnHold History modal
  const [onHoldHistoryModalVisible, setOnHoldHistoryModalVisible] = useState(false);
  const [onHoldHistoryData, setOnHoldHistoryData] = useState<WorkOrderOnHoldHistoryDetail[]>([]);
  const [onHoldHistoryLoading, setOnHoldHistoryLoading] = useState(false);

  // Reply modal
  const [replyModalVisible, setReplyModalVisible] = useState(false);
  const [replyForm] = Form.useForm();
  const [replyLoading, setReplyLoading] = useState(false);
  const [replyFiles, setReplyFiles] = useState<UploadFile[]>([]);

  // Attachments
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);
  const [convAttachments, setConvAttachments] = useState<AttachmentItem[]>([]);
  const [convAttachmentsLoading, setConvAttachmentsLoading] = useState(false);

  const getStatusId = (name: string) => {
    // Try exact match first, then partial match (contains "hold", "close", etc.)
    const lower = name.toLowerCase();
    const exact = statuses.find(s => s.name.toLowerCase() === lower);
    if (exact) return exact.id;
    const partial = statuses.find(s => s.name.toLowerCase().includes(lower) || lower.includes(s.name.toLowerCase()));
    return partial?.id ?? -1;
  };
  const STATUS_CLOSED = getStatusId('Closed');
  const STATUS_RESOLVED = getStatusId('Resolved');
  const STATUS_COMPLETED = getStatusId('Completed');
  const STATUS_CANCELLED = getStatusId('Cancelled');

  useEffect(() => {
    if (id) {
      loadTicketDetails();
      loadConversations();
      loadStatuses();
      loadApprovalData();
      loadAttachments();
    }
  }, [id]);

  const loadTicketDetails = async () => {
    setLoading(true);
    try {
      const response = await ticketService.getById(Number(id));
      if (response.data) {
        setTicket(response.data);
      }
    } catch {
      message.error('Failed to load ticket details');
    } finally {
      setLoading(false);
    }
  };

  const loadConversations = async () => {
    try {
      const response = await ticketService.getConversations(Number(id));
      if (response.data) {
        setConversations(response.data);
      }
    } catch {
      console.error('Failed to load conversations');
    }
  };

  const loadStatuses = async () => {
    try {
      const response = await lookupService.getActiveStatuses();
      if (response.data) {
        setStatuses(response.data);
      }
    } catch {
      console.error('Failed to load statuses');
    }
  };

  const loadStatusReasons = async (statusId: number) => {
    setStatusReasonsLoading(true);
    try {
      const response = await lookupService.getStatusReasons(statusId);
      if (response.data) {
        setStatusReasons(response.data);
      }
    } catch {
      console.error('Failed to load status reasons');
      setStatusReasons([]);
    } finally {
      setStatusReasonsLoading(false);
    }
  };

  const loadApprovalData = async () => {
    setApprovalTrackingLoading(true);
    try {
      const response = await approvalService.getByWorkOrderId(Number(id));
      if (response.data) {
        setApprovalSummary(response.data);
      }
    } catch {
      console.error('Failed to load approval data');
    } finally {
      setApprovalTrackingLoading(false);
    }
  };

  const loadAttachments = async () => {
    setAttachmentsLoading(true);
    try {
      const response = await ticketService.getAttachments(Number(id));
      if (response.data) {
        setAttachments(response.data);
      }
    } catch {
      console.error('Failed to load attachments');
    } finally {
      setAttachmentsLoading(false);
    }
  };

  const handleStatusChange = async (values: { statusId: number; resolution?: string; reasonId?: number; additionalInfo?: string }) => {
    setStatusLoading(true);
    try {
      const selectedReasonText = values.reasonId
        ? statusReasons.find(r => r.id === values.reasonId)?.reasonText
        : undefined;
      const combinedReason = [selectedReasonText, values.additionalInfo].filter(Boolean).join(' - ');

      const statusName = statuses.find(s => s.id === values.statusId)?.name?.toLowerCase() || '';
      const isOnHold = statusName.includes('hold');
      const isCancelled = statusName.includes('cancel');

      const request: UpdateStatusRequest = {
        statusId: values.statusId,
        resolution: values.resolution,
        onHoldReason: isOnHold ? combinedReason || undefined : undefined,
        cancelledReason: isCancelled ? combinedReason || undefined : undefined,
      };

      const response = await ticketService.updateStatus(Number(id), request);
      if (response.success) {
        message.success('Status updated successfully');
        setStatusModalVisible(false);
        statusForm.resetFields();
        setStatusReasons([]);
        loadTicketDetails();
      } else {
        message.error(response.message || 'Failed to update status');
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update status';
      message.error(errorMessage);
    } finally {
      setStatusLoading(false);
    }
  };

  const openConversation = async (conversationId: number) => {
    if (convCache[conversationId]) {
      setSelectedConversation(convCache[conversationId]);
      setConvModalVisible(true);
      loadConversationAttachments(conversationId);
      return;
    }

    setSelectedConversation(null);
    setConvModalVisible(true);
    setConvLoading(true);
    try {
      const response = await ticketService.getConversationById(conversationId);
      if (response.data) {
        setSelectedConversation(response.data);
        setConvCache(prev => ({ ...prev, [conversationId]: response.data! }));
        loadConversationAttachments(conversationId);
      } else {
        message.warning('Conversation data not available');
      }
    } catch (error) {
      console.error('Failed to load conversation:', error);
      message.error('Failed to load conversation. Please try again.');
    } finally {
      setConvLoading(false);
    }
  };

  const loadConversationAttachments = async (conversationId: number) => {
    setConvAttachments([]);
    setConvAttachmentsLoading(true);
    try {
      const response = await ticketService.getConversationAttachments(conversationId, Number(id));
      if (response.data) {
        setConvAttachments(response.data);
      }
    } catch {
      console.error('Failed to load conversation attachments');
    } finally {
      setConvAttachmentsLoading(false);
    }
  };

  const openReplyModal = () => {
    if (selectedConversation) {
      const subject = selectedConversation.convTitle?.startsWith('Re:')
        ? selectedConversation.convTitle
        : `Re: ${selectedConversation.convTitle || ''}`;
      replyForm.setFieldsValue({
        to: selectedConversation.senderEmail || selectedConversation.receivedEmailId || '',
        cc: '',
        subject,
        body: '',
      });
    }
    setReplyFiles([]);
    setConvModalVisible(false);
    setReplyModalVisible(true);
  };

  const handleReplySubmit = async () => {
    try {
      const values = await replyForm.validateFields();
      setReplyLoading(true);

      const formData = new FormData();
      formData.append('workOrderId', String(ticket!.workOrderId));
      formData.append('to', values.to);
      if (values.cc) formData.append('cc', values.cc);
      formData.append('subject', values.subject);
      formData.append('body', values.body);

      replyFiles.forEach((file) => {
        if (file.originFileObj) {
          formData.append('attachments', file.originFileObj);
        }
      });

      const response = await ticketService.replyToConversation(formData);
      if (response.success) {
        message.success('Reply sent successfully');
        setReplyModalVisible(false);
        replyForm.resetFields();
        setReplyFiles([]);
        loadConversations();
      } else {
        message.error(response.message || 'Failed to send reply');
      }
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'errorFields' in error) return;
      message.error('Failed to send reply');
    } finally {
      setReplyLoading(false);
    }
  };

  const stripHtml = (html: string): string => {
    const tmp = document.createElement('div');
    tmp.innerHTML = DOMPurify.sanitize(html);
    return tmp.textContent || tmp.innerText || '';
  };

  const openResolutionModal = () => {
    resolutionForm.setFieldsValue({
      resolution: ticket?.resolution ? stripHtml(ticket.resolution) : '',
    });
    setResolutionModalVisible(true);
  };

  const handleResolutionSubmit = async (values: { resolution: string }) => {
    setResolutionLoading(true);
    try {
      const request: UpdateStatusRequest = {
        statusId: ticket!.statusId,
        resolution: values.resolution,
      };

      const response = await ticketService.updateStatus(Number(id), request);
      if (response.success) {
        message.success('Resolution saved successfully');
        setResolutionModalVisible(false);
        resolutionForm.resetFields();
        loadTicketDetails();
      } else {
        message.error(response.message || 'Failed to save resolution');
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save resolution';
      message.error(errorMessage);
    } finally {
      setResolutionLoading(false);
    }
  };

  const filterRecipientOption = (input: string, option?: { value?: string; children?: React.ReactNode; label?: string }) => {
    if (!input || !option?.value) return true;
    const searchTerm = input.toLowerCase();
    const email = (option.value as string).toLowerCase();
    const recipient = recipientOptions.find(r => r.email === option.value);
    const name = recipient?.name?.toLowerCase() || '';
    return name.includes(searchTerm) || email.includes(searchTerm);
  };

  const handleSendForApproval = async () => {
    setApprovalRecipients([{ id: Date.now().toString(), recipientEmail: null, sequence: 1 }]);
    setApprovalModalVisible(true);
    setRecipientSearching(true);
    try {
      const response = await lookupService.getAllRequesters();
      if (response.data) {
        setRecipientOptions(response.data);
      }
    } catch {
      console.error('Failed to load recipients');
    } finally {
      setRecipientSearching(false);
    }
  };

  const addApprovalRecipient = () => {
    const maxSequence = approvalRecipients.length > 0
      ? Math.max(...approvalRecipients.map(r => r.sequence))
      : 0;
    setApprovalRecipients([
      ...approvalRecipients,
      { id: Date.now().toString(), recipientEmail: null, sequence: maxSequence + 1 }
    ]);
  };

  const removeApprovalRecipient = (id: string) => {
    if (approvalRecipients.length === 1) {
      message.warning('At least one recipient is required');
      return;
    }
    setApprovalRecipients(approvalRecipients.filter(r => r.id !== id));
  };

  const updateApprovalRecipient = (id: string, field: 'recipientEmail' | 'sequence', value: string | number | null) => {
    setApprovalRecipients(approvalRecipients.map(r =>
      r.id === id ? { ...r, [field]: value } : r
    ));
  };

  const handleViewHistory = async () => {
    setHistoryModalVisible(true);
    setHistoryLoading(true);
    try {
      const response = await ticketService.getUpdateHistory(Number(id));
      if (response.data) {
        setHistoryData(response.data);
      }
    } catch {
      message.error('Failed to load ticket history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleViewOnHoldHistory = async () => {
    setOnHoldHistoryModalVisible(true);
    setOnHoldHistoryLoading(true);
    try {
      const response = await ticketService.getOnHoldHistory(Number(id));
      if (response.data) {
        setOnHoldHistoryData(response.data);
      }
    } catch {
      message.error('Failed to load on-hold history');
    } finally {
      setOnHoldHistoryLoading(false);
    }
  };

  const isTicketInFinalState = () => {
    if (!ticket) return true;
    const finalStatusIds = [STATUS_RESOLVED, STATUS_CLOSED, STATUS_COMPLETED, STATUS_CANCELLED];
    const finalStatusNames = ['Resolved', 'Closed', 'Completed', 'Cancelled'];
    return finalStatusIds.includes(ticket.statusId) || finalStatusNames.includes(ticket.statusName);
  };

  const confirmSendForApproval = async (values: { emailBody: string; approvalReason: string }) => {
    const validRecipients = approvalRecipients.filter(r => r.recipientEmail !== null);
    if (validRecipients.length === 0) {
      message.warning('Please add at least one recipient');
      return;
    }
    const sequences = validRecipients.map(r => r.sequence);
    const uniqueSequences = new Set(sequences);
    if (sequences.length !== uniqueSequences.size) {
      message.warning('Each recipient must have a unique approval stage');
      return;
    }

    setApprovalLoading(true);
    try {
      const approvers: ApproverItem[] = validRecipients.map((item) => {
        const recipient = recipientOptions.find(r => r.email === item.recipientEmail);
        return {
          approverId: 0,
          approverEmail: item.recipientEmail || '',
          approverName: recipient?.name || '',
          sequence: item.sequence,
        };
      }).sort((a, b) => a.sequence - b.sequence);

      const approvalResponse = await approvalService.create({
        workOrderId: Number(id),
        approvers,
        emailSubject: `Approval Request - Ticket #${id}`,
        emailBody: values.emailBody,
      });

      if (approvalResponse.success) {
        // Find On Hold status - validate before sending
        const onHoldId = statuses.find(s => s.name.toLowerCase().includes('hold'))?.id;
        if (!onHoldId) {
          message.warning('Approval created but could not find "On Hold" status to update ticket');
        } else {
          const statusRequest: UpdateStatusRequest = {
            statusId: onHoldId,
            onHoldReason: values.approvalReason,
          };
          await ticketService.updateStatus(Number(id), statusRequest);
        }

        // Upload approval attachments if any
        if (approvalFiles.length > 0) {
          try {
            const files = approvalFiles
              .map((f) => f.originFileObj as File)
              .filter(Boolean);
            if (files.length > 0) {
              await ticketService.uploadAttachments(Number(id), files);
            }
          } catch {
            message.warning('Approval sent but some attachments failed to upload');
          }
        }

        message.success('Approval request sent successfully');
        setApprovalModalVisible(false);
        approvalForm.resetFields();
        setApprovalFiles([]);
        setRecipientOptions([]);
        setApprovalRecipients([]);
        loadTicketDetails();
        loadApprovalData();
      } else {
        message.error(approvalResponse.message || 'Failed to send approval request');
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send for approval';
      message.error(errorMessage);
    } finally {
      setApprovalLoading(false);
    }
  };

  const openApprovalActionModal = (approvalId: number, actionType: 'Approved' | 'Rejected') => {
    setApprovalActionId(approvalId);
    setApprovalActionType(actionType);
    approvalActionForm.resetFields();
    setApprovalActionModalVisible(true);
  };

  const handleApprovalAction = async (values: { comments?: string }) => {
    if (!approvalActionId) return;

    if (approvalActionType === 'Rejected' && !values.comments?.trim()) {
      message.warning('Comments are mandatory when rejecting');
      return;
    }

    setApprovalActionLoading(true);
    try {
      const request: UpdateApprovalStatusRequest = {
        status: approvalActionType,
        comments: values.comments?.trim() || undefined,
      };

      const response = await approvalService.updateStatus(approvalActionId, request);
      if (response.success) {
        message.success(`Approval ${approvalActionType.toLowerCase()} successfully`);
        setApprovalActionModalVisible(false);
        approvalActionForm.resetFields();
        loadApprovalData();
        loadTicketDetails();
      } else {
        message.error(response.message || 'Failed to update approval status');
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update approval';
      message.error(errorMessage);
    } finally {
      setApprovalActionLoading(false);
    }
  };

  const getStatusColor = (statusName: string): string => {
    const colors: Record<string, string> = {
      New: 'blue',
      'In Progress': 'processing',
      'On Hold': 'warning',
      Resolved: 'success',
      Closed: 'default',
    };
    return colors[statusName] || 'default';
  };

  const getPriorityColor = (priorityName: string): string => {
    const colors: Record<string, string> = {
      Critical: 'red',
      High: 'orange',
      Medium: 'gold',
      Low: 'green',
    };
    return colors[priorityName] || 'default';
  };

  const getApprovalStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      Pending: 'warning',
      Approved: 'success',
      Rejected: 'error',
    };
    return colors[status] || 'default';
  };

  const getOverallApprovalStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      Pending: 'orange',
      Approved: 'green',
      Rejected: 'red',
      NoApprovals: 'default',
    };
    return colors[status] || 'default';
  };

  // ===== Render helpers for attachment file cards =====
  const renderAttachmentCard = (item: AttachmentItem, index: number) => {
    const fileInfo = getFileTypeInfo(item.attachmentName);
    return (
      <a
        key={index}
        href={`${import.meta.env.VITE_API_URL}/workorders/attachments/download?path=${encodeURIComponent(item.attachmentPath)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="attachment-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '14px 16px',
          borderRadius: RADIUS.md,
          border: `1px solid ${COLORS.border}`,
          background: COLORS.bgCard,
          textDecoration: 'none',
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: RADIUS.md,
            background: fileInfo.bgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: 800, color: fileInfo.color, letterSpacing: '0.05em' }}>
            {fileInfo.icon}
          </Text>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: COLORS.textPrimary,
              display: 'block',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item.attachmentName}
          </Text>
          {item.attachmentSize && (
            <Text style={{ fontSize: 11, color: COLORS.textTertiary }}>{item.attachmentSize}</Text>
          )}
        </div>
        <DownloadOutlined style={{ fontSize: 14, color: COLORS.textTertiary, flexShrink: 0 }} />
      </a>
    );
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Empty description="Ticket not found" />
        <Button type="primary" onClick={() => navigate('/tickets')}>
          Back to Tickets
        </Button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto' }} className="ticket-detail-page">
      {/* ===== HERO HEADER ===== */}
      <div
        style={{
          background: `linear-gradient(135deg, ${COLORS.navy} 0%, #0f172a 100%)`,
          borderRadius: RADIUS.lg,
          padding: '28px 32px',
          marginBottom: 24,
          boxShadow: SHADOWS.header,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative circles */}
        <div
          style={{
            position: 'absolute',
            top: -40,
            right: -40,
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: 'rgba(24, 144, 255, 0.08)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 20,
            right: 30,
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: 'rgba(24, 144, 255, 0.05)',
          }}
        />

        {/* Top row: Back + Actions */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/tickets')}
            className="header-back-btn"
            style={{
              color: 'rgba(255,255,255,0.85)',
              fontSize: 14,
              height: 36,
              padding: '0 12px',
              borderRadius: RADIUS.sm,
              border: '1px solid rgba(255,255,255,0.15)',
            }}
          >
            Back to Tickets
          </Button>
          <Space size={8}>
            {canChangeStatus && (
              <Button
                icon={<EditOutlined />}
                onClick={() => setStatusModalVisible(true)}
                className="header-action-btn"
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                  borderRadius: RADIUS.sm,
                  height: 36,
                  fontWeight: 500,
                }}
              >
                Change Status
              </Button>
            )}
          </Space>
        </div>

        {/* Ticket number + Title */}
        <div style={{ position: 'relative', zIndex: 1, marginBottom: 16 }}>
          <Text
            style={{
              color: COLORS.brand,
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              display: 'block',
              marginBottom: 6,
            }}
          >
            Ticket #{ticket.workOrderId}
          </Text>
          <Title
            level={3}
            style={{
              margin: 0,
              color: '#fff',
              fontWeight: 700,
              fontSize: 24,
              lineHeight: 1.3,
              maxWidth: '70%',
            }}
          >
            {ticket.title}
          </Title>
        </div>

        {/* Badges + Metadata */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Tag
            color={getStatusColor(ticket.statusName)}
            style={{ fontSize: 13, padding: '4px 14px', borderRadius: 20, fontWeight: 600, border: 'none' }}
          >
            {ticket.statusName}
          </Tag>
          <Tag
            color={getPriorityColor(ticket.priorityName)}
            style={{ fontSize: 13, padding: '4px 14px', borderRadius: 20, fontWeight: 600, border: 'none' }}
          >
            {ticket.priorityName} Priority
          </Tag>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 8 }}>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>
              <ClockCircleOutlined style={{ marginRight: 6 }} />
              {dayjs(ticket.createdDate).format('DD MMM YYYY, HH:mm')}
            </span>
            {ticket.categoryName && (
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>{ticket.categoryName}</span>
            )}
            {ticket.technician?.name && (
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>
                <UserOutlined style={{ marginRight: 6 }} />
                {ticket.technician.name}
              </span>
            )}
            {ticket.isOverdue && (
              <Tag color="red" style={{ fontSize: 12, borderRadius: 20, fontWeight: 600, border: 'none' }}>
                OVERDUE
              </Tag>
            )}
          </div>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          {/* ===== INFO METRICS GRID ===== */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
            {/* Status */}
            <div style={{ background: COLORS.bgCard, borderRadius: RADIUS.md, padding: '18px 20px', border: `1px solid ${COLORS.border}`, boxShadow: SHADOWS.sm }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: RADIUS.md, background: COLORS.brandLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CheckCircleOutlined style={{ fontSize: 18, color: COLORS.brand }} />
                </div>
                <div>
                  <Text style={{ fontSize: 12, color: COLORS.textSecondary, display: 'block' }}>Status</Text>
                  <Tag color={getStatusColor(ticket.statusName)} style={{ margin: 0, marginTop: 2 }}>{ticket.statusName}</Tag>
                </div>
              </div>
            </div>

            {/* Priority */}
            <div style={{ background: COLORS.bgCard, borderRadius: RADIUS.md, padding: '18px 20px', border: `1px solid ${COLORS.border}`, boxShadow: SHADOWS.sm }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: RADIUS.md, background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 18 }}>{ticket.priorityName === 'Critical' ? '\u26A0' : '\u2691'}</span>
                </div>
                <div>
                  <Text style={{ fontSize: 12, color: COLORS.textSecondary, display: 'block' }}>Priority</Text>
                  <Tag color={getPriorityColor(ticket.priorityName)} style={{ margin: 0, marginTop: 2 }}>{ticket.priorityName}</Tag>
                </div>
              </div>
            </div>

            {/* Assigned To */}
            <div style={{ background: COLORS.bgCard, borderRadius: RADIUS.md, padding: '18px 20px', border: `1px solid ${COLORS.border}`, boxShadow: SHADOWS.sm }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: RADIUS.md, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <UserOutlined style={{ fontSize: 18, color: COLORS.success }} />
                </div>
                <div>
                  <Text style={{ fontSize: 12, color: COLORS.textSecondary, display: 'block' }}>Assigned To</Text>
                  <Text strong style={{ fontSize: 14, color: COLORS.textPrimary }}>{ticket.technician?.name || 'Unassigned'}</Text>
                </div>
              </div>
            </div>

            {/* Due Date */}
            <div
              style={{
                background: ticket.isOverdue ? COLORS.dangerLight : COLORS.bgCard,
                borderRadius: RADIUS.md,
                padding: '18px 20px',
                border: `1px solid ${ticket.isOverdue ? COLORS.dangerBorder : COLORS.border}`,
                boxShadow: SHADOWS.sm,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: RADIUS.md, background: ticket.isOverdue ? '#fee2e2' : COLORS.warningLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ClockCircleOutlined style={{ fontSize: 18, color: ticket.isOverdue ? COLORS.danger : COLORS.warning }} />
                </div>
                <div>
                  <Text style={{ fontSize: 12, color: COLORS.textSecondary, display: 'block' }}>Due Date</Text>
                  <Text strong style={{ fontSize: 14, color: ticket.isOverdue ? COLORS.danger : COLORS.textPrimary }}>
                    {ticket.dueDate ? dayjs(ticket.dueDate).format('DD MMM YYYY, HH:mm') : 'Not set'}
                  </Text>
                  {ticket.isOverdue && (
                    <Text style={{ fontSize: 11, color: COLORS.danger, display: 'block' }}>Overdue</Text>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Secondary info strip */}
          <div
            style={{
              display: 'flex',
              gap: 24,
              marginBottom: 24,
              padding: '14px 20px',
              background: COLORS.bgMuted,
              borderRadius: RADIUS.md,
              border: `1px solid ${COLORS.borderLight}`,
              flexWrap: 'wrap',
            }}
          >
            {[
              { label: 'Category', value: ticket.categoryName },
              { label: 'Site', value: ticket.siteName || 'N/A' },
              { label: 'SLA', value: ticket.slaName || 'N/A' },
              { label: 'Created', value: dayjs(ticket.createdDate).format('DD MMM YYYY, HH:mm') },
            ].map((item, idx, arr) => (
              <React.Fragment key={item.label}>
                <div>
                  <Text style={{ fontSize: 12, color: COLORS.textTertiary, display: 'block' }}>{item.label}</Text>
                  <Text style={{ fontSize: 13, color: COLORS.textPrimary, fontWeight: 500 }}>{item.value}</Text>
                </div>
                {idx < arr.length - 1 && (
                  <div style={{ width: 1, background: COLORS.border, alignSelf: 'stretch' }} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* ===== DESCRIPTION ===== */}
          <Card
            style={{ marginBottom: 24, borderRadius: RADIUS.md, border: `1px solid ${COLORS.border}`, boxShadow: SHADOWS.sm, overflow: 'hidden' }}
            styles={{
              header: { background: COLORS.bgMuted, borderBottom: `1px solid ${COLORS.border}`, padding: '14px 24px', minHeight: 'auto' },
              body: { padding: 0 },
            }}
            title={<Text style={{ fontSize: 15, fontWeight: 600, color: COLORS.navy }}>Description</Text>}
          >
            {ticket.description ? (
              <div
                style={{ padding: '20px 24px', maxHeight: 450, overflow: 'auto', fontSize: 14, lineHeight: 1.7, color: COLORS.navyMuted, borderLeft: `3px solid ${COLORS.brand}` }}
                className="ticket-description-content"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(ticket.description || '') }}
              />
            ) : (
              <div style={{ padding: '32px 24px', textAlign: 'center' }}>
                <Text type="secondary">No description provided</Text>
              </div>
            )}
          </Card>

          {/* ===== RESOLUTION ===== */}
          {ticket.resolution && (
            <Card
              style={{ marginBottom: 24, borderRadius: RADIUS.md, border: `1px solid ${COLORS.successBorder}`, boxShadow: SHADOWS.sm, overflow: 'hidden' }}
              styles={{
                header: { background: COLORS.successLight, borderBottom: `1px solid ${COLORS.successBorder}`, padding: '14px 24px', minHeight: 'auto' },
                body: { padding: 0 },
              }}
              title={
                <Space>
                  <CheckCircleOutlined style={{ color: COLORS.success }} />
                  <Text style={{ fontSize: 15, fontWeight: 600, color: '#065f46' }}>Resolution</Text>
                </Space>
              }
            >
              <div
                style={{ padding: '20px 24px', maxHeight: 350, overflow: 'auto', fontSize: 14, lineHeight: 1.7, color: COLORS.navyMuted, borderLeft: `3px solid ${COLORS.success}` }}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(ticket.resolution || '') }}
              />
            </Card>
          )}

          {/* ===== ON HOLD REASON ===== */}
          {ticket.onHoldReason && (
            <Card
              style={{ marginBottom: 24, borderRadius: RADIUS.md, border: `1px solid ${COLORS.warningBorder}`, boxShadow: SHADOWS.sm, overflow: 'hidden' }}
              styles={{
                header: { background: COLORS.warningLight, borderBottom: `1px solid ${COLORS.warningBorder}`, padding: '14px 24px', minHeight: 'auto' },
                body: { padding: 0 },
              }}
              title={
                <Space>
                  <PauseCircleOutlined style={{ color: COLORS.warning }} />
                  <Text style={{ fontSize: 15, fontWeight: 600, color: '#92400e' }}>On Hold Reason</Text>
                </Space>
              }
            >
              <div
                style={{ padding: '20px 24px', maxHeight: 300, overflow: 'auto', fontSize: 14, lineHeight: 1.7, color: COLORS.navyMuted, borderLeft: `3px solid ${COLORS.warning}` }}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(ticket.onHoldReason || '') }}
              />
            </Card>
          )}

          {/* ===== CONVERSATIONS ===== */}
          <Card
            style={{ marginBottom: 24, borderRadius: RADIUS.md, border: `1px solid ${COLORS.border}`, boxShadow: SHADOWS.sm }}
            styles={{
              header: { background: COLORS.bgMuted, borderBottom: `1px solid ${COLORS.border}`, padding: '14px 24px', minHeight: 'auto' },
              body: { padding: '16px 24px' },
            }}
            title={
              <Space>
                <MailOutlined style={{ color: COLORS.brand }} />
                <Text style={{ fontSize: 15, fontWeight: 600, color: COLORS.navy }}>Conversations</Text>
                <span style={{ background: COLORS.brand, color: '#fff', borderRadius: 10, padding: '1px 8px', fontSize: 12, fontWeight: 600 }}>
                  {conversations.length}
                </span>
              </Space>
            }
          >
            {conversations.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {conversations.map((item) => (
                  <div
                    key={item.conversationId}
                    onClick={() => openConversation(item.conversationId)}
                    className="conversation-item"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 14,
                      padding: '16px 18px',
                      borderRadius: RADIUS.md,
                      border: `1px solid ${item.isIncoming ? COLORS.incomingBorder : COLORS.outgoingBorder}`,
                      background: item.isIncoming ? COLORS.incomingBg : COLORS.outgoingBg,
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: '50%',
                        background: item.isIncoming
                          ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)'
                          : 'linear-gradient(135deg, #10b981, #059669)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ color: '#fff', fontSize: 15, fontWeight: 600 }}>
                        {item.senderName
                          ? item.senderName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                          : (item.isIncoming ? 'IN' : 'OT')
                        }
                      </span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <Text
                          strong
                          style={{ fontSize: 14, color: COLORS.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}
                        >
                          {item.convTitle}
                        </Text>
                        <Tag
                          style={{
                            fontSize: 11, borderRadius: 10, padding: '0 8px', border: 'none',
                            background: item.isIncoming ? '#dbeafe' : '#d1fae5',
                            color: item.isIncoming ? '#1e40af' : '#065f46',
                            fontWeight: 500,
                          }}
                        >
                          {item.isIncoming ? 'Incoming' : 'Outgoing'}
                        </Tag>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>
                          <ClockCircleOutlined style={{ marginRight: 4 }} />
                          {dayjs(item.createdOn).format('DD MMM YYYY, HH:mm')}
                        </Text>
                        {item.senderName && (
                          <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>
                            <UserOutlined style={{ marginRight: 4 }} />
                            {item.senderName}
                          </Text>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty description="No conversations" />
            )}
          </Card>

          {/* ===== ATTACHMENTS ===== */}
          <Card
            loading={attachmentsLoading}
            style={{ borderRadius: RADIUS.md, border: `1px solid ${COLORS.border}`, boxShadow: SHADOWS.sm }}
            styles={{
              header: { background: COLORS.bgMuted, borderBottom: `1px solid ${COLORS.border}`, padding: '14px 24px', minHeight: 'auto' },
              body: { padding: '16px 24px' },
            }}
            title={
              <Space>
                <PaperClipOutlined style={{ color: COLORS.brand }} />
                <Text style={{ fontSize: 15, fontWeight: 600, color: COLORS.navy }}>Attachments</Text>
                <span style={{ background: COLORS.bgMuted, color: COLORS.textSecondary, borderRadius: 10, padding: '1px 8px', fontSize: 12, fontWeight: 600, border: `1px solid ${COLORS.border}` }}>
                  {attachments.length}
                </span>
              </Space>
            }
          >
            {attachments.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                {attachments.map((item, index) => renderAttachmentCard(item, index))}
              </div>
            ) : (
              <Empty description="No attachments" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          {/* ===== REQUESTER ===== */}
          <Card
            style={sidebarCardStyle}
            styles={{ header: sidebarCardHeadStyle, body: { padding: '20px' } }}
            title={
              <Space>
                <UserOutlined style={{ color: COLORS.brand }} />
                <Text style={{ fontSize: 14, fontWeight: 600, color: COLORS.navy }}>Requester</Text>
              </Space>
            }
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${COLORS.brand}, #1d4ed8)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <span style={{ color: '#fff', fontSize: 18, fontWeight: 600 }}>
                  {ticket.requester.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                </span>
              </div>
              <div>
                <Text strong style={{ fontSize: 15, color: COLORS.textPrimary, display: 'block' }}>{ticket.requester.name}</Text>
                <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>{ticket.requester.email}</Text>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Phone', value: ticket.requester.phone },
                { label: 'Department', value: ticket.requester.department },
                { label: 'Location', value: ticket.requester.location },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 12, color: COLORS.textTertiary }}>{label}</Text>
                  <Text style={{ fontSize: 13, color: COLORS.textPrimary, fontWeight: 500 }}>{value || '-'}</Text>
                </div>
              ))}
            </div>
          </Card>

          {/* ===== TIMELINE ===== */}
          <Card
            style={sidebarCardStyle}
            styles={{ header: sidebarCardHeadStyle, body: { padding: '20px' } }}
            title={
              <Space>
                <ClockCircleOutlined style={{ color: COLORS.brand }} />
                <Text style={{ fontSize: 14, fontWeight: 600, color: COLORS.navy }}>Timeline</Text>
              </Space>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {/* Created */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS.brand, border: `2px solid ${COLORS.brandLight}`, boxShadow: `0 0 0 3px ${COLORS.brandLight}` }} />
                  <div style={{ width: 2, height: 32, background: COLORS.border }} />
                </div>
                <div style={{ paddingBottom: 16 }}>
                  <Text style={{ fontSize: 12, color: COLORS.textTertiary, display: 'block' }}>Created</Text>
                  <Text style={{ fontSize: 13, color: COLORS.textPrimary, fontWeight: 500 }}>{dayjs(ticket.createdDate).format('DD MMM YYYY, HH:mm')}</Text>
                </div>
              </div>
              {/* Resolved */}
              {ticket.resolvedDate && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS.success, border: `2px solid ${COLORS.successLight}`, boxShadow: `0 0 0 3px ${COLORS.successLight}` }} />
                    {ticket.closedDate && <div style={{ width: 2, height: 32, background: COLORS.border }} />}
                  </div>
                  <div style={{ paddingBottom: ticket.closedDate ? 16 : 0 }}>
                    <Text style={{ fontSize: 12, color: COLORS.textTertiary, display: 'block' }}>Resolved</Text>
                    <Text style={{ fontSize: 13, color: COLORS.textPrimary, fontWeight: 500 }}>{dayjs(ticket.resolvedDate).format('DD MMM YYYY, HH:mm')}</Text>
                  </div>
                </div>
              )}
              {/* Closed */}
              {ticket.closedDate && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS.navyMuted, border: `2px solid ${COLORS.bgMuted}`, boxShadow: `0 0 0 3px ${COLORS.bgMuted}` }} />
                  </div>
                  <div>
                    <Text style={{ fontSize: 12, color: COLORS.textTertiary, display: 'block' }}>Closed</Text>
                    <Text style={{ fontSize: 13, color: COLORS.textPrimary, fontWeight: 500 }}>{dayjs(ticket.closedDate).format('DD MMM YYYY, HH:mm')}</Text>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* ===== QUICK ACTIONS ===== */}
          <Card
            style={sidebarCardStyle}
            styles={{ header: sidebarCardHeadStyle, body: { padding: '16px 20px' } }}
            title={<Text style={{ fontSize: 14, fontWeight: 600, color: COLORS.navy }}>Quick Actions</Text>}
          >
            <Space direction="vertical" style={{ width: '100%' }} size={10}>
              {canAddResolution && (
                <Button
                  type="primary"
                  icon={<SolutionOutlined />}
                  onClick={openResolutionModal}
                  block
                  style={{ height: 40, borderRadius: RADIUS.sm, fontWeight: 500, background: COLORS.navy, border: 'none' }}
                >
                  {ticket.resolution ? 'Edit Resolution' : 'Add Resolution'}
                </Button>
              )}
              {canSendApproval && (
                <Button
                  icon={<SendOutlined />}
                  onClick={handleSendForApproval}
                  block
                  disabled={isTicketInFinalState()}
                  style={{ height: 40, borderRadius: RADIUS.sm, fontWeight: 500, border: `1px solid ${COLORS.border}` }}
                >
                  Send for Approval
                </Button>
              )}
              <Button
                icon={<HistoryOutlined />}
                onClick={handleViewHistory}
                block
                style={{ height: 40, borderRadius: RADIUS.sm, fontWeight: 500, border: `1px solid ${COLORS.border}` }}
              >
                Ticket History
              </Button>
              <Button
                icon={<PauseCircleOutlined />}
                onClick={handleViewOnHoldHistory}
                block
                style={{ height: 40, borderRadius: RADIUS.sm, fontWeight: 500, border: `1px solid ${COLORS.border}` }}
              >
                On-Hold History
              </Button>
              {!ticket.resolution && ticket.statusId !== STATUS_CLOSED && (
                <div style={{ marginTop: 4, padding: '10px 12px', background: COLORS.warningLight, borderRadius: RADIUS.sm, border: `1px solid ${COLORS.warningBorder}` }}>
                  <Text style={{ fontSize: 12, color: '#92400e' }}>Resolution is required before closing the ticket</Text>
                </div>
              )}
            </Space>
          </Card>

          {/* ===== RESOLUTION STATUS ===== */}
          <Card
            style={{ ...sidebarCardStyle, border: ticket.resolution ? `1px solid ${COLORS.successBorder}` : `1px solid ${COLORS.warningBorder}` }}
            styles={{ body: { padding: 0 } }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '20px',
                gap: 14,
                background: ticket.resolution
                  ? `linear-gradient(135deg, ${COLORS.successLight} 0%, #d1fae5 100%)`
                  : `linear-gradient(135deg, ${COLORS.warningLight} 0%, #fef3c7 100%)`,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: ticket.resolution ? '#d1fae5' : '#fde68a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {ticket.resolution ? (
                  <CheckCircleOutlined style={{ fontSize: 22, color: COLORS.success }} />
                ) : (
                  <ClockCircleOutlined style={{ fontSize: 22, color: COLORS.warning }} />
                )}
              </div>
              <div>
                <Text strong style={{ fontSize: 14, color: ticket.resolution ? '#065f46' : '#92400e', display: 'block' }}>
                  {ticket.resolution ? 'Resolution Entered' : 'Resolution Pending'}
                </Text>
                <Text style={{ fontSize: 12, color: ticket.resolution ? '#047857' : '#b45309' }}>
                  {ticket.resolution ? 'Ready for approval or closure' : 'Add resolution before closing'}
                </Text>
              </div>
            </div>
          </Card>

          {/* ===== APPROVAL TRACKING ===== */}
          <Card
            style={sidebarCardStyle}
            styles={{ header: sidebarCardHeadStyle, body: { padding: '16px 20px' } }}
            title={
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Space>
                  <CheckCircleOutlined style={{ color: COLORS.brand }} />
                  <Text style={{ fontSize: 14, fontWeight: 600, color: COLORS.navy }}>Approval Tracking</Text>
                </Space>
                {approvalSummary && approvalSummary.totalApprovers > 0 && (
                  <Tag color={getOverallApprovalStatusColor(approvalSummary.overallStatus)}>{approvalSummary.overallStatus}</Tag>
                )}
              </div>
            }
          >
            {approvalTrackingLoading ? (
              <div style={{ textAlign: 'center', padding: 20 }}><Spin size="small" /></div>
            ) : approvalSummary && approvalSummary.totalApprovers > 0 ? (
              <div>
                {/* Progress counters */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
                  <div style={{ textAlign: 'center', padding: '12px 8px', background: COLORS.successLight, borderRadius: RADIUS.sm, border: `1px solid ${COLORS.successBorder}` }}>
                    <Text strong style={{ color: COLORS.success, fontSize: 20, display: 'block' }}>{approvalSummary.approvedCount}</Text>
                    <Text style={{ fontSize: 11, color: '#065f46' }}>Approved</Text>
                  </div>
                  <div style={{ textAlign: 'center', padding: '12px 8px', background: COLORS.warningLight, borderRadius: RADIUS.sm, border: `1px solid ${COLORS.warningBorder}` }}>
                    <Text strong style={{ color: COLORS.warning, fontSize: 20, display: 'block' }}>{approvalSummary.pendingCount}</Text>
                    <Text style={{ fontSize: 11, color: '#92400e' }}>Pending</Text>
                  </div>
                  <div style={{ textAlign: 'center', padding: '12px 8px', background: COLORS.dangerLight, borderRadius: RADIUS.sm, border: `1px solid ${COLORS.dangerBorder}` }}>
                    <Text strong style={{ color: COLORS.danger, fontSize: 20, display: 'block' }}>{approvalSummary.rejectedCount}</Text>
                    <Text style={{ fontSize: 11, color: '#991b1b' }}>Rejected</Text>
                  </div>
                </div>

                <List
                  size="small"
                  dataSource={approvalSummary.approvals}
                  renderItem={(approval) => (
                    <List.Item
                      key={approval.approvalId}
                      style={{
                        padding: '10px 14px',
                        background: approval.isCurrentApprover ? COLORS.brandLight : undefined,
                        borderRadius: RADIUS.sm,
                        marginBottom: 6,
                        border: approval.isCurrentApprover ? `1px solid ${COLORS.brandBorder}` : '1px solid transparent',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <div
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: '50%',
                            background: COLORS.navy,
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 12,
                            fontWeight: 600,
                            marginRight: 12,
                            flexShrink: 0,
                          }}
                        >
                          {approval.sequence}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text strong style={{ fontSize: 13 }}>
                              {approval.approverName}
                              {approval.isCurrentApprover && (
                                <Tag color="blue" style={{ marginLeft: 8, fontSize: 10, borderRadius: 10 }}>Current</Tag>
                              )}
                            </Text>
                            <Tag color={getApprovalStatusColor(approval.status)} style={{ marginLeft: 8, borderRadius: 10 }}>
                              {approval.status}
                            </Tag>
                          </div>
                          <Text type="secondary" style={{ fontSize: 11 }}>{approval.approverEmail}</Text>
                          {approval.approverComments && (
                            <div style={{ marginTop: 6, padding: '6px 10px', background: COLORS.bgMuted, borderRadius: RADIUS.sm, borderLeft: `2px solid ${COLORS.border}` }}>
                              <Text style={{ fontSize: 12, color: COLORS.textSecondary, fontStyle: 'italic' }}>
                                &ldquo;{approval.approverComments}&rdquo;
                              </Text>
                            </div>
                          )}
                          {approval.actionDate && (
                            <div style={{ marginTop: 4 }}>
                              <Text type="secondary" style={{ fontSize: 10 }}>
                                <ClockCircleOutlined style={{ marginRight: 4 }} />
                                {dayjs(approval.actionDate).format('DD MMM YYYY, HH:mm')}
                              </Text>
                            </div>
                          )}
                          {approval.isCurrentApprover && approval.status === 'Pending' && user?.email?.toLowerCase() === approval.approverEmail?.toLowerCase() && (
                            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                              <Button
                                type="primary"
                                size="small"
                                icon={<CheckCircleOutlined />}
                                style={{ background: COLORS.success, borderColor: COLORS.success, borderRadius: RADIUS.sm }}
                                onClick={() => openApprovalActionModal(approval.approvalId, 'Approved')}
                              >
                                Approve
                              </Button>
                              <Button
                                danger
                                size="small"
                                icon={<CloseCircleOutlined />}
                                style={{ borderRadius: RADIUS.sm }}
                                onClick={() => openApprovalActionModal(approval.approvalId, 'Rejected')}
                              >
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </List.Item>
                  )}
                />
              </div>
            ) : (
              <Empty description="No approvals sent" image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ padding: 16 }} />
            )}
          </Card>
        </Col>
      </Row>

      {/* ===== STATUS CHANGE MODAL ===== */}
      <Modal
        title="Change Status"
        open={statusModalVisible}
        onCancel={() => {
          setStatusModalVisible(false);
          statusForm.resetFields();
          setStatusReasons([]);
        }}
        footer={null}
      >
        {(() => {
          const watchedName = statuses.find(s => s.id === watchedStatusId)?.name?.toLowerCase() || '';
          const isOnHold = watchedName.includes('hold');
          const isCancelled = watchedName.includes('cancel');
          const isClosed = watchedName.includes('closed');
          const isResolved = watchedName.includes('resolved');
          const needsReason = isOnHold || isCancelled;
          const needsResolution = isClosed || isResolved;

          return (
        <Form
          form={statusForm}
          layout="vertical"
          onFinish={handleStatusChange}
          initialValues={{ statusId: ticket.statusId }}
          onValuesChange={(changedValues) => {
            if (changedValues.statusId !== undefined) {
              const newStatusId = changedValues.statusId;
              const newName = statuses.find(s => s.id === newStatusId)?.name?.toLowerCase() || '';
              statusForm.setFieldsValue({ reasonId: undefined, additionalInfo: undefined });
              setStatusReasons([]);
              if (newName.includes('hold') || newName.includes('cancel')) {
                loadStatusReasons(newStatusId);
              }
            }
          }}
        >
          <Form.Item name="statusId" label="New Status" rules={[{ required: true, message: 'Please select a status' }]}>
            <Select options={(() => {
              const currentStatusName = ticket.statusName?.toLowerCase() || '';
              const isCurrentlyOnHold = currentStatusName.includes('hold');
              return statuses
                .filter((s) => {
                  if (!isCurrentlyOnHold) return true;
                  const name = s.name.toLowerCase();
                  return name.includes('progress') || name.includes('cancel');
                })
                .map((s) => ({ label: s.name, value: s.id }));
            })()} />
          </Form.Item>

          {needsReason && (
            <>
              <Form.Item
                name="reasonId"
                label={isOnHold ? 'On Hold Reason' : 'Cancelled Reason'}
                rules={[{ required: true, message: `Please select a ${isOnHold ? 'on hold' : 'cancelled'} reason` }]}
              >
                <Select
                  placeholder={`Select ${isOnHold ? 'on hold' : 'cancelled'} reason...`}
                  loading={statusReasonsLoading}
                  options={statusReasons.map((r) => ({ label: r.reasonText, value: r.id }))}
                />
              </Form.Item>
              <Form.Item name="additionalInfo" label="Additional Information">
                <TextArea rows={3} placeholder="Enter any additional information (optional)..." />
              </Form.Item>
            </>
          )}

          {needsResolution && (
            <Form.Item name="resolution" label="Resolution" rules={[{ required: true, message: 'Please provide a resolution' }]}>
              <TextArea rows={4} placeholder="Enter the resolution details..." />
            </Form.Item>
          )}

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={statusLoading}>Update Status</Button>
              <Button onClick={() => setStatusModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
          );
        })()}
      </Modal>

      {/* ===== CONVERSATION DETAIL MODAL ===== */}
      <Modal
        title={null}
        open={convModalVisible}
        onCancel={() => {
          setConvModalVisible(false);
          setSelectedConversation(null);
        }}
        footer={null}
        width={1000}
        centered
        styles={{ body: { padding: 0, maxHeight: 'calc(90vh - 60px)', overflow: 'auto' } }}
      >
        {/* Dark header */}
        <div style={{ background: COLORS.navy, padding: '20px 28px', borderRadius: '8px 8px 0 0' }}>
          <Space align="center" size={12}>
            <MailOutlined style={{ fontSize: 22, color: '#fff' }} />
            <div>
              <Title
                level={5}
                style={{ margin: 0, color: '#fff', fontWeight: 600, maxWidth: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {selectedConversation?.convTitle || 'Conversation'}
              </Title>
              {selectedConversation && (
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 2, display: 'block' }}>
                  {dayjs(selectedConversation.createdOn).format('DD MMM YYYY, HH:mm')}
                </Text>
              )}
            </div>
          </Space>
        </div>

        {convLoading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><Spin /></div>
        ) : selectedConversation ? (
          <>
            {/* Sender info bar */}
            <div
              style={{
                padding: '16px 28px',
                background: COLORS.bgMuted,
                borderBottom: `1px solid ${COLORS.border}`,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: selectedConversation.isIncoming
                    ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)'
                    : 'linear-gradient(135deg, #10b981, #059669)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <span style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>
                  {selectedConversation.senderName
                    ? selectedConversation.senderName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                    : 'NA'
                  }
                </span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Text strong style={{ fontSize: 14 }}>{selectedConversation.senderName || 'Unknown Sender'}</Text>
                  <Tag
                    style={{
                      fontSize: 11, borderRadius: 10, border: 'none',
                      background: selectedConversation.isIncoming ? '#dbeafe' : '#d1fae5',
                      color: selectedConversation.isIncoming ? '#1e40af' : '#065f46',
                      fontWeight: 500,
                    }}
                  >
                    {selectedConversation.isIncoming ? 'Incoming' : 'Outgoing'}
                  </Tag>
                </div>
                <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>
                  {selectedConversation.senderEmail || selectedConversation.receivedEmailId || ''}
                </Text>
              </div>
            </div>

            {/* Email body */}
            <div
              style={{ padding: '24px 28px', minHeight: 200, fontSize: 14, lineHeight: 1.7, color: COLORS.navyMuted }}
              className="ticket-description-content"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selectedConversation.convBody || '') }}
            />

            {/* Attachments section */}
            <div style={{ padding: '16px 28px 24px', borderTop: `1px solid ${COLORS.border}`, background: COLORS.bgMuted }}>
              <Text strong style={{ fontSize: 13, color: COLORS.navy, marginBottom: 12, display: 'block' }}>
                <PaperClipOutlined style={{ marginRight: 8 }} />
                Attachments ({convAttachments.length})
              </Text>
              {convAttachmentsLoading ? (
                <div style={{ textAlign: 'center', padding: 16 }}><Spin size="small" /></div>
              ) : convAttachments.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {convAttachments.map((item, index) => {
                    const fileInfo = getFileTypeInfo(item.attachmentName);
                    return (
                      <a
                        key={index}
                        href={`${import.meta.env.VITE_API_URL}/workorders/attachments/download?path=${encodeURIComponent(item.attachmentPath)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="attachment-card"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '10px 14px',
                          borderRadius: RADIUS.sm,
                          border: `1px solid ${COLORS.border}`,
                          background: COLORS.bgCard,
                          textDecoration: 'none',
                          minWidth: 180,
                        }}
                      >
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: RADIUS.sm,
                            background: fileInfo.bgColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Text style={{ fontSize: 10, fontWeight: 800, color: fileInfo.color }}>{fileInfo.icon}</Text>
                        </div>
                        <div>
                          <Text
                            style={{
                              fontSize: 12, fontWeight: 500, color: COLORS.textPrimary, display: 'block',
                              maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            }}
                          >
                            {item.attachmentName}
                          </Text>
                          {item.attachmentSize && (
                            <Text style={{ fontSize: 11, color: COLORS.textTertiary }}>{item.attachmentSize}</Text>
                          )}
                        </div>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <Text style={{ fontSize: 13, color: COLORS.textTertiary }}>No attachments</Text>
              )}
            </div>

            {/* Footer with Reply + Close */}
            <div style={{ padding: '16px 28px', borderTop: `1px solid ${COLORS.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                {selectedConversation?.isIncoming && (
                  <Button type="primary" icon={<SendOutlined />} onClick={openReplyModal}>
                    Reply
                  </Button>
                )}
              </div>
              <Button onClick={() => setConvModalVisible(false)}>Close</Button>
            </div>
          </>
        ) : (
          <div style={{ padding: 40 }}>
            <Empty description="No conversation data" />
          </div>
        )}
      </Modal>

      {/* ===== REPLY COMPOSE MODAL ===== */}
      <Modal
        title={null}
        open={replyModalVisible}
        onCancel={() => {
          setReplyModalVisible(false);
          replyForm.resetFields();
          setReplyFiles([]);
        }}
        footer={null}
        width={900}
        centered
        styles={{ body: { padding: 0 } }}
      >
        {/* Dark header */}
        <div style={{ background: COLORS.navy, padding: '20px 28px', borderRadius: '8px 8px 0 0' }}>
          <Space align="center" size={12}>
            <SendOutlined style={{ fontSize: 22, color: '#fff' }} />
            <div>
              <Title level={5} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>
                Reply to Email
              </Title>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>
                Ticket #{ticket?.workOrderId}
              </Text>
            </div>
          </Space>
        </div>

        <div style={{ padding: '24px 28px' }}>
          <Form form={replyForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="to"
                  label="To"
                  rules={[{ required: true, message: 'Recipient email is required' }]}
                >
                  <Input placeholder="recipient@example.com" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="cc" label="CC">
                  <Input placeholder="cc@example.com (separate multiple with comma)" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="subject"
              label="Subject"
              rules={[{ required: true, message: 'Subject is required' }]}
            >
              <Input placeholder="Email subject" />
            </Form.Item>

            <Form.Item
              name="body"
              label="Body"
              rules={[{ required: true, message: 'Email body is required' }]}
              getValueFromEvent={(content: string) => content}
            >
              <div className="reply-quill-wrapper">
                <ReactQuill
                  theme="snow"
                  placeholder="Type your reply here..."
                  modules={{
                    toolbar: [
                      [{ 'header': [1, 2, 3, false] }],
                      ['bold', 'italic', 'underline', 'strike'],
                      [{ 'color': [] }, { 'background': [] }],
                      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                      [{ 'indent': '-1'}, { 'indent': '+1' }],
                      ['link'],
                      ['clean']
                    ],
                  }}
                />
                <style>{`.reply-quill-wrapper .ql-editor { min-height: 200px; }`}</style>
              </div>
            </Form.Item>

            <Form.Item label="Attachments">
              <Upload
                multiple
                beforeUpload={() => false}
                fileList={replyFiles}
                onChange={({ fileList }) => setReplyFiles(fileList)}
              >
                <Button icon={<UploadOutlined />}>Attach Files</Button>
              </Upload>
            </Form.Item>
          </Form>
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 28px', borderTop: `1px solid ${COLORS.border}`, textAlign: 'right' }}>
          <Space>
            <Button onClick={() => { setReplyModalVisible(false); replyForm.resetFields(); setReplyFiles([]); }}>
              Cancel
            </Button>
            <Button type="primary" icon={<SendOutlined />} loading={replyLoading} onClick={handleReplySubmit}>
              Send Reply
            </Button>
          </Space>
        </div>
      </Modal>

      {/* ===== RESOLUTION MODAL ===== */}
      <Modal
        title={null}
        open={resolutionModalVisible}
        onCancel={() => {
          setResolutionModalVisible(false);
          resolutionForm.resetFields();
        }}
        footer={null}
        width={800}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ background: COLORS.navy, padding: '20px 28px', borderRadius: '8px 8px 0 0' }}>
          <Space align="center" size={12}>
            <SolutionOutlined style={{ fontSize: 22, color: '#fff' }} />
            <Title level={5} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>
              {ticket.resolution ? 'Edit Resolution' : 'Add Resolution'}
            </Title>
          </Space>
          <Text style={{ color: 'rgba(255,255,255,0.7)', display: 'block', marginTop: 4, fontSize: 13 }}>
            Provide detailed information about how the issue was resolved
          </Text>
        </div>

        <div style={{ padding: '24px 28px' }}>
          <Form form={resolutionForm} layout="vertical" onFinish={handleResolutionSubmit}>
            <Form.Item
              name="resolution"
              label={<Text strong>Resolution Details</Text>}
              rules={[{ required: true, message: 'Please enter the resolution details' }]}
              style={{ marginBottom: 24 }}
            >
              <TextArea
                rows={12}
                placeholder={`Describe in detail how the issue was resolved...\n\n\u2022 What was the root cause?\n\u2022 What steps were taken to fix it?\n\u2022 Were any changes made to the system?\n\u2022 Any recommendations for preventing similar issues?`}
                maxLength={4000}
                showCount
                style={{ fontSize: 14, borderRadius: 6, resize: 'none' }}
              />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
              <Button size="large" onClick={() => setResolutionModalVisible(false)} style={{ minWidth: 100 }}>Cancel</Button>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                loading={resolutionLoading}
                icon={<CheckCircleOutlined />}
                style={{ minWidth: 160, background: COLORS.navy, border: 'none' }}
              >
                Save Resolution
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* ===== APPROVAL EMAIL MODAL ===== */}
      <Modal
        title={null}
        open={approvalModalVisible}
        onCancel={() => {
          setApprovalModalVisible(false);
          approvalForm.resetFields();
          setApprovalFiles([]);
          setApprovalRecipients([]);
        }}
        footer={null}
        width={800}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ background: COLORS.navy, padding: '20px 28px', borderRadius: '8px 8px 0 0' }}>
          <Space align="center" size={12}>
            <SendOutlined style={{ fontSize: 22, color: '#fff' }} />
            <Title level={5} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>Send for Approval</Title>
          </Space>
          <Text style={{ color: 'rgba(255,255,255,0.7)', display: 'block', marginTop: 4, fontSize: 13 }}>
            Select recipients and compose your approval request email
          </Text>
        </div>

        <div style={{ padding: '24px 32px' }}>
          <Form form={approvalForm} layout="vertical" onFinish={confirmSendForApproval}>
            <Form.Item
              name="approvalReason"
              label={<Text strong>Reason for Approval</Text>}
              rules={[{ required: true, message: 'Please enter the reason for sending approval' }]}
            >
              <TextArea rows={3} placeholder="Enter the reason why this ticket needs approval..." maxLength={1000} showCount style={{ fontSize: 14, borderRadius: 8 }} />
            </Form.Item>

            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text strong><MailOutlined style={{ marginRight: 8 }} />Recipients & Approval Stages</Text>
                <Button type="dashed" icon={<PlusOutlined />} onClick={addApprovalRecipient} size="small">Add Recipient</Button>
              </div>

              <div style={{ background: '#fafafa', padding: 16, borderRadius: 8, border: '1px solid #f0f0f0' }}>
                <Row gutter={[12, 0]} style={{ marginBottom: 8 }}>
                  <Col span={14}><Text type="secondary" style={{ fontSize: 12 }}>Recipient</Text></Col>
                  <Col span={7}><Text type="secondary" style={{ fontSize: 12 }}>Approval Stage</Text></Col>
                  <Col span={3}></Col>
                </Row>

                {approvalRecipients.map((item) => (
                  <Row gutter={[12, 8]} key={item.id} style={{ marginBottom: 8 }} align="middle">
                    <Col span={14}>
                      <Select
                        placeholder="Search recipient..."
                        filterOption={filterRecipientOption}
                        loading={recipientSearching}
                        notFoundContent={recipientSearching ? <Spin size="small" /> : 'No recipients found'}
                        style={{ width: '100%' }}
                        value={item.recipientEmail}
                        onChange={(value) => updateApprovalRecipient(item.id, 'recipientEmail', value)}
                        showSearch
                        allowClear
                      >
                        {recipientOptions.map((r) => (
                          <Select.Option
                            key={r.email}
                            value={r.email}
                            disabled={approvalRecipients.some(ar => ar.recipientEmail === r.email && ar.id !== item.id)}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span>{r.name}</span>
                              <span style={{ color: '#888', fontSize: 12 }}>{r.email}</span>
                            </div>
                          </Select.Option>
                        ))}
                      </Select>
                    </Col>
                    <Col span={7}>
                      <Select
                        placeholder="Stage"
                        style={{ width: '100%' }}
                        value={item.sequence}
                        onChange={(value) => updateApprovalRecipient(item.id, 'sequence', value)}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((seq) => (
                          <Select.Option key={seq} value={seq}>Stage {seq}</Select.Option>
                        ))}
                      </Select>
                    </Col>
                    <Col span={3} style={{ textAlign: 'center' }}>
                      <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeApprovalRecipient(item.id)} disabled={approvalRecipients.length === 1} />
                    </Col>
                  </Row>
                ))}

                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
                  Stage 1 will receive the approval request first. After approval, Stage 2 will be notified, and so on.
                </Text>
              </div>
            </div>

            <Form.Item
              name="emailBody"
              label={<Text strong>Email Message</Text>}
              rules={[{
                validator: (_, value) => {
                  if (!value || value === '<p><br></p>' || value.replace(/<[^>]*>/g, '').trim() === '') {
                    return Promise.reject('Please enter the email message');
                  }
                  return Promise.resolve();
                }
              }]}
              getValueFromEvent={(content: string) => content}
              className="approval-email-editor"
            >
              <ReactQuill
                theme="snow"
                placeholder="Enter your approval request message here..."
                modules={{
                  toolbar: [
                    [{ 'header': [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'color': [] }, { 'background': [] }],
                    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                    [{ 'indent': '-1'}, { 'indent': '+1' }],
                    ['link'],
                    ['clean']
                  ],
                }}
              />
            </Form.Item>

            <Form.Item label={<Text strong><PaperClipOutlined style={{ marginRight: 8 }} />Attachments</Text>}>
              <Upload multiple fileList={approvalFiles} onChange={({ fileList }) => setApprovalFiles(fileList)} beforeUpload={() => false} listType="text">
                <Button icon={<UploadOutlined />}>Select Files</Button>
              </Upload>
              <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>You can attach multiple files (max 10MB each)</Text>
            </Form.Item>

            {ticket.resolution && (
              <div style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8eb 100%)', borderRadius: 12, padding: 16, marginBottom: 16 }}>
                <Text strong style={{ display: 'block', marginBottom: 8, color: '#1a1a2e' }}>
                  <CheckCircleOutlined style={{ marginRight: 8, color: '#52c41a' }} />
                  Resolution Summary (will be included in email)
                </Text>
                <div
                  style={{ background: '#fff', padding: 12, borderRadius: 8, maxHeight: 120, overflow: 'auto', border: '1px solid #e8e8e8', fontSize: 13 }}
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(ticket.resolution || '') }}
                />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
              <Button
                size="large"
                onClick={() => {
                  setApprovalModalVisible(false);
                  approvalForm.resetFields();
                  setApprovalFiles([]);
                  setApprovalRecipients([]);
                }}
                style={{ minWidth: 100 }}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                loading={approvalLoading}
                icon={<SendOutlined />}
                style={{ minWidth: 180, background: COLORS.navy, border: 'none' }}
              >
                Send Approval Request
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* ===== TICKET HISTORY MODAL ===== */}
      <Modal
        title={null}
        open={historyModalVisible}
        onCancel={() => setHistoryModalVisible(false)}
        footer={null}
        width={900}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ background: COLORS.navy, padding: '20px 28px', borderRadius: '8px 8px 0 0' }}>
          <Space align="center" size={12}>
            <HistoryOutlined style={{ fontSize: 22, color: '#fff' }} />
            <Title level={5} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>Ticket History</Title>
          </Space>
          <Text style={{ color: 'rgba(255,255,255,0.7)', display: 'block', marginTop: 4, fontSize: 13 }}>
            All changes made to ticket #{id}
          </Text>
        </div>

        <div style={{ padding: '24px 28px' }}>
          <Table
            dataSource={historyData}
            loading={historyLoading}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            size="middle"
            locale={{ emptyText: <Empty description="No history records found" /> }}
            columns={[
              { title: 'Field Name', dataIndex: 'fieldName', key: 'fieldName', width: 140, render: (text: string) => <Text strong>{text}</Text> },
              { title: 'Old Value', dataIndex: 'oldValue', key: 'oldValue', width: 180, render: (text: string) => <Text type="secondary">{text || '-'}</Text> },
              { title: 'New Value', dataIndex: 'newValue', key: 'newValue', width: 180, render: (text: string) => <Text style={{ color: COLORS.navy, fontWeight: 500 }}>{text || '-'}</Text> },
              { title: 'Updated By', dataIndex: 'changedByUserName', key: 'changedByUserName', width: 150, render: (text: string, record: WorkOrderUpdateHistoryDetail) => text || record.changedByUserId || '-' },
              { title: 'Updated On', dataIndex: 'changedDateTime', key: 'changedDateTime', width: 170, render: (text: string) => dayjs(text).format('DD-MMM-YYYY hh:mm A') },
            ]}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => {
                exportToExcel(
                  `ticket_${id}_history.xlsx`,
                  [
                    { header: 'Field Name', key: 'fieldName', width: 18 },
                    { header: 'Old Value', key: 'oldValue', width: 30 },
                    { header: 'New Value', key: 'newValue', width: 30 },
                    { header: 'Updated By', key: 'changedByUserName', width: 20 },
                    { header: 'Updated On', key: 'changedDateTime', width: 22 },
                  ],
                  historyData.map((h) => ({
                    ...h,
                    changedByUserName: h.changedByUserName || h.changedByUserId || '',
                    changedDateTime: h.changedDateTime ? dayjs(h.changedDateTime).format('DD-MMM-YYYY hh:mm A') : '',
                  })) as unknown as Record<string, unknown>[],
                  'Ticket History'
                );
              }}
              disabled={historyData.length === 0}
            >
              Export
            </Button>
            <Button onClick={() => setHistoryModalVisible(false)}>Close</Button>
          </div>
        </div>
      </Modal>

      {/* ===== ON-HOLD HISTORY MODAL ===== */}
      <Modal
        title={null}
        open={onHoldHistoryModalVisible}
        onCancel={() => setOnHoldHistoryModalVisible(false)}
        footer={null}
        width={1000}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ background: COLORS.navy, padding: '20px 28px', borderRadius: '8px 8px 0 0' }}>
          <Space align="center" size={12}>
            <PauseCircleOutlined style={{ fontSize: 22, color: '#fff' }} />
            <Title level={5} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>On-Hold History</Title>
          </Space>
          <Text style={{ color: 'rgba(255,255,255,0.7)', display: 'block', marginTop: 4, fontSize: 13 }}>
            All on-hold periods for ticket #{id}
          </Text>
        </div>

        <div style={{ padding: '24px 28px' }}>
          <Table
            dataSource={onHoldHistoryData}
            loading={onHoldHistoryLoading}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            size="middle"
            locale={{ emptyText: <Empty description="No on-hold history records found" /> }}
            columns={[
              { title: 'Reason', dataIndex: 'reason', key: 'reason', width: 200, render: (text: string) => <Text>{text || '-'}</Text> },
              { title: 'Hold Start', dataIndex: 'holdStartTime', key: 'holdStartTime', width: 170, render: (text: string) => dayjs(text).format('DD-MMM-YYYY hh:mm A') },
              { title: 'Hold End', dataIndex: 'holdEndTime', key: 'holdEndTime', width: 170, render: (text: string | null) => text ? dayjs(text).format('DD-MMM-YYYY hh:mm A') : <Tag color="orange">Still On Hold</Tag> },
              { title: 'Duration (mins)', dataIndex: 'holdDurationMinutes', key: 'holdDurationMinutes', width: 120, align: 'center' as const, render: (val: number | null) => val !== null ? val : '-' },
              { title: 'Held By', dataIndex: 'heldByUserName', key: 'heldByUserName', width: 140, render: (text: string | null) => text || '-' },
              { title: 'Resumed By', dataIndex: 'resumedByUserName', key: 'resumedByUserName', width: 140, render: (text: string | null) => text || '-' },
            ]}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => {
                exportToExcel(
                  `ticket_${id}_onhold_history.xlsx`,
                  [
                    { header: 'Reason', key: 'reason', width: 30 },
                    { header: 'Hold Start', key: 'holdStartTime', width: 22 },
                    { header: 'Hold End', key: 'holdEndTime', width: 22 },
                    { header: 'Duration (mins)', key: 'holdDurationMinutes', width: 16 },
                    { header: 'Held By', key: 'heldByUserName', width: 20 },
                    { header: 'Resumed By', key: 'resumedByUserName', width: 20 },
                  ],
                  onHoldHistoryData.map((h) => ({
                    reason: h.reason || '',
                    holdStartTime: h.holdStartTime ? dayjs(h.holdStartTime).format('DD-MMM-YYYY hh:mm A') : '',
                    holdEndTime: h.holdEndTime ? dayjs(h.holdEndTime).format('DD-MMM-YYYY hh:mm A') : 'Still On Hold',
                    holdDurationMinutes: h.holdDurationMinutes ?? '',
                    heldByUserName: h.heldByUserName || '',
                    resumedByUserName: h.resumedByUserName || '',
                  })) as unknown as Record<string, unknown>[],
                  'On-Hold History'
                );
              }}
              disabled={onHoldHistoryData.length === 0}
            >
              Export
            </Button>
            <Button onClick={() => setOnHoldHistoryModalVisible(false)}>Close</Button>
          </div>
        </div>
      </Modal>

      {/* ===== APPROVAL ACTION MODAL (Approve/Reject) ===== */}
      <Modal
        title={null}
        open={approvalActionModalVisible}
        onCancel={() => {
          setApprovalActionModalVisible(false);
          approvalActionForm.resetFields();
        }}
        footer={null}
        width={500}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <div style={{
          background: approvalActionType === 'Approved'
            ? `linear-gradient(135deg, ${COLORS.success} 0%, #059669 100%)`
            : `linear-gradient(135deg, ${COLORS.danger} 0%, #dc2626 100%)`,
          padding: '20px 28px',
          borderRadius: '8px 8px 0 0',
        }}>
          <Space align="center" size={12}>
            {approvalActionType === 'Approved'
              ? <CheckCircleOutlined style={{ fontSize: 22, color: '#fff' }} />
              : <CloseCircleOutlined style={{ fontSize: 22, color: '#fff' }} />
            }
            <Title level={5} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>
              {approvalActionType === 'Approved' ? 'Approve Request' : 'Reject Request'}
            </Title>
          </Space>
          <Text style={{ color: 'rgba(255,255,255,0.7)', display: 'block', marginTop: 4, fontSize: 13 }}>
            Ticket #{id} — {approvalActionType === 'Approved' ? 'Confirm your approval' : 'Please provide a reason for rejection'}
          </Text>
        </div>

        <div style={{ padding: '24px 28px' }}>
          <Form form={approvalActionForm} layout="vertical" onFinish={handleApprovalAction}>
            <Form.Item
              name="comments"
              label={<Text strong>{approvalActionType === 'Rejected' ? 'Rejection Reason (Required)' : 'Comments (Optional)'}</Text>}
              rules={approvalActionType === 'Rejected' ? [{ required: true, message: 'Comments are mandatory when rejecting' }] : []}
            >
              <TextArea
                rows={4}
                placeholder={approvalActionType === 'Rejected'
                  ? 'Please explain why you are rejecting this request...'
                  : 'Add any comments (optional)...'}
                maxLength={2000}
                showCount
                style={{ fontSize: 14, borderRadius: 6 }}
              />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
              <Button
                size="large"
                onClick={() => {
                  setApprovalActionModalVisible(false);
                  approvalActionForm.resetFields();
                }}
                style={{ minWidth: 100 }}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                loading={approvalActionLoading}
                danger={approvalActionType === 'Rejected'}
                icon={approvalActionType === 'Approved' ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
                style={approvalActionType === 'Approved' ? { minWidth: 140, background: COLORS.success, borderColor: COLORS.success } : { minWidth: 140 }}
              >
                {approvalActionType === 'Approved' ? 'Approve' : 'Reject'}
              </Button>
            </div>
          </Form>
        </div>
      </Modal>
    </div>
  );
};

export default TicketDetailPage;
