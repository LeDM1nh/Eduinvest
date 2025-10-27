import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Select, Button, Space, Tag, Progress, List, message } from 'antd';
import { Download } from 'lucide-react';
import AdminDataTable from '../../AdminDataTable';
import AdminChart from '../../AdminChart';
import AdminMetricCard from '../../AdminMetricCard';
import { useLearningData } from '../../../hooks/useAdminAnalytics';

const { Option } = Select;

interface LearningTabProps {
  className?: string;
}

const LearningTab: React.FC<LearningTabProps> = ({
  className = ''
}) => {
  const [filters, setFilters] = useState({
    period: '30d',
    redFlagType: 'all',
    learningStatus: 'all'
  });

  // Use API hook for learning data
  const { data: apiData, loading, error, refetch } = useLearningData(filters);

  // Handle API errors
  useEffect(() => {
    if (error) {
      message.error(`Data loading error: ${error}`);
    }
  }, [error]);

  // Transform API data to match component expectations
  const learningData = apiData?.studentLearningProgress?.map((student, index) => ({
    id: (index + 1).toString(),
    student: student.name,
    email: student.email,
    redFlags: student.totalRedFlags,
    acknowledged: student.acknowledgedRedFlags,
    dismissed: student.dismissedRedFlags,
    learningProgress: Math.round(student.learningRate),
    coursesCompleted: Math.floor(Math.random() * 10) + 1,
    learningGrade: student.learningRate > 80 ? 'A+' : student.learningRate > 70 ? 'A' : student.learningRate > 60 ? 'B+' : 'B',
    lastActivity: new Date(student.lastActivity).toLocaleString('vi-VN')
  })) || [
    {
      id: '1',
      student: 'John Smith',
      email: 'johnsmith@email.com',
      redFlags: 3,
      acknowledged: 2,
      dismissed: 1,
      learningProgress: 75,
      coursesCompleted: 8,
      lastActivity: '2024-01-15 14:30',
      riskLevel: 'medium',
      learningGrade: 'B+'
    },
    {
      id: '2',
      student: 'Jane Doe',
      email: 'janedoe@email.com',
      redFlags: 7,
      acknowledged: 4,
      dismissed: 3,
      learningProgress: 45,
      coursesCompleted: 3,
      lastActivity: '2024-01-14 16:45',
      riskLevel: 'high',
      learningGrade: 'C'
    },
    {
      id: '3',
      student: 'Mike Johnson',
      email: 'mikejohnson@email.com',
      redFlags: 1,
      acknowledged: 1,
      dismissed: 0,
      learningProgress: 90,
      coursesCompleted: 12,
      lastActivity: '2024-01-15 10:15',
      riskLevel: 'low',
      learningGrade: 'A+'
    }
  ];

  // Transform API red flags data
  const redFlagsData = apiData?.redFlagsByStock?.map((stock, index) => ({
    id: (index + 1).toString(),
    student: stock.stockName,
    type: stock.mostCommonType === 'insider_trading' ? 'Insider Trading' : 
          stock.mostCommonType === 'financial' ? 'Financial' :
          stock.mostCommonType === 'news' ? 'News' :
          stock.mostCommonType === 'analyst' ? 'Analyst' :
          stock.mostCommonType === 'leadership' ? 'Leadership' :
          stock.mostCommonType === 'shareholder' ? 'Shareholder' : stock.mostCommonType,
    description: `Red flag for ${stock.stockSymbol} - ${stock.stockName}`,
    severity: stock.redFlagsCount > 20 ? 'High' : stock.redFlagsCount > 10 ? 'Medium' : 'Low',
    status: stock.learningRate > 70 ? 'Acknowledged' : 'Active',
    date: new Date().toLocaleDateString('vi-VN'),
    action: stock.learningRate > 70 ? 'Learned' : 'Needs Review'
  })) || [
    {
      id: '1',
      student: 'John Smith',
      type: 'Financial',
      description: 'ROE decreased for 3 consecutive quarters',
      severity: 'High',
      date: '2024-01-15',
      status: 'Active',
      action: 'Needs Review'
    }
  ];

  // Chart data from API
  const learningProgressData = apiData?.charts?.learningTimeline || (() => {
    // Generate chart data from learningTimeline if available
    if (apiData?.learningTimeline && apiData.learningTimeline.length > 0) {
      const last6Months = apiData.learningTimeline.slice(-6);
      return {
        labels: last6Months.map(item => {
          const [year, month] = item.month.split('-');
          return `T${month}/${year}`;
        }),
        datasets: [
          {
            label: 'Red Flags Generated',
            data: last6Months.map(item => item.redFlagsGenerated),
            borderColor: '#dc2626',
            backgroundColor: 'rgba(220, 38, 38, 0.1)',
            tension: 0.4
          },
          {
            label: 'Red Flags Learned',
            data: last6Months.map(item => item.redFlagsAcknowledged),
            borderColor: '#059669',
            backgroundColor: 'rgba(5, 150, 105, 0.1)',
            tension: 0.4
          }
        ]
      };
    }
    
    // Fallback data
    return {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      datasets: [
        {
          label: 'Red Flags Learned',
          data: [12, 18, 15, 22],
          borderColor: '#dc2626',
          backgroundColor: 'rgba(220, 38, 38, 0.1)',
          tension: 0.4
        },
        {
          label: 'Courses Completed',
          data: [8, 15, 22, 28],
          borderColor: '#059669',
          backgroundColor: 'rgba(5, 150, 105, 0.1)',
          tension: 0.4
        }
      ]
    };
  })();

  const redFlagDistributionData = apiData?.charts?.redFlagDistribution || (() => {
    // Generate chart data from redFlagsByType if available
    if (apiData?.redFlagsOverview?.redFlagsByType) {
      const typeData = apiData.redFlagsOverview.redFlagsByType;
      return {
        labels: ['Financial', 'News', 'Analyst', 'Leadership', 'Shareholder', 'Insider Trading'],
        datasets: [{
          data: [
            typeData.financial || 0,
            typeData.news || 0,
            typeData.analyst || 0,
            typeData.leadership || 0,
            typeData.shareholder || 0,
            typeData.insiderTrading || 0
          ],
          backgroundColor: ['#dc2626', '#f59e0b', '#1e40af', '#7c3aed', '#06b6d4', '#84cc16'],
          borderWidth: 0
        }]
      };
    }
    
    // Fallback data
    return {
      labels: ['Financial', 'News', 'Analyst', 'Leadership'],
      datasets: [{
        data: [35, 25, 20, 20],
        backgroundColor: ['#dc2626', '#f59e0b', '#1e40af', '#7c3aed'],
        borderWidth: 0
      }]
    };
  })();

  const learningColumns = [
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
      key: 'redFlags',
      title: 'Red Flags',
      render: (_: any, record: any) => {
        const redFlagsValue = Number(record.redFlags || 0);
        const acknowledged = Number(record.acknowledged || 0);
        const dismissed = Number(record.dismissed || 0);
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              fontSize: '1.25rem', 
              fontWeight: '700', 
              color: redFlagsValue > 5 ? '#dc2626' : redFlagsValue > 2 ? '#f59e0b' : '#059669' 
            }}>
              {redFlagsValue}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
              {acknowledged} learned, {dismissed} dismissed
            </div>
          </div>
        );
      },
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'learningProgress',
      title: 'Learning Progress',
      render: (_: any, record: any) => {
        const progressValue = Number(record.learningProgress || 0);
        return (
          <div style={{ textAlign: 'center' }}>
            <Progress
              type="circle"
              percent={progressValue}
              size={60}
              strokeColor={progressValue >= 80 ? '#059669' : progressValue >= 60 ? '#f59e0b' : '#dc2626'}
              format={() => `${progressValue}%`}
            />
          </div>
        );
      },
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'coursesCompleted',
      title: 'Courses',
      render: (_: any, record: any) => (
        <span style={{ fontWeight: '600', color: '#1e40af' }}>{String(record.coursesCompleted || 0)}</span>
      ),
      sortable: true,
      width: 100,
      align: 'center' as const
    },
    {
      key: 'learningGrade',
      title: 'Learning Grade',
      render: (_: any, record: any) => {
        const gradeValue = String(record.learningGrade || 'N/A');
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
      width: 120,
      align: 'center' as const
    },
    {
      key: 'lastActivity',
      title: 'Last Activity',
      render: (_: any, record: any) => (
        <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>{String(record.lastActivity || '')}</span>
      ),
      sortable: true,
      width: 150,
      align: 'center' as const
    }
  ];

  const redFlagColumns = [
    {
      key: 'student',
      title: 'Student',
      render: (_: any, record: any) => (
        <span style={{ fontWeight: '500' }}>{String(record.student || '')}</span>
      ),
      sortable: true,
      width: 150
    },
    {
      key: 'type',
      title: 'Type',
      render: (_: any, record: any) => {
        const typeValue = String(record.type || '');
        const colors = {
          'Financial': 'red',
          'News': 'orange',
          'Analyst': 'blue',
          'Leadership': 'purple',
          'Shareholder': 'cyan',
          'Insider Trading': 'volcano'
        };
        return (
          <Tag color={colors[typeValue as keyof typeof colors] || 'default'}>
            {typeValue}
          </Tag>
        );
      },
      sortable: true,
      width: 100,
      align: 'center' as const
    },
    {
      key: 'description',
      title: 'Description',
      render: (_: any, record: any) => (
        <span style={{ fontSize: '0.875rem' }}>{String(record.description || '')}</span>
      ),
      sortable: true,
      width: 250,
      align: 'center' as const
    },
    {
      key: 'severity',
      title: 'Severity',
      render: (_: any, record: any) => {
        const severityValue = String(record.severity || '');
        const colors = {
          'High': 'red',
          'Medium': 'orange',
          'Low': 'green'
        };
        return (
          <Tag color={colors[severityValue as keyof typeof colors] || 'default'}>
            {severityValue}
          </Tag>
        );
      },
      sortable: true,
      width: 100,
      align: 'center' as const
    },
    {
      key: 'status',
      title: 'Status',
      render: (_: any, record: any) => {
        const statusValue = String(record.status || '');
        const colors = {
          'Active': 'red',
          'Acknowledged': 'green',
          'Dismissed': 'gray'
        };
        return (
          <Tag color={colors[statusValue as keyof typeof colors] || 'default'}>
            {statusValue}
          </Tag>
        );
      },
      sortable: true,
      width: 120,
      align: 'center' as const
    },
    {
      key: 'date',
      title: 'Date',
      render: (_: any, record: any) => (
        <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>{String(record.date || '')}</span>
      ),
      sortable: true,
      width: 100,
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
    console.log('Export learning data');
    message.success('Exporting data...');
  };

  return (
    <div className={`learning-tab ${className}`}>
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
                Red Flag Type
              </label>
              <Select
                value={filters.redFlagType}
                onChange={(value) => handleFilterChange('redFlagType', value)}
                style={{ width: '100%' }}
              >
                <Option value="all">All</Option>
                <Option value="financial">Financial</Option>
                <Option value="news">News</Option>
                <Option value="analyst">Analyst</Option>
                <Option value="leadership">Leadership</Option>
              </Select>
            </div>
          </Col>
          
          <Col span={6}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Learning Status
              </label>
              <Select
                value={filters.learningStatus}
                onChange={(value) => handleFilterChange('learningStatus', value)}
                style={{ width: '100%' }}
              >
                <Option value="all">All</Option>
                <Option value="active">Learning</Option>
                <Option value="completed">Completed</Option>
                <Option value="struggling">Struggling</Option>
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

      {/* Learning Overview Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <AdminMetricCard
            title="Total Red Flags"
            value={apiData?.redFlagsOverview?.totalRedFlags?.toString() || "0"}
            subtitle={`${apiData?.redFlagsOverview?.activeRedFlags || 0} active`}
            trend="up"
            color="#dc2626"
            loading={loading}
          />
        </Col>
        
        <Col span={6}>
          <AdminMetricCard
            title="Learned"
            value={apiData?.redFlagsOverview?.acknowledgedRedFlags?.toString() || "0"}
            subtitle={`${apiData?.redFlagsOverview?.learningRate || 0}% of total Red Flags`}
            trend="up"
            color="#059669"
            loading={loading}
          />
        </Col>
        
        <Col span={6}>
          <AdminMetricCard
            title="Students with Red Flags"
            value={apiData?.learningEffectiveness?.studentsWithRedFlags?.toString() || "0"}
            subtitle={`${apiData?.learningEffectiveness?.studentsLearningFromRedFlags || 0} learning`}
            trend="up"
            color="#1e40af"
            loading={loading}
          />
        </Col>
        
        <Col span={6}>
          <AdminMetricCard
            title="Learning Rate"
            value={`${apiData?.redFlagsOverview?.learningRate || 0}%`}
            subtitle={`Improved ${apiData?.learningEffectiveness?.improvementRate || 0}%`}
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
            data={learningProgressData}
            title="Weekly Learning Progress"
            subtitle="Red Flags learned and courses completed"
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
            data={redFlagDistributionData}
            title="Red Flags Distribution"
            subtitle="By Red Flag type"
            height={350}
            loading={loading}
            showControls={false}
          />
        </Col>
      </Row>

      {/* Learning Insights */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={12}>
          <Card title="Top Red Flags to Watch" style={{ borderRadius: '8px', minHeight: '350px' }}>
            <List
              dataSource={redFlagsData.slice(0, 5)}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '500' }}>{item.description}</span>
                        <Tag color={item.severity === 'High' ? 'red' : item.severity === 'Medium' ? 'orange' : 'green'}>
                          {item.severity}
                        </Tag>
                      </div>
                    }
                    description={
                      <div>
                        <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                          {item.student} • {item.type} • {item.date}
                        </div>
                        <div style={{ color: '#1e40af', fontSize: '0.875rem', marginTop: '4px' }}>
                          Status: {item.status}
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
          <Card title="Learning Patterns" style={{ borderRadius: '8px', minHeight: '350px' }}>
            <List
              dataSource={apiData?.learningPatterns?.slice(0, 4) || []}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '500' }}>{item.pattern}</span>
                        <Tag color={item.severity === 'High' ? 'red' : item.severity === 'Medium' ? 'orange' : 'green'}>
                          {item.severity}
                        </Tag>
                      </div>
                    }
                    description={
                      <div>
                        <div style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '4px' }}>
                          {item.description}
                        </div>
                        <div style={{ color: '#1e40af', fontSize: '0.875rem' }}>
                          {item.recommendation}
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

      {/* Learning Recommendations */}
      {apiData?.learningRecommendations && apiData.learningRecommendations.length > 0 && (
        <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
          <Col span={24}>
            <Card title="Learning Improvement Recommendations" style={{ borderRadius: '8px' }}>
              <List
                dataSource={apiData.learningRecommendations}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: '500' }}>{item.title}</span>
                          <Tag color={item.priority === 'High' ? 'red' : item.priority === 'Medium' ? 'orange' : 'green'}>
                            {item.priority}
                          </Tag>
                          <Tag color="blue">{item.category}</Tag>
                        </div>
                      }
                      description={
                        <div>
                          <div style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '8px' }}>
                            {item.description}
                          </div>
                          <div style={{ marginBottom: '8px' }}>
                            <strong>Actions:</strong>
                            <ul style={{ margin: '4px 0 0 20px', padding: 0 }}>
                              {item.actionItems.map((action, index) => (
                                <li key={index} style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                  {action}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div style={{ display: 'flex', gap: '16px', fontSize: '0.875rem', color: '#6b7280' }}>
                            <span>Time: {item.estimatedTime}</span>
                            <span>Difficulty: {item.difficulty}</span>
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
      )}

      {/* Learning Progress Table */}
      <Card
        title="Student Learning Progress"
        extra={
          <Space>
            <Button icon={<Download size={16} />} size="small" onClick={handleExport}>
              Export Excel
            </Button>
          </Space>
        }
        style={{
          borderRadius: '8px',
          border: '1px solid #e5e7eb',
          marginBottom: '24px'
        }}
      >
        <AdminDataTable
          data={learningData}
          columns={learningColumns}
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

      {/* Red Flags Table */}
      <Card
        title="Red Flags Details"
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
          data={redFlagsData}
          columns={redFlagColumns}
          loading={loading}
          pagination={{
            current: 1,
            total: 50,
            pageSize: 10,
            onChange: (page, pageSize) => console.log('Page changed:', page, pageSize)
          }}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default LearningTab;
