import React from 'react';
import { Row, Col, Card, Statistic, Progress, List, Tag, Spin } from 'antd';
import MetricCard from '../../MetricCard';
import ProgressGauge from '../../ProgressGauge';
import { useRankingAnalysis } from '../../../hooks/useApi';

const RankingTab: React.FC = () => {
  const { data: rankingData, loading, error } = useRankingAnalysis();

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
        Unable to load ranking data
      </div>
    );
  }

  // Extract data from API response
  const personalRanking = rankingData?.personalRanking || {};
  const classComparison = rankingData?.classComparison || {};
  const benchmarkComparison = rankingData?.benchmarkComparison || {};
  const peerComparison = rankingData?.peerComparison || {};
  const achievementsData = rankingData?.achievements || {};

  const achievements = achievementsData.badges?.map((badge: any) => ({
    name: badge.name,
    description: badge.description,
    earned: badge.earned,
    date: badge.date
  })) || [];

  const milestones = achievementsData.milestones?.map((milestone: any) => ({
    title: milestone.title,
    description: milestone.description,
    achieved: milestone.achieved,
    target: milestone.target
  })) || [];

  return (
    <div>
      {/* Personal Ranking */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={6}>
          <MetricCard
            title="Overall Ranking"
            value={personalRanking.overallRank ? `${personalRanking.overallRank}/${classComparison.totalStudents || 1}` : "Not Available"}
            subtitle={personalRanking.percentile ? `Top ${personalRanking.percentile}% students` : "Insufficient data"}
            trend="up"
            color={personalRanking.overallRank ? "#4CAF50" : "#666"}
          />
        </Col>
        
        <Col span={6}>
          <MetricCard
            title="Percentile"
            value={personalRanking.percentile ? `${personalRanking.percentile}%` : "Not Available"}
            subtitle={personalRanking.percentile ? `Better than ${personalRanking.percentile}% students` : "Insufficient data"}
            color={personalRanking.percentile ? "#2196F3" : "#666"}
          />
        </Col>
        
        <Col span={6}>
          <MetricCard
            title="Risk Level"
            value={personalRanking.riskLevel || "Aggressive"}
            subtitle="Risk tolerance level"
            color={personalRanking.riskLevel === "Aggressive" ? "#F44336" : personalRanking.riskLevel === "Moderate" ? "#FF9800" : "#4CAF50"}
          />
        </Col>
        
        <Col span={6}>
          <MetricCard
            title="Investment Style"
            value={personalRanking.investmentStyle || "Balanced"}
            subtitle="Investment strategy"
            color="#9C27B0"
          />
        </Col>
      </Row>

      {/* Class Comparison */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={12}>
          <Card title="Class Comparison" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Class Ranking</span>
                <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>
                  {classComparison.ranking || 1}/{classComparison.totalStudents || 1}
                </span>
              </div>
              <Progress 
                percent={classComparison.totalStudents ? ((classComparison.totalStudents - (classComparison.ranking || 1) + 1) / classComparison.totalStudents) * 100 : 100} 
                strokeColor="#4CAF50" 
                showInfo={false}
                style={{ marginBottom: '20px' }}
              />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Total Students</span>
                <span style={{ color: '#666' }}>{classComparison.totalStudents || 1} students</span>
              </div>
            </div>
            
            <div style={{ 
              background: classComparison.outperformance && classComparison.outperformance > 0 ? '#f6ffed' : '#fff2f0', 
              padding: '12px', 
              borderRadius: '8px',
              border: classComparison.outperformance && classComparison.outperformance > 0 ? '1px solid #b7eb8f' : '1px solid #ffccc7'
            }}>
              <div style={{ 
                color: classComparison.outperformance && classComparison.outperformance > 0 ? '#4CAF50' : '#F44336', 
                fontWeight: 'bold', 
                marginBottom: '4px' 
              }}>
                {classComparison.outperformance && classComparison.outperformance > 0 ? 
                  `Outperforming +${classComparison.outperformance} points` : 
                  'Needs improvement'
                }
              </div>
              <div style={{ color: '#666', fontSize: '14px' }}>
                {classComparison.outperformance && classComparison.outperformance > 0 ? 
                  'You are performing better than the class average' :
                  'Need to put in more effort to excel'
                }
              </div>
            </div>
          </Card>
        </Col>
        
        <Col span={12}>
          <Card title="VN-Index Comparison" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Your Performance</span>
                <span style={{ 
                  color: (benchmarkComparison.yourPerformance || 0) >= 0 ? '#4CAF50' : '#F44336', 
                  fontWeight: 'bold' 
                }}>
                  {benchmarkComparison.yourPerformance || -135.28}%
                </span>
              </div>
              <Progress 
                percent={Math.abs(benchmarkComparison.yourPerformance || -135.28)} 
                strokeColor={(benchmarkComparison.yourPerformance || 0) >= 0 ? '#4CAF50' : '#F44336'} 
                showInfo={false}
                style={{ marginBottom: '20px' }}
              />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>VN-Index</span>
                <span style={{ color: '#666' }}>{benchmarkComparison.vnIndex || 8.3}%</span>
              </div>
              <Progress 
                percent={Math.abs(benchmarkComparison.vnIndex || 8.3)} 
                strokeColor="#FF9800" 
                showInfo={false}
              />
            </div>
            
            <div style={{ 
              background: (benchmarkComparison.outperformance || 0) > 0 ? '#f6ffed' : '#fff2f0', 
              padding: '12px', 
              borderRadius: '8px',
              border: (benchmarkComparison.outperformance || 0) > 0 ? '1px solid #b7eb8f' : '1px solid #ffccc7'
            }}>
              <div style={{ 
                color: (benchmarkComparison.outperformance || 0) > 0 ? '#4CAF50' : '#F44336', 
                fontWeight: 'bold', 
                marginBottom: '4px' 
              }}>
                {benchmarkComparison.outperformance && benchmarkComparison.outperformance > 0 ? 
                  `Outperforming +${benchmarkComparison.outperformance.toFixed(2)}%` : 
                  `Underperforming ${Math.abs(benchmarkComparison.outperformance || -143.58).toFixed(2)}%`
                }
              </div>
              <div style={{ color: '#666', fontSize: '14px' }}>
                Risk-adjusted Return: {benchmarkComparison.riskAdjustedReturn || -135.28}%
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Peer Comparison */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={12}>
          <Card title="Similar Investors Comparison" style={{ borderRadius: '12px' }}>
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              minHeight: '300px',
              textAlign: 'center'
            }}>
              <ProgressGauge
                value={peerComparison.similarInvestors?.yourRank || 1}
                max={peerComparison.similarInvestors?.count || 1}
                size={150}
                color="#2196F3"
                label="Ranking"
                showPercentage={false}
              />
              <div style={{ marginTop: '16px' }}>
                <Statistic
                  title="Group Ranking"
                  value={`${peerComparison.similarInvestors?.yourRank || 1}/${peerComparison.similarInvestors?.count || 0}`}
                  valueStyle={{ color: '#2196F3', fontSize: '24px' }}
                />
                <p style={{ color: '#666', margin: '8px 0' }}>
                  {peerComparison.similarInvestors?.count || 0} investors with similar style
                </p>
                <p style={{ color: '#666', margin: '0' }}>
                  Group average score: {peerComparison.similarInvestors?.averageScore || 0} points
                </p>
              </div>
            </div>
          </Card>
        </Col>
        
        <Col span={12}>
          <Card title="Risk Analysis" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Risk Level</span>
                <span style={{ color: '#FF9800', fontWeight: 'bold' }}>Moderate</span>
              </div>
              <Progress 
                percent={60} 
                strokeColor="#FF9800" 
                showInfo={false}
                style={{ marginBottom: '16px' }}
              />
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Diversification</span>
                <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>Good</span>
              </div>
              <Progress 
                percent={75} 
                strokeColor="#4CAF50" 
                showInfo={false}
                style={{ marginBottom: '16px' }}
              />
            </div>
            
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Risk Management</span>
                <span style={{ color: '#2196F3', fontWeight: 'bold' }}>Fair</span>
              </div>
              <Progress 
                percent={65} 
                strokeColor="#2196F3" 
                showInfo={false}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* Achievements & Milestones */}
      <Row gutter={[24, 24]}>
        <Col span={12}>
          <Card title="Achievements" style={{ borderRadius: '12px' }}>
            <List
              dataSource={achievements}
              renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 'bold' }}>{item.name}</span>
                        {item.earned && (
                          <Tag color="green" style={{ fontSize: '10px' }}>
                            {item.date}
                          </Tag>
                        )}
                        {!item.earned && (
                          <Tag color="default" style={{ fontSize: '10px' }}>
                            Not Achieved
                          </Tag>
                        )}
                      </div>
                    }
                    description={item.description}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        
        <Col span={12}>
          <Card title="Important Milestones" style={{ borderRadius: '12px' }}>
            <List
              dataSource={milestones}
              renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 'bold' }}>{item.title}</span>
                        <Tag color={item.achieved ? 'green' : 'blue'} style={{ fontSize: '10px' }}>
                          {item.target}
                        </Tag>
                      </div>
                    }
                    description={item.description}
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

export default RankingTab;
