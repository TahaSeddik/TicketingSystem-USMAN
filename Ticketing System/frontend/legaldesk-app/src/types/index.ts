// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

// Auth types
export interface LoginResponse {
  token: string;
  username: string;
  fullName: string;
  email: string;
  role: string;
  expiresAt: string;
  permissions: string[];
  ticketScope: string;
}

export interface UserInfo {
  userId: number;
  username: string;
  fullName: string;
  email: string;
  role: string;
  permissions: string[];
  ticketScope: string;
}

// Lookup types
export interface LookupItem {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
}

export interface Technician {
  technicianId: number;
  technicianName: string;
  email: string;
  phone: string;
  technicianGroupId?: number;
  technicianGroupName?: string;
  employeeId?: string;
  isActive: boolean;
}

export interface Requester {
  requesterId: number;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  location?: string;
  employeeId?: string;
  isActive: boolean;
}

export interface StatusReasonDefinition {
  id: number;
  statusId: number;
  reasonText: string;
  displayOrder: number;
  isActive: boolean;
}

// Work Order types
export interface WorkOrderListRequest {
  page?: number;
  pageSize?: number;
  statusId?: number;
  priorityId?: number;
  categoryId?: number;
  subCategoryId?: number;
  technicianId?: number;
  siteId?: number;
  createdDateFrom?: string;
  createdDateTo?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
  searchTerm?: string;
  sortBy?: string;
  sortDirection?: string;
}

export interface WorkOrderListItem {
  workOrderId: number;
  title: string;
  requesterName: string;
  requesterEmail: string;
  statusName: string;
  statusId: number;
  priorityName: string;
  priorityId: number;
  categoryName: string;
  subCategoryName?: string;
  technicianName?: string;
  siteName?: string;
  createdDate: string;
  dueDate?: string;
  isOverdue: boolean;
}

