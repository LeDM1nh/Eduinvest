import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Input, 
  Select, 
  Tag, 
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
  ExternalLink
} from 'lucide-react';
import { apiService } from '../../services/api';
import dayjs from 'dayjs';

const { Search: SearchInput } = Input;
const { Option } = Select;
const { TextArea } = Input;

interface NewsItem {
  id: string;
  stockId: string;
  title: string;
  content: string;
  summary: string;
  source: string;
  url: string;
  imageUrl: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  sentimentScore: number;
  publishedAt: string;
  isActive: boolean;
  isRedFlag: boolean;
  redFlagReason: string | null;
  createdAt: string;
}

interface NewsTabProps {
  stockId: string;
}

const NewsTab: React.FC<NewsTabProps> = ({ stockId }) => {
  const [data, setData] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({
    search: '',
    sentiment: '',
    isRedFlag: '',
    source: '',
    startDate: null,
    endDate: null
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
      console.log('🔍 Fetching news data for stockId:', stockId, 'with filters:', filters);
      
      const response = await apiService.getStockNews(stockId, {
        ...filters,
        sentiment: filters.sentiment === '' ? undefined : filters.sentiment as any,
        isRedFlag: filters.isRedFlag === '' ? undefined : filters.isRedFlag === 'true',
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        page: pagination.current,
        limit: pagination.pageSize
      });
      
      console.log('📰 API Response:', response);
      
      if (response.success) {
        // API returns data directly as array with pagination at root level
        setData(response.data.data || []);
        setPagination(prev => ({ 
          ...prev, 
          total: response.data.pagination?.total || 0 
        }));
      } else {
        throw new Error(response.message || 'Failed to fetch news data');
      }
    } catch (error) {
      console.error('Error fetching news data:', error);
      message.error('Lỗi tải dữ liệu tin tức');
      
      // Fallback to mock data
      const mockData: NewsItem[] = [
        {
          id: '1',
          stockId,
          title: 'Công ty công bố kết quả kinh doanh Q4 tăng trưởng mạnh',
          content: 'Nội dung tin tức chi tiết...',
          summary: 'Tóm tắt tin tức...',
          source: 'VnExpress',
          url: 'https://vnexpress.net/abc-q4-results',
          imageUrl: 'https://example.com/image.jpg',
          sentiment: 'positive',
          sentimentScore: 0.8,
          publishedAt: '2024-01-15T10:00:00Z',
          isActive: true,
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          stockId,
          title: 'Công ty bị điều tra về gian lận tài chính',
          content: 'Nội dung tin tức tiêu cực...',
          summary: 'Tóm tắt tin tức tiêu cực...',
          source: 'Tuổi Trẻ',
          url: 'https://tuoitre.vn/abc-investigation',
          imageUrl: 'https://example.com/image2.jpg',
          sentiment: 'negative',
          sentimentScore: -0.9,
          publishedAt: '2024-01-14T15:30:00Z',
          isActive: true,
          isRedFlag: true,
          redFlagReason: 'Tin tức tiêu cực về gian lận tài chính',
          createdAt: '2024-01-14T15:30:00Z'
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

  const handleEdit = (record: NewsItem) => {
    setEditingItem(record);
    form.setFieldsValue({
      ...record,
      publishedAt: record.publishedAt ? dayjs(record.publishedAt) : null
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await apiService.deleteStockNews(stockId, id);
      if (response.success) {
        message.success('Xóa tin tức thành công');
        fetchData();
      } else {
        throw new Error(response.error || 'Failed to delete news');
      }
    } catch (error) {
      console.error('Error deleting news:', error);
      message.error('Lỗi xóa tin tức');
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
        response = await apiService.updateStockNews(stockId, editingItem.id, payload);
        if (response.success) {
          message.success('Cập nhật tin tức thành công');
        } else {
          throw new Error(response.error || 'Failed to update news');
        }
      } else {
        response = await apiService.createStockNews(stockId, payload);
        if (response.success) {
          message.success('Tạo tin tức thành công');
        } else {
          throw new Error(response.error || 'Failed to create news');
        }
      }
      
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error saving news:', error);
      message.error('Lỗi lưu tin tức');
    }
  };

  const columns = [
    {
      title: 'Tiêu đề',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: NewsItem) => (
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{title}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.source} • {dayjs(record.publishedAt).format('DD/MM/YYYY HH:mm')}
          </div>
        </div>
      ),
    },
    {
      title: 'Sentiment',
      dataIndex: 'sentiment',
      key: 'sentiment',
      width: 120,
      render: (sentiment: string, record: NewsItem) => (
        <div style={{ textAlign: 'center' }}>
          <Tag 
            color={sentiment === 'positive' ? 'green' : sentiment === 'negative' ? 'red' : 'blue'}
          >
            {sentiment === 'positive' ? 'Tích cực' : sentiment === 'negative' ? 'Tiêu cực' : 'Trung tính'}
          </Tag>
          <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
            {record.sentimentScore > 0 ? '+' : ''}{record.sentimentScore}
          </div>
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
      render: (_: any, record: NewsItem) => (
        <div style={{ display: 'flex', gap: '8px' }}>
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
            title="Sửa"
          />
          <Button 
            type="link" 
            icon={<ExternalLink size={16} />} 
            size="small"
            href={record.url}
            target="_blank"
            style={{ 
              color: '#38576b',
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="Xem"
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
            title="Xóa"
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
            <SearchInput
              placeholder="Tìm kiếm tin tức..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              onSearch={fetchData}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Sentiment"
              value={filters.sentiment}
              onChange={(value) => setFilters(prev => ({ ...prev, sentiment: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="positive">Tích cực</Option>
              <Option value="negative">Tiêu cực</Option>
              <Option value="neutral">Trung tính</Option>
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
              placeholder="Nguồn tin"
              value={filters.source}
              onChange={(e) => setFilters(prev => ({ ...prev, source: e.target.value }))}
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
              `${range[0]}-${range[1]} của ${total} tin tức`
            }
          />
        </div>
      </Card>

      {/* Modal */}
      <Modal
        title={editingItem ? 'Edit News' : 'Add New News'}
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
            <Col span={24}>
              <Form.Item
                name="title"
                label="Title"
                rules={[{ required: true, message: 'Please enter a title!' }]}
              >
                <Input placeholder="Enter news title" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="source"
                label="Source"
              >
                <Input placeholder="E.g: VnExpress, Tuoi Tre" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="url"
                label="News URL"
              >
                <Input placeholder="https://example.com/news" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="sentiment"
                label="Sentiment"
                rules={[{ required: true, message: 'Vui lòng chọn sentiment!' }]}
              >
                <Select placeholder="Chọn sentiment">
                  <Option value="positive">Tích cực</Option>
                  <Option value="negative">Tiêu cực</Option>
                  <Option value="neutral">Trung tính</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="sentimentScore"
                label="Sentiment Score"
                rules={[{ required: true, message: 'Vui lòng nhập sentiment score!' }]}
              >
                <InputNumber
                  placeholder="Từ -1 đến 1"
                  min={-1}
                  max={1}
                  step={0.1}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="summary"
            label="Tóm tắt"
          >
            <TextArea rows={3} placeholder="Tóm tắt tin tức" />
          </Form.Item>

          <Form.Item
            name="content"
            label="Nội dung"
          >
            <TextArea rows={4} placeholder="Nội dung chi tiết tin tức" />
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
                name="imageUrl"
                label="URL hình ảnh"
              >
                <Input placeholder="https://example.com/image.jpg" />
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

export default NewsTab;
