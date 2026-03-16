import React from 'react';
import { Layout, Menu, Avatar, Dropdown, Space } from 'antd';
import {
  FileTextOutlined,
  SettingOutlined,
  CalendarOutlined,
  PlusOutlined,
  LogoutOutlined,
  UserOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePermission } from '../../hooks/usePermission';

const { Header, Sider, Content } = Layout;

const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { canCreateTicket, canViewSLA, canViewHolidays, canViewUsers, canViewRoles } = usePermission();

  const menuItems = [
    {
      key: '/tickets',
      icon: <FileTextOutlined />,
      label: 'Tickets',
    },
    ...(canCreateTicket
      ? [
          {
            key: '/tickets/create',
            icon: <PlusOutlined />,
            label: 'New Ticket',
          },
        ]
      : []),
    ...(canViewSLA
      ? [
          {
            key: '/sla',
            icon: <SettingOutlined />,
            label: 'SLA Management',
          },
        ]
      : []),
    ...(canViewHolidays
      ? [
          {
            key: '/holidays',
            icon: <CalendarOutlined />,
            label: 'Holidays',
          },
        ]
      : []),
    ...(canViewUsers || canViewRoles
      ? [
          {
            key: '/admin/users',
            icon: <TeamOutlined />,
            label: 'User Management',
          },
        ]
      : []),
  ];

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: user?.fullName || user?.username,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      danger: true,
    },
  ];

  const handleMenuClick = (key: string) => {
    navigate(key);
  };

  const handleUserMenuClick = async ({ key }: { key: string }) => {
    if (key === 'logout') {
      await logout();
      navigate('/auth');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        theme="light"
        width={220}
        style={{
          boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <h2 style={{ margin: 0, color: '#1890ff', fontSize: '18px' }}>LegalDesk</h2>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => handleMenuClick(key)}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          }}
        >
          <h3 style={{ margin: 0, color: '#333' }}>Support Ticketing System</h3>
          <Dropdown
            menu={{
              items: userMenuItems,
              onClick: handleUserMenuClick,
            }}
            placement="bottomRight"
          >
            <Space style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
              <span>{user?.fullName || user?.username}</span>
            </Space>
          </Dropdown>
        </Header>
        <Content
          style={{
            margin: 24,
            padding: 24,
            background: '#fff',
            borderRadius: 8,
            minHeight: 'calc(100vh - 112px)',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
