import React, { useState } from 'react';
import { Layout, Card, Table, Button, Select, DatePicker, Input, Space, Tag, message, Spin, Row, Col, Statistic } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Filter, Download, RefreshCw } from 'lucide-react';
import { useTradingHistory } from '../hooks/useApi';
import dayjs from 'dayjs';

const { Header, Content } = Layout;
const { RangePicker } = DatePicker;
const { Option } = Select;

interface Transaction {
  id: string;
  stockId: string;
  stockSymbol: string;
  stockName: string;
  transactionType: 'buy' | 'sell';
  quantity: number;
  price: number;
  totalAmount: number;
  tradingFee: number;
  netAmount: number;
  transactionDate: string;
  status: 'completed' | 'pending' | 'failed';
}

const TradingHistory: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    type: undefined as 'buy' | 'sell' | undefined,
    stockSymbol: '',
    dateRange: null as [dayjs.Dayjs, dayjs.Dayjs] | null,
    page: 1,
    limit: 20
  });

  const { 
    data: historyData, 
    loading, 
    error, 
    refetch 
  } = useTradingHistory(filters);

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filter changes
    }));
  };

  const handleDateRangeChange = (dates: any) => {
    setFilters(prev => ({
      ...prev,
      dateRange: dates,
      page: 1
    }));
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setFilters(prev => ({
      ...prev,
      page,
      limit: pageSize
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      type: undefined,
      stockSymbol: '',
      dateRange: null,
      page: 1,
      limit: 20
    });
  };

  const columns = [
    {
      title: 'Trading Date',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      width: 120,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
      sorter: (a: Transaction, b: Transaction) => 
        dayjs(a.transactionDate).unix() - dayjs(b.transactionDate).unix(),
    },
    {
      title: 'Stock Symbol',
      dataIndex: 'stockSymbol',
      key: 'stockSymbol',
      width: 100,
      render: (symbol: string, record: Transaction) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{symbol}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.stockName}</div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'transactionType',
      key: 'transactionType',
      width: 80,
      render: (type: string) => {
        const isBuy = type === 'buy';
        return (
          <Tag color={isBuy ? 'green' : 'red'}>
            {isBuy ? 'Buy' : 'Sell'}
          </Tag>
        );
      },
      filters: [
        { text: 'Buy', value: 'buy' },
        { text: 'Sell', value: 'sell' },
      ],
      onFilter: (value: any, record: Transaction) => record.transactionType === value,
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      render: (quantity: number) => quantity.toLocaleString(),
      sorter: (a: Transaction, b: Transaction) => a.quantity - b.quantity,
    },
    {
      title: 'Price (VND)',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      render: (price: number) => price.toLocaleString('vi-VN'),
      sorter: (a: Transaction, b: Transaction) => a.price - b.price,
    },
    {
      title: 'Total Amount (VND)',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 140,
      render: (amount: number) => amount.toLocaleString('vi-VN'),
      sorter: (a: Transaction, b: Transaction) => a.totalAmount - b.totalAmount,
    },
    {
      title: 'Trading Fee (VND)',
      dataIndex: 'tradingFee',
      key: 'tradingFee',
      width: 140,
      render: (fee: number) => fee.toLocaleString('vi-VN'),
      sorter: (a: Transaction, b: Transaction) => a.tradingFee - b.tradingFee,
    },
    {
      title: 'Net Amount (VND)',
      dataIndex: 'netAmount',
      key: 'netAmount',
      width: 140,
      render: (amount: number, record: Transaction) => {
        const isBuy = record.transactionType === 'buy';
        return (
          <span style={{ 
            color: isBuy ? '#cf1322' : '#3f8600',
            fontWeight: 'bold'
          }}>
            {isBuy ? '-' : '+'}{amount.toLocaleString('vi-VN')}
          </span>
        );
      },
      sorter: (a: Transaction, b: Transaction) => a.netAmount - b.netAmount,
    },
  ];

  // Calculate statistics
  const totalTransactions = historyData?.pagination?.total || 0;
  const buyTransactions = historyData?.data?.filter((t: any) => t.transactionType === 'buy').length || 0;
  const sellTransactions = historyData?.data?.filter((t: any) => t.transactionType === 'sell').length || 0;
  const totalVolume = historyData?.data?.reduce((sum: number, t: any) => sum + t.quantity, 0) || 0;

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Header style={{ 
        padding: '0 24px', 
        background: '#38576b', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Button 
            type="text" 
            icon={<ArrowLeft size={20} />}
            onClick={() => navigate(-1)}
            style={{ color: '#fff' }}
          >
            Back
          </Button>
          <h2 style={{ 
            margin: 0, 
            color: '#fff',
            fontSize: '20px',
            fontWeight: '600'
          }}>
            Trading History
          </h2>
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        {/* Statistics Cards */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card style={{ textAlign: 'center' }}>
              <Statistic
                title="Total Transactions"
                value={totalTransactions}
                valueStyle={{ color: '#38576b' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card style={{ textAlign: 'center' }}>
              <Statistic
                title="Buy Transactions"
                value={buyTransactions}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card style={{ textAlign: 'center' }}>
              <Statistic
                title="Sell Transactions"
                value={sellTransactions}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card style={{ textAlign: 'center' }}>
              <Statistic
                title="Total Volume"
                value={totalVolume}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters */}
        <Card style={{ marginBottom: 24 }}>
          <Row gutter={[16, 16]} align="middle" justify="end" style={{ minHeight: '80px' }}>
            <Col flex="none">
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: '500' }}>
                  Transaction Type
                </label>
                <Select
                  placeholder="All"
                  value={filters.type}
                  onChange={(value) => handleFilterChange('type', value)}
                  style={{ width: '280px' }}
                  allowClear
                >
                  <Option value="buy">Buy</Option>
                  <Option value="sell">Sell</Option>
                </Select>
              </div>
            </Col>
            <Col flex="none">
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: '500' }}>
                  Stock Symbol
                </label>
                <Input
                  placeholder="VD: GAS, VIC"
                  value={filters.stockSymbol}
                  onChange={(e) => handleFilterChange('stockSymbol', e.target.value)}
                  style={{ width: '240px' }}
                />
              </div>
            </Col>
            <Col flex="none">
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                <label style={{ display: 'block', marginBottom: 4, fontWeight: '500' }}>
                  Time Period
                </label>
                <RangePicker
                  value={filters.dateRange}
                  onChange={handleDateRangeChange}
                  style={{ width: '480px' }}
                  format="DD/MM/YYYY"
                />
              </div>
            </Col>
            <Col flex="none">
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                <div style={{ height: '22px' }}></div> {/* Spacer để align với input fields */}
                <Space>
                  <Button 
                    icon={<Filter size={16} />}
                    onClick={refetch}
                    type="primary"
                  >
                    Filter
                  </Button>
                  <Button 
                    icon={<RefreshCw size={16} />}
                    onClick={handleResetFilters}
                  >
                    Reset
                  </Button>
                </Space>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Table */}
        <Card>
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, color: '#38576b' }}>
              Transaction List
              {historyData?.pagination && (
                <span style={{ 
                  fontSize: '14px', 
                  fontWeight: 'normal', 
                  color: '#666',
                  marginLeft: 8
                }}>
                  ({historyData.pagination.total} transactions)
                </span>
              )}
            </h3>
            <Button 
              type="primary"
              icon={<Download size={16} />}
              onClick={() => message.info('Export feature is under development')}
            >
              Export Excel
            </Button>
          </div>

          <Spin spinning={loading}>
            <Table
              columns={columns}
              dataSource={(historyData?.data || []) as any}
              rowKey="id"
              pagination={{
                current: historyData?.pagination?.page || 1,
                pageSize: historyData?.pagination?.limit || 20,
                total: historyData?.pagination?.total || 0,
                showSizeChanger: false,
                showQuickJumper: true,
                showTotal: (total, range) => 
                  `${range[0]}-${range[1]} of ${total} transactions`,
                onChange: handlePageChange,
              }}
              scroll={{ x: 1200 }}
              size="small"
            />
          </Spin>

          {error && (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px',
              color: '#cf1322'
            }}>
              <p>Unable to load trading history data</p>
              <Button onClick={refetch}>Try Again</Button>
            </div>
          )}

          {!loading && (!historyData?.data || historyData.data.length === 0) && (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px',
              color: '#666'
            }}>
              <p>No transactions yet</p>
            </div>
          )}
        </Card>
      </Content>
    </Layout>
  );
};

export default TradingHistory;