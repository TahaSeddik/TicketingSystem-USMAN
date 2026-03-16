import React, { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import {
  Card,
  Form,
  Input,
  Select,
  Button,
  Space,
  Typography,
  message,
  Row,
  Col,
  Descriptions,
  Spin,
  Upload,
} from 'antd';
import type { UploadFile } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, InboxOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ticketService } from '../services/ticketService';
import { lookupService } from '../services/lookupService';
import { useAuth } from '../context/AuthContext';
import { LookupItem, Requester, CreateWorkOrderRequest } from '../types';

const { Title, Text } = Typography;

const TicketCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const { user } = useAuth();

  // Lookups
  const [priorities, setPriorities] = useState<LookupItem[]>([]);
  const [categories, setCategories] = useState<LookupItem[]>([]);
  const [sites, setSites] = useState<LookupItem[]>([]);

  // Requester (logged-in user)
  const [currentRequester, setCurrentRequester] = useState<Requester | null>(null);
  const [requesterLoading, setRequesterLoading] = useState(true);

  useEffect(() => {
    loadLookups();
    loadCurrentUserAsRequester();
  }, []);

  const loadLookups = async () => {
    try {
      const [priorityRes, categoryRes, siteRes] = await Promise.all([
        lookupService.getPriorities(),
        lookupService.getCategories(),
        lookupService.getSites(),
      ]);

      if (priorityRes.data) setPriorities(priorityRes.data);
      if (categoryRes.data) setCategories(categoryRes.data);
      if (siteRes.data) setSites(siteRes.data);
    } catch {
      message.error('Failed to load form options');
    }
  };

  const loadCurrentUserAsRequester = async () => {
    if (!user?.email) {
      setRequesterLoading(false);
      return;
    }

    setRequesterLoading(true);
    try {
      // Get the logged-in user by their email
      const response = await lookupService.getRequesterByEmail(user.email);
      if (response.data) {
        setCurrentRequester(response.data);
        form.setFieldValue('requesterId', response.data.requesterId);
      }
    } catch {
      console.error('Failed to load current user as requester');
    } finally {
      setRequesterLoading(false);
    }
  };

  const handleSubmit = async (values: CreateWorkOrderRequest) => {
    setLoading(true);
    try {
      // Default to Medium priority
      const mediumPriority = priorities.find((p) => p.name === 'Medium');
      if (mediumPriority) {
        values.priorityId = mediumPriority.id;
      }

      const response = await ticketService.create(values);
      if (response.success && response.data) {
        // Upload attachments if any
        if (fileList.length > 0) {
          try {
            const files = fileList
              .map((f) => f.originFileObj as File)
              .filter(Boolean);
            if (files.length > 0) {
              await ticketService.uploadAttachments(response.data, files);
            }
          } catch {
            message.warning('Ticket created but some attachments failed to upload');
          }
        }
        message.success('Ticket created successfully');
        navigate(`/tickets/${response.data}`);
      } else {
        message.error(response.message || 'Failed to create ticket');
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create ticket';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/tickets')} style={{ marginRight: 16 }}>
          Back
        </Button>
        <Title level={4} style={{ margin: 0 }}>
          Create New Ticket
        </Title>
      </div>

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Row gutter={24}>
          <Col xs={24} lg={16}>
            <Card title="Ticket Information" style={{ marginBottom: 16 }}>
              <Form.Item
                name="title"
                label="Title"
                rules={[{ required: true, message: 'Please enter a title' }]}
              >
                <Input placeholder="Enter ticket title" maxLength={500} />
              </Form.Item>

              <Form.Item
                name="description"
                label="Description"
                getValueFromEvent={(content: string) => content}
                className="ticket-create-description"
              >
                <ReactQuill
                  theme="snow"
                  placeholder="Describe the issue or request in detail..."
                />
              </Form.Item>

              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="categoryId"
                    label="Category"
                    rules={[{ required: true, message: 'Please select a category' }]}
                  >
                    <Select
                      placeholder="Select category"
                      showSearch
                      optionFilterProp="children"
                    >
                      {categories.map((c) => (
                        <Select.Option key={c.id} value={c.id}>
                          {c.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="siteId" label="Entity">
                    <Select placeholder="Select entity" allowClear showSearch optionFilterProp="children">
                      {sites.map((s) => (
                        <Select.Option key={s.id} value={s.id}>
                          {s.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="Attachments" style={{ marginBottom: 16 }}>
              <Upload.Dragger
                multiple
                fileList={fileList}
                beforeUpload={() => false}
                onChange={({ fileList: newFileList }) => setFileList(newFileList)}
              >
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">Click or drag files to this area to upload</p>
                <p className="ant-upload-hint">
                  Attach relevant documents, screenshots, or files. Multiple files supported.
                </p>
              </Upload.Dragger>
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card title="Requester" style={{ marginBottom: 16 }}>
              {/* Hidden field for requesterId */}
              <Form.Item
                name="requesterId"
                rules={[{ required: true, message: 'Requester information is required' }]}
                hidden
              >
                <Input type="hidden" />
              </Form.Item>

              {requesterLoading ? (
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <Spin size="small" />
                  <Text type="secondary" style={{ marginLeft: 8 }}>Loading requester info...</Text>
                </div>
              ) : currentRequester ? (
                <Descriptions column={1} size="small" bordered>
                  <Descriptions.Item label="Name">{currentRequester.name}</Descriptions.Item>
                  <Descriptions.Item label="Email">{currentRequester.email}</Descriptions.Item>
                  <Descriptions.Item label="Phone">{currentRequester.phone || '-'}</Descriptions.Item>
                  <Descriptions.Item label="Department">{currentRequester.department || '-'}</Descriptions.Item>
                  <Descriptions.Item label="Location">{currentRequester.location || '-'}</Descriptions.Item>
                </Descriptions>
              ) : (
                <Text type="warning">
                  Unable to load your requester profile. Please contact support.
                </Text>
              )}
            </Card>

            <Card>
              <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                A consultant will be automatically assigned based on the selected category.
                Due date will be calculated according to the SLA configuration.
              </Text>

              <Space direction="vertical" style={{ width: '100%' }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  icon={<SaveOutlined />}
                  size="large"
                  block
                >
                  Create Ticket
                </Button>
                <Button block onClick={() => navigate('/tickets')}>
                  Cancel
                </Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default TicketCreatePage;
