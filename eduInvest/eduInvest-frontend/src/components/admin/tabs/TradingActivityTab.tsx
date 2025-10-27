import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Select, Button, Space, Tag, Tooltip, message } from 'antd';
import { Search, Filter, Download, Eye } from 'lucide-react';
import AdminDataTable from '../../AdminDataTable';
import AdminChart from '../../AdminChart';
import TradingDetailsModal from '../../TradingDetailsModal';
import { useTradingActivityData } from '../../../hooks/useAdminAnalytics';

// const { RangePicker } = DatePicker;
const { Option } = Select;

interface TradingActivityTabProps {
  className?: string;
}

const TradingActivityTab: React.FC<TradingActivityTabProps> = ({
  className = ''
}) => {
  const [filters, setFilters] = useState({
    period: '30d',
    studentType: 'all',
    tradeType: 'all',
    dateRange: null as any
  });

  // Pagination state
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  // Modal state
  const [tradingDetailsModalVisible, setTradingDetailsModalVisible] = useState(false);
  const [selectedTradingData, setSelectedTradingData] = useState<any>(null);

  // Use API hook for trading activity data
  const { data: apiData, loading, error, refetch } = useTradingActivityData(filters);

  // Handle API errors
  useEffect(() => {
    if (error) {
      message.error(`Data loading error: ${error}`);
    }
  }, [error]);

  // Update pagination when API data changes
  useEffect(() => {
    if (apiData?.topTradingStudents) {
      setPagination(prev => ({
        ...prev,
        total: apiData.topTradingStudents.length
      }));
    }
  }, [apiData]);

  // Calculate pagination for current page
  const startIndex = (pagination.current - 1) * pagination.pageSize;
  const endIndex = startIndex + pagination.pageSize;

  // Transform API data to match component expectations with pagination
  const allTradingData = apiData?.topTradingStudents?.map((student, index) => ({
    id: (index + 1).toString(),
    student: student.name,
    email: student.email,
    trades: student.totalTrades,
    volume: typeof student.totalVolume === 'string' 
      ? parseFloat(student.totalVolume).toLocaleString('vi-VN')
      : student.totalVolume.toLocaleString('vi-VN'),
    profit: student.totalProfit > 0 ? `+${student.totalProfit.toLocaleString('vi-VN')}` : student.totalProfit.toLocaleString('vi-VN'),
    profitPercent: `${student.winRate.toFixed(2)}%`,
    lastTrade: new Date(student.lastTradeDate).toLocaleString('vi-VN'),
    status: 'active',
    riskLevel: student.winRate > 70 ? 'low' : student.winRate > 50 ? 'medium' : 'high'
  })) || [];

  // Apply pagination to data
  const tradingData = allTradingData.slice(startIndex, endIndex);

  // Fallback data for when API is not available
  const fallbackData = [
    {
      id: '1',
      student: 'John Smith',
      email: 'johnsmith@email.com',
      trades: 45,
      volume: '125,000,000',
      profit: '+2,450,000',
      profitPercent: '+12.5%',
      lastTrade: '2024-01-15 14:30',
      status: 'active',
      riskLevel: 'medium'
    },
    {
      id: '2',
      student: 'Jane Doe',
      email: 'janedoe@email.com',
      trades: 32,
      volume: '89,500,000',
      profit: '-1,200,000',
      profitPercent: '-8.2%',
      lastTrade: '2024-01-14 16:45',
      status: 'active',
      riskLevel: 'high'
    },
    {
      id: '3',
      student: 'Mike Johnson',
      email: 'mikejohnson@email.com',
      trades: 67,
      volume: '234,000,000',
      profit: '+5,670,000',
      profitPercent: '+18.3%',
      lastTrade: '2024-01-15 10:15',
      status: 'active',
      riskLevel: 'low'
    }
  ];

  // Use fallback data if no API data
  const finalTradingData = tradingData.length > 0 ? tradingData : fallbackData;
  const finalTotal = allTradingData.length > 0 ? allTradingData.length : fallbackData.length;

  // Chart data from API - use volumeByPeriod for weekly trend
  const chartData = apiData?.charts?.weeklyTrend || (() => {
    // Generate chart data from volumeByPeriod if available
    if (apiData?.volumeByPeriod && apiData.volumeByPeriod.length > 0) {
      const last7Days = apiData.volumeByPeriod.slice(-7);
      return {
        labels: last7Days.map(item => {
          const date = new Date(item.date);
          return date.toLocaleDateString('vi-VN', { weekday: 'short' });
        }),
        datasets: [
          {
            label: 'Trading Volume',
            data: last7Days.map(item => 
              typeof item.volume === 'string' ? parseFloat(item.volume) : item.volume
            ),
            borderColor: '#059669',
            backgroundColor: 'rgba(5, 150, 105, 0.1)',
            tension: 0.4
          },
          {
            label: 'Number of Trades',
            data: last7Days.map(item => item.trades),
            borderColor: '#dc2626',
            backgroundColor: 'rgba(220, 38, 38, 0.1)',
            tension: 0.4
          }
        ]
      };
    }
    
    // Fallback data
    return {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: 'Buy Trades',
          data: [12, 19, 3, 5, 2, 3, 7],
          borderColor: '#059669',
          backgroundColor: 'rgba(5, 150, 105, 0.1)',
          tension: 0.4
        },
        {
          label: 'Sell Trades',
          data: [8, 15, 2, 8, 4, 1, 5],
          borderColor: '#dc2626',
          backgroundColor: 'rgba(220, 38, 38, 0.1)',
          tension: 0.4
        }
      ]
    };
  })();

  const columns = [
    {
      key: 'student',
      title: 'Student',
      render: (_: any, record: any) => (
        <div>
          <div style={{ fontWeight: '500', color: '#1f2937' }}>{String(record.student || '')}</div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>{String(record.email || '')}</div>
        </div>
      ),
      sortable: true,
      width: 200
    },
    {
      key: 'trades',
      title: 'Trades',
      render: (_: any, record: any) => (
        <span style={{ fontWeight: '600', color: '#1e40af' }}>{String(record.trades || 0)}</span>
      ),
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'volume',
      title: 'Volume (VND)',
      render: (_: any, record: any) => (
        <span style={{ fontWeight: '500' }}>{String(record.volume || '0')}</span>
      ),
      sortable: true,
      width: 150,
      align: 'center' as const
    },
    {
      key: 'profit',
      title: 'Profit',
      render: (_: any, record: any) => {
        const profit = String(record.profit || '0');
        const profitPercent = String(record.profitPercent || '0%');
        const isPositive = profit.startsWith('+');
        return (
          <div>
            <div style={{ 
              fontWeight: '600', 
              color: isPositive ? '#059669' : '#dc2626' 
            }}>
              {profit}
            </div>
            <div style={{ 
              fontSize: '0.875rem', 
              color: isPositive ? '#059669' : '#dc2626' 
            }}>
              {profitPercent}
            </div>
          </div>
        );
      },
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'lastTrade',
      title: 'Last Trade',
      render: (_: any, record: any) => (
        <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>{String(record.lastTrade || '')}</span>
      ),
      sortable: true,
      width: 150,
      align: 'center' as const
    },
    {
      key: 'riskLevel',
      title: 'Risk Level',
      render: (_: any, record: any) => {
        const riskValue = String(record.riskLevel || 'medium');
        const colors = {
          low: 'green',
          medium: 'orange',
          high: 'red'
        };
        const labels = {
          low: 'Low',
          medium: 'Medium',
          high: 'High'
        };
        return (
          <Tag color={colors[riskValue as keyof typeof colors] || 'orange'}>
            {labels[riskValue as keyof typeof labels] || 'Medium'}
          </Tag>
        );
      },
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_: any, record: any) => (
        <Space>
          <Tooltip title="View Details">
            <Button 
              type="text" 
              icon={<Eye size={16} />} 
              size="small"
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
        </Space>
      ),
      width: 100,
      align: 'center' as const
    }
  ];

  const handleViewDetails = (record: any) => {
    // Transform record to match TradingDetailsModal expected format
    const tradingData = {
      id: record.id,
      student: record.student,
      email: record.email,
      trades: record.trades,
      volume: record.volume,
      profit: record.profit,
      profitPercent: record.profitPercent,
      lastTrade: record.lastTrade,
      riskLevel: record.riskLevel,
      status: record.status || 'active'
    };
    
    setSelectedTradingData(tradingData);
    setTradingDetailsModalVisible(true);
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = () => {
    // Reset to first page when searching
    setPagination(prev => ({ ...prev, current: 1 }));
    refetch();
  };

  const handlePaginationChange = (page: number, pageSize?: number) => {
    setPagination(prev => ({
      ...prev,
      current: page,
      pageSize: pageSize || prev.pageSize
    }));
  };

  const handleExport = () => {
    console.log('Export trading activity data');
    message.success('Exporting data...');
  };

  return (
    <div className={`trading-activity-tab ${className}`}>
      {/* Filters */}
      <Card 
        style={{ 
          marginBottom: '24px',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}
      >
        <Row gutter={[16, 16]} align="middle">
          <Col span={6}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Time Period
              </label>
              <Select
                value={filters.period}
                onChange={(value) => handleFilterChange('period', value)}
                style={{ width: '100%' }}
              >
                <Option value="7d">Last 7 days</Option>
                <Option value="30d">Last 30 days</Option>
                <Option value="90d">Last 90 days</Option>
                <Option value="1y">Last 1 year</Option>
              </Select>
            </div>
          </Col>
          
          <Col span={6}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Student Type
              </label>
              <Select
                value={filters.studentType}
                onChange={(value) => handleFilterChange('studentType', value)}
                style={{ width: '100%' }}
              >
                <Option value="all">All</Option>
                <Option value="active">Active</Option>
                <Option value="inactive">Inactive</Option>
                <Option value="new">New</Option>
              </Select>
            </div>
          </Col>
          
          <Col span={6}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Trade Type
              </label>
              <Select
                value={filters.tradeType}
                onChange={(value) => handleFilterChange('tradeType', value)}
                style={{ width: '100%' }}
              >
                <Option value="all">All</Option>
                <Option value="buy">Buy</Option>
                <Option value="sell">Sell</Option>
              </Select>
            </div>
          </Col>
          
          <Col span={6}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500', color: 'transparent' }}>
                Actions
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Button
                  type="primary"
                  icon={<Search size={16} />}
                  onClick={handleSearch}
                  loading={loading}
                  style={{ flex: 1 }}
                >
                  Search
                </Button>
                <Button
                  icon={<Download size={16} />}
                  onClick={handleExport}
                  style={{ flex: 1 }}
                >
                  Export
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Engagement Metrics Cards */}
      {apiData?.engagementMetrics && (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>
                {apiData.engagementMetrics.highlyEngaged}
              </div>
              <div style={{ color: '#6b7280' }}>Highly Engaged</div>
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>
                {apiData.engagementMetrics.moderatelyEngaged}
              </div>
              <div style={{ color: '#6b7280' }}>Moderately Engaged</div>
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f59e0b' }}>
                {apiData.engagementMetrics.lowEngaged}
              </div>
              <div style={{ color: '#6b7280' }}>Low Engaged</div>
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444' }}>
                {apiData.engagementMetrics.inactive}
              </div>
              <div style={{ color: '#6b7280' }}>Inactive</div>
            </Card>
          </Col>
        </Row>
      )}

      {/* Charts */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={12}>
          <AdminChart
            type="line"
            data={chartData}
            title="Weekly Trading Trend"
            subtitle="Number of buy/sell trades in the last 7 days"
            height={400}
            loading={loading}
            showControls={true}
            onRefresh={handleSearch}
            onExport={handleExport}
          />
        </Col>
        
        <Col span={12}>
          <AdminChart
            type="bar"
            data={apiData?.charts?.monthlyTrend || (() => {
              // Generate chart data from monthlyTrend if available
              if (apiData?.tradingPatterns?.monthlyTrend && apiData.tradingPatterns.monthlyTrend.length > 0) {
                const last6Months = apiData.tradingPatterns.monthlyTrend.slice(-6);
                return {
                  labels: last6Months.map(item => {
                    const [year, month] = item.month.split('-');
                    return `T${month}/${year}`;
                  }),
                  datasets: [
                    {
                      label: 'Total Trades',
                      data: last6Months.map(item => item.totalTrades),
                      backgroundColor: '#1e40af',
                      borderColor: '#1e40af',
                      borderWidth: 1
                    },
                    {
                      label: 'New Students',
                      data: last6Months.map(item => item.newTraders),
                      backgroundColor: '#10b981',
                      borderColor: '#10b981',
                      borderWidth: 1
                    }
                  ]
                };
              }
              
              // Fallback data
              return {
                labels: ['Jan', 'Feb', 'Mar', 'Apr'],
                datasets: [{
                  label: 'Total Trades',
                  data: [120, 150, 180, 165],
                  backgroundColor: '#1e40af',
                  borderColor: '#1e40af',
                  borderWidth: 1
                }]
              };
            })()}
            title="Monthly Trading"
            subtitle="Total trades in the last 6 months"
            height={400}
            loading={loading}
            showControls={true}
          />
        </Col>
      </Row>

      {/* Data Table */}
      <Card
        title="Trading Activity List"
        extra={
          <Space>
            <Button icon={<Filter size={16} />} size="small">
              Filter
            </Button>
            <Button icon={<Download size={16} />} size="small" onClick={handleExport}>
              Export Excel
            </Button>
          </Space>
        }
        style={{
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}
      >
        <AdminDataTable
          data={finalTradingData}
          columns={columns}
          loading={loading}
          pagination={{
            current: pagination.current,
            total: finalTotal,
            pageSize: pagination.pageSize,
            onChange: handlePaginationChange
          }}
          onRowClick={handleViewDetails}
          size="middle"
        />
      </Card>

      {/* Trading Details Modal */}
      <TradingDetailsModal
        visible={tradingDetailsModalVisible}
        onCancel={() => {
          setTradingDetailsModalVisible(false);
          setSelectedTradingData(null);
        }}
        tradingData={selectedTradingData}
      />
    </div>
  );
};

export default TradingActivityTab;
