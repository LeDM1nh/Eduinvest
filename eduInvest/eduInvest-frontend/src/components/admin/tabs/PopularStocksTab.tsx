import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Select, Button, Space, Tag, List, Avatar, message } from 'antd';
import { TrendingUp, TrendingDown, Download } from 'lucide-react';
import AdminDataTable from '../../AdminDataTable';
import AdminChart from '../../AdminChart';
import AdminMetricCard from '../../AdminMetricCard';
import { usePopularStocksData } from '../../../hooks/useAdminAnalytics';

const { Option } = Select;

interface PopularStocksTabProps {
  className?: string;
}

const PopularStocksTab: React.FC<PopularStocksTabProps> = ({
  className = ''
}) => {
  const [filters, setFilters] = useState({
    period: '30d',
    sortBy: 'trades',
    market: 'all'
  });

  // Use API hook for popular stocks data
  const { data: apiData, loading, error, refetch } = usePopularStocksData(filters);

  // Handle API errors
  useEffect(() => {
    if (error) {
      message.error(`Data loading error: ${error}`);
    }
  }, [error]);

  // Transform API data to match component expectations
  const popularStocksData = apiData?.mostTradedStocks?.map((stock, index) => {
    // Parse totalVolume if it's a string (concatenated values)
    let volumeValue = 0;
    if (typeof stock.totalVolume === 'string') {
      // Split by dots and sum the values
      const volumeParts = stock.totalVolume.split('.');
      volumeValue = volumeParts.reduce((sum, part) => sum + parseFloat(part || '0'), 0);
    } else {
      volumeValue = stock.totalVolume || 0;
    }

    return {
      id: stock.stockId,
      rank: index + 1,
      symbol: stock.symbol,
      name: stock.name,
      price: stock.averagePrice || 0,
      change: (Math.random() - 0.5) * 10000, // Mock data for now
      changePercent: (Math.random() - 0.5) * 10, // Mock data for now
      trades: stock.totalTrades,
      students: stock.uniqueTraders,
      volume: volumeValue.toLocaleString('vi-VN'),
      sector: stock.sector,
      pe: Math.floor(Math.random() * 30) + 10 // Mock data for now
    };
  }) || [
    {
      id: '1',
      symbol: 'VIC',
      name: 'Vingroup',
      price: 45000,
      change: 1250,
      changePercent: 2.85,
      volume: '15.2M',
      trades: 1247,
      students: 89,
      marketCap: '1.2T',
      sector: 'Real Estate',
      pe: 12.5,
      rank: 1,
      trend: 'up'
    },
    {
      id: '2',
      symbol: 'VCB',
      name: 'Vietcombank',
      price: 78500,
      change: -1200,
      changePercent: -1.51,
      volume: '8.7M',
      trades: 892,
      students: 67,
      marketCap: '980B',
      sector: 'Banking',
      pe: 8.2,
      rank: 2,
      trend: 'down'
    },
    {
      id: '3',
      symbol: 'VHM',
      name: 'Vinhomes',
      price: 32500,
      change: 850,
      changePercent: 2.68,
      volume: '12.1M',
      trades: 756,
      students: 54,
      marketCap: '850B',
      sector: 'Real Estate',
      pe: 15.3,
      rank: 3,
      trend: 'up'
    },
    {
      id: '4',
      symbol: 'HPG',
      name: 'Hòa Phát',
      price: 28500,
      change: -450,
      changePercent: -1.55,
      volume: '6.8M',
      trades: 634,
      students: 45,
      marketCap: '720B',
      sector: 'Steel',
      pe: 6.8,
      rank: 4,
      trend: 'down'
    },
    {
      id: '5',
      symbol: 'MSN',
      name: 'Masan Group',
      price: 42500,
      change: 1100,
      changePercent: 2.66,
      volume: '9.3M',
      trades: 521,
      students: 38,
      marketCap: '650B',
      sector: 'Consumer',
      pe: 18.7,
      rank: 5,
      trend: 'up'
    }
  ];

  const tradingVolumeData = {
    labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
    datasets: [
      {
        label: 'VIC',
        data: [1200, 1350, 1100, 1400, 1600, 1200, 800],
        borderColor: '#1e40af',
        backgroundColor: 'rgba(30, 64, 175, 0.1)',
        tension: 0.4
      },
      {
        label: 'VCB',
        data: [800, 950, 750, 1000, 1200, 900, 600],
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.1)',
        tension: 0.4
      },
      {
        label: 'VHM',
        data: [600, 750, 550, 800, 950, 700, 450],
        borderColor: '#dc2626',
        backgroundColor: 'rgba(220, 38, 38, 0.1)',
        tension: 0.4
      }
    ]
  };

  // Chart data from API
  const sectorDistributionData = apiData?.charts?.sectorDistribution || (() => {
    // Generate chart data from sectorAnalysis if available
    if (apiData?.sectorAnalysis && apiData.sectorAnalysis.length > 0) {
      return {
        labels: apiData.sectorAnalysis.map(sector => sector.sector),
        datasets: [{
          data: apiData.sectorAnalysis.map(sector => sector.totalTrades),
          backgroundColor: ['#1e40af', '#059669', '#dc2626', '#f59e0b', '#7c3aed', '#6b7280'],
          borderWidth: 0
        }]
      };
    }
    
    // Fallback data
    return {
      labels: ['Real Estate', 'Banking', 'Steel', 'Consumer', 'Energy', 'Others'],
      datasets: [{
        data: [35, 25, 15, 12, 8, 5],
        backgroundColor: ['#1e40af', '#059669', '#dc2626', '#f59e0b', '#7c3aed', '#6b7280'],
        borderWidth: 0
      }]
    };
  })();


  const columns = [
    {
      key: 'rank',
      dataIndex: 'rank',
      title: 'Rank',
      render: (value: any) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            fontSize: '1.25rem', 
            fontWeight: '700', 
            color: value <= 3 ? '#f59e0b' : '#6b7280' 
          }}>
            #{value}
          </div>
        </div>
      ),
      sortable: true,
      width: 80,
      align: 'center' as const
    },
    {
      key: 'symbol',
      dataIndex: 'symbol',
      title: 'Stock Symbol',
      render: (value: any, record: any) => (
        <div>
          <div style={{ fontWeight: '600', color: '#1e40af', fontSize: '1.1rem' }}>
            {String(value || '')}
          </div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            {String(record.name || '')}
          </div>
        </div>
      ),
      sortable: true,
      width: 150
    },
    {
      key: 'price',
      dataIndex: 'price',
      title: 'Price',
      render: (value: any, record: any) => {
        const priceValue = Number(value || 0);
        const changeValue = Number(record.change || 0);
        const changePercentValue = Number(record.changePercent || 0);
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>
              {priceValue.toLocaleString('vi-VN')} VND
            </div>
            <div style={{ 
              fontSize: '0.875rem',
              color: changeValue > 0 ? '#059669' : '#dc2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px'
            }}>
              {changeValue > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {changeValue > 0 ? '+' : ''}{changeValue.toLocaleString('vi-VN')} ({changePercentValue > 0 ? '+' : ''}{changePercentValue}%)
            </div>
          </div>
        );
      },
      sortable: true,
      width: 150,
      align: 'center' as const
    },
    {
      key: 'trades',
      dataIndex: 'trades',
      title: 'Trades',
      render: (value: any) => (
        <span style={{ fontWeight: '600', color: '#1e40af' }}>{Number(value || 0).toLocaleString('vi-VN')}</span>
      ),
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'students',
      dataIndex: 'students',
      title: 'Students',
      render: (value: any) => (
        <span style={{ fontWeight: '500' }}>{String(value || 0)}</span>
      ),
      sortable: true,
      width: 100,
      align: 'center' as const
    },
    {
      key: 'volume',
      dataIndex: 'volume',
      title: 'Volume',
      render: (value: any) => (
        <span style={{ fontWeight: '500' }}>{String(value || '0')}</span>
      ),
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'sector',
      dataIndex: 'sector',
      title: 'Sector',
      render: (value: any) => (
        <Tag color="blue">{String(value || '')}</Tag>
      ),
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'pe',
      dataIndex: 'pe',
      title: 'P/E',
      render: (value: any) => (
        <span style={{ fontWeight: '500' }}>{String(value || '0')}</span>
      ),
      sortable: true,
      width: 80,
      align: 'center' as const
    }
  ];

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleRefresh = () => {
    refetch();
  };

  const handleExport = () => {
    console.log('Export popular stocks data');
    message.success('Exporting data...');
  };

  const handleViewStock = (record: any) => {
    console.log('View stock details:', record);
  };

  return (
    <div className={`popular-stocks-tab ${className}`}>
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
                Sort By
              </label>
              <Select
                value={filters.sortBy}
                onChange={(value) => handleFilterChange('sortBy', value)}
                style={{ width: '100%' }}
              >
                <Option value="trades">Number of Trades</Option>
                <Option value="students">Number of Students</Option>
                <Option value="volume">Volume</Option>
                <Option value="change">Price Change</Option>
              </Select>
            </div>
          </Col>
          
          <Col span={6}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Exchange
              </label>
              <Select
                value={filters.market}
                onChange={(value) => handleFilterChange('market', value)}
                style={{ width: '100%' }}
              >
                <Option value="all">All</Option>
                <Option value="hose">HOSE</Option>
                <Option value="hnx">HNX</Option>
                <Option value="upcom">UPCOM</Option>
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
                  onClick={handleRefresh}
                  loading={loading}
                  style={{ flex: 1 }}
                >
                  Refresh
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

      {/* Popular Stocks Overview Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <AdminMetricCard
            title="Total Stocks"
            value={apiData?.stockOverview?.totalStocks?.toString() || "0"}
            subtitle={`${apiData?.stockOverview?.tradedStocks || 0} traded`}
            trend="up"
            color="#1e40af"
            loading={loading}
          />
        </Col>
        
        <Col span={6}>
          <AdminMetricCard
            title="Popular Stocks"
            value={apiData?.stockOverview?.popularStocks?.toString() || "0"}
            subtitle={`${apiData?.stockOverview?.trendingStocks || 0} trending`}
            trend="up"
            color="#059669"
            loading={loading}
          />
        </Col>
        
        <Col span={6}>
          <AdminMetricCard
            title="Total Trades"
            value={apiData?.mostTradedStocks?.reduce((sum, stock) => sum + stock.totalTrades, 0)?.toString() || "0"}
            subtitle={`${apiData?.mostTradedStocks?.reduce((sum, stock) => sum + stock.uniqueTraders, 0) || 0} students participating`}
            trend="up"
            color="#dc2626"
            loading={loading}
          />
        </Col>
        
        <Col span={6}>
          <AdminMetricCard
            title="Average Popularity Score"
            value={apiData?.mostTradedStocks?.length ? 
              (apiData.mostTradedStocks.reduce((sum, stock) => sum + stock.popularityScore, 0) / apiData.mostTradedStocks.length).toFixed(2) : "0"}
            subtitle="Popularity rating score"
            trend="up"
            color="#7c3aed"
            loading={loading}
          />
        </Col>
      </Row>

      {/* Charts */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={16}>
          <AdminChart
            type="line"
            data={tradingVolumeData}
            title="Top Stocks Trading Volume"
            subtitle="By day of the week"
            height={350}
            loading={loading}
            showControls={true}
            onRefresh={handleRefresh}
            onExport={handleExport}
          />
        </Col>
        
        <Col span={8}>
          <AdminChart
            type="doughnut"
            data={sectorDistributionData}
            title="Distribution by Sector"
            subtitle="Trading ratio by sector"
            height={350}
            loading={loading}
            showControls={false}
          />
        </Col>
      </Row>

      {/* Trending Stocks and Learning Opportunities */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={12}>
          <Card 
            title="Trending Stocks" 
            style={{ 
              borderRadius: '8px',
              minHeight: '400px',
              height: 'auto'
            }}
          >
            <List
              dataSource={apiData?.trendingStocks || []}
              renderItem={(item, index) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        style={{ 
                          backgroundColor: index === 0 ? '#f59e0b' : index === 1 ? '#6b7280' : index === 2 ? '#cd7f32' : '#1e40af' 
                        }}
                      >
                        {index + 1}
                      </Avatar>
                    }
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '500' }}>{item.symbol} - {item.name}</span>
                        <Tag color="green">+{item.growthRate}%</Tag>
                      </div>
                    }
                    description={
                      <div>
                        <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                          {item.currentTrades} current trades • {item.previousTrades} previous trades
                        </div>
                        <div style={{ color: '#1e40af', fontSize: '0.875rem', marginTop: '4px' }}>
                          {item.reason}
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        
        <Col span={12}>
          <Card 
            title="Learning Opportunities by Sector" 
            style={{ 
              borderRadius: '8px',
              minHeight: '400px',
              height: 'auto'
            }}
          >
            <List
              dataSource={apiData?.sectorAnalysis || []}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '500' }}>{item.sector}</span>
                        <Tag color="blue">{item.averageWinRate.toFixed(2)}% win rate</Tag>
                      </div>
                    }
                    description={
                      <div>
                        <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                          {item.stockCount} stocks • {item.totalTrades} trades • {item.uniqueTraders} students
                        </div>
                        <div style={{ marginTop: '8px' }}>
                          <strong style={{ fontSize: '0.875rem' }}>Learning Opportunities:</strong>
                          <ul style={{ margin: '4px 0 0 20px', padding: 0 }}>
                            {item.learningOpportunities.map((opportunity, oppIndex) => (
                              <li key={oppIndex} style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                {opportunity}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Popular Stocks Table */}
      <Card
        title="Popular Stocks Ranking"
        extra={
          <Space>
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
          data={popularStocksData}
          columns={columns}
          loading={loading}
          pagination={{
            current: 1,
            total: 100,
            pageSize: 10,
            onChange: (page, pageSize) => console.log('Page changed:', page, pageSize)
          }}
          onRowClick={handleViewStock}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default PopularStocksTab;
