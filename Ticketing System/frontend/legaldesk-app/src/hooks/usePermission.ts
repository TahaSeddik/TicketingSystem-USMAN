import { useAuth } from '../context/AuthContext';

export const usePermission = () => {
  const { user, hasPermission } = useAuth();

  return {
    // Ticket permissions
    canCreateTicket: hasPermission('tickets.create'),
    canEditTicket: hasPermission('tickets.edit'),
    canChangeStatus: hasPermission('tickets.change_status'),
    canAddResolution: hasPermission('tickets.add_resolution'),
    canSendApproval: hasPermission('tickets.send_approval'),

    // SLA permissions
    canViewSLA: hasPermission('sla.view'),
    canManageSLA: hasPermission('sla.manage'),

    // Holiday permissions
    canViewHolidays: hasPermission('holidays.view'),
    canManageHolidays: hasPermission('holidays.manage'),

    // User Management permissions
    canViewUsers: hasPermission('users.view'),
    canManageUsers: hasPermission('users.manage'),
    canResetPasswords: hasPermission('users.reset_password'),
    canViewRoles: hasPermission('roles.view'),
    canManageRoles: hasPermission('roles.manage'),

    // General
    isAdmin: user?.role === 'Admin',
    ticketScope: user?.ticketScope || 'all',
    hasPermission,
  };
};
