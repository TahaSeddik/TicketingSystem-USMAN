import React, { useState, useEffect, useRef } from 'react';
import {
  Table,
  Card,
  Space,
  Select,
  DatePicker,
  Input,
  Button,
  Tag,
  Row,
  Col,
  Typography,
  message,
} from 'antd';
import { SearchOutlined, ReloadOutlined, PlusOutlined, DownloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { ticketService } from '../services/ticketService';
import { lookupService } from '../services/lookupService';
import { WorkOrderListItem, LookupItem, Technician, WorkOrderListRequest } from '../types';
import { useAuth } from '../context/AuthContext';
import { exportToExcel } from '../utils/exportExcel';

const { RangePicker } = DatePicker;
const { Title } = Typography;

const TicketListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState<WorkOrderListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20 });
  const [lookupsLoaded, setLookupsLoaded] = useState(false);

  // Lookup data
  const [statuses, setStatuses] = useState<LookupItem[]>([]);
  const [priorities, setPriorities] = useState<LookupItem[]>([]);
  const [categories, setCategories] = useState<LookupItem[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);

  // Filters - defaults computed after lookups load
  const [filters, setFilters] = useState<WorkOrderListRequest>({
    createdDateFrom: dayjs().startOf('year').format('YYYY-MM-DD'),
    createdDateTo: dayjs().endOf('year').format('YYYY-MM-DD'),
  });
  const defaultFiltersRef = useRef<WorkOrderListRequest>({
    createdDateFrom: dayjs().startOf('year').format('YYYY-MM-DD'),
    createdDateTo: dayjs().endOf('year').format('YYYY-MM-DD'),
  });

  useEffect(() => {
    loadLookups();
  }, []);

  useEffect(() => {
    if (lookupsLoaded) {
      loadTickets();
    }
  }, [pagination, filters, lookupsLoaded]);

  const loadLookups = async () => {
    try {
      const [statusRes, priorityRes, categoryRes, techRes] = await Promise.all([
        lookupService.getStatuses(),
        lookupService.getPriorities(),
        lookupService.getCategories(),
        lookupService.getTechnicians(),
      ]);

      if (statusRes.data) setStatuses(statusRes.data);
      if (priorityRes.data) setPriorities(priorityRes.data);
      if (categoryRes.data) setCategories(categoryRes.data);
      if (techRes.data) setTechnicians(techRes.data);

      // Compute default filters
      const defaults: WorkOrderListRequest = {
        createdDateFrom: dayjs().startOf('year').format('YYYY-MM-DD'),
        createdDateTo: dayjs().endOf('year').format('YYYY-MM-DD'),
      };

      // Default status to "In Progress"
      const inProgressStatus = statusRes.data?.find((s) => s.name === 'In Progress');
      if (inProgressStatus) {
        defaults.statusId = inProgressStatus.id;
      }

      // If user is Consultant, default "Assigned To" to their technician
      if (user?.role === 'Consultant' && techRes.data) {
        const matchingTech = techRes.data.find((t) => t.technicianName === user.fullName);
        if (matchingTech) {
          defaults.technicianId = matchingTech.technicianId;
        }
      }

      defaultFiltersRef.current = defaults;
      setFilters(defaults);
    } catch (error) {
      message.error('Failed to load filter options');
    } finally {
      setLookupsLoaded(true);
    }
  };

  const loadTickets = async () => {
    setLoading(true);
    try {
      const response = await ticketService.getList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        ...filters,
      });

      if (response.data) {
        setTickets(response.data.items);
        setTotalCount(response.data.totalCount);
      }
    } catch (error) {
      message.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (pag: { current?: number; pageSize?: number }) => {
    setPagination({
      page: pag.current || 1,
      pageSize: pag.pageSize || 20,
    });
  };

  const handleFilterChange = (key: string, value: unknown) => {
    setFilters((prev) => ({ ...prev, [key]: value || undefined }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleDateRangeChange = (dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      setFilters((prev) => ({
        ...prev,
        createdDateFrom: dates[0]!.format('YYYY-MM-DD'),
        createdDateTo: dates[1]!.format('YYYY-MM-DD'),
      }));
    } else {
      setFilters((prev) => ({
        ...prev,
        createdDateFrom: undefined,
        createdDateTo: undefined,
      }));
    }
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ ...defaultFiltersRef.current });
    setPagination({ page: 1, pageSize: 20 });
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

  const columns = [
    {
      title: 'ID',
      dataIndex: 'workOrderId',
      key: 'workOrderId',
      width: 80,
      render: (id: number) => <a onClick={() => navigate(`/tickets/${id}`)}>{id}</a>,
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (title: string, record: WorkOrderListItem) => (
        <a onClick={() => navigate(`/tickets/${record.workOrderId}`)}>{title}</a>
      ),
    },
    {
      title: 'Requester',
      dataIndex: 'requesterName',
      key: 'requesterName',
      width: 150,
    },
    {
      title: 'Status',
      dataIndex: 'statusName',
      key: 'statusName',
      width: 120,
      render: (status: string) => <Tag color={getStatusColor(status)}>{status}</Tag>,
    },
    {
      title: 'Priority',
      dataIndex: 'priorityName',
      key: 'priorityName',
      width: 100,
      render: (priority: string) => <Tag color={getPriorityColor(priority)}>{priority}</Tag>,
    },
    {
      title: 'Category',
      dataIndex: 'categoryName',
      key: 'categoryName',
      width: 150,
    },
    {
      title: 'Assigned To',
      dataIndex: 'technicianName',
      key: 'technicianName',
      width: 150,
      render: (name: string) => name || <span style={{ color: '#999' }}>Unassigned</span>,
    },
    {
      title: 'Created',
      dataIndex: 'createdDate',
      key: 'createdDate',
      width: 120,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 120,
      render: (date: string, record: WorkOrderListItem) => {
        if (!date) return '-';
        const isOverdue = record.isOverdue;
        return (
          <span style={{ color: isOverdue ? 'red' : undefined }}>
            {dayjs(date).format('DD/MM/YYYY')}
          </span>
        );
      },
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={4} style={{ margin: 0 }}>
          Support Tickets
        </Title>
        <Space>
          <Button
            icon={<DownloadOutlined />}
            onClick={() => {
              exportToExcel(
                `tickets_${dayjs().format('YYYY-MM-DD')}.xlsx`,
                [
                  { header: 'ID', key: 'workOrderId', width: 10 },
                  { header: 'Title', key: 'title', width: 40 },
                  { header: 'Requester', key: 'requesterName', width: 20 },
                  { header: 'Status', key: 'statusName', width: 15 },
                  { header: 'Priority', key: 'priorityName', width: 12 },
                  { header: 'Category', key: 'categoryName', width: 20 },
                  { header: 'Assigned To', key: 'technicianName', width: 20 },
                  { header: 'Created Date', key: 'createdDate', width: 18 },
                  { header: 'Due Date', key: 'dueDate', width: 18 },
                ],
                tickets as unknown as Record<string, unknown>[],
                'Tickets'
              );
            }}
            disabled={tickets.length === 0}
          >
            Export
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/tickets/create')}
          >
            New Ticket
          </Button>
        </Space>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="Search by ID or title..."
              prefix={<SearchOutlined />}
              allowClear
              onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
              value={filters.searchTerm}
            />
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Status"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('statusId', value)}
              value={filters.statusId}
            >
              {statuses.map((s) => (
                <Select.Option key={s.id} value={s.id}>
                  {s.name}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Priority"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('priorityId', value)}
              value={filters.priorityId}
            >
              {priorities.map((p) => (
                <Select.Option key={p.id} value={p.id}>
                  {p.name}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Category"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('categoryId', value)}
              value={filters.categoryId}
            >
              {categories.map((c) => (
                <Select.Option key={c.id} value={c.id}>
                  {c.name}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Assigned To"
              allowClear
              showSearch
              optionFilterProp="children"
              style={{ width: '100%' }}
              onChange={(value) => handleFilterChange('technicianId', value)}
              value={filters.technicianId}
            >
              {technicians.map((t) => (
                <Select.Option key={t.technicianId} value={t.technicianId}>
                  {t.technicianName}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <RangePicker
              style={{ width: '100%' }}
              onChange={handleDateRangeChange}
              format="DD/MM/YYYY"
              placeholder={['Created From', 'Created To']}
              value={
                filters.createdDateFrom && filters.createdDateTo
                  ? [dayjs(filters.createdDateFrom), dayjs(filters.createdDateTo)]
                  : null
              }
            />
          </Col>
          <Col xs={24} sm={12} md={2}>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={loadTickets}>
                Refresh
              </Button>
              <Button onClick={clearFilters}>Clear</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={tickets}
          rowKey="workOrderId"
          loading={loading}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: totalCount,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} tickets`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
};

export default TicketListPage;
