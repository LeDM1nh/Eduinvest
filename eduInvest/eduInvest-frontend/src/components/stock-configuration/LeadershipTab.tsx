import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Input, 
  Select, 
  // Removed unused import 
  Modal, 
  Form, 
  InputNumber, 
  Switch,
  message,
  Row,
  Col,
  Pagination
} from 'antd';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Filter
} from 'lucide-react';
import { apiService } from '../../services/api';

const { Option } = Select;

interface LeadershipMember {
  id: string;
  stockId: string;
  position: string;
  name: string;
  experienceYears: number;
  isRedFlag: boolean;
  redFlagReason: string | null;
  createdAt: string;
}

interface LeadershipTabProps {
  stockId: string;
}

const LeadershipTab: React.FC<LeadershipTabProps> = ({ stockId }) => {
  const [data, setData] = useState<LeadershipMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<LeadershipMember | null>(null);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({
    search: '',
    position: '',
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
      const response = await apiService.getStockLeadership(stockId, {
        ...filters,
        isRedFlag: filters.isRedFlag === '' ? undefined : filters.isRedFlag,
        page: pagination.current,
        limit: pagination.pageSize
      });
      
      console.log('👥 Leadership API Response:', response);
      
      if (response.success) {
        // API returns data directly as array with pagination at root level
        console.log('👥 Leadership Data:', response.data);
        console.log('👥 Leadership Pagination:', response.data.pagination);
        setData(response.data.data || []);
        setPagination(prev => ({ 
          ...prev, 
          total: response.data.pagination?.total || 0 
        }));
      } else {
        throw new Error(response.message || 'Failed to fetch leadership data');
      }
    } catch (error) {
      console.error('Error fetching leadership data:', error);
      message.error('Error loading leadership data');
      
      // Fallback to mock data
      const mockData: LeadershipMember[] = [
        {
          id: '1',
          stockId,
          position: 'CEO',
          name: 'John Smith',
          experienceYears: 15,
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          stockId,
          position: 'CFO',
          name: 'Jane Doe',
          experienceYears: 12,
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '3',
          stockId,
          position: 'CTO',
          name: 'Mike Johnson',
          experienceYears: 8,
          isRedFlag: true,
          redFlagReason: 'Lack of experience in new technology field',
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '4',
          stockId,
          position: 'COO',
          name: 'Sarah Wilson',
          experienceYears: 10,
          isRedFlag: false,
          redFlagReason: null,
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

  const handleEdit = (record: LeadershipMember) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await apiService.deleteStockLeadership(stockId, id);
      if (response.success) {
        message.success('Leadership member deleted successfully');
        fetchData();
      } else {
        throw new Error(response.error || 'Failed to delete leadership member');
      }
    } catch (error) {
      console.error('Error deleting leadership member:', error);
      message.error('Error deleting leadership member');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      let response;
      if (editingItem) {
        response = await apiService.updateStockLeadership(stockId, editingItem.id, values);
        if (response.success) {
          message.success('Leadership member updated successfully');
        } else {
          throw new Error(response.error || 'Failed to update leadership member');
        }
      } else {
        response = await apiService.createStockLeadership(stockId, values);
        if (response.success) {
          message.success('Leadership member added successfully');
        } else {
          throw new Error(response.error || 'Failed to create leadership member');
        }
      }
      
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error saving leadership member:', error);
      message.error('Error saving leadership information');
    }
  };


  const columns = [
    {
      title: 'Position',
      dataIndex: 'position',
      key: 'position',
      width: 250,
      render: (position: string) => (
        <div style={{ fontSize: '14px' }}>
          {position}
        </div>
      ),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <div style={{ fontWeight: '500', fontSize: '14px' }}>
          {name}
        </div>
      ),
    },
    {
      title: 'Experience',
      dataIndex: 'experienceYears',
      key: 'experienceYears',
      width: 120,
      render: (years: number) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            fontSize: '14px', 
            fontWeight: '500',
            color: '#38576b'
          }}>
            {years} years
          </div>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'action',
      width: 150,
      align: 'center' as const,
      render: (_: any, record: LeadershipMember) => (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          <Button 
            type="link" 
            icon={<Edit size={16} />} 
            size="small"
            onClick={() => handleEdit(record)}
            style={{ 
              color: '#38576b',
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="Edit"
          />
          <Button 
            type="link" 
            icon={<Trash2 size={16} />} 
            size="small" 
            danger
            onClick={() => handleDelete(record.id)}
            style={{ 
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="Delete"
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Filters */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={[16, 16]}>
          <Col span={6}>
            <Input.Search
              placeholder="Search by name..."
              value={filters.search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              onSearch={fetchData}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Position"
              value={filters.position}
              onChange={(value) => setFilters(prev => ({ ...prev, position: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="CEO">CEO</Option>
              <Option value="CFO">CFO</Option>
              <Option value="CTO">CTO</Option>
              <Option value="COO">COO</Option>
              <Option value="CMO">CMO</Option>
              <Option value="CHRO">CHRO</Option>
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
              <Option value="true">Has Red Flag</Option>
              <Option value="false">No Red Flag</Option>
            </Select>
          </Col>
          <Col span={3}>
            <Button
              type="primary"
              icon={<Filter size={16} />}
              onClick={fetchData}
              style={{ width: '100%' }}
            >
              Filter
            </Button>
          </Col>
          <Col span={3}>
            <Button
              type="primary"
              icon={<Plus size={16} />}
              onClick={handleAdd}
              style={{ width: '100%' }}
            >
              Add New
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={false}
          rowKey="id"
          scroll={{ x: 800 }}
        />
        
        <div style={{ 
          marginTop: '16px', 
          display: 'flex', 
          justifyContent: 'flex-end',
          alignItems: 'center'
        }}>
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onChange={(page, pageSize) => setPagination(prev => ({ 
              ...prev, 
              current: page, 
              pageSize: pageSize || prev.pageSize 
            }))}
            showSizeChanger={false}
            showQuickJumper={false}
            showTotal={(total, range) => 
              `${range[0]}-${range[1]} of ${total} members`
            }
          />
        </div>
      </Card>

      {/* Modal */}
      <Modal
        title={editingItem ? 'Edit Leadership Member' : 'Add New Leadership Member'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="position"
                label="Position"
                rules={[{ required: true, message: 'Please select position!' }]}
              >
                <Select placeholder="Select position">
                  <Option value="CEO">CEO - Chief Executive Officer</Option>
                  <Option value="CFO">CFO - Chief Financial Officer</Option>
                  <Option value="CTO">CTO - Chief Technology Officer</Option>
                  <Option value="COO">COO - Chief Operating Officer</Option>
                  <Option value="CMO">CMO - Chief Marketing Officer</Option>
                  <Option value="CHRO">CHRO - Chief Human Resources Officer</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Full Name"
                rules={[{ required: true, message: 'Please enter name!' }]}
              >
                <Input placeholder="E.g: John Smith" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="experienceYears"
                label="Years of Experience"
                rules={[{ required: true, message: 'Please enter years of experience!' }]}
              >
                <InputNumber
                  placeholder="15"
                  min={0}
                  max={50}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="isRedFlag"
                label="Red Flag"
                valuePropName="checked"
              >
                <Switch checkedChildren="Yes" unCheckedChildren="No" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="redFlagReason"
            label="Red Flag Reason"
          >
            <Input.TextArea rows={3} placeholder="Explain the reason for red flag" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LeadershipTab;
