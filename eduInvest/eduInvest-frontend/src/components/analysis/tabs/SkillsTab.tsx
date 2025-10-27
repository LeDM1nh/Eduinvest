import React from 'react';
import { Row, Col, Card, Progress, List, Tag, Spin } from 'antd';
// import MetricCard from '../../MetricCard';
import ProgressGauge from '../../ProgressGauge';
import { useSkillsAnalysis } from '../../../hooks/useApi';

const SkillsTab: React.FC = () => {
  const { data: skillsData, loading, error } = useSkillsAnalysis();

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
        Unable to load skills analysis data
      </div>
    );
  }

  // Extract data from API response
  const skillScoresData = skillsData?.skillScores || {};
  const skillBreakdownData = skillsData?.skillBreakdown || {};
  const skillDevelopmentData = skillsData?.skillDevelopment || {};

  const skillScores = [
    { 
      name: 'Fundamental Analysis', 
      score: skillScoresData.fundamentalAnalysis?.score || 85, 
      color: skillScoresData.fundamentalAnalysis?.score >= 80 ? '#4CAF50' : skillScoresData.fundamentalAnalysis?.score >= 60 ? '#FF9800' : '#F44336', 
      description: skillScoresData.fundamentalAnalysis?.description || 'Excellent',
      improvements: skillScoresData.fundamentalAnalysis?.improvements || ['Check financial indicators carefully before investing', 'Study important financial ratios'] 
    },
    { 
      name: 'Technical Analysis', 
      score: skillScoresData.technicalAnalysis?.score || 30, 
      color: skillScoresData.technicalAnalysis?.score >= 80 ? '#4CAF50' : skillScoresData.technicalAnalysis?.score >= 60 ? '#FF9800' : '#F44336', 
      description: skillScoresData.technicalAnalysis?.description || 'Needs Improvement',
      improvements: skillScoresData.technicalAnalysis?.improvements || ['Increase holding time for technical analysis', 'Learn about basic technical indicators'] 
    },
    { 
      name: 'Risk Management', 
      score: skillScoresData.riskManagement?.score || 70, 
      color: skillScoresData.riskManagement?.score >= 80 ? '#4CAF50' : skillScoresData.riskManagement?.score >= 60 ? '#FF9800' : '#F44336', 
      description: skillScoresData.riskManagement?.description || 'Good',
      improvements: skillScoresData.riskManagement?.improvements || ['Diversify investment portfolio', 'Apply 2% risk rule'] 
    },
    { 
      name: 'News Analysis', 
      score: skillScoresData.newsAnalysis?.score || 83, 
      color: skillScoresData.newsAnalysis?.score >= 80 ? '#4CAF50' : skillScoresData.newsAnalysis?.score >= 60 ? '#FF9800' : '#F44336', 
      description: skillScoresData.newsAnalysis?.description || 'Excellent',
      improvements: skillScoresData.newsAnalysis?.improvements || ['Check source reliability', 'Distinguish real news from rumors', 'Follow long-term news trends'] 
    }
  ];

  const skillBreakdown = [
    {
      category: 'Diversification',
      score: skillBreakdownData.diversification?.score || 53,
      description: `Portfolio concentrated ${skillBreakdownData.diversification?.portfolioConcentration || 47}% in a few stocks`,
      recommendations: skillBreakdownData.diversification?.recommendations || ['Add 2-3 more stocks', 'Balance portfolio']
    },
    {
      category: 'Position Sizing',
      score: skillBreakdownData.positionSizing?.score || 100,
      description: `${skillBreakdownData.positionSizing?.consistency || 100}% consistent in position sizing`,
      recommendations: skillBreakdownData.positionSizing?.recommendations || ['Maintain good position size', 'Optimize further']
    },
    {
      category: 'Holding Period',
      score: skillBreakdownData.holdingPeriod?.score || 30,
      description: `Average ${skillBreakdownData.holdingPeriod?.averageDays || 0} days, too short for value investing`,
      recommendations: skillBreakdownData.holdingPeriod?.recommendations || ['Increase holding period', 'Avoid short-term trading']
    },
    {
      category: 'Trading Frequency',
      score: skillBreakdownData.tradingFrequency?.score || 50,
      description: `${skillBreakdownData.tradingFrequency?.tradesPerMonth || 0} trades/month, need to increase activity`,
      recommendations: skillBreakdownData.tradingFrequency?.recommendations || ['Increase trading activity', 'Find better opportunities']
    }
  ];

  const skillDevelopment = {
    completed: skillDevelopmentData.completed || [
      'Fundamental Analysis',
      'News Analysis'
    ],
    inProgress: skillDevelopmentData.inProgress || [
      'Risk Management'
    ],
    recommended: skillDevelopmentData.recommended || [
      'Technical Analysis'
    ]
  };

  return (
    <div>
      {/* Skill Scores */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        {skillScores.map((skill, index) => (
          <Col span={6} key={index}>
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
                    value={skill.score}
                    max={100}
                    size={120}
                    color={skill.color}
                    showPercentage={false}
                  />
                </div>
                <h4 style={{ margin: '8px 0', color: '#333' }}>{skill.name}</h4>
                <Tag color={skill.color} style={{ fontSize: '12px' }}>
                  {(skill as any).description || (skill.score >= 70 ? 'Good' : skill.score >= 50 ? 'Average' : 'Needs Improvement')}
                </Tag>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Skill Improvements */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={24}>
          <Card title="Skill Improvement Recommendations" style={{ borderRadius: '12px' }}>
            <Row gutter={[16, 16]}>
              {skillScores.map((skill, index) => (
                <Col span={6} key={index}>
                  <Card size="small" style={{ 
                    background: (skill as any).score >= 80 ? '#f6ffed' : (skill as any).score >= 60 ? '#fff7e6' : '#fff2f0',
                    border: (skill as any).score >= 80 ? '1px solid #b7eb8f' : (skill as any).score >= 60 ? '1px solid #ffd591' : '1px solid #ffccc7'
                  }}>
                    <h4 style={{ 
                      margin: '0 0 8px 0', 
                      color: (skill as any).score >= 80 ? '#4CAF50' : (skill as any).score >= 60 ? '#FF9800' : '#F44336',
                      fontSize: '16px',
                      fontWeight: '600'
                    }}>
                      {skill.name}
                    </h4>
                    <div style={{ marginBottom: '8px' }}>
                      <Tag color={(skill as any).score >= 80 ? 'green' : (skill as any).score >= 60 ? 'orange' : 'red'} style={{ fontSize: '12px' }}>
                        {(skill as any).description}
                      </Tag>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                      {(skill as any).improvements.map((improvement: string, i: number) => (
                        <li key={i} style={{ color: '#666', marginBottom: '4px', lineHeight: '1.4' }}>{improvement}</li>
                      ))}
                    </ul>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Skill Breakdown */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={12}>
          <Card title="Detailed Skills Analysis" style={{ borderRadius: '12px' }}>
            {skillBreakdown.map((item, index) => (
              <div key={index} style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontWeight: '500' }}>{item.category}</span>
                  <span style={{ color: item.score >= 70 ? '#4CAF50' : item.score >= 50 ? '#FF9800' : '#F44336', fontWeight: 'bold' }}>
                    {item.score}/100
                  </span>
                </div>
                <Progress 
                  percent={item.score} 
                  strokeColor={item.score >= 70 ? '#4CAF50' : item.score >= 50 ? '#FF9800' : '#F44336'} 
                  showInfo={false}
                  style={{ marginBottom: '8px' }}
                />
                <p style={{ margin: '4px 0', color: '#666', fontSize: '14px' }}>{item.description}</p>
                <div style={{ marginTop: '8px' }}>
                  <h5 style={{ color: '#4CAF50', margin: '0 0 4px 0', fontSize: '14px', fontWeight: '600' }}>Recommendations:</h5>
                  <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                    {item.recommendations.map((rec: string, i: number) => (
                      <li key={i} style={{ color: '#666', marginBottom: '2px', lineHeight: '1.4' }}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </Card>
        </Col>
        
        <Col span={12}>
          <Card title="Skills Development Roadmap" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ color: '#4CAF50', marginBottom: '8px' }}>Completed</h4>
              <List
                size="small"
                dataSource={skillDevelopment.completed}
                renderItem={(item: string) => (
                  <List.Item style={{ padding: '4px 0' }}>
                    <span style={{ fontSize: '14px' }}>{item}</span>
                  </List.Item>
                )}
              />
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ color: '#FF9800', marginBottom: '8px' }}>In Progress</h4>
              <List
                size="small"
                dataSource={skillDevelopment.inProgress}
                renderItem={(item: string) => (
                  <List.Item style={{ padding: '4px 0' }}>
                    <span style={{ fontSize: '14px' }}>{item}</span>
                  </List.Item>
                )}
              />
            </div>
            
            <div>
              <h4 style={{ color: '#2196F3', marginBottom: '8px' }}>Recommended</h4>
              <List
                size="small"
                dataSource={skillDevelopment.recommended}
                renderItem={(item: string) => (
                  <List.Item style={{ padding: '4px 0' }}>
                    <span style={{ fontSize: '14px' }}>{item}</span>
                  </List.Item>
                )}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* Skill Development Plan */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="4-Week Improvement Plan" style={{ borderRadius: '12px' }}>
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <Card size="small" title="Week 1" style={{ background: '#f6ffed', border: '1px solid #b7eb8f' }}>
                  <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Learn P/E, P/B analysis</li>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Practice reading financial reports</li>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Watch 3 videos about ROE, ROA</li>
                  </ul>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" title="Week 2" style={{ background: '#fff7e6', border: '1px solid #ffd591' }}>
                  <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Learn basic chart patterns</li>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Practice with MACD, RSI</li>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Analyze 5 stocks daily</li>
                  </ul>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" title="Week 3" style={{ background: '#e6f7ff', border: '1px solid #91d5ff' }}>
                  <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Learn 2% risk rule</li>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Practice setting stop-loss</li>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Diversify portfolio</li>
                  </ul>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" title="Week 4" style={{ background: '#f9f0ff', border: '1px solid #d3adf7' }}>
                  <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Evaluate news impact</li>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Distinguish real/fake news</li>
                    <li style={{ marginBottom: '4px', lineHeight: '1.4' }}>Summary and evaluation</li>
                  </ul>
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SkillsTab;
