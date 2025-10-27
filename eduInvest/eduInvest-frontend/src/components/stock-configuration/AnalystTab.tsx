import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Input, 
  Select, 
  Tag, 
  Space, 
  Modal, 
  Form, 
  InputNumber, 
  Switch,
  message,
  Row,
  Col,
  DatePicker,
  Pagination
} from 'antd';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Filter,
  AlertTriangle,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import dayjs from 'dayjs';
import { apiService } from '../../services/api';

const { Search: SearchInput } = Input;
const { Option } = Select;
const { TextArea } = Input;

interface AnalystRating {
  id: string;
  stockId: string;
  analystName: string;
  firmName: string;
  rating: 'buy' | 'hold' | 'sell' | 'strong_buy' | 'strong_sell';
  targetPrice: number;
  currentPrice: number;
  recommendation: string;
  analysis: string;
  reportUrl: string;
  publishedAt: string;
  isActive: boolean;
  isRedFlag: boolean;
  redFlagReason: string | null;
  createdAt: string;
}

interface AnalystTabProps {
  stockId: string;
}

const AnalystTab: React.FC<AnalystTabProps> = ({ stockId }) => {
  const [data, setData] = useState<AnalystRating[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<AnalystRating | null>(null);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({
    search: '',
    rating: '' as 'buy' | 'hold' | 'sell' | 'strong_buy' | 'strong_sell' | '',
    isRedFlag: '' as boolean | '',
    analystName: '',
    firmName: ''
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
      const response = await apiService.getStockAnalystRatings(stockId, {
        ...filters,
        rating: filters.rating || undefined,
        isRedFlag: filters.isRedFlag === '' ? undefined : filters.isRedFlag,
        page: pagination.current,
        limit: pagination.pageSize
      });
      
      if (response.success) {
        setData(response.data.data || []);
        setPagination(prev => ({ 
          ...prev, 
          total: response.data.pagination?.total || 0 
        }));
      } else {
        throw new Error(response.error || 'Failed to fetch analyst ratings data');
      }
    } catch (error) {
      console.error('Error fetching analyst ratings data:', error);
      message.error('Lỗi tải dữ liệu đánh giá phân tích');
      
      // Fallback to mock data
      const mockData: AnalystRating[] = [
        {
          id: '1',
          stockId,
          analystName: 'Nguyễn Văn A',
          firmName: 'SSI Research',
          rating: 'strong_buy',
          targetPrice: 50000,
          currentPrice: 45000,
          recommendation: 'Mua mạnh - Cổ phiếu có tiềm năng tăng trưởng cao',
          analysis: 'Phân tích chi tiết về triển vọng tăng trưởng...',
          reportUrl: 'https://example.com/report1.pdf',
          publishedAt: '2024-01-18T09:00:00Z',
          isActive: true,
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-18T09:00:00Z'
        },
        {
          id: '2',
          stockId,
          analystName: 'Trần Thị B',
          firmName: 'VCBS',
          rating: 'sell',
          targetPrice: 30000,
          currentPrice: 45000,
          recommendation: 'Bán - Cổ phiếu đã định giá quá cao',
          analysis: 'Phân tích về rủi ro định giá...',
          reportUrl: 'https://example.com/report2.pdf',
          publishedAt: '2024-01-17T14:30:00Z',
          isActive: true,
          isRedFlag: true,
          redFlagReason: 'Đánh giá quá lạc quan so với thực tế',
          createdAt: '2024-01-17T14:30:00Z'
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

  const handleEdit = (record: AnalystRating) => {
    setEditingItem(record);
    form.setFieldsValue({
      ...record,
      publishedAt: record.publishedAt ? dayjs(record.publishedAt) : null
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await apiService.deleteStockAnalystRating(stockId, id);
      if (response.success) {
        message.success('Xóa đánh giá phân tích thành công');
        fetchData();
      } else {
        throw new Error(response.error || 'Failed to delete analyst rating');
      }
    } catch (error) {
      console.error('Error deleting analyst rating:', error);
      message.error('Lỗi xóa đánh giá phân tích');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const payload = {
        ...values,
        publishedAt: values.publishedAt ? values.publishedAt.toISOString() : null
      };

      let response;
      if (editingItem) {
        response = await apiService.updateStockAnalystRating(stockId, editingItem.id, payload);
        if (response.success) {
          message.success('Cập nhật đánh giá phân tích thành công');
        } else {
          throw new Error(response.error || 'Failed to update analyst rating');
        }
      } else {
        response = await apiService.createStockAnalystRating(stockId, payload);
        if (response.success) {
          message.success('Tạo đánh giá phân tích thành công');
        } else {
          throw new Error(response.error || 'Failed to create analyst rating');
        }
      }
      
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error saving analyst rating:', error);
      message.error('Lỗi lưu đánh giá phân tích');
    }
  };

  const getRatingColor = (rating: string) => {
    const colors = {
      'strong_buy': 'green',
      'buy': 'blue',
      'hold': 'orange',
      'sell': 'red',
      'strong_sell': 'purple'
    };
    return colors[rating as keyof typeof colors] || 'default';
  };

  const getRatingLabel = (rating: string) => {
    const labels = {
      'strong_buy': 'Mua mạnh',
      'buy': 'Mua',
      'hold': 'Giữ',
      'sell': 'Bán',
      'strong_sell': 'Bán mạnh'
    };
    return labels[rating as keyof typeof labels] || rating;
  };

  const columns = [
    {
      title: 'Nhà phân tích',
      dataIndex: 'analystName',
      key: 'analystName',
      render: (name: string, record: AnalystRating) => (
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{name}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.firmName} • {dayjs(record.publishedAt).format('DD/MM/YYYY')}
          </div>
        </div>
      ),
    },
    {
      title: 'Đánh giá',
      dataIndex: 'rating',
      key: 'rating',
      width: 120,
      render: (rating: string, record: AnalystRating) => (
        <div style={{ textAlign: 'center' }}>
          <Tag color={getRatingColor(rating)}>
            {getRatingLabel(rating)}
          </Tag>
          <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
            {record.targetPrice.toLocaleString('vi-VN')} VND
          </div>
        </div>
      ),
    },
    {
      title: 'Khuyến nghị',
      dataIndex: 'recommendation',
      key: 'recommendation',
      render: (recommendation: string) => (
        <div style={{ maxWidth: '300px' }}>
          <div style={{ fontSize: '14px', marginBottom: '4px' }}>
            {recommendation}
          </div>
        </div>
      ),
    },
    {
      title: 'Red Flag',
      dataIndex: 'isRedFlag',
      key: 'isRedFlag',
      width: 100,
      render: (isRedFlag: boolean, record: AnalystRating) => (
        <div style={{ textAlign: 'center' }}>
          {isRedFlag ? (
            <div>
              <AlertTriangle size={16} color="#ff4d4f" />
              <div style={{ fontSize: '10px', color: '#ff4d4f', marginTop: '2px' }}>
                {record.redFlagReason}
              </div>
            </div>
          ) : (
            <CheckCircle size={16} color="#52c41a" />
          )}
        </div>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Hoạt động' : 'Tạm dừng'}
        </Tag>
      ),
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 150,
      render: (_: any, record: AnalystRating) => (
        <Space>
          <Button
            type="link"
            icon={<Edit size={14} />}
            onClick={() => handleEdit(record)}
            size="small"
          >
            Sửa
          </Button>
          <Button
            type="link"
            icon={<ExternalLink size={14} />}
            href={record.reportUrl}
            target="_blank"
            size="small"
          >
            Báo cáo
          </Button>
          <Button
            type="link"
            danger
            icon={<Trash2 size={14} />}
            onClick={() => handleDelete(record.id)}
            size="small"
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* Filters */}
      <Card style={{ marginBottom: '16px' }}>
        <Row gutter={[16, 16]}>
          <Col span={6}>
            <SearchInput
              placeholder="Tìm kiếm nhà phân tích..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              onSearch={fetchData}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Đánh giá"
              value={filters.rating}
              onChange={(value) => setFilters(prev => ({ ...prev, rating: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="strong_buy">Mua mạnh</Option>
              <Option value="buy">Mua</Option>
              <Option value="hold">Giữ</Option>
              <Option value="sell">Bán</Option>
              <Option value="strong_sell">Bán mạnh</Option>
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
              <Option value="true">Có Red Flag</Option>
              <Option value="false">Không Red Flag</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Input
              placeholder="Tên nhà phân tích"
              value={filters.analystName}
              onChange={(e) => setFilters(prev => ({ ...prev, analystName: e.target.value }))}
            />
          </Col>
          <Col span={3}>
            <Button
              type="primary"
              icon={<Filter size={16} />}
              onClick={fetchData}
              style={{ width: '100%' }}
            >
              Lọc
            </Button>
          </Col>
          <Col span={3}>
            <Button
              type="primary"
              icon={<Plus size={16} />}
              onClick={handleAdd}
              style={{ width: '100%' }}
            >
              Thêm mới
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
          scroll={{ x: 1000 }}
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
              `${range[0]}-${range[1]} của ${total} đánh giá`
            }
          />
        </div>
      </Card>

      {/* Modal */}
      <Modal
        title={editingItem ? 'Edit Analyst Rating' : 'Add New Analyst Rating'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={800}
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
                name="analystName"
                label="Analyst Name"
                rules={[{ required: true, message: 'Please enter analyst name!' }]}
              >
                <Input placeholder="E.g: John Smith" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="firmName"
                label="Firm Name"
              >
                <Input placeholder="E.g: SSI Research" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="rating"
                label="Đánh giá"
                rules={[{ required: true, message: 'Vui lòng chọn đánh giá!' }]}
              >
                <Select placeholder="Chọn đánh giá">
                  <Option value="strong_buy">Mua mạnh</Option>
                  <Option value="buy">Mua</Option>
                  <Option value="hold">Giữ</Option>
                  <Option value="sell">Bán</Option>
                  <Option value="strong_sell">Bán mạnh</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="targetPrice"
                label="Giá mục tiêu"
                rules={[{ required: true, message: 'Vui lòng nhập giá mục tiêu!' }]}
              >
                <InputNumber
                  placeholder="50000"
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="currentPrice"
                label="Giá hiện tại"
                rules={[{ required: true, message: 'Vui lòng nhập giá hiện tại!' }]}
              >
                <InputNumber
                  placeholder="45000"
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="recommendation"
            label="Khuyến nghị"
          >
            <TextArea rows={3} placeholder="Khuyến nghị chi tiết..." />
          </Form.Item>

          <Form.Item
            name="analysis"
            label="Phân tích"
          >
            <TextArea rows={4} placeholder="Phân tích chi tiết..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="publishedAt"
                label="Ngày xuất bản"
              >
                <DatePicker 
                  style={{ width: '100%' }}
                  showTime
                  format="DD/MM/YYYY HH:mm"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="reportUrl"
                label="URL báo cáo"
              >
                <Input placeholder="https://example.com/report.pdf" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="isActive"
                label="Trạng thái"
                valuePropName="checked"
              >
                <Switch checkedChildren="Hoạt động" unCheckedChildren="Tạm dừng" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="isRedFlag"
                label="Red Flag"
                valuePropName="checked"
              >
                <Switch checkedChildren="Có" unCheckedChildren="Không" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="redFlagReason"
            label="Lý do Red Flag"
          >
            <TextArea rows={2} placeholder="Giải thích lý do đánh dấu red flag" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AnalystTab;
