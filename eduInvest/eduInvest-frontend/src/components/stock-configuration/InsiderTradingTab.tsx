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
  DatePicker
} from 'antd';
import { Plus, Edit, Trash2, Search, Download, TrendingUp, TrendingDown } from 'lucide-react';
import { apiService } from '../../services/api';
import type { StockInsiderTrading } from '../../services/api';
import dayjs from 'dayjs';

interface InsiderTradingTabProps {
  stockId: string;
}

const InsiderTradingTab: React.FC<InsiderTradingTabProps> = ({ stockId }) => {
  const [data, setData] = useState<StockInsiderTrading[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<StockInsiderTrading | null>(null);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({
    search: '',
    action: '' as 'buy' | 'sell' | '',
    isRedFlag: '' as boolean | '',
    startDate: '',
    endDate: ''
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
      const response = await apiService.getStockInsiderTrading(stockId, {
        ...filters,
        action: filters.action || undefined,
        isRedFlag: filters.isRedFlag === '' ? undefined : filters.isRedFlag,
        page: pagination.current,
        limit: pagination.pageSize
      });
      
      if (response.success) {
        // API returns data directly as array with pagination at root level
        setData(response.data.data || []);
        setPagination(prev => ({ 
          ...prev, 
          total: response.data.pagination?.total || 0 
        }));
      } else {
        throw new Error(response.message || 'Failed to fetch insider trading data');
      }
    } catch (error) {
      console.error('Error fetching insider trading data:', error);
      message.error('Error loading insider trading data');
      
      // Fallback to mock data
      const mockData: StockInsiderTrading[] = [
        {
          id: '1',
          stockId,
          name: 'John Smith',
          position: 'CEO',
          action: 'buy',
          shares: '10000',
          price: '45000.00',
          tradingDate: '2024-01-15',
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          stockId,
          name: 'Jane Doe',
          position: 'CFO',
          action: 'sell',
          shares: '5000',
          price: '46000.00',
          tradingDate: '2024-01-14',
          isRedFlag: true,
          redFlagReason: 'Sold shares immediately after negative news',
          createdAt: '2024-01-14T10:00:00Z'
        },
        {
          id: '3',
          stockId,
          name: 'Mike Johnson',
          position: 'CTO',
          action: 'buy',
          shares: '2000',
          price: '44000.00',
          tradingDate: '2024-01-13',
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-13T10:00:00Z'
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

  const handleEdit = (record: StockInsiderTrading) => {
    setEditingItem(record);
    form.setFieldsValue({
      ...record,
      tradingDate: record.tradingDate ? dayjs(record.tradingDate) : null
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await apiService.deleteStockInsiderTrading(stockId, id);
      if (response.success) {
        message.success('Insider trading deleted successfully');
        fetchData();
      } else {
        throw new Error(response.message || 'Failed to delete insider trading');
      }
    } catch (error) {
      console.error('Error deleting insider trading:', error);
      message.error('Error deleting insider trading');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const payload = {
        ...values,
        tradingDate: values.tradingDate ? values.tradingDate.format('YYYY-MM-DD') : null
      };

      let response;
      if (editingItem) {
        response = await apiService.updateStockInsiderTrading(stockId, editingItem.id, payload);
        if (response.success) {
          message.success('Insider trading updated successfully');
        } else {
          throw new Error(response.error || 'Failed to update insider trading');
        }
      } else {
        response = await apiService.createStockInsiderTrading(stockId, payload);
        if (response.success) {
          message.success('Insider trading added successfully');
        } else {
          throw new Error(response.error || 'Failed to create insider trading');
        }
      }
      
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error saving insider trading:', error);
      message.error('Error saving insider trading');
    }
  };

  const getActionColor = (action: string) => {
    return action === 'buy' ? 'green' : 'red';
  };

  const getActionLabel = (action: string) => {
    return action === 'buy' ? 'Buy' : 'Sell';
  };

  const getActionIcon = (action: string) => {
    return action === 'buy' ? <TrendingUp size={12} /> : <TrendingDown size={12} />;
  };

  const columns = [
    {
      title: 'Trader',
      dataIndex: 'name',
      key: 'name',
      render: (value: string, record: StockInsiderTrading) => (
        <div>
          <div style={{ fontWeight: '500' }}>{value}</div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            {record.position}
          </div>
        </div>
      )
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      align: 'center' as const,
      render: (value: string) => (
        <Tag 
          color={getActionColor(value)} 
          icon={getActionIcon(value)}
        >
          {getActionLabel(value)}
        </Tag>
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
      title: 'Price (VND)',
      dataIndex: 'price',
      key: 'price',
      align: 'center' as const,
      render: (value: string | number) => (
        <span style={{ fontWeight: '500' }}>
          {parseFloat(String(value)).toLocaleString('vi-VN')}
        </span>
      )
    },
    {
      title: 'Total Value',
      key: 'totalValue',
      align: 'center' as const,
      render: (_: any, record: StockInsiderTrading) => {
        const totalValue = parseFloat(String(record.shares)) * parseFloat(String(record.price));
        return (
          <span style={{ fontWeight: '600', color: '#1e40af' }}>
            {totalValue.toLocaleString('vi-VN')} VND
          </span>
        );
      }
    },
    {
      title: 'Trading Date',
      dataIndex: 'tradingDate',
      key: 'tradingDate',
      align: 'center' as const,
      render: (value: string) => (
        <span style={{ fontSize: '0.875rem' }}>
          {dayjs(value).format('DD/MM/YYYY')}
        </span>
      )
    },
    {
      title: 'Red Flag',
      dataIndex: 'isRedFlag',
      key: 'isRedFlag',
      align: 'center' as const,
      render: (value: boolean, record: StockInsiderTrading) => (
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
      title: 'Hành động',
      key: 'actions',
      align: 'center' as const,
      width: 120,
      render: (_: any, record: StockInsiderTrading) => (
        <Space>
          <Button
            type="link"
            icon={<Edit size={16} />}
            size="small"
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Xác nhận xóa"
            description="Bạn có chắc chắn muốn xóa giao dịch nội bộ này?"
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

  return (
    <div>
      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col span={5}>
            <Input
              placeholder="Tìm kiếm người giao dịch..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              prefix={<Search size={16} />}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Hành động"
              value={filters.action}
              onChange={(value) => setFilters(prev => ({ ...prev, action: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="buy">Mua</Select.Option>
              <Select.Option value="sell">Bán</Select.Option>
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
          <Col span={5}>
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              placeholder={['Từ ngày', 'Đến ngày']}
              onChange={(dates) => {
                setFilters(prev => ({
                  ...prev,
                  startDate: dates?.[0]?.format('YYYY-MM-DD') || '',
                  endDate: dates?.[1]?.format('YYYY-MM-DD') || ''
                }));
              }}
            />
          </Col>
          <Col span={6}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                type="primary"
                icon={<Plus size={16} />}
                onClick={handleAdd}
                style={{ flex: 1 }}
              >
                Thêm giao dịch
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

      <Modal
        title={editingItem ? 'Chỉnh sửa giao dịch nội bộ' : 'Thêm giao dịch nội bộ mới'}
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
                name="name"
                label="Tên người giao dịch"
                rules={[{ required: true, message: 'Vui lòng nhập tên người giao dịch' }]}
              >
                <Input placeholder="Tên người giao dịch" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="position"
                label="Chức vụ"
              >
                <Input placeholder="Chức vụ (tùy chọn)" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="action"
                label="Hành động"
                rules={[{ required: true, message: 'Vui lòng chọn hành động' }]}
              >
                <Select placeholder="Chọn hành động">
                  <Select.Option value="buy">Mua</Select.Option>
                  <Select.Option value="sell">Bán</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="shares"
                label="Số cổ phiếu"
                rules={[{ required: true, message: 'Vui lòng nhập số cổ phiếu' }]}
              >
                <InputNumber
                  min={1}
                  style={{ width: '100%' }}
                  placeholder="Số cổ phiếu"
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="price"
                label="Giá (VND)"
                rules={[{ required: true, message: 'Vui lòng nhập giá' }]}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  placeholder="Giá"
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="tradingDate"
            label="Ngày giao dịch"
            rules={[{ required: true, message: 'Vui lòng chọn ngày giao dịch' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              placeholder="Chọn ngày giao dịch"
            />
          </Form.Item>

          <Form.Item
            name="isRedFlag"
            label="Red Flag"
            valuePropName="checked"
          >
            <Select placeholder="Chọn trạng thái Red Flag">
              <Select.Option value={false}>Không có Red Flag</Select.Option>
              <Select.Option value={true}>Có Red Flag</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="redFlagReason"
            label="Lý do Red Flag"
            dependencies={['isRedFlag']}
          >
            <Input.TextArea
              rows={3}
              placeholder="Mô tả lý do Red Flag (nếu có)"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>
                Hủy
              </Button>
              <Button type="primary" htmlType="submit">
                {editingItem ? 'Cập nhật' : 'Thêm mới'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InsiderTradingTab;