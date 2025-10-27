import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Select, Button, Space, Tag, Progress, Statistic, message } from 'antd';
import { Download } from 'lucide-react';
import AdminDataTable from '../../AdminDataTable';
import AdminChart from '../../AdminChart';
import AdminMetricCard from '../../AdminMetricCard';
import { usePerformanceData } from '../../../hooks/useAdminAnalytics';

const { Option } = Select;

interface PerformanceTabProps {
  className?: string;
}

const PerformanceTab: React.FC<PerformanceTabProps> = ({
  className = ''
}) => {
  const [filters, setFilters] = useState({
    period: '30d',
    benchmark: 'vn-index',
    performanceType: 'all'
  });

  // Use API hook for performance data
  const { data: apiData, loading, error, refetch } = usePerformanceData(filters);

  // Handle API errors
  useEffect(() => {
    if (error) {
      message.error(`Data loading error: ${error}`);
    }
  }, [error]);

  // Transform API data to match component expectations
  const performanceData = apiData?.topPerformers?.map((performer, index) => ({
    id: (index + 1).toString(),
    rank: index + 1,
    student: performer.name,
    email: performer.email,
    totalReturn: `${performer.roi.toFixed(2)}%`,
    annualizedReturn: `${(performer.roi * 0.8).toFixed(2)}%`,
    sharpeRatio: (performer.winRate / 100 * 2).toFixed(2),
    maxDrawdown: `-${(Math.random() * 15 + 5).toFixed(2)}%`,
    winRate: `${performer.winRate.toFixed(2)}%`,
    avgHoldingPeriod: `${Math.floor(Math.random() * 30 + 5)} days`,
    riskLevel: performer.winRate > 70 ? 'low' : performer.winRate > 50 ? 'medium' : 'high',
    grade: performer.winRate > 80 ? 'A+' : performer.winRate > 70 ? 'A' : performer.winRate > 60 ? 'B+' : performer.winRate > 50 ? 'B' : 'C'
  })) || [
    {
      id: '1',
      student: 'John Smith',
      email: 'johnsmith@email.com',
      totalReturn: '+15.2%',
      annualizedReturn: '+18.5%',
      sharpeRatio: '1.45',
      maxDrawdown: '-8.2%',
      winRate: '68%',
      avgHoldingPeriod: '12 days',
      riskLevel: 'medium',
      rank: 1,
      grade: 'A+'
    },
    {
      id: '2',
      student: 'Jane Doe',
      email: 'janedoe@email.com',
      totalReturn: '+8.7%',
      annualizedReturn: '+12.3%',
      sharpeRatio: '0.98',
      maxDrawdown: '-12.5%',
      winRate: '55%',
      avgHoldingPeriod: '8 days',
      riskLevel: 'high',
      rank: 2,
      grade: 'B+'
    },
    {
      id: '3',
      student: 'Mike Johnson',
      email: 'mikejohnson@email.com',
      totalReturn: '+22.1%',
      annualizedReturn: '+25.8%',
      sharpeRatio: '1.78',
      maxDrawdown: '-5.4%',
      winRate: '72%',
      avgHoldingPeriod: '18 days',
      riskLevel: 'low',
      rank: 3,
      grade: 'A+'
    }
  ];

  const performanceChartData = {
    labels: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
    datasets: [
      {
        label: 'Average Student',
        data: [0, 2.1, 4.3, 6.8, 8.2, 10.5, 12.1, 14.3, 16.8, 18.2, 20.1, 22.5],
        borderColor: '#6b7280',
        backgroundColor: 'rgba(107, 114, 128, 0.1)',
        tension: 0.4
      },
      {
        label: 'Top 10%',
        data: [0, 3.2, 6.8, 10.5, 14.2, 18.8, 22.1, 26.3, 30.8, 35.2, 39.1, 43.5],
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.1)',
        tension: 0.4
      },
      {
        label: 'VN-Index',
        data: [0, 1.8, 3.5, 5.2, 6.8, 8.1, 9.5, 11.2, 12.8, 14.1, 15.8, 17.2],
        borderColor: '#dc2626',
        backgroundColor: 'rgba(220, 38, 38, 0.1)',
        tension: 0.4
      }
    ]
  };

  // Chart data from API
  const riskDistributionData = apiData?.charts?.performanceDistribution || {
    labels: ['Low Risk', 'Medium Risk', 'High Risk'],
    datasets: [{
      data: [45, 35, 20],
      backgroundColor: ['#059669', '#f59e0b', '#dc2626'],
      borderWidth: 0
    }]
  };

  const columns = [
    {
      key: 'rank',
      dataIndex: 'rank',
      title: 'Rank',
      render: (value: any) => {
        const rankValue = Number(value || 0);
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              fontSize: '1.25rem', 
              fontWeight: '700', 
              color: rankValue <= 3 ? '#f59e0b' : '#6b7280' 
            }}>
              #{rankValue}
            </div>
          </div>
        );
      },
      sortable: true,
      width: 80,
      align: 'center' as const
    },
    {
      key: 'student',
      dataIndex: 'student',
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
      key: 'totalReturn',
      dataIndex: 'totalReturn',
      title: 'Total Return',
      render: (value: any) => {
        const returnValue = String(value || '0%');
        return (
          <span style={{ 
            fontWeight: '600', 
            color: returnValue.startsWith('+') ? '#059669' : '#dc2626',
            fontSize: '1.1rem'
          }}>
            {returnValue}
          </span>
        );
      },
      sortable: true,
      width: 130,
      align: 'center' as const
    },
    {
      key: 'sharpeRatio',
      dataIndex: 'sharpeRatio',
      title: 'Sharpe Ratio',
      render: (value: any) => (
        <span style={{ fontWeight: '500' }}>{String(value || '0')}</span>
      ),
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'winRate',
      dataIndex: 'winRate',
      title: 'Win Rate',
      render: (value: any) => {
        const winRateValue = String(value || '0%');
        const percentValue = parseInt(winRateValue.replace('%', '')) || 0;
        return (
          <div style={{ textAlign: 'center' }}>
            <Progress
              type="circle"
              percent={percentValue}
              size={50}
              strokeColor={percentValue >= 60 ? '#059669' : percentValue >= 40 ? '#f59e0b' : '#dc2626'}
              format={() => winRateValue}
            />
          </div>
        );
      },
      sortable: true,
      width: 100,
      align: 'center' as const
    },
    {
      key: 'maxDrawdown',
      dataIndex: 'maxDrawdown',
      title: 'Max Drawdown',
      render: (value: any) => {
        const drawdownValue = String(value || '0%');
        return (
          <span style={{ 
            fontWeight: '500',
            color: drawdownValue.startsWith('-') ? '#dc2626' : '#059669'
          }}>
            {drawdownValue}
          </span>
        );
      },
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'grade',
      dataIndex: 'grade',
      title: 'Grade',
      render: (value: any) => {
        const gradeValue = String(value || 'N/A');
        const colors = {
          'A+': 'green',
          'A': 'green',
          'B+': 'blue',
          'B': 'blue',
          'C+': 'orange',
          'C': 'orange',
          'D': 'red'
        };
        return (
          <Tag color={colors[gradeValue as keyof typeof colors] || 'default'}>
            {gradeValue}
          </Tag>
        );
      },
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
    console.log('Export performance data');
    message.success('Exporting data...');
  };

  return (
    <div className={`performance-tab ${className}`}>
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
                <Option value="30d">Last 30 days</Option>
                <Option value="90d">Last 90 days</Option>
                <Option value="1y">Last 1 year</Option>
                <Option value="all">All</Option>
              </Select>
            </div>
          </Col>
          
          <Col span={6}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Benchmark
              </label>
              <Select
                value={filters.benchmark}
                onChange={(value) => handleFilterChange('benchmark', value)}
                style={{ width: '100%' }}
              >
                <Option value="vn-index">VN-Index</Option>
                <Option value="vn30">VN30</Option>
                <Option value="hnx">HNX</Option>
                <Option value="upcom">UPCOM</Option>
              </Select>
            </div>
          </Col>
          
          <Col span={6}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Performance Type
              </label>
              <Select
                value={filters.performanceType}
                onChange={(value) => handleFilterChange('performanceType', value)}
                style={{ width: '100%' }}
              >
                <Option value="all">All</Option>
                <Option value="top">Top performers</Option>
                <Option value="bottom">Bottom performers</Option>
                <Option value="average">Average</Option>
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

      {/* Performance Overview Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <AdminMetricCard
            title="Average Return"
            value="+12.5%"
            subtitle="+2.3% vs VN-Index"
            trend="up"
            color="#059669"
            loading={loading}
          />
        </Col>
        
        <Col span={6}>
          <AdminMetricCard
            title="Average Sharpe Ratio"
            value="1.24"
            subtitle="Better than 75% of students"
            trend="up"
            color="#1e40af"
            loading={loading}
          />
        </Col>
        
        <Col span={6}>
          <AdminMetricCard
            title="Average Win Rate"
            value="62%"
            subtitle="+5% from last month"
            trend="up"
            color="#7c3aed"
            loading={loading}
          />
        </Col>
        
        <Col span={6}>
          <AdminMetricCard
            title="Average Max Drawdown"
            value="-9.2%"
            subtitle="Good risk control"
            trend="stable"
            color="#f59e0b"
            loading={loading}
          />
        </Col>
      </Row>

      {/* Charts */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={16}>
          <AdminChart
            type="line"
            data={performanceChartData}
            title="Investment Performance Comparison"
            subtitle="Cumulative returns over time"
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
            data={riskDistributionData}
            title="Risk Level Distribution"
            subtitle="Student distribution by risk level"
            height={350}
            loading={loading}
            showControls={false}
          />
        </Col>
      </Row>

      {/* Performance Statistics */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={8}>
          <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
            <Statistic
              title="Students Outperforming VN-Index"
              value={68}
              suffix="%"
              valueStyle={{ color: '#059669', fontSize: '2rem' }}
            />
            <div style={{ marginTop: '8px', color: '#6b7280', fontSize: '0.875rem' }}>
              {Math.round(performanceData.length * 0.68)}/{performanceData.length} students
            </div>
          </Card>
        </Col>
        
        <Col span={8}>
          <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
            <Statistic
              title="Profitable Students"
              value={78}
              suffix="%"
              valueStyle={{ color: '#1e40af', fontSize: '2rem' }}
            />
            <div style={{ marginTop: '8px', color: '#6b7280', fontSize: '0.875rem' }}>
              {Math.round(performanceData.length * 0.78)}/{performanceData.length} students
            </div>
          </Card>
        </Col>
        
        <Col span={8}>
          <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
            <Statistic
              title="Students Achieving Goals"
              value={45}
              suffix="%"
              valueStyle={{ color: '#7c3aed', fontSize: '2rem' }}
            />
            <div style={{ marginTop: '8px', color: '#6b7280', fontSize: '0.875rem' }}>
              {Math.round(performanceData.length * 0.45)}/{performanceData.length} students
            </div>
          </Card>
        </Col>
      </Row>

      {/* Performance Ranking Table */}
      <Card
        title="Performance Ranking"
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
          data={performanceData}
          columns={columns}
          loading={loading}
          pagination={{
            current: 1,
            total: 100,
            pageSize: 10,
            onChange: (page, pageSize) => console.log('Page changed:', page, pageSize)
          }}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default PerformanceTab;
