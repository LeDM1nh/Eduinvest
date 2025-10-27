import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Progress, List, Tag, Timeline, Spin } from 'antd';
import MetricCard from '../../MetricCard';
import RedFlagsIntroModal from '../../RedFlagsIntroModal';
import { useRedFlagsAnalysis } from '../../../hooks/useApi';

const RedFlagsTab: React.FC = () => {
  const { data: redFlagsData, loading, error } = useRedFlagsAnalysis();
  const [showIntroModal, setShowIntroModal] = useState(false);

  // Show intro modal when component mounts
  useEffect(() => {
    // Check if user has seen the intro before (using localStorage)
    const hasSeenIntro = localStorage.getItem('redFlagsIntroSeen');
    if (!hasSeenIntro) {
      setShowIntroModal(true);
    }
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: '#ff4d4f' }}>
        Unable to load Red Flags data
      </div>
    );
  }

  // Extract data from API response
  const summary = redFlagsData?.summary || {};
  const redFlagsByTypeData = redFlagsData?.redFlagsByType || {};
  const learningTimelineData = redFlagsData?.learningTimeline || [];
  const topLessonsData = redFlagsData?.topLessons || [];
  const improvementTrendData = redFlagsData?.improvementTrend || [];

  const redFlagsByType = [
    { type: 'Financial', count: redFlagsByTypeData.financial?.count || 0, percentage: redFlagsByTypeData.financial?.percentage || 0, color: '#F44336' },
    { type: 'News', count: redFlagsByTypeData.news?.count || 0, percentage: redFlagsByTypeData.news?.percentage || 0, color: '#FF9800' },
    { type: 'Analysis', count: redFlagsByTypeData.analyst?.count || 0, percentage: redFlagsByTypeData.analyst?.percentage || 0, color: '#2196F3' },
    { type: 'Leadership', count: redFlagsByTypeData.leadership?.count || 0, percentage: redFlagsByTypeData.leadership?.percentage || 0, color: '#9C27B0' },
    { type: 'Shareholders', count: redFlagsByTypeData.shareholder?.count || 0, percentage: redFlagsByTypeData.shareholder?.percentage || 0, color: '#795548' },
    { type: 'Insider Trading', count: redFlagsByTypeData.insiderTrading?.count || 0, percentage: redFlagsByTypeData.insiderTrading?.percentage || 0, color: '#607D8B' }
  ];

  // Use API data for learning timeline
  const learningTimeline = learningTimelineData.map((item: any) => ({
    date: item.date,
    redFlagType: item.redFlagType,
    title: item.title,
    status: item.status,
    impact: item.impact
  }));

  // Use API data for top lessons
  const topLessons = topLessonsData.map((lesson: any) => ({
    title: lesson.title,
    description: lesson.description,
    category: lesson.category,
    date: lesson.date,
    acknowledged: lesson.acknowledged
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return '#F44336';
      case 'Acknowledged': return '#4CAF50';
      case 'Dismissed': return '#FF9800';
      default: return '#666';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'High': return '#F44336';
      case 'Medium': return '#FF9800';
      case 'Low': return '#4CAF50';
      default: return '#666';
    }
  };

  const handleCloseIntroModal = () => {
    setShowIntroModal(false);
    // Mark as seen in localStorage
    localStorage.setItem('redFlagsIntroSeen', 'true');
  };

  return (
    <div>
      {/* Summary Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={6}>
          <MetricCard
            title="Total Red Flags"
            value={summary.totalRedFlags?.toString() || "18"}
            subtitle={`${summary.acknowledged || 0} acknowledged, ${summary.dismissed || 0} dismissed`}
            color="#F44336"
          />
        </Col>
        
        <Col span={6}>
          <MetricCard
            title="Learning Rate"
            value={`${summary.learningRate || 0}%`}
            subtitle="Needs improvement"
            trend="down"
            color={summary.learningRate > 0 ? "#4CAF50" : "#F44336"}
          />
        </Col>
        
        <Col span={6}>
          <MetricCard
            title="Acknowledged Red Flags"
            value={summary.acknowledged?.toString() || "0"}
            subtitle="Learned from Red Flags"
            color="#2196F3"
          />
        </Col>
        
        <Col span={6}>
          <MetricCard
            title="Dismissed Red Flags"
            value={summary.dismissed?.toString() || "0"}
            subtitle="Need to review"
            color="#FF9800"
          />
        </Col>
      </Row>

      {/* Red Flags by Type */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={12}>
          <Card title="Red Flags by Type" style={{ borderRadius: '12px' }}>
            {redFlagsByType.map((item, index) => (
              <div key={index} style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontWeight: '500' }}>{item.type}</span>
                  <span style={{ color: item.color, fontWeight: 'bold' }}>
                    {item.count} ({item.percentage.toFixed(2)}%)
                  </span>
                </div>
                <Progress 
                  percent={item.percentage} 
                  strokeColor={item.color} 
                  showInfo={false}
                />
              </div>
            ))}
          </Card>
        </Col>
        
        <Col span={12}>
          <Card title="Improvement Trend" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ color: '#2196F3', marginBottom: '8px' }}>Current Month Statistics</h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Red Flags this month</span>
                <span style={{ color: '#F44336', fontWeight: 'bold' }}>
                  {improvementTrendData[0]?.redFlagsCount || 18}
                </span>
              </div>
              <Progress 
                percent={Math.min(100, (improvementTrendData[0]?.redFlagsCount || 18) / 20 * 100)} 
                strokeColor="#F44336" 
                showInfo={false}
                style={{ marginBottom: '16px' }}
              />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Learning Rate</span>
                <span style={{ color: improvementTrendData[0]?.learningRate > 0 ? '#4CAF50' : '#F44336', fontWeight: 'bold' }}>
                  {improvementTrendData[0]?.learningRate || 0}%
                </span>
              </div>
              <Progress 
                percent={improvementTrendData[0]?.learningRate || 0} 
                strokeColor={improvementTrendData[0]?.learningRate > 0 ? '#4CAF50' : '#F44336'} 
                showInfo={false}
              />
            </div>
            
            <div style={{ 
              background: improvementTrendData[0]?.learningRate > 0 ? '#f6ffed' : '#fff2f0', 
              padding: '12px', 
              borderRadius: '8px',
              border: improvementTrendData[0]?.learningRate > 0 ? '1px solid #b7eb8f' : '1px solid #ffccc7'
            }}>
              <div style={{ 
                color: improvementTrendData[0]?.learningRate > 0 ? '#4CAF50' : '#F44336', 
                fontWeight: 'bold', 
                marginBottom: '4px' 
              }}>
                {improvementTrendData[0]?.learningRate > 0 ? 
                  'Actively Learning' : 
                  'Need to Increase Learning'
                }
              </div>
              <div style={{ color: '#666', fontSize: '14px' }}>
                {improvementTrendData[0]?.learningRate > 0 ? 
                  'You are learning from Red Flags effectively' :
                  'Take time to learn from Red Flags'
                }
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Learning Timeline */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={24}>
          <Card title="Red Flags Learning History" style={{ borderRadius: '12px' }}>
            <div style={{ 
              maxHeight: '500px', 
              overflowY: 'auto',
              padding: '8px 0',
              marginTop: '8px'
            }}>
              <Timeline
                items={learningTimeline.slice(0, 10).map((item: any) => ({
                  children: (
                    <div style={{ padding: '8px 0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 'bold' }}>{item.title}</span>
                        <Tag color={getStatusColor(item.status)}>{item.status}</Tag>
                        <Tag color={getImpactColor(item.impact)}>{item.impact}</Tag>
                      </div>
                      <div style={{ color: '#666', fontSize: '14px' }}>
                        {item.redFlagType} • {new Date(item.date).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                  ),
                  color: getStatusColor(item.status)
                }))}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* Top Lessons */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="Most Important Lessons" style={{ borderRadius: '12px' }}>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              <List
                dataSource={topLessons.slice(0, 10)}
                renderItem={(item: any) => (
                  <List.Item>
                    <List.Item.Meta
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 'bold' }}>{item.title}</span>
                          <Tag color={item.acknowledged ? '#4CAF50' : '#FF9800'}>
                            {item.acknowledged ? 'Learned' : 'Not Learned'}
                          </Tag>
                          <Tag color="#2196F3">{item.category}</Tag>
                        </div>
                      }
                      description={
                        <div>
                          <p style={{ margin: '4px 0', color: '#666' }}>{item.description}</p>
                          <p style={{ margin: '4px 0', color: '#999', fontSize: '12px' }}>
                            {new Date(item.date).toLocaleDateString('vi-VN')}
                          </p>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* Red Flags Intro Modal */}
      <RedFlagsIntroModal
        visible={showIntroModal}
        onClose={handleCloseIntroModal}
      />
    </div>
  );
};

export default RedFlagsTab;
