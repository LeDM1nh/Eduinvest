import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Input, 
  Select, 
  Modal, 
  Form, 
  InputNumber, 
  message, 
  Space, 
  Tag, 
  Popconfirm,
  Row,
  Col
} from 'antd';
import { Plus, Edit, Trash2, Search, Download } from 'lucide-react';
import { apiService } from '../../services/api';
import type { StockShareholder } from '../../services/api';

interface ShareholdersTabProps {
  stockId: string;
}

const ShareholdersTab: React.FC<ShareholdersTabProps> = ({ stockId }) => {
  const [data, setData] = useState<StockShareholder[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<StockShareholder | null>(null);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({
    search: '',
    type: '' as 'institutional' | 'individual' | '',
    isRedFlag: '' as boolean | ''
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  useEffect(() => {
    fetchData();
  }, [stockId, filters, pagination.current, pagination.pageSize]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await apiService.getStockShareholders(stockId, {
        ...filters,
        type: filters.type || undefined,
        isRedFlag: filters.isRedFlag === '' ? undefined : filters.isRedFlag,
        page: pagination.current,
        limit: pagination.pageSize
      });
      
      console.log('👥 Shareholders API Response:', response);
      
      if (response.success) {
        // API returns data directly as array with pagination at root level
        console.log('👥 Shareholders Data:', response.data);
        console.log('👥 Shareholders Pagination:', response.data.pagination);
        setData(response.data.data || []);
        setPagination(prev => ({ 
          ...prev, 
          total: response.data.pagination?.total || 0 
        }));
      } else {
        throw new Error(response.message || 'Failed to fetch shareholders data');
      }
    } catch (error) {
      console.error('Error fetching shareholders data:', error);
      message.error('Error loading shareholders data');
      
      // Fallback to mock data
      const mockData: StockShareholder[] = [
        {
          id: '1',
          stockId,
          rank: 1,
          name: 'Vietnam Development Investment Bank',
          shares: '50000000',
          percentage: '25.50',
          type: 'institutional',
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          stockId,
          rank: 2,
          name: 'SSI Securities Corporation',
          shares: '30000000',
          percentage: '15.30',
          type: 'institutional',
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '3',
          stockId,
          rank: 3,
          name: 'John Smith',
          shares: '20000000',
          percentage: '10.20',
          type: 'individual',
          isRedFlag: true,
          redFlagReason: 'Individual shareholder holds too many shares',
          createdAt: '2024-01-15T10:00:00Z'
        }
      ];
      
      setData(mockData);
      setPagination(prev => ({ ...prev, total: mockData.length }));
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: StockShareholder) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await apiService.deleteStockShareholder(stockId, id);
      if (response.success) {
        message.success('Shareholder information deleted successfully');
        fetchData();
      } else {
        throw new Error(response.message || 'Failed to delete shareholder');
      }
    } catch (error) {
      console.error('Error deleting shareholder:', error);
      message.error('Error deleting shareholder information');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      let response;
      if (editingItem) {
        response = await apiService.updateStockShareholder(stockId, editingItem.id, values);
        if (response.success) {
          message.success('Shareholder information updated successfully');
        } else {
          throw new Error(response.message || 'Failed to update shareholder');
        }
      } else {
        response = await apiService.createStockShareholder(stockId, values);
        if (response.success) {
          message.success('Shareholder information added successfully');
        } else {
          throw new Error(response.message || 'Failed to create shareholder');
        }
      }
      
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error saving shareholder:', error);
      message.error('Error saving shareholder information');
    }
  };

  const getTypeColor = (type: string) => {
    const colors = {
      'institutional': 'blue',
      'individual': 'green'
    };
    return colors[type as keyof typeof colors] || 'default';
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      'institutional': 'Institutional',
      'individual': 'Individual'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const columns = [
    {
      title: 'Rank',
      dataIndex: 'rank',
      key: 'rank',
      align: 'center' as const,
      width: 100,
      render: (value: number) => (
        <span style={{ fontWeight: '600', color: '#1e40af' }}>#{value}</span>
      )
    },
    {
      title: 'Shareholder Name',
      dataIndex: 'name',
      key: 'name',
      render: (value: string, record: StockShareholder) => (
        <div>
          <div style={{ fontWeight: '500' }}>{value}</div>
          <Tag color={getTypeColor(record.type)}>
            {getTypeLabel(record.type)}
          </Tag>
        </div>
      )
    },
    {
      title: 'Shares',
      dataIndex: 'shares',
      key: 'shares',
      align: 'center' as const,
      render: (value: string | number) => (
        <span style={{ fontWeight: '500' }}>
          {parseFloat(String(value)).toLocaleString('vi-VN')}
        </span>
      )
    },
    {
      title: 'Percentage (%)',
      dataIndex: 'percentage',
      key: 'percentage',
      align: 'center' as const,
      render: (value: string | number) => (
        <span style={{ fontWeight: '600', color: '#1e40af' }}>
          {parseFloat(String(value)).toFixed(2)}%
        </span>
      )
    },
    {
      title: 'Red Flag',
      dataIndex: 'isRedFlag',
      key: 'isRedFlag',
      align: 'center' as const,
      render: (value: boolean, record: StockShareholder) => (
        <div>
          {value ? (
            <Tag color="red">Yes</Tag>
          ) : (
            <Tag color="green">No</Tag>
          )}
          {record.redFlagReason && (
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>
              {record.redFlagReason}
            </div>
          )}
        </div>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center' as const,
      width: 120,
      render: (_: any, record: StockShareholder) => (
        <Space>
          <Button
            type="link"
            icon={<Edit size={16} />}
            size="small"
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Confirm Delete"
            description="Are you sure you want to delete this shareholder information?"
            onConfirm={() => handleDelete(record.id)}
            okText="Delete"
            cancelText="Cancel"
          >
            <Button
              type="link"
              icon={<Trash2 size={16} />}
              size="small"
              danger
            />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Input
              placeholder="Search shareholders..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              prefix={<Search size={16} />}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Shareholder Type"
              value={filters.type}
              onChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="institutional">Institutional</Select.Option>
              <Select.Option value="individual">Individual</Select.Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="Red Flag"
              value={filters.isRedFlag}
              onChange={(value) => setFilters(prev => ({ ...prev, isRedFlag: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="true">Has Red Flag</Select.Option>
              <Select.Option value="false">No Red Flag</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                type="primary"
                icon={<Plus size={16} />}
                onClick={handleAdd}
                style={{ flex: 1 }}
              >
                Add Shareholder
              </Button>
              <Button
                icon={<Download size={16} />}
                onClick={() => message.info('Excel export feature is under development')}
                style={{ flex: 1 }}
              >
                Export Excel
              </Button>
            </div>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: false,
            showQuickJumper: false,
            onChange: (page, pageSize) => {
              setPagination(prev => ({ ...prev, current: page, pageSize: pageSize || 10 }));
            }
          }}
        />
      </Card>

      <Modal
        title={editingItem ? 'Edit Shareholder' : 'Add New Shareholder'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="rank"
                label="Rank"
                rules={[{ required: true, message: 'Please enter rank' }]}
              >
                <InputNumber
                  min={1}
                  style={{ width: '100%' }}
                  placeholder="Rank"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="Shareholder Type"
                rules={[{ required: true, message: 'Please select shareholder type' }]}
              >
                <Select placeholder="Select shareholder type">
                  <Select.Option value="institutional">Institutional</Select.Option>
                  <Select.Option value="individual">Individual</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="name"
            label="Shareholder Name"
            rules={[{ required: true, message: 'Please enter shareholder name' }]}
          >
            <Input placeholder="Shareholder name" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="shares"
                label="Number of Shares"
                rules={[{ required: true, message: 'Please enter number of shares' }]}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  placeholder="Number of shares"
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="percentage"
                label="Percentage (%)"
                rules={[{ required: true, message: 'Please enter percentage' }]}
              >
                <InputNumber
                  min={0}
                  max={100}
                  style={{ width: '100%' }}
                  placeholder="Percentage %"
                  formatter={(value) => `${value}%`}
                  parser={(value) => value!.replace('%', '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="isRedFlag"
            label="Red Flag"
            valuePropName="checked"
          >
            <Select placeholder="Select Red Flag status">
              <Select.Option value={false}>No Red Flag</Select.Option>
              <Select.Option value={true}>Has Red Flag</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="redFlagReason"
            label="Red Flag Reason"
            dependencies={['isRedFlag']}
          >
            <Input.TextArea
              rows={3}
              placeholder="Describe Red Flag reason (if any)"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                {editingItem ? 'Update' : 'Add New'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ShareholdersTab;