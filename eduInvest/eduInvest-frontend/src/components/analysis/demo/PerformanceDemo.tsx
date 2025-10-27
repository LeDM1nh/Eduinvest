import React from 'react';
import { Card, Row, Col, Button, Space } from 'antd';
import PerformanceChart from '../../PerformanceChart';
import { generateMockPerformanceData } from '../../../utils/mockData';

const PerformanceDemo: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = React.useState<'1M' | '3M' | '6M' | '1Y' | 'ALL'>('1Y');
  const [chartData, setChartData] = React.useState(() => generateMockPerformanceData('1Y'));

  const handlePeriodChange = (period: '1M' | '3M' | '6M' | '1Y' | 'ALL') => {
    setSelectedPeriod(period);
    setChartData(generateMockPerformanceData(period));
  };

  const handleRefresh = () => {
    setChartData(generateMockPerformanceData(selectedPeriod));
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ marginBottom: '24px', color: '#1f2937' }}>
        Investment Performance Chart Demo
      </h1>
      
      <Card style={{ marginBottom: '24px' }}>
        <Space wrap>
          <Button 
            type={selectedPeriod === '1M' ? 'primary' : 'default'}
            onClick={() => handlePeriodChange('1M')}
          >
            1 Month
          </Button>
          <Button 
            type={selectedPeriod === '3M' ? 'primary' : 'default'}
            onClick={() => handlePeriodChange('3M')}
          >
            3 Months
          </Button>
          <Button 
            type={selectedPeriod === '6M' ? 'primary' : 'default'}
            onClick={() => handlePeriodChange('6M')}
          >
            6 Months
          </Button>
          <Button 
            type={selectedPeriod === '1Y' ? 'primary' : 'default'}
            onClick={() => handlePeriodChange('1Y')}
          >
            1 Year
          </Button>
          <Button 
            type={selectedPeriod === 'ALL' ? 'primary' : 'default'}
            onClick={() => handlePeriodChange('ALL')}
          >
            All
          </Button>
          <Button onClick={handleRefresh}>
            Refresh
          </Button>
        </Space>
      </Card>

      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title={`Performance Chart - ${selectedPeriod}`} style={{ borderRadius: '12px' }}>
            <PerformanceChart 
              data={chartData.chartData} 
              loading={false}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: '24px' }}>
        <Col span={12}>
          <Card title="Data Information" style={{ borderRadius: '12px' }}>
            <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
              <p><strong>Period:</strong> {chartData.chartData.period}</p>
              <p><strong>Data Points:</strong> {chartData.chartData.dataPoints.length}</p>
              <p><strong>Current Portfolio Value:</strong> {chartData.currentPortfolioValue.toLocaleString('vi-VN')} VND</p>
              <p><strong>Total Trades:</strong> {chartData.totalTrades}</p>
              <p><strong>ROI:</strong> {chartData.performanceMetrics.roi.value.toFixed(2)}%</p>
              <p><strong>Sharpe Ratio:</strong> {chartData.performanceMetrics.sharpeRatio.value.toFixed(2)}</p>
              <p><strong>Max Drawdown:</strong> {chartData.performanceMetrics.maxDrawdown.value.toFixed(2)}%</p>
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Performance by Period" style={{ borderRadius: '12px' }}>
            <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
              {Object.entries(chartData.performanceByPeriod).map(([period, data]) => (
                <div key={period} style={{ marginBottom: '12px', padding: '8px', background: '#f8f9fa', borderRadius: '6px' }}>
                  <div style={{ fontWeight: 'bold', color: '#1f2937' }}>{period}</div>
                  <div style={{ color: '#6b7280' }}>
                    Portfolio: <span style={{ color: data.portfolio >= 0 ? '#10b981' : '#ef4444', fontWeight: 'bold' }}>
                      {data.portfolio.toFixed(2)}%
                    </span>
                  </div>
                  <div style={{ color: '#6b7280' }}>
                    VN-Index: <span style={{ color: data.benchmark >= 0 ? '#10b981' : '#ef4444', fontWeight: 'bold' }}>
                      {data.benchmark.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default PerformanceDemo;