export interface WorkOrderListResponse {
  items: WorkOrderListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface RequesterInfo {
  requesterId: number;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  location?: string;
}

export interface TechnicianInfo {
  technicianId: number;
  name: string;
  email?: string;
  groupId?: number;
  groupName?: string;
}

export interface WorkOrderDetail {
  workOrderId: number;
  title: string;
  description?: string;
  resolution?: string;
  onHoldReason?: string;
  cancelledReason?: string;
  requester: RequesterInfo;
  statusId: number;
  statusName: string;
  priorityId: number;
  priorityName: string;
  categoryId: number;
  categoryName: string;
  subCategoryId?: number;
  subCategoryName?: string;
  technician?: TechnicianInfo;
  siteId?: number;
  siteName?: string;
  userSupportLocationId?: number;
  userSupportLocationName?: string;
  slaId?: number;
  slaName?: string;
  createdDate: string;
  dueDate?: string;
  resolvedDate?: string;
  closedDate?: string;
  requestTypeId?: number;
  requestTypeName?: string;
  modeId?: number;
  modeName?: string;
  isOverdue: boolean;
}

export interface CreateWorkOrderRequest {
  title: string;
  description?: string;
  requesterId: number;
  priorityId?: number;
  categoryId: number;
  subCategoryId?: number;
  siteId?: number;
  requestTypeId?: number;
  modeId?: number;
}

export interface UpdateWorkOrderRequest {
  title?: string;
  description?: string;
  priorityId?: number;
  categoryId?: number;
  subCategoryId?: number;
  technicianId?: number;
  siteId?: number;
  requestTypeId?: number;
  modeId?: number;
}

export interface UpdateStatusRequest {
  statusId: number;
  resolution?: string;
  onHoldReason?: string;
  cancelledReason?: string;
}

// Conversation types
export interface ConversationListItem {
  conversationId: number;
  convTitle: string;
  createdOn: string;
  receivedEmailId?: string;
  senderName?: string;
  isIncoming?: boolean;
}

export interface ConversationDetail {
  conversationId: number;
  workOrderId: number;
  convTitle: string;
  convBody: string;
  receivedEmailId?: string;
  senderName?: string;
  senderEmail?: string;
  createdOn: string;
  attachmentPath?: string;
  isIncoming?: boolean;
}

export interface CreateConversationReplyRequest {
  workOrderId: number;
  to: string;
  cc?: string;
  subject: string;
  body: string;
}

// SLA types
export interface SLAItem {
  slaId: number;
  slaName: string;
  categoryId: number;
  categoryName: string;
  subCategoryId?: number;
  subCategoryName?: string;
  resolutionDays: number;
  resolutionHours: number;
  isActive: boolean;
}

export interface CreateSLARequest {
  slaName: string;
  categoryId: number;
  subCategoryId?: number;
  resolutionDays: number;
  resolutionHours: number;
}

export interface UpdateSLARequest {
  slaName?: string;
  resolutionDays?: number;
  resolutionHours?: number;
  isActive?: boolean;
}

// Holiday types
export interface Holiday {
  holidayId: number;
  holidayDate: string;
  description?: string;
}

export interface CreateHolidayRequest {
  holidayDate: string;
  description?: string;
}

export interface WorkingHours {
  startTime: string;
  endTime: string;
  mondayWorking: boolean;
  tuesdayWorking: boolean;
  wednesdayWorking: boolean;
  thursdayWorking: boolean;
  fridayWorking: boolean;
  saturdayWorking: boolean;
  sundayWorking: boolean;
}

// Approval types
export interface ApprovalDTO {
  approvalId: number;
  workOrderId: number;
  approverId: number;
  approverEmail: string;
  approverName: string;
  sequence: number;
  status: string;
  emailBody?: string;
  approverComments?: string;
  actionDate?: string;
  createdOn?: string;
  isCurrentApprover: boolean;
}

export interface ApprovalSummary {
  totalApprovers: number;
  approvedCount: number;
  pendingCount: number;
  rejectedCount: number;
  overallStatus: string;
  approvals: ApprovalDTO[];
}

export interface ApproverItem {
  approverId: number;
  approverEmail: string;
  approverName: string;
  sequence: number;
}

export interface CreateApprovalRequest {
  workOrderId: number;
  approvers: ApproverItem[];
  emailSubject?: string;
  emailBody?: string;
}

export interface UpdateApprovalStatusRequest {
  status: string;
  comments?: string;
}

export interface ApprovalStatusUpdateResult {
  approvalId: number;
  workOrderId: number;
  status: string;
  remainingApprovals: number;
  approvalResult: string;
}

export interface EmailFormatDTO {
  emailFormatId: number;
  formatType: string;
  emailSubject: string;
  emailBody: string;
}

export interface WorkOrderUpdateHistoryDetail {
  id: number;
  workOrderId: number;
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  changedByUserId: string | null;
  changedByUserName: string | null;
  changedDateTime: string;
}

export interface WorkOrderOnHoldHistoryDetail {
  id: number;
  workOrderId: number;
  holdStartTime: string;
  holdEndTime: string | null;
  holdDurationMinutes: number | null;
  reason: string;
  heldByUserId: number | null;
  heldByUserName: string | null;
  resumedByUserId: number | null;
  resumedByUserName: string | null;
}

// User Management types
export interface UserListRequest {
  page?: number;
  pageSize?: number;
  searchTerm?: string;
  role?: string;
  isActive?: boolean;
  sortBy?: string;
  sortDirection?: string;
}

export interface UserListItem {
  userId: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
  roleId: number;
  isActive: boolean;
  createdDate: string;
}

export interface UserListResponse {
  items: UserListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  email?: string;
  fullName?: string;
  roleId: number;
}

export interface UpdateUserRequest {
  email?: string;
  fullName?: string;
  roleId: number;
  isActive: boolean;
}

export interface ResetPasswordRequest {
  newPassword: string;
}

// Role Management types
export interface RoleItem {
  roleId: number;
  roleName: string;
  description?: string;
  isActive: boolean;
  createdDate?: string;
  ticketScope: string;
  permissions: string[];
  permissionIds: number[];
}

export interface RoleSelectItem {
  roleId: number;
  roleName: string;
}

export interface CreateRoleRequest {
  roleName: string;
  description?: string;
  ticketScope: string;
  permissionIds: number[];
}

export interface UpdateRoleRequest {
  roleName: string;
  description?: string;
  isActive: boolean;
  ticketScope: string;
  permissionIds: number[];
}

// Permission types
export interface PermissionItem {
  permissionId: number;
  permissionKey: string;
  module: string;
  displayName: string;
  displayOrder: number;
}

export interface PermissionGroup {
  module: string;
  permissions: PermissionItem[];
}

// Attachment types
export interface AttachmentItem {
  attachmentName: string;
  attachmentPath: string;
  attachmentSize: string;
}
