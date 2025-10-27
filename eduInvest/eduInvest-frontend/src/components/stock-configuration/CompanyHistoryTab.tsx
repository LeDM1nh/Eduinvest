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
  Col,
  Timeline
} from 'antd';
import { Plus, Edit, Trash2, Search, Download } from 'lucide-react';
import { apiService } from '../../services/api';
import type { StockCompanyHistory } from '../../services/api';

interface CompanyHistoryTabProps {
  stockId: string;
}

const CompanyHistoryTab: React.FC<CompanyHistoryTabProps> = ({ stockId }) => {
  const [data, setData] = useState<StockCompanyHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<StockCompanyHistory | null>(null);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({
    search: '',
    eventType: '' as 'milestone' | 'achievement' | 'expansion' | 'crisis' | 'merger' | 'acquisition' | 'ipo' | 'partnership' | 'award' | 'scandal' | '',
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
      const response = await apiService.getStockCompanyHistory(stockId, {
        ...filters,
        eventType: filters.eventType || undefined,
        isRedFlag: filters.isRedFlag === '' ? undefined : filters.isRedFlag,
        page: pagination.current,
        limit: pagination.pageSize
      });
      
      if (response.success) {
        // API returns data in nested structure
        setData(response.data.data || []);
        setPagination(prev => ({ 
          ...prev, 
          total: response.data.pagination?.total || 0 
        }));
      } else {
        throw new Error(response.message || 'Failed to fetch company history data');
      }
    } catch (error) {
      console.error('Error fetching company history data:', error);
      message.error('Lỗi tải dữ liệu lịch sử công ty');
      
      // Fallback to mock data
      const mockData: StockCompanyHistory[] = [
        {
          id: '1',
          stockId,
          year: 2023,
          eventTitle: 'Ký kết hợp đồng lớn với đối tác quốc tế',
          eventDescription: 'Công ty đã ký kết hợp đồng trị giá 500 triệu USD với tập đoàn công nghệ hàng đầu thế giới, mở ra cơ hội phát triển mạnh mẽ trong thị trường toàn cầu.',
          eventType: 'partnership',
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          stockId,
          year: 2022,
          eventTitle: 'Bê bối gian lận tài chính',
          eventDescription: 'Công ty bị phát hiện có dấu hiệu gian lận trong báo cáo tài chính, dẫn đến việc điều tra của cơ quan chức năng và mất lòng tin của nhà đầu tư.',
          eventType: 'scandal',
          isRedFlag: true,
          redFlagReason: 'Sự kiện tiêu cực ảnh hưởng đến uy tín công ty',
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '3',
          stockId,
          year: 2021,
          eventTitle: 'IPO thành công trên sàn chứng khoán',
          eventDescription: 'Công ty chính thức niêm yết trên sàn chứng khoán với giá khởi điểm 25,000 VND/cổ phiếu, thu hút sự quan tâm lớn từ cộng đồng đầu tư.',
          eventType: 'ipo',
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '4',
          stockId,
          year: 2020,
          eventTitle: 'Mua lại công ty đối thủ',
          eventDescription: 'Công ty thực hiện thương vụ mua lại công ty đối thủ với giá 200 tỷ VND, mở rộng thị phần và tăng cường vị thế cạnh tranh.',
          eventType: 'acquisition',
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

  const handleEdit = (record: StockCompanyHistory) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await apiService.deleteStockCompanyHistory(stockId, id);
      if (response.success) {
        message.success('Xóa sự kiện lịch sử thành công');
        fetchData();
      } else {
        throw new Error(response.message || 'Failed to delete company history');
      }
    } catch (error) {
      console.error('Error deleting company history:', error);
      message.error('Lỗi xóa sự kiện lịch sử');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      let response;
      if (editingItem) {
        response = await apiService.updateStockCompanyHistory(stockId, editingItem.id, values);
        if (response.success) {
          message.success('Cập nhật sự kiện lịch sử thành công');
        } else {
          throw new Error(response.message || 'Failed to update company history');
        }
      } else {
        response = await apiService.createStockCompanyHistory(stockId, values);
        if (response.success) {
          message.success('Thêm sự kiện lịch sử thành công');
        } else {
          throw new Error(response.message || 'Failed to create company history');
        }
      }
      
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error saving company history:', error);
      message.error('Lỗi lưu sự kiện lịch sử');
    }
  };


  const getEventTypeColor = (eventType: string) => {
    const colors = {
      'milestone': 'green',
      'achievement': 'blue',
      'expansion': 'purple',
      'crisis': 'red',
      'merger': 'orange',
      'acquisition': 'cyan',
      'ipo': 'green',
      'partnership': 'blue',
      'award': 'orange',
      'scandal': 'red'
    };
    return colors[eventType as keyof typeof colors] || 'default';
  };

  const getEventTypeLabel = (eventType: string) => {
    const labels = {
      'milestone': 'Cột mốc',
      'achievement': 'Thành tựu',
      'expansion': 'Mở rộng',
      'crisis': 'Khủng hoảng',
      'merger': 'Sáp nhập',
      'acquisition': 'Mua lại',
      'ipo': 'IPO',
      'partnership': 'Hợp tác',
      'award': 'Giải thưởng',
      'scandal': 'Bê bối'
    };
    return labels[eventType as keyof typeof labels] || eventType;
  };

  const columns = [
    {
      title: 'Năm',
      dataIndex: 'year',
      key: 'year',
      align: 'center' as const,
      width: 80,
      render: (value: number) => (
        <span style={{ fontWeight: '600', color: '#1e40af' }}>{value}</span>
      )
    },
    {
      title: 'Sự kiện',
      dataIndex: 'eventTitle',
      key: 'eventTitle',
      render: (value: string, record: StockCompanyHistory) => (
        <div>
          <div style={{ fontWeight: '500', marginBottom: '4px' }}>{value}</div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            {record.eventDescription}
          </div>
        </div>
      )
    },
    {
      title: 'Loại sự kiện',
      dataIndex: 'eventType',
      key: 'eventType',
      align: 'center' as const,
      width: 120,
      render: (value: string) => (
        <Tag color={getEventTypeColor(value)}>
          {getEventTypeLabel(value)}
        </Tag>
      )
    },
    {
      title: 'Red Flag',
      dataIndex: 'isRedFlag',
      key: 'isRedFlag',
      align: 'center' as const,
      width: 100,
      render: (value: boolean) => (
        value ? (
          <Tag color="red">Có</Tag>
        ) : (
          <Tag color="green">Không</Tag>
        )
      )
    },
    {
      title: 'Hành động',
      key: 'actions',
      align: 'center' as const,
      width: 120,
      render: (_: any, record: StockCompanyHistory) => (
        <Space>
          <Button
            type="link"
            icon={<Edit size={16} />}
            size="small"
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Xác nhận xóa"
            description="Bạn có chắc chắn muốn xóa sự kiện lịch sử này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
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

  // Sort data by year for timeline view
  const sortedData = [...data].sort((a, b) => b.year - a.year);

  return (
    <div>
      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Input
              placeholder="Tìm kiếm sự kiện..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              prefix={<Search size={16} />}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Loại sự kiện"
              value={filters.eventType}
              onChange={(value) => setFilters(prev => ({ ...prev, eventType: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="milestone">Cột mốc</Select.Option>
              <Select.Option value="achievement">Thành tựu</Select.Option>
              <Select.Option value="expansion">Mở rộng</Select.Option>
              <Select.Option value="crisis">Khủng hoảng</Select.Option>
              <Select.Option value="merger">Sáp nhập</Select.Option>
              <Select.Option value="acquisition">Mua lại</Select.Option>
              <Select.Option value="ipo">IPO</Select.Option>
              <Select.Option value="partnership">Hợp tác</Select.Option>
              <Select.Option value="award">Giải thưởng</Select.Option>
              <Select.Option value="scandal">Bê bối</Select.Option>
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
              <Select.Option value="true">Có Red Flag</Select.Option>
              <Select.Option value="false">Không có Red Flag</Select.Option>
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
                Thêm sự kiện
              </Button>
              <Button
                icon={<Download size={16} />}
                onClick={() => message.info('Chức năng xuất Excel đang được phát triển')}
                style={{ flex: 1 }}
              >
                Xuất Excel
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

      {/* Timeline View */}
      <Card title="Timeline Lịch sử" style={{ marginTop: 16 }}>
        <Timeline
          items={sortedData.map((item) => ({
            color: item.isRedFlag ? 'red' : getEventTypeColor(item.eventType),
            children: (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontWeight: '600', color: '#1e40af' }}>{item.year}</span>
                  <Tag color={getEventTypeColor(item.eventType)}>
                    {getEventTypeLabel(item.eventType)}
                  </Tag>
                  {item.isRedFlag && <Tag color="red">Red Flag</Tag>}
                </div>
                <div style={{ fontWeight: '500', marginBottom: '4px' }}>{item.eventTitle}</div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  {item.eventDescription}
                </div>
                {item.redFlagReason && (
                  <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '4px' }}>
                    {item.redFlagReason}
                  </div>
                )}
              </div>
            )
          }))}
        />
      </Card>

      <Modal
        title={editingItem ? 'Chỉnh sửa sự kiện lịch sử' : 'Thêm sự kiện lịch sử mới'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="year"
                label="Năm"
                rules={[{ required: true, message: 'Vui lòng nhập năm' }]}
              >
                <InputNumber
                  min={1900}
                  max={2030}
                  style={{ width: '100%' }}
                  placeholder="Năm"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="eventType"
                label="Loại sự kiện"
                rules={[{ required: true, message: 'Vui lòng chọn loại sự kiện' }]}
              >
                <Select placeholder="Chọn loại sự kiện">
                  <Select.Option value="milestone">Cột mốc</Select.Option>
                  <Select.Option value="achievement">Thành tựu</Select.Option>
                  <Select.Option value="expansion">Mở rộng</Select.Option>
                  <Select.Option value="crisis">Khủng hoảng</Select.Option>
                  <Select.Option value="merger">Sáp nhập</Select.Option>
                  <Select.Option value="acquisition">Mua lại</Select.Option>
                  <Select.Option value="ipo">IPO</Select.Option>
                  <Select.Option value="partnership">Hợp tác</Select.Option>
                  <Select.Option value="award">Giải thưởng</Select.Option>
                  <Select.Option value="scandal">Bê bối</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="eventTitle"
            label="Event Title"
            rules={[{ required: true, message: 'Please enter event title' }]}
          >
            <Input placeholder="Event title" />
          </Form.Item>

          <Form.Item
            name="eventDescription"
            label="Event Description"
          >
            <Input.TextArea
              rows={4}
              placeholder="Detailed event description"
            />
          </Form.Item>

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

export default CompanyHistoryTab;