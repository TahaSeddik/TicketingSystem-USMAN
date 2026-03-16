import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Typography,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Popconfirm,
  Tag,
  Tabs,
  DatePicker,
  List,
  Switch,
  TimePicker,
  Row,
  Col,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { slaService } from '../services/slaService';
import { lookupService } from '../services/lookupService';
import { usePermission } from '../hooks/usePermission';
import {
  SLAItem,
  LookupItem,
  Holiday,
  WorkingHours,
  CreateSLARequest,
  UpdateSLARequest,
  CreateHolidayRequest,
} from '../types';

const { Title } = Typography;

const SLAManagementPage: React.FC = () => {
  const { canManageSLA, canManageHolidays } = usePermission();
  const [loading, setLoading] = useState(false);
  const [slaList, setSlaList] = useState<SLAItem[]>([]);
  const [categories, setCategories] = useState<LookupItem[]>([]);
  const [subCategories, setSubCategories] = useState<LookupItem[]>([]);

  // SLA Modal
  const [slaModalVisible, setSlaModalVisible] = useState(false);
  const [slaForm] = Form.useForm();
  const [editingSla, setEditingSla] = useState<SLAItem | null>(null);
  const [slaLoading, setSlaLoading] = useState(false);

  // Holiday state
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [holidayModalVisible, setHolidayModalVisible] = useState(false);
  const [holidayForm] = Form.useForm();
  const [holidayLoading, setHolidayLoading] = useState(false);

  // Working hours
  const [, setWorkingHours] = useState<WorkingHours | null>(null);
  const [workingHoursForm] = Form.useForm();
  const [workingHoursLoading, setWorkingHoursLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [slaRes, catRes, holidayRes, whRes] = await Promise.allSettled([
        slaService.getAll(),
        lookupService.getCategories(),
        slaService.getHolidays(),
        slaService.getWorkingHours(),
      ]);

      if (slaRes.status === 'fulfilled' && slaRes.value.data) setSlaList(slaRes.value.data);
      if (catRes.status === 'fulfilled' && catRes.value.data) setCategories(catRes.value.data);
      if (holidayRes.status === 'fulfilled' && holidayRes.value.data) setHolidays(holidayRes.value.data);
      if (whRes.status === 'fulfilled' && whRes.value.data) {
        setWorkingHours(whRes.value.data);
        workingHoursForm.setFieldsValue({
          ...whRes.value.data,
          startTime: dayjs(whRes.value.data.startTime, 'HH:mm:ss'),
          endTime: dayjs(whRes.value.data.endTime, 'HH:mm:ss'),
        });
      }

      // Check if any critical calls failed (not due to permissions)
      const allResults = [slaRes, catRes, holidayRes, whRes];
      const nonPermissionFailures = allResults.filter(
        r => r.status === 'rejected' && r.reason?.response?.status !== 403
      );
      if (nonPermissionFailures.length > 0) {
        message.error('Failed to load some data');
      }
    } catch {
      message.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = async (categoryId: number) => {
    slaForm.setFieldValue('subCategoryId', undefined);
    setSubCategories([]);

    if (categoryId) {
      try {
        const response = await lookupService.getSubCategories(categoryId);
        if (response.data) {
          setSubCategories(response.data);
        }
      } catch {
        console.error('Failed to load subcategories');
      }
    }
  };

  const handleSlaSubmit = async (values: CreateSLARequest) => {
    setSlaLoading(true);
    try {
      if (editingSla) {
        const updateData: UpdateSLARequest = {
          slaName: values.slaName,
          resolutionDays: values.resolutionDays,
          resolutionHours: values.resolutionHours,
        };
        const response = await slaService.update(editingSla.slaId, updateData);
        if (response.success) {
          message.success('SLA updated successfully');
          setSlaModalVisible(false);
          loadData();
        }
      } else {
        const response = await slaService.create(values);
        if (response.success) {
          message.success('SLA created successfully');
          setSlaModalVisible(false);
          loadData();
        }
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Operation failed';
      message.error(errorMessage);
    } finally {
      setSlaLoading(false);
    }
  };

  const handleDeleteSla = async (slaId: number) => {
    try {
      const response = await slaService.delete(slaId);
      if (response.success) {
        message.success('SLA deleted successfully');
        loadData();
      }
    } catch {
      message.error('Failed to delete SLA');
    }
  };

  const handleHolidaySubmit = async (values: { holidayDate: dayjs.Dayjs; description: string }) => {
    setHolidayLoading(true);
    try {
      const request: CreateHolidayRequest = {
        holidayDate: values.holidayDate.format('YYYY-MM-DD'),
        description: values.description,
      };
      const response = await slaService.createHoliday(request);
      if (response.success) {
        message.success('Holiday added successfully');
        setHolidayModalVisible(false);
        holidayForm.resetFields();
        loadData();
      }
    } catch {
      message.error('Failed to add holiday');
    } finally {
      setHolidayLoading(false);
    }
  };

  const handleDeleteHoliday = async (holidayId: number) => {
    try {
      const response = await slaService.deleteHoliday(holidayId);
      if (response.success) {
        message.success('Holiday deleted');
        loadData();
      }
    } catch {
      message.error('Failed to delete holiday');
    }
  };

  const handleWorkingHoursSubmit = async (values: {
    startTime: dayjs.Dayjs;
    endTime: dayjs.Dayjs;
    mondayWorking: boolean;
    tuesdayWorking: boolean;
    wednesdayWorking: boolean;
    thursdayWorking: boolean;
    fridayWorking: boolean;
    saturdayWorking: boolean;
    sundayWorking: boolean;
  }) => {
    setWorkingHoursLoading(true);
    try {
      const request: WorkingHours = {
        startTime: values.startTime.format('HH:mm:ss'),
        endTime: values.endTime.format('HH:mm:ss'),
        mondayWorking: values.mondayWorking,
        tuesdayWorking: values.tuesdayWorking,
        wednesdayWorking: values.wednesdayWorking,
        thursdayWorking: values.thursdayWorking,
        fridayWorking: values.fridayWorking,
        saturdayWorking: values.saturdayWorking,
        sundayWorking: values.sundayWorking,
      };
      const response = await slaService.updateWorkingHours(request);
      if (response.success) {
        message.success('Working hours updated');
        loadData();
      }
    } catch {
      message.error('Failed to update working hours');
    } finally {
      setWorkingHoursLoading(false);
    }
  };

  const openSlaModal = (sla?: SLAItem) => {
    if (sla) {
      setEditingSla(sla);
      slaForm.setFieldsValue(sla);
      if (sla.categoryId) {
        handleCategoryChange(sla.categoryId);
      }
    } else {
      setEditingSla(null);
      slaForm.resetFields();
    }
    setSlaModalVisible(true);
  };

  const slaColumns = [
    { title: 'SLA Name', dataIndex: 'slaName', key: 'slaName' },
    { title: 'Category', dataIndex: 'categoryName', key: 'categoryName' },
    { title: 'Subcategory', dataIndex: 'subCategoryName', key: 'subCategoryName', render: (v: string) => v || '-' },
    { title: 'Resolution Days', dataIndex: 'resolutionDays', key: 'resolutionDays' },
    { title: 'Resolution Hours', dataIndex: 'resolutionHours', key: 'resolutionHours' },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (active: boolean) => <Tag color={active ? 'green' : 'red'}>{active ? 'Active' : 'Inactive'}</Tag>,
    },
    ...(canManageSLA
      ? [
          {
            title: 'Actions',
            key: 'actions',
            render: (_: unknown, record: SLAItem) => (
              <Space>
                <Button icon={<EditOutlined />} size="small" onClick={() => openSlaModal(record)} />
                <Popconfirm title="Delete this SLA?" onConfirm={() => handleDeleteSla(record.slaId)}>
                  <Button icon={<DeleteOutlined />} size="small" danger />
                </Popconfirm>
              </Space>
            ),
          },
        ]
      : []),
  ];

  const tabItems = [
    {
      key: 'sla',
      label: 'SLA Configuration',
      children: (
        <Card
          extra={
            canManageSLA && (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => openSlaModal()}>
                Add SLA
              </Button>
            )
          }
        >
          <Table columns={slaColumns} dataSource={slaList} rowKey="slaId" loading={loading} />
        </Card>
      ),
    },
    {
      key: 'holidays',
      label: 'Holidays',
      children: (
        <Card
          extra={
            canManageHolidays && (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setHolidayModalVisible(true)}>
                Add Holiday
              </Button>
            )
          }
        >
          <List
            dataSource={holidays}
            renderItem={(item) => (
              <List.Item
                key={item.holidayId}
                actions={canManageHolidays ? [
                  <Popconfirm title="Delete this holiday?" onConfirm={() => handleDeleteHoliday(item.holidayId)}>
                    <Button icon={<DeleteOutlined />} size="small" danger />
                  </Popconfirm>,
                ] : []}
              >
                <List.Item.Meta
                  title={dayjs(item.holidayDate).format('DD MMMM YYYY')}
                  description={item.description}
                />
              </List.Item>
            )}
          />
        </Card>
      ),
    },
    {
      key: 'workinghours',
      label: 'Working Hours',
      children: (
        <Card>
          <Form form={workingHoursForm} layout="vertical" onFinish={handleWorkingHoursSubmit}>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="startTime" label="Start Time" rules={[{ required: true }]}>
                  <TimePicker format="HH:mm" style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="endTime" label="End Time" rules={[{ required: true }]}>
                  <TimePicker format="HH:mm" style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>

            <Title level={5}>Working Days</Title>
            <Row gutter={16}>
              <Col span={6}>
                <Form.Item name="mondayWorking" label="Monday" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="tuesdayWorking" label="Tuesday" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="wednesdayWorking" label="Wednesday" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="thursdayWorking" label="Thursday" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={6}>
                <Form.Item name="fridayWorking" label="Friday" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="saturdayWorking" label="Saturday" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="sundayWorking" label="Sunday" valuePropName="checked">
                  <Switch />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={workingHoursLoading}>
                Save Working Hours
              </Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
  ];

  return (
    <div>
      <Title level={4}>SLA Management</Title>

      <Tabs items={tabItems} />

      {/* SLA Modal */}
      <Modal
        title={editingSla ? 'Edit SLA' : 'Add SLA'}
        open={slaModalVisible}
        onCancel={() => setSlaModalVisible(false)}
        footer={null}
      >
        <Form form={slaForm} layout="vertical" onFinish={handleSlaSubmit}>
          <Form.Item name="slaName" label="SLA Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="categoryId" label="Category" rules={[{ required: true }]}>
            <Select onChange={handleCategoryChange} disabled={!!editingSla}>
              {categories.map((c) => (
                <Select.Option key={c.id} value={c.id}>
                  {c.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="subCategoryId" label="Subcategory">
            <Select allowClear disabled={!!editingSla || subCategories.length === 0}>
              {subCategories.map((sc) => (
                <Select.Option key={sc.id} value={sc.id}>
                  {sc.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="resolutionDays" label="Resolution Days" rules={[{ required: false }]}>
                <InputNumber min={0} style={{ width: '100%' }} placeholder="Days" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="resolutionHours" label="Resolution Hours" rules={[{ required: false }]}>
                <InputNumber min={0} max={23} style={{ width: '100%' }} placeholder="Hours" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={slaLoading}>
                {editingSla ? 'Update' : 'Create'}
              </Button>
              <Button onClick={() => setSlaModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Holiday Modal */}
      <Modal
        title="Add Holiday"
        open={holidayModalVisible}
        onCancel={() => setHolidayModalVisible(false)}
        footer={null}
      >
        <Form form={holidayForm} layout="vertical" onFinish={handleHolidaySubmit}>
          <Form.Item name="holidayDate" label="Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input placeholder="e.g., Christmas Day" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={holidayLoading}>
                Add Holiday
              </Button>
              <Button onClick={() => setHolidayModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SLAManagementPage;
