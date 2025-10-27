import React from 'react';
import { Row, Col, Card, List, Tag, Spin } from 'antd';
// import MetricCard from '../../MetricCard';
import ProgressGauge from '../../ProgressGauge';
import { usePsychologyAnalysis } from '../../../hooks/useApi';

const PsychologyTab: React.FC = () => {
  const { data: psychologyData, loading, error } = usePsychologyAnalysis();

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
        Unable to load psychology analysis data
      </div>
    );
  }

  // Extract data from API response
  const emotionalTradingScore = psychologyData?.emotionalTradingScore || 0;
  const fearGreedIndex = psychologyData?.fearGreedIndex || 0;
  const stressLevel = psychologyData?.stressLevel || 0;
  const confidenceLevel = psychologyData?.confidenceLevel || 0;
  const patienceScore = psychologyData?.patienceScore || 0;
  const fomoScore = psychologyData?.fomoScore || 0;
  const panicSellingFrequency = psychologyData?.panicSellingFrequency || 0;
  const recoveryTime = psychologyData?.recoveryTime || 0;
  const riskAppetiteChanges = psychologyData?.riskAppetiteChanges || {};
  const behavioralPatternsData = psychologyData?.behavioralPatterns || [];
  const psychologicalProfile = psychologyData?.psychologicalProfile || {};
  const emotionalJourney = psychologyData?.emotionalJourney || [];
  const insights = psychologyData?.insights || {};
  const scores = psychologyData?.scores || {};

  const emotionalMetrics = [
    { 
      title: 'Emotional Trading Score', 
      value: emotionalTradingScore, 
      max: 100, 
      color: emotionalTradingScore > 70 ? '#F44336' : emotionalTradingScore > 40 ? '#FF9800' : '#4CAF50', 
      level: emotionalTradingScore > 70 ? 'High' : emotionalTradingScore > 40 ? 'Medium' : 'Low' 
    },
    { 
      title: 'Fear-Greed Index', 
      value: fearGreedIndex, 
      max: 100, 
      color: fearGreedIndex > 80 ? '#F44336' : fearGreedIndex > 60 ? '#FF9800' : '#4CAF50', 
      level: fearGreedIndex > 80 ? 'Greed' : fearGreedIndex > 60 ? 'Balanced' : 'Fear' 
    },
    { 
      title: 'Stress Level', 
      value: stressLevel, 
      max: 100, 
      color: stressLevel > 70 ? '#F44336' : stressLevel > 40 ? '#FF9800' : '#4CAF50', 
      level: stressLevel > 70 ? 'High' : stressLevel > 40 ? 'Medium' : 'Low' 
    },
    { 
      title: 'Confidence Level', 
      value: confidenceLevel, 
      max: 100, 
      color: confidenceLevel > 70 ? '#4CAF50' : confidenceLevel > 40 ? '#FF9800' : '#F44336', 
      level: confidenceLevel > 70 ? 'High' : confidenceLevel > 40 ? 'Medium' : 'Low' 
    },
    { 
      title: 'Patience Score', 
      value: patienceScore, 
      max: 100, 
      color: patienceScore > 70 ? '#4CAF50' : patienceScore > 40 ? '#FF9800' : '#F44336', 
      level: patienceScore > 70 ? 'High' : patienceScore > 40 ? 'Medium' : 'Low' 
    },
    { 
      title: 'FOMO Score', 
      value: fomoScore, 
      max: 100, 
      color: fomoScore > 70 ? '#F44336' : fomoScore > 40 ? '#FF9800' : '#4CAF50', 
      level: fomoScore > 70 ? 'High' : fomoScore > 40 ? 'Medium' : 'Low' 
    }
  ];

  // Use API data for behavioral patterns
  const behavioralPatterns = behavioralPatternsData.map((pattern: any) => ({
    pattern: pattern.pattern,
    description: pattern.description,
    recommendation: pattern.recommendation,
    severity: 'Medium' // Default severity since not provided in API
  }));

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return '#F44336';
      case 'Medium': return '#FF9800';
      case 'Low': return '#4CAF50';
      default: return '#666';
    }
  };

  return (
    <div>
      {/* Emotional Metrics */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        {emotionalMetrics.map((metric, index) => (
          <Col span={8} key={index}>
            <Card style={{ borderRadius: '12px' }}>
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center',
                minHeight: '200px',
                textAlign: 'center'
              }}>
                <div style={{ marginBottom: '16px' }}>
                  <ProgressGauge
                    value={metric.value}
                    max={metric.max}
                    size={120}
                    color={metric.color}
                    showPercentage={false}
                  />
                </div>
                <h4 style={{ margin: '8px 0', color: '#333' }}>{metric.title}</h4>
                <Tag color={metric.color} style={{ fontSize: '12px' }}>
                  {metric.level}
                </Tag>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Psychological Profile */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={12}>
          <Card title="Psychological Profile" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ color: '#2196F3', marginBottom: '8px' }}>
                {psychologicalProfile.type || 'Balanced Investor'}
              </h3>
              <p style={{ color: '#666', marginBottom: '16px' }}>
                {insights.summary || 'You are a balanced investor with average confidence but need to improve emotional control.'}
              </p>
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ color: '#4CAF50', marginBottom: '8px' }}>Strengths:</h4>
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                {(psychologicalProfile.strengths && psychologicalProfile.strengths.length > 0 ? psychologicalProfile.strengths : ['No outstanding strengths yet']).map((strength: string, index: number) => (
                  <li key={index}>{strength}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 style={{ color: '#F44336', marginBottom: '8px' }}>Areas for Improvement:</h4>
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                {(psychologicalProfile.weaknesses && psychologicalProfile.weaknesses.length > 0 ? psychologicalProfile.weaknesses : ['Lack of confidence', 'Lack of patience']).map((weakness: string, index: number) => (
                  <li key={index}>{weakness}</li>
                ))}
              </ul>
            </div>
          </Card>
        </Col>
        
        <Col span={12}>
          <Card title="Radar Chart - Psychological Skills" style={{ borderRadius: '12px' }}>
            <div style={{ 
              height: '300px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: '#fafafa',
              borderRadius: '8px',
              border: '2px dashed #d9d9d9'
            }}>
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ color: '#666', marginBottom: '8px' }}>
                  Radar Chart
                </h3>
                <p style={{ color: '#999', margin: '0' }}>
                  Will integrate Chart.js Radar
                </p>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Key Findings and Insights */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={12}>
          <Card title="Detailed Analysis" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ color: '#2196F3', marginBottom: '8px' }}>Overview:</h4>
              <p style={{ color: '#666', marginBottom: '16px' }}>
                {insights.summary || 'You are a balanced investor with average confidence but need to improve emotional control.'}
              </p>
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ color: '#4CAF50', marginBottom: '8px' }}>Key Findings:</h4>
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                {(insights.keyFindings && insights.keyFindings.length > 0 ? insights.keyFindings : [
                  'Tendency for emotional trading with score 56/100',
                  'Fear & Greed index at balanced level (70/100)',
                  'Patience level needs improvement (15/100)',
                  'Panic selling frequency at low level (0%)'
                ]).map((finding: string, index: number) => (
                  <li key={index} style={{ marginBottom: '4px' }}>{finding}</li>
                ))}
              </ul>
            </div>
          </Card>
        </Col>
        
        <Col span={12}>
          <Card title="Overall Score" style={{ borderRadius: '12px' }}>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              minHeight: '200px',
              textAlign: 'center'
            }}>
              <div style={{ marginBottom: '16px' }}>
                <ProgressGauge
                  value={scores.overall || 31}
                  max={100}
                  size={120}
                  color={scores.overall > 70 ? '#4CAF50' : scores.overall > 40 ? '#FF9800' : '#F44336'}
                  showPercentage={false}
                />
              </div>
              <h4 style={{ margin: '8px 0', color: '#333' }}>Overall Score</h4>
              <Tag color={scores.overall > 70 ? 'green' : scores.overall > 40 ? 'orange' : 'red'} style={{ fontSize: '12px' }}>
                {scores.overall > 70 ? 'Good' : scores.overall > 40 ? 'Average' : 'Needs Improvement'}
              </Tag>
            </div>
            
            <div style={{ marginTop: '16px' }}>
              <h4 style={{ color: '#2196F3', marginBottom: '8px' }}>Detailed Analysis:</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ textAlign: 'center', padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#2196F3' }}>
                    {(scores.breakdown?.emotional || 44).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Emotion</div>
                </div>
                <div style={{ textAlign: 'center', padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#FF9800' }}>
                    {(scores.breakdown?.behavioral || 25).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Behavior</div>
                </div>
                <div style={{ textAlign: 'center', padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#4CAF50' }}>
                    {(scores.breakdown?.risk || 70).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Risk</div>
                </div>
                <div style={{ textAlign: 'center', padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#9C27B0' }}>
                    {(scores.breakdown?.decision || 35).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Decision</div>
                </div>
              </div>
              
              <div style={{ marginTop: '16px' }}>
                <h4 style={{ color: '#2196F3', marginBottom: '8px' }}>Additional Information:</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div style={{ textAlign: 'center', padding: '8px', background: '#f0f8ff', borderRadius: '4px' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#2196F3' }}>
                      {panicSellingFrequency.toFixed(2)}%
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>Panic Selling Frequency</div>
                  </div>
                  <div style={{ textAlign: 'center', padding: '8px', background: '#f0f8ff', borderRadius: '4px' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#4CAF50' }}>
                      {recoveryTime.toFixed(2)} days
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>Recovery Time</div>
                  </div>
                </div>
                <div style={{ marginTop: '8px', textAlign: 'center', padding: '8px', background: '#fff7e6', borderRadius: '4px' }}>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#FF9800' }}>
                    Risk Appetite: {riskAppetiteChanges.current || 'Moderate'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    Trend: {riskAppetiteChanges.trend || 'Decreasing'}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Emotional Journey */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={24}>
          <Card title="Recent Emotional Journey" style={{ borderRadius: '12px' }}>
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              <List
                dataSource={emotionalJourney.slice(0, 10)} // Show only last 10 entries
                renderItem={(item: any) => (
                  <List.Item>
                    <List.Item.Meta
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 'bold' }}>{item.emotion}</span>
                          <Tag color={item.emotion === 'Excitement' ? 'red' : item.emotion === 'Neutral' ? 'blue' : 'orange'}>
                            {item.emotion}
                          </Tag>
                          <span style={{ fontSize: '12px', color: '#666' }}>
                            {new Date(item.date).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                      }
                      description={
                        <div>
                          <p style={{ margin: '4px 0', color: '#666' }}>
                            <strong>Cause:</strong> {item.trigger}
                          </p>
                          <p style={{ margin: '4px 0', color: '#666' }}>
                            <strong>Impact:</strong> {item.impact}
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

      {/* Behavioral Patterns */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="Trading Behavior Patterns" style={{ borderRadius: '12px' }}>
            <List
              dataSource={behavioralPatterns}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 'bold' }}>{(item as any).pattern}</span>
                        <Tag color={getSeverityColor((item as any).severity)}>
                          {(item as any).severity}
                        </Tag>
                      </div>
                    }
                    description={
                      <div>
                        <p style={{ margin: '4px 0', color: '#666' }}>{(item as any).description}</p>
                        <p style={{ margin: '4px 0', color: '#4CAF50', fontWeight: '500' }}>
                          Recommendation: {(item as any).recommendation}
                        </p>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default PsychologyTab;
