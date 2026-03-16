import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Typography,
  Tag,
  Input,
  Select,
  Modal,
  Form,
  message,
  Popconfirm,
  Switch,
  Tabs,
  Empty,
  Radio,
  Checkbox,
  Alert,
  Divider,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  KeyOutlined,
  UserOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { userManagementService } from '../services/userManagementService';
import { usePermission } from '../hooks/usePermission';
import {
  UserListItem,
  UserListRequest,
  RoleItem,
  RoleSelectItem,
  PermissionGroup,
} from '../types';

const { Title, Text } = Typography;

const UserManagementPage: React.FC = () => {
  const { canManageUsers, canResetPasswords, canManageRoles, canViewUsers, canViewRoles } = usePermission();

  // Users state
  const [usersLoading, setUsersLoading] = useState(false);
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20 });
  const [filters, setFilters] = useState<UserListRequest>({});
  const [searchTerm, setSearchTerm] = useState('');

  // Roles state
  const [rolesLoading, setRolesLoading] = useState(false);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [activeRoles, setActiveRoles] = useState<RoleSelectItem[]>([]);

  // User modal state
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [userForm] = Form.useForm();
  const [editingUser, setEditingUser] = useState<UserListItem | null>(null);
  const [userSaving, setUserSaving] = useState(false);

  // Password reset modal
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [passwordForm] = Form.useForm();
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordUserId, setPasswordUserId] = useState<number | null>(null);

  // Role modal state
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [roleForm] = Form.useForm();
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null);
  const [roleSaving, setRoleSaving] = useState(false);
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroup[]>([]);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<number[]>([]);
  const [permissionsLoading, setPermissionsLoading] = useState(false);

  useEffect(() => {
    loadActiveRoles();
  }, []);

  useEffect(() => {
    loadUsers();
  }, [pagination, filters]);

  const loadUsers = async () => {
    setUsersLoading(true);
    try {
      const response = await userManagementService.getUsers({
        page: pagination.page,
        pageSize: pagination.pageSize,
        ...filters,
      });
      if (response.data) {
        setUsers(response.data.items);
        setTotalCount(response.data.totalCount);
      }
    } catch {
      message.error('Failed to load users');
    } finally {
      setUsersLoading(false);
    }
  };

  const loadRoles = async () => {
    setRolesLoading(true);
    try {
      const response = await userManagementService.getRoles();
      if (response.data) {
        setRoles(response.data);
      }
    } catch {
      message.error('Failed to load roles');
    } finally {
      setRolesLoading(false);
    }
  };

  const loadActiveRoles = async () => {
    try {
      const response = await userManagementService.getActiveRoles();
      if (response.data) {
        setActiveRoles(response.data);
      }
    } catch {
      // Silent fail for dropdown data
    }
  };

  const loadPermissions = async () => {
    setPermissionsLoading(true);
    try {
      const response = await userManagementService.getPermissions();
      if (response.data) {
        setPermissionGroups(response.data);
      }
    } catch {
      message.error('Failed to load permissions');
    } finally {
      setPermissionsLoading(false);
    }
  };

  const handleSearch = () => {
    setPagination({ ...pagination, page: 1 });
    setFilters({ ...filters, searchTerm: searchTerm || undefined });
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilters({});
    setPagination({ page: 1, pageSize: 20 });
  };

  // --- User CRUD ---
  const openCreateUserModal = () => {
    setEditingUser(null);
    userForm.resetFields();
    setUserModalVisible(true);
  };

  const openEditUserModal = (user: UserListItem) => {
    setEditingUser(user);
    userForm.setFieldsValue({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      roleId: user.roleId,
      isActive: user.isActive,
    });
    setUserModalVisible(true);
  };

  const handleUserSubmit = async (values: Record<string, unknown>) => {
    setUserSaving(true);
    try {
      if (editingUser) {
        await userManagementService.updateUser(editingUser.userId, {
          email: values.email as string,
          fullName: values.fullName as string,
          roleId: values.roleId as number,
          isActive: values.isActive as boolean,
        });
        message.success('User updated successfully');
      } else {
        await userManagementService.createUser({
          username: values.username as string,
          password: values.password as string,
          email: values.email as string,
          fullName: values.fullName as string,
          roleId: values.roleId as number,
        });
        message.success('User created successfully');
      }
      setUserModalVisible(false);
      userForm.resetFields();
      loadUsers();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      message.error(error.response?.data?.message || 'Failed to save user');
    } finally {
      setUserSaving(false);
    }
  };

  const handleToggleActive = async (userId: number, isActive: boolean) => {
    try {
      await userManagementService.toggleActive(userId, isActive);
      message.success(isActive ? 'User activated' : 'User deactivated');
      loadUsers();
    } catch {
      message.error('Failed to update user status');
    }
  };

  const openPasswordResetModal = (userId: number) => {
    setPasswordUserId(userId);
    passwordForm.resetFields();
    setPasswordModalVisible(true);
  };

  const handlePasswordReset = async (values: { newPassword: string }) => {
    if (!passwordUserId) return;
    setPasswordSaving(true);
    try {
      await userManagementService.resetPassword(passwordUserId, { newPassword: values.newPassword });
      message.success('Password reset successfully');
      setPasswordModalVisible(false);
      passwordForm.resetFields();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      message.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setPasswordSaving(false);
    }
  };

  // --- Role CRUD ---
  const openCreateRoleModal = async () => {
    setEditingRole(null);
    roleForm.resetFields();
    roleForm.setFieldsValue({ ticketScope: 'all' });
    setSelectedPermissionIds([]);
    await loadPermissions();
    setRoleModalVisible(true);
  };

  const openEditRoleModal = async (role: RoleItem) => {
    setEditingRole(role);
    roleForm.resetFields();
    await loadPermissions();

    // Fetch role details with permissions
    try {
      const response = await userManagementService.getRoleById(role.roleId);
      if (response.data) {
        roleForm.setFieldsValue({
          roleName: response.data.roleName,
          description: response.data.description,
          isActive: response.data.isActive,
          ticketScope: response.data.ticketScope || 'all',
        });
        setSelectedPermissionIds(response.data.permissionIds || []);
      }
    } catch {
      roleForm.setFieldsValue({
        roleName: role.roleName,
        description: role.description,
        isActive: role.isActive,
        ticketScope: role.ticketScope || 'all',
      });
      setSelectedPermissionIds([]);
    }
    setRoleModalVisible(true);
  };

  const handleRoleSubmit = async (values: Record<string, unknown>) => {
    setRoleSaving(true);
    try {
      if (editingRole) {
        await userManagementService.updateRole(editingRole.roleId, {
          roleName: values.roleName as string,
          description: values.description as string,
          isActive: values.isActive as boolean,
          ticketScope: values.ticketScope as string,
          permissionIds: selectedPermissionIds,
        });
        message.success('Role updated successfully');
      } else {
        await userManagementService.createRole({
          roleName: values.roleName as string,
          description: values.description as string,
          ticketScope: values.ticketScope as string,
          permissionIds: selectedPermissionIds,
        });
        message.success('Role created successfully');
      }
      setRoleModalVisible(false);
      roleForm.resetFields();
      setSelectedPermissionIds([]);
      loadRoles();
      loadActiveRoles();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      message.error(error.response?.data?.message || 'Failed to save role');
    } finally {
      setRoleSaving(false);
    }
  };

  const handleDeleteRole = async (roleId: number) => {
    try {
      await userManagementService.deleteRole(roleId);
      message.success('Role deleted successfully');
      loadRoles();
      loadActiveRoles();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      message.error(error.response?.data?.message || 'Failed to delete role');
    }
  };

  // Permission checkbox helpers
  const isAdminRole = editingRole?.roleId === 1;

  const handlePermissionToggle = (permissionId: number, checked: boolean) => {
    if (checked) {
      setSelectedPermissionIds([...selectedPermissionIds, permissionId]);
    } else {
      setSelectedPermissionIds(selectedPermissionIds.filter((id) => id !== permissionId));
    }
  };

  const handleModuleSelectAll = (modulePermissionIds: number[], checked: boolean) => {
    if (checked) {
      const newIds = new Set([...selectedPermissionIds, ...modulePermissionIds]);
      setSelectedPermissionIds(Array.from(newIds));
    } else {
      setSelectedPermissionIds(selectedPermissionIds.filter((id) => !modulePermissionIds.includes(id)));
    }
  };

  // --- Column Definitions ---
  const userColumns = [
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
      width: 150,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: 'Full Name',
      dataIndex: 'fullName',
      key: 'fullName',
      width: 180,
      render: (text: string) => text || '-',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: 220,
      render: (text: string) => text || '-',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      width: 120,
      render: (text: string) => (
        <Tag color={text === 'Admin' ? 'red' : text === 'Manager' ? 'blue' : text === 'Technician' ? 'green' : 'default'}>
          {text}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'error'}>
          {isActive ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'createdDate',
      key: 'createdDate',
      width: 140,
      render: (text: string) => text ? dayjs(text).format('DD-MMM-YYYY') : '-',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      render: (_: unknown, record: UserListItem) => (
        <Space size="small">
          {canManageUsers && (
            <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEditUserModal(record)}>
              Edit
            </Button>
          )}
          {canResetPasswords && (
            <Button type="link" size="small" icon={<KeyOutlined />} onClick={() => openPasswordResetModal(record.userId)}>
              Reset Pwd
            </Button>
          )}
          {canManageUsers && (
            <Switch
              size="small"
              checked={record.isActive}
              onChange={(checked) => handleToggleActive(record.userId, checked)}
            />
          )}
        </Space>
      ),
    },
  ];

  const roleColumns = [
    {
      title: 'Role Name',
      dataIndex: 'roleName',
      key: 'roleName',
      width: 180,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      width: 250,
      render: (text: string) => text || '-',
    },
    {
      title: 'Ticket Scope',
      dataIndex: 'ticketScope',
      key: 'ticketScope',
      width: 130,
      render: (scope: string) => {
        const labels: Record<string, { text: string; color: string }> = {
          all: { text: 'All Tickets', color: 'blue' },
          own: { text: 'Own Only', color: 'orange' },
          assigned: { text: 'Assigned', color: 'green' },
        };
        const item = labels[scope] || { text: scope, color: 'default' };
        return <Tag color={item.color}>{item.text}</Tag>;
      },
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'error'}>
          {isActive ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'createdDate',
      key: 'createdDate',
      width: 140,
      render: (text: string) => text ? dayjs(text).format('DD-MMM-YYYY') : '-',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 160,
      render: (_: unknown, record: RoleItem) => (
        <Space size="small">
          {canManageRoles && (
            <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEditRoleModal(record)}>
              Edit
            </Button>
          )}
          {canManageRoles && record.roleId !== 1 && (
            <Popconfirm
              title="Delete this role?"
              description="This cannot be undone. Roles assigned to users cannot be deleted."
              onConfirm={() => handleDeleteRole(record.roleId)}
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
            >
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                Delete
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const tabItems = [];
  if (canViewUsers) {
    tabItems.push({
      key: 'users',
      label: 'Users',
      children: (
        <>
          <Card size="small" style={{ marginBottom: 16 }}>
            <Space wrap style={{ width: '100%', justifyContent: 'space-between' }}>
              <Space wrap>
                <Input
                  placeholder="Search users..."
                  prefix={<SearchOutlined />}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onPressEnter={handleSearch}
                  style={{ width: 250 }}
                  allowClear
                />
                <Select
                  placeholder="Filter by Role"
                  value={filters.role}
                  onChange={(value) => {
                    setPagination({ ...pagination, page: 1 });
                    setFilters({ ...filters, role: value });
                  }}
                  allowClear
                  style={{ width: 160 }}
                >
                  {activeRoles.map((r) => (
                    <Select.Option key={r.roleId} value={r.roleName}>{r.roleName}</Select.Option>
                  ))}
                </Select>
                <Select
                  placeholder="Status"
                  value={filters.isActive}
                  onChange={(value) => {
                    setPagination({ ...pagination, page: 1 });
                    setFilters({ ...filters, isActive: value });
                  }}
                  allowClear
                  style={{ width: 120 }}
                >
                  <Select.Option value={true}>Active</Select.Option>
                  <Select.Option value={false}>Inactive</Select.Option>
                </Select>
                <Button onClick={handleSearch} type="primary">Search</Button>
                <Button onClick={handleClearFilters}>Clear</Button>
              </Space>
              {canManageUsers && (
                <Button type="primary" icon={<PlusOutlined />} onClick={openCreateUserModal}>
                  Create User
                </Button>
              )}
            </Space>
          </Card>

          <Table
            dataSource={users}
            columns={userColumns}
            loading={usersLoading}
            rowKey="userId"
            size="middle"
            locale={{ emptyText: <Empty description="No users found" /> }}
            pagination={{
              current: pagination.page,
              pageSize: pagination.pageSize,
              total: totalCount,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} users`,
              onChange: (page, pageSize) => setPagination({ page, pageSize }),
            }}
            scroll={{ x: 1100 }}
          />
        </>
      ),
    });
  }

  if (canViewRoles) {
    tabItems.push({
      key: 'roles',
      label: 'Roles',
      children: (
        <>
          <div style={{ marginBottom: 16, textAlign: 'right' }}>
            {canManageRoles && (
              <Button type="primary" icon={<PlusOutlined />} onClick={openCreateRoleModal}>
                Create Role
              </Button>
            )}
          </div>

          <Table
            dataSource={roles}
            columns={roleColumns}
            loading={rolesLoading}
            rowKey="roleId"
            size="middle"
            locale={{ emptyText: <Empty description="No roles found" /> }}
            pagination={false}
          />
        </>
      ),
    });
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={3} style={{ marginBottom: 24 }}>
        <UserOutlined style={{ marginRight: 12 }} />
        User Management
      </Title>

      <Tabs
        defaultActiveKey={canViewUsers ? 'users' : 'roles'}
        items={tabItems}
        onChange={(key) => {
          if (key === 'roles') loadRoles();
        }}
      />

      {/* Create/Edit User Modal */}
      <Modal
        title={null}
        open={userModalVisible}
        onCancel={() => { setUserModalVisible(false); userForm.resetFields(); }}
        footer={null}
        width={600}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ background: '#1e293b', padding: '20px 28px', borderRadius: '8px 8px 0 0' }}>
          <Space align="center" size={12}>
            <UserOutlined style={{ fontSize: 22, color: '#fff' }} />
            <Title level={5} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>
              {editingUser ? 'Edit User' : 'Create User'}
            </Title>
          </Space>
          <Text style={{ color: 'rgba(255,255,255,0.7)', display: 'block', marginTop: 4, fontSize: 13 }}>
            {editingUser ? `Editing ${editingUser.username}` : 'Fill in the details to create a new user'}
          </Text>
        </div>
        <div style={{ padding: '24px 28px' }}>
          <Form form={userForm} layout="vertical" onFinish={handleUserSubmit} initialValues={{ isActive: true }}>
            <Form.Item
              name="username"
              label="Username"
              rules={[{ required: true, message: 'Username is required' }]}
            >
              <Input disabled={!!editingUser} placeholder="Enter username" />
            </Form.Item>
            {!editingUser && (
              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: 'Password is required' },
                  { min: 6, message: 'Password must be at least 6 characters' },
                ]}
              >
                <Input.Password placeholder="Enter password" />
              </Form.Item>
            )}
            <Form.Item name="fullName" label="Full Name">
              <Input placeholder="Enter full name" />
            </Form.Item>
            <Form.Item name="email" label="Email">
              <Input placeholder="Enter email" type="email" />
            </Form.Item>
            <Form.Item
              name="roleId"
              label="Role"
              rules={[{ required: true, message: 'Role is required' }]}
            >
              <Select placeholder="Select role">
                {activeRoles.map((r) => (
                  <Select.Option key={r.roleId} value={r.roleId}>{r.roleName}</Select.Option>
                ))}
              </Select>
            </Form.Item>
            {editingUser && (
              <Form.Item name="isActive" label="Active" valuePropName="checked">
                <Switch />
              </Form.Item>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
              <Button onClick={() => { setUserModalVisible(false); userForm.resetFields(); }}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={userSaving} style={{ background: '#1e293b', border: 'none' }}>
                {editingUser ? 'Update User' : 'Create User'}
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        title={null}
        open={passwordModalVisible}
        onCancel={() => { setPasswordModalVisible(false); passwordForm.resetFields(); }}
        footer={null}
        width={450}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ background: '#1e293b', padding: '20px 28px', borderRadius: '8px 8px 0 0' }}>
          <Space align="center" size={12}>
            <KeyOutlined style={{ fontSize: 22, color: '#fff' }} />
            <Title level={5} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>
              Reset Password
            </Title>
          </Space>
        </div>
        <div style={{ padding: '24px 28px' }}>
          <Form form={passwordForm} layout="vertical" onFinish={handlePasswordReset}>
            <Form.Item
              name="newPassword"
              label="New Password"
              rules={[
                { required: true, message: 'New password is required' },
                { min: 6, message: 'Password must be at least 6 characters' },
              ]}
            >
              <Input.Password placeholder="Enter new password" />
            </Form.Item>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
              <Button onClick={() => { setPasswordModalVisible(false); passwordForm.resetFields(); }}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={passwordSaving} style={{ background: '#1e293b', border: 'none' }}>
                Reset Password
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* Create/Edit Role Modal */}
      <Modal
        title={null}
        open={roleModalVisible}
        onCancel={() => { setRoleModalVisible(false); roleForm.resetFields(); setSelectedPermissionIds([]); }}
        footer={null}
        width={700}
        centered
        styles={{ body: { padding: 0, maxHeight: '80vh', overflowY: 'auto' } }}
      >
        <div style={{ background: '#1e293b', padding: '20px 28px', borderRadius: '8px 8px 0 0' }}>
          <Space align="center" size={12}>
            <SafetyOutlined style={{ fontSize: 22, color: '#fff' }} />
            <Title level={5} style={{ margin: 0, color: '#fff', fontWeight: 600 }}>
              {editingRole ? 'Edit Role' : 'Create Role'}
            </Title>
          </Space>
          <Text style={{ color: 'rgba(255,255,255,0.7)', display: 'block', marginTop: 4, fontSize: 13 }}>
            {editingRole ? `Editing ${editingRole.roleName}` : 'Define role name, permissions, and ticket visibility'}
          </Text>
        </div>
        <div style={{ padding: '24px 28px' }}>
          <Form
            form={roleForm}
            layout="vertical"
            onFinish={handleRoleSubmit}
            initialValues={{ isActive: true, ticketScope: 'all' }}
          >
            {/* Basic Info */}
            <Form.Item
              name="roleName"
              label="Role Name"
              rules={[{ required: true, message: 'Role name is required' }]}
            >
              <Input placeholder="Enter role name" disabled={isAdminRole} />
            </Form.Item>
            <Form.Item name="description" label="Description">
              <Input.TextArea rows={2} placeholder="Enter description" />
            </Form.Item>

            {editingRole && (
              <Form.Item name="isActive" label="Active" valuePropName="checked">
                <Switch disabled={isAdminRole} />
              </Form.Item>
            )}

            <Divider style={{ margin: '16px 0' }} />

            {/* Ticket Visibility */}
            <Form.Item
              name="ticketScope"
              label={<Text strong>Ticket Visibility</Text>}
              rules={[{ required: true }]}
            >
              <Radio.Group disabled={isAdminRole}>
                <Space direction="vertical" size={4}>
                  <Radio value="all">All Tickets - Can view all tickets in the system</Radio>
                  <Radio value="own">Own Created Only - Can only view tickets they created</Radio>
                  <Radio value="assigned">Assigned Only - Can only view tickets assigned to them</Radio>
                </Space>
              </Radio.Group>
            </Form.Item>

            <Divider style={{ margin: '16px 0' }} />

            {/* Permissions */}
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 14 }}>Permissions</Text>
            </div>

            {isAdminRole && (
              <Alert
                message="Admin role has full access to all features"
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}

            {permissionsLoading ? (
              <div style={{ textAlign: 'center', padding: 24 }}>Loading permissions...</div>
            ) : (
              permissionGroups.map((group) => {
                const groupPermIds = group.permissions.map((p) => p.permissionId);
                const allChecked = isAdminRole || groupPermIds.every((id) => selectedPermissionIds.includes(id));
                const someChecked = !allChecked && groupPermIds.some((id) => selectedPermissionIds.includes(id));

                return (
                  <div
                    key={group.module}
                    style={{
                      marginBottom: 16,
                      padding: '12px 16px',
                      background: '#fafafa',
                      borderRadius: 8,
                      border: '1px solid #f0f0f0',
                    }}
                  >
                    <div style={{ marginBottom: 8 }}>
                      <Checkbox
                        checked={allChecked}
                        indeterminate={someChecked}
                        disabled={isAdminRole}
                        onChange={(e) => handleModuleSelectAll(groupPermIds, e.target.checked)}
                      >
                        <Text strong>{group.module}</Text>
                      </Checkbox>
                    </div>
                    <div style={{ paddingLeft: 24 }}>
                      {group.permissions.map((perm) => (
                        <div key={perm.permissionId} style={{ marginBottom: 4 }}>
                          <Checkbox
                            checked={isAdminRole || selectedPermissionIds.includes(perm.permissionId)}
                            disabled={isAdminRole}
                            onChange={(e) => handlePermissionToggle(perm.permissionId, e.target.checked)}
                          >
                            {perm.displayName}
                          </Checkbox>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
              <Button onClick={() => { setRoleModalVisible(false); roleForm.resetFields(); setSelectedPermissionIds([]); }}>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={roleSaving}
                disabled={isAdminRole}
                style={{ background: '#1e293b', border: 'none' }}
              >
                {editingRole ? 'Update Role' : 'Create Role'}
              </Button>
            </div>
          </Form>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagementPage;
