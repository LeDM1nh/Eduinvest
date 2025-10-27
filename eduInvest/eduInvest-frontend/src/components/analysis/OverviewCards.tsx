import React from 'react';
import { Row, Col, Spin } from 'antd';
import MetricCard from '../MetricCard';
import { useRankingAnalysis, usePerformanceAnalysis } from '../../hooks/useApi';

const OverviewCards: React.FC = () => {
  const { data: rankingData, loading: rankingLoading, error: rankingError } = useRankingAnalysis();
  const { data: performanceData, loading: performanceLoading, error: performanceError } = usePerformanceAnalysis();

  if (rankingLoading || performanceLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (rankingError || performanceError) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: '#ff4d4f' }}>
        Unable to load analysis data
      </div>
    );
  }

  // Extract data from API responses
  const overallScore = rankingData?.data?.personalRanking?.score || 68;
  const investorType = rankingData?.data?.personalRanking?.investmentStyle || 'Momentum Trader';
  const totalTrades = performanceData?.data?.summary?.winRate?.totalTrades || 24;
  const learningProgress = rankingData?.data?.achievements?.badges?.filter((badge: any) => badge.earned).length || 0;
  const maxBadges = rankingData?.data?.achievements?.badges?.length || 4;
  const learningProgressPercent = Math.round((learningProgress / maxBadges) * 100);

  return (
    <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
      <Col span={6}>
        <MetricCard
          title="Overall Score"
          value={`${overallScore}/100`}
          subtitle="+5 points from last month"
          trend="up"
          color="#4CAF50"
        />
      </Col>
      
      <Col span={6}>
        <MetricCard
          title="Investor Type"
          value={investorType}
          subtitle="Prefers short-term trading"
          color="#2196F3"
          size="medium"
        />
      </Col>
      
      <Col span={6}>
        <MetricCard
          title="Total Trades"
          value={totalTrades.toString()}
          subtitle="+12% from last month"
          trend="up"
          color="#FF9800"
        />
      </Col>
      
      <Col span={6}>
        <MetricCard
          title="Learning Progress"
          value={`${learningProgressPercent}%`}
          color="#9C27B0"
          showProgress={true}
          progressValue={learningProgressPercent}
          progressColor="#9C27B0"
        />
      </Col>
    </Row>
  );
};

export default OverviewCards;
