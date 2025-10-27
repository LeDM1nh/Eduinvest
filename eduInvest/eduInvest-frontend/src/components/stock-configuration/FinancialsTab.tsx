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
  Pagination,
  Divider
} from 'antd';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Filter,
  // Removed unused imports
} from 'lucide-react';
import { apiService } from '../../services/api';

const { Option } = Select;

interface FinancialData {
  id: string;
  stockId: string;
  period: string;
  periodType: 'quarterly' | 'yearly';
  revenue: string;
  profit: string;
  eps: string;
  growthPercent: string;
  currentAssets: string;
  longTermAssets: string;
  totalAssets: string;
  shortTermDebt: string;
  longTermDebt: string;
  equity: string;
  operatingCashFlow: string;
  investingCashFlow: string;
  financingCashFlow: string;
  netCashChange: string;
  roe: string;
  roa: string;
  debtEquityRatio: string;
  currentRatio: string;
  isRedFlag: boolean;
  redFlagReason: string | null;
  createdAt: string;
}

interface FinancialsTabProps {
  stockId: string;
}

const FinancialsTab: React.FC<FinancialsTabProps> = ({ stockId }) => {
  const [data, setData] = useState<FinancialData[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<FinancialData | null>(null);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({
    period: '',
    periodType: '' as 'quarterly' | 'yearly' | '',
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
      const response = await apiService.getStockFinancials(stockId, {
        ...filters,
        periodType: filters.periodType || undefined,
        isRedFlag: filters.isRedFlag === '' ? undefined : filters.isRedFlag,
        page: pagination.current,
        limit: pagination.pageSize
      });
      
      console.log('💰 Financials API Response:', response);
      
      if (response.success) {
        // API returns data directly as array with pagination at root level
        console.log('💰 Financials Data:', response.data);
        console.log('💰 Financials Pagination:', response.data.pagination);
        setData(response.data.data || []);
        setPagination(prev => ({ 
          ...prev, 
          total: response.data.pagination?.total || 0 
        }));
      } else {
        throw new Error(response.message || 'Failed to fetch financials data');
      }
    } catch (error) {
      console.error('Error fetching financials data:', error);
      message.error('Lỗi tải dữ liệu báo cáo tài chính');
      
      // Fallback to mock data
      const mockData: FinancialData[] = [
        {
          id: '1',
          stockId,
          period: 'Q4 2023',
          periodType: 'quarterly',
          revenue: '1000000000.00',
          profit: '200000000.00',
          eps: '5000.00',
          growthPercent: '25.50',
          currentAssets: '500000000.00',
          longTermAssets: '800000000.00',
          totalAssets: '1300000000.00',
          shortTermDebt: '100000000.00',
          longTermDebt: '200000000.00',
          equity: '1000000000.00',
          operatingCashFlow: '250000000.00',
          investingCashFlow: '-50000000.00',
          financingCashFlow: '-100000000.00',
          netCashChange: '100000000.00',
          roe: '20.00',
          roa: '15.40',
          debtEquityRatio: '0.30',
          currentRatio: '2.50',
          isRedFlag: false,
          redFlagReason: null,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          stockId,
          period: 'Q3 2023',
          periodType: 'quarterly',
          revenue: '800000000.00',
          profit: '100000000.00',
          eps: '2500.00',
          growthPercent: '-10.20',
          currentAssets: '400000000.00',
          longTermAssets: '700000000.00',
          totalAssets: '1100000000.00',
          shortTermDebt: '150000000.00',
          longTermDebt: '300000000.00',
          equity: '650000000.00',
          operatingCashFlow: '150000000.00',
          investingCashFlow: '-80000000.00',
          financingCashFlow: '-50000000.00',
          netCashChange: '20000000.00',
          roe: '15.40',
          roa: '9.10',
          debtEquityRatio: '0.69',
          currentRatio: '2.67',
          isRedFlag: true,
          redFlagReason: 'Tỷ lệ nợ/vốn chủ sở hữu quá cao',
          createdAt: '2024-01-10T10:00:00Z'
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

  const handleEdit = (record: FinancialData) => {
    setEditingItem(record);
    // Convert string values to numbers for form
    const formValues = {
      ...record,
      revenue: parseFloat(record.revenue),
      profit: parseFloat(record.profit),
      eps: parseFloat(record.eps),
      growthPercent: parseFloat(record.growthPercent),
      currentAssets: parseFloat(record.currentAssets),
      longTermAssets: parseFloat(record.longTermAssets),
      totalAssets: parseFloat(record.totalAssets),
      shortTermDebt: parseFloat(record.shortTermDebt),
      longTermDebt: parseFloat(record.longTermDebt),
      equity: parseFloat(record.equity),
      operatingCashFlow: parseFloat(record.operatingCashFlow),
      investingCashFlow: parseFloat(record.investingCashFlow),
      financingCashFlow: parseFloat(record.financingCashFlow),
      netCashChange: parseFloat(record.netCashChange),
      roe: parseFloat(record.roe),
      roa: parseFloat(record.roa),
      debtEquityRatio: parseFloat(record.debtEquityRatio),
      currentRatio: parseFloat(record.currentRatio)
    };
    form.setFieldsValue(formValues);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await apiService.deleteStockFinancial(stockId, id);
      if (response.success) {
        message.success('Xóa báo cáo tài chính thành công');
        fetchData();
      } else {
        throw new Error(response.message || 'Failed to delete financial report');
      }
    } catch (error) {
      console.error('Error deleting financial report:', error);
      message.error('Lỗi xóa báo cáo tài chính');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      // Convert string values to numbers for API
      const processedValues = {
        ...values,
        revenue: values.revenue?.toString() || '0',
        profit: values.profit?.toString() || '0',
        eps: values.eps?.toString() || '0',
        growthPercent: values.growthPercent?.toString() || '0',
        currentAssets: values.currentAssets?.toString() || '0',
        longTermAssets: values.longTermAssets?.toString() || '0',
        totalAssets: values.totalAssets?.toString() || '0',
        shortTermDebt: values.shortTermDebt?.toString() || '0',
        longTermDebt: values.longTermDebt?.toString() || '0',
        equity: values.equity?.toString() || '0',
        operatingCashFlow: values.operatingCashFlow?.toString() || '0',
        investingCashFlow: values.investingCashFlow?.toString() || '0',
        financingCashFlow: values.financingCashFlow?.toString() || '0',
        netCashChange: values.netCashChange?.toString() || '0',
        roe: values.roe?.toString() || '0',
        roa: values.roa?.toString() || '0',
        debtEquityRatio: values.debtEquityRatio?.toString() || '0',
        currentRatio: values.currentRatio?.toString() || '0'
      };

      let response;
      if (editingItem) {
        response = await apiService.updateStockFinancial(stockId, editingItem.id, processedValues);
        if (response.success) {
          message.success('Cập nhật báo cáo tài chính thành công');
        } else {
          throw new Error(response.message || 'Failed to update financial report');
        }
      } else {
        response = await apiService.createStockFinancial(stockId, processedValues);
        if (response.success) {
          message.success('Tạo báo cáo tài chính thành công');
        } else {
          throw new Error(response.message || 'Failed to create financial report');
        }
      }
      
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error saving financial report:', error);
      message.error('Lỗi lưu báo cáo tài chính');
    }
  };

  const formatCurrency = (value: string | number) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return numValue.toLocaleString('vi-VN') + ' VND';
  };

  const formatPercent = (value: string | number) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return numValue.toFixed(2) + '%';
  };

  const columns = [
    {
      title: 'Kỳ',
      dataIndex: 'period',
      key: 'period',
      width: 120,
      align: 'left' as const,
      render: (period: string, record: FinancialData) => (
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontWeight: 'bold' }}>{period}</div>
          <Tag color={record.periodType === 'quarterly' ? 'blue' : 'green'}>
            {record.periodType === 'quarterly' ? 'Quý' : 'Năm'}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Doanh thu',
      dataIndex: 'revenue',
      key: 'revenue',
      width: 120,
      render: (revenue: string) => (
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 'bold' }}>{formatCurrency(revenue)}</div>
        </div>
      ),
    },
    {
      title: 'Lợi nhuận',
      dataIndex: 'profit',
      key: 'profit',
      width: 120,
      render: (profit: string, record: FinancialData) => (
        <div style={{ textAlign: 'right' }}>
          <div style={{ 
            fontWeight: 'bold',
            color: parseFloat(profit) >= 0 ? '#52c41a' : '#ff4d4f'
          }}>
            {formatCurrency(profit)}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {formatPercent(record.growthPercent)}
          </div>
        </div>
      ),
    },
    {
      title: 'EPS',
      dataIndex: 'eps',
      key: 'eps',
      width: 100,
      render: (eps: string) => (
        <div style={{ textAlign: 'right', fontWeight: 'bold' }}>
          {parseFloat(eps).toLocaleString('vi-VN')}
        </div>
      ),
    },
    {
      title: 'ROE',
      dataIndex: 'roe',
      key: 'roe',
      width: 80,
      render: (roe: string) => (
        <div style={{ textAlign: 'center' }}>
          <Tag color={parseFloat(roe) >= 15 ? 'green' : parseFloat(roe) >= 10 ? 'orange' : 'red'}>
            {formatPercent(roe)}
          </Tag>
        </div>
      ),
    },
    {
      title: 'ROA',
      dataIndex: 'roa',
      key: 'roa',
      width: 80,
      render: (roa: string) => (
        <div style={{ textAlign: 'center' }}>
          <Tag color={parseFloat(roa) >= 10 ? 'green' : parseFloat(roa) >= 5 ? 'orange' : 'red'}>
            {formatPercent(roa)}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Nợ/VCSH',
      dataIndex: 'debtEquityRatio',
      key: 'debtEquityRatio',
      width: 100,
      render: (ratio: string) => (
        <div style={{ textAlign: 'center' }}>
          <Tag color={parseFloat(ratio) <= 0.5 ? 'green' : parseFloat(ratio) <= 1 ? 'orange' : 'red'}>
            {parseFloat(ratio).toFixed(2)}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 150,
      align: 'center' as const,
      render: (_: any, record: FinancialData) => (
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
            title="Sửa"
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
            <Input
              placeholder="Tìm kiếm theo kỳ..."
              value={filters.period}
              onChange={(e) => setFilters(prev => ({ ...prev, period: e.target.value }))}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Loại kỳ"
              value={filters.periodType}
              onChange={(value) => setFilters(prev => ({ ...prev, periodType: value }))}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="quarterly">Quý</Option>
              <Option value="yearly">Năm</Option>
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
          scroll={{ x: 1200 }}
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
              `${range[0]}-${range[1]} của ${total} báo cáo`
            }
          />
        </div>
      </Card>

      {/* Modal */}
      <Modal
        title={editingItem ? 'Edit Financial Report' : 'Add New Financial Report'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={1000}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="period"
                label="Report Period"
                rules={[{ required: true, message: 'Please enter report period!' }]}
              >
                <Input placeholder="E.g: Q4 2023, 2023" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="periodType"
                label="Period Type"
                rules={[{ required: true, message: 'Please select period type!' }]}
              >
                <Select placeholder="Select period type">
                  <Option value="quarterly">Quarterly</Option>
                  <Option value="yearly">Yearly</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="growthPercent"
                label="Growth (%)"
              >
                <InputNumber
                  placeholder="25.5"
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}%`}
                  parser={(value) => value!.replace('%', '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">Revenue & Profit</Divider>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="revenue"
                label="Revenue"
                rules={[{ required: true, message: 'Please enter revenue!' }]}
              >
                <InputNumber
                  placeholder="1000000000"
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="profit"
                label="Profit"
                rules={[{ required: true, message: 'Please enter profit!' }]}
              >
                <InputNumber
                  placeholder="200000000"
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="eps"
                label="EPS"
                rules={[{ required: true, message: 'Please enter EPS!' }]}
              >
                <InputNumber
                  placeholder="5000"
                  min={0}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">Assets & Liabilities</Divider>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="currentAssets"
                label="Current Assets"
                rules={[{ required: true, message: 'Please enter current assets!' }]}
              >
                <InputNumber
                  placeholder="500000000"
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="longTermAssets"
                label="Long-term Assets"
                rules={[{ required: true, message: 'Please enter long-term assets!' }]}
              >
                <InputNumber
                  placeholder="800000000"
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="totalAssets"
                label="Total Assets"
                rules={[{ required: true, message: 'Please enter total assets!' }]}
              >
                <InputNumber
                  placeholder="1300000000"
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="shortTermDebt"
                label="Short-term Debt"
                rules={[{ required: true, message: 'Please enter short-term debt!' }]}
              >
                <InputNumber
                  placeholder="100000000"
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="longTermDebt"
                label="Long-term Debt"
                rules={[{ required: true, message: 'Please enter long-term debt!' }]}
              >
                <InputNumber
                  placeholder="200000000"
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="equity"
                label="Equity"
                rules={[{ required: true, message: 'Please enter equity!' }]}
              >
                <InputNumber
                  placeholder="1000000000"
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">Cash Flow</Divider>
          
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item
                name="operatingCashFlow"
                label="Operating Cash Flow"
                rules={[{ required: true, message: 'Please enter operating cash flow!' }]}
              >
                <InputNumber
                  placeholder="250000000"
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="investingCashFlow"
                label="Investing Cash Flow"
                rules={[{ required: true, message: 'Please enter investing cash flow!' }]}
              >
                <InputNumber
                  placeholder="-50000000"
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="financingCashFlow"
                label="Financing Cash Flow"
                rules={[{ required: true, message: 'Please enter financing cash flow!' }]}
              >
                <InputNumber
                  placeholder="-100000000"
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="netCashChange"
                label="Net Cash Change"
                rules={[{ required: true, message: 'Please enter net cash change!' }]}
              >
                <InputNumber
                  placeholder="100000000"
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">Financial Ratios</Divider>
          
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item
                name="roe"
                label="ROE (%)"
                rules={[{ required: true, message: 'Please enter ROE!' }]}
              >
                <InputNumber
                  placeholder="20.0"
                  min={0}
                  max={100}
                  step={0.1}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}%`}
                  parser={(value) => value!.replace('%', '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="roa"
                label="ROA (%)"
                rules={[{ required: true, message: 'Please enter ROA!' }]}
              >
                <InputNumber
                  placeholder="15.4"
                  min={0}
                  max={100}
                  step={0.1}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}%`}
                  parser={(value) => value!.replace('%', '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="debtEquityRatio"
                label="Debt/Equity"
                rules={[{ required: true, message: 'Please enter debt/equity ratio!' }]}
              >
                <InputNumber
                  placeholder="0.3"
                  min={0}
                  step={0.1}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="currentRatio"
                label="Current Ratio"
                rules={[{ required: true, message: 'Please enter current ratio!' }]}
              >
                <InputNumber
                  placeholder="2.5"
                  min={0}
                  step={0.1}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">Red Flag</Divider>
          
          <Row gutter={16}>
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
            <Input.TextArea rows={2} placeholder="Explain the reason for marking as red flag" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FinancialsTab;
