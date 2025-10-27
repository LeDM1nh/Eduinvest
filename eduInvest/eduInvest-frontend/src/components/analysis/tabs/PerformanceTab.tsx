import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Progress, Spin, Select, Button } from 'antd';
import MetricCard from '../../MetricCard';
import ProgressGauge from '../../ProgressGauge';
import PerformanceChart from '../../PerformanceChart';
import { generateMockPerformanceData } from '../../../utils/mockData';

const PerformanceTab: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'1M' | '3M' | '6M' | '1Y' | 'ALL'>('1Y');
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load mock data
  useEffect(() => {
    const loadMockData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const mockData = generateMockPerformanceData(selectedPeriod);
        setPerformanceData(mockData);
      } catch (err) {
        setError('Unable to load performance data');
      } finally {
        setLoading(false);
      }
    };

    loadMockData();
  }, [selectedPeriod]);

  const handlePeriodChange = (value: '1M' | '3M' | '6M' | '1Y' | 'ALL') => {
    setSelectedPeriod(value);
  };

  const handleRefresh = () => {
    const loadMockData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const mockData = generateMockPerformanceData(selectedPeriod);
        setPerformanceData(mockData);
      } catch (err) {
        setError('Unable to load performance data');
      } finally {
        setLoading(false);
      }
    };

    loadMockData();
  };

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
        Unable to load performance data
      </div>
    );
  }

  // Extract data from API response
  const performanceMetrics = performanceData?.performanceMetrics || {};
  const performanceByPeriod = performanceData?.performanceByPeriod || {};
  const currentPortfolioValue = performanceData?.currentPortfolioValue || 0;
  const totalTrades = performanceData?.totalTrades || 0;
  const chartData = performanceData?.chartData || null;
  
  const totalProfit = performanceMetrics.totalProfit?.value || 0;
  const roi = performanceMetrics.roi?.value || 0;
  const benchmark = performanceMetrics.roi?.benchmark || 0;
  const sharpeRatio = performanceMetrics.sharpeRatio?.value || 0;
  const maxDrawdown = performanceMetrics.maxDrawdown?.value || 0;

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div>
      {/* Controls */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={24}>
          <Card style={{ borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontWeight: 'bold', color: '#1f2937' }}>Analysis Period:</span>
                <Select
                  value={selectedPeriod}
                  onChange={handlePeriodChange}
                  style={{ width: 120 }}
                  options={[
                    { value: '1M', label: '1 Month' },
                    { value: '3M', label: '3 Months' },
                    { value: '6M', label: '6 Months' },
                    { value: '1Y', label: '1 Year' },
                    { value: 'ALL', label: 'All' }
                  ]}
                />
              </div>
              <Button 
                type="primary" 
                onClick={handleRefresh}
                loading={loading}
                style={{ borderRadius: '8px' }}
              >
                Refresh Data
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Performance Metrics */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col xs={24} sm={12} md={6}>
          <MetricCard
            title="Total Profit"
            value={formatCurrency(totalProfit)}
            subtitle={`${((totalProfit / 100000000) * 100).toFixed(1)}% total profit`}
            trend={totalProfit >= 0 ? "up" : "down"}
            color={totalProfit >= 0 ? "#4CAF50" : "#F44336"}
          />
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <MetricCard
            title="ROI"
            value={`${roi.toFixed(2)}%`}
            subtitle={`VN-Index: ${benchmark.toFixed(2)}%`}
            trend={roi > benchmark ? "up" : "down"}
            color={roi >= 0 ? "#2196F3" : "#F44336"}
          />
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <MetricCard
            title="Sharpe Ratio"
            value={sharpeRatio.toFixed(2)}
            subtitle={sharpeRatio > 1 ? 'Good' : sharpeRatio > 0.5 ? 'Average' : 'Needs Improvement'}
            color={sharpeRatio > 1 ? "#4CAF50" : sharpeRatio > 0.5 ? "#FF9800" : "#F44336"}
          />
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <MetricCard
            title="Max Drawdown"
            value={`${maxDrawdown.toFixed(2)}%`}
            subtitle="Maximum drawdown"
            trend="down"
            color={maxDrawdown < 10 ? "#4CAF50" : maxDrawdown < 20 ? "#FF9800" : "#F44336"}
          />
        </Col>
      </Row>

      {/* Performance by Period */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={24}>
          <Card title="Performance by Period" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: '16px', color: '#6b7280', fontSize: '14px' }}>
              Compare portfolio returns with VN-Index across different periods
            </div>
            <Row gutter={[16, 16]}>
              {Object.entries(performanceByPeriod).map(([period, data]) => {
                const periodData = data as { portfolio: number; benchmark: number };
                const outperformance = periodData.portfolio - periodData.benchmark;
                const periodLabels = {
                  '1M': '1 Month',
                  '3M': '3 Months', 
                  '6M': '6 Months',
                  '1Y': '1 Year'
                };
                
                return (
                  <Col xs={24} sm={12} lg={6} key={period}>
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '20px 16px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      background: '#fafafa',
                      height: '100%'
                    }}>
                      {/* Period Label */}
                      <div style={{ 
                        fontSize: '16px', 
                        fontWeight: 'bold', 
                        color: '#1f2937', 
                        marginBottom: '16px' 
                      }}>
                        {periodLabels[period as keyof typeof periodLabels]}
                      </div>
                      
                      {/* Portfolio Performance */}
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ 
                          fontSize: '20px', 
                          fontWeight: 'bold', 
                          color: periodData.portfolio >= 0 ? '#10b981' : '#ef4444',
                          marginBottom: '4px'
                        }}>
                          {periodData.portfolio.toFixed(2)}%
                        </div>
                        <div style={{ 
                          fontSize: '12px', 
                          color: '#6b7280',
                          marginBottom: '8px'
                        }}>
                          Your Portfolio
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                          <ProgressGauge
                            value={Math.abs(periodData.portfolio)}
                            max={30}
                            color={periodData.portfolio >= 0 ? '#10b981' : '#ef4444'}
                            size={120}
                          />
                        </div>
                      </div>
                      
                      {/* Benchmark Performance */}
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ 
                          fontSize: '16px', 
                          fontWeight: '600', 
                          color: periodData.benchmark >= 0 ? '#059669' : '#dc2626',
                          marginBottom: '4px'
                        }}>
                          {periodData.benchmark.toFixed(2)}%
                        </div>
                        <div style={{ 
                          fontSize: '12px', 
                          color: '#6b7280',
                          marginBottom: '8px'
                        }}>
                          VN-Index
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                          <ProgressGauge
                            value={Math.abs(periodData.benchmark)}
                            max={30}
                            color={periodData.benchmark >= 0 ? '#059669' : '#dc2626'}
                            size={120}
                          />
                        </div>
                      </div>
                      
                      {/* Outperformance */}
                      <div style={{ 
                        padding: '8px 12px',
                        background: outperformance >= 0 ? '#f0fdf4' : '#fef2f2',
                        borderRadius: '8px',
                        border: `1px solid ${outperformance >= 0 ? '#bbf7d0' : '#fecaca'}`
                      }}>
                        <div style={{ 
                          fontSize: '12px', 
                          color: '#6b7280',
                          marginBottom: '2px'
                        }}>
                          Difference
                        </div>
                        <div style={{ 
                          fontSize: '14px', 
                          fontWeight: 'bold',
                          color: outperformance >= 0 ? '#10b981' : '#ef4444'
                        }}>
                          {outperformance >= 0 ? '+' : ''}{outperformance.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Performance Chart */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={16}>
          <Card title="Investment Performance Chart" style={{ borderRadius: '12px' }}>
            <PerformanceChart 
              data={chartData || { period: '1Y', dataPoints: [] }} 
              loading={loading}
              error={error || undefined}
            />
          </Card>
        </Col>
        
        <Col span={8}>
          <Card title="Risk Analysis" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>Total Trades</span>
                <span style={{ color: '#1890ff', fontWeight: 'bold' }}>
                  {totalTrades}
                </span>
              </div>
              <Progress 
                percent={Math.min(100, (totalTrades / 50) * 100)} 
                strokeColor="#1890ff" 
                showInfo={false}
                style={{ marginBottom: 16 }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>Portfolio Value</span>
                <span style={{ color: '#3f8600', fontWeight: 'bold' }}>
                  {formatCurrency(currentPortfolioValue)}
                </span>
              </div>
              <Progress 
                percent={Math.min(100, (currentPortfolioValue / 100000000) * 100)} 
                strokeColor="#3f8600" 
                showInfo={false}
                style={{ marginBottom: 16 }}
              />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>Capital Management</span>
                <span style={{ color: '#1890ff', fontWeight: 'bold' }}>
                  {sharpeRatio > 1.5 ? 'Excellent' : 
                   sharpeRatio > 1.0 ? 'Good' : 
                   sharpeRatio > 0.5 ? 'Fair' : 'Needs Improvement'}
                </span>
              </div>
              <Progress 
                percent={Math.min(100, Math.max(0, sharpeRatio * 50))} 
                strokeColor="#1890ff" 
                showInfo={false}
              />
            </div>
          </Card>
        </Col>
      </Row>

    </div>
  );
};

export default PerformanceTab;
