import React, { useState } from 'react';
import { Row, Col, Tabs, Card, message } from 'antd';
import '../styles/admin-analytics.css';
import { 
  RefreshCw
} from 'lucide-react';
import AdminMetricCard from './AdminMetricCard';
import { useAdminAnalyticsContext } from '../contexts/AdminAnalyticsContext';

// Import tab components
import TradingActivityTab from './admin/tabs/TradingActivityTab';
import PerformanceTab from './admin/tabs/PerformanceTab';
import LearningTab from './admin/tabs/LearningTab';
import PopularStocksTab from './admin/tabs/PopularStocksTab';

interface AdminAnalyticsScreenProps {
  className?: string;
}

const AdminAnalyticsScreen: React.FC<AdminAnalyticsScreenProps> = ({
  className = ''
}) => {
  const { state, actions } = useAdminAnalyticsContext();
  const [localLoading, setLocalLoading] = useState(false);
  const [localLastUpdated, setLocalLastUpdated] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState('trading');

  // Get overview data from context or use fallback
  const apiOverviewData = state.overview.data;
  
  // Get last updated from API data
  const lastUpdated = apiOverviewData?.lastUpdated ? 
    new Date(apiOverviewData.lastUpdated).toLocaleString('vi-VN') : 
    localLastUpdated.toLocaleString('vi-VN');
  const overviewData = {
    totalStudents: {
      value: apiOverviewData?.overview?.totalStudents?.toLocaleString() || '1,247',
      subtitle: apiOverviewData?.trends?.students?.change ? 
        `${apiOverviewData.trends.students.change > 0 ? '+' : ''}${apiOverviewData.trends.students.change}% from last month` : 
        '+12% from last month',
      trend: (apiOverviewData?.trends?.students?.change || 0) >= 0 ? 'up' as const : 'down' as const,
      color: '#1e40af'
    },
    activeStudents: {
      value: apiOverviewData?.overview?.activeStudents?.toLocaleString() || '892',
      subtitle: apiOverviewData?.overview?.totalStudents ? 
        `${Math.round((apiOverviewData.overview.activeStudents / apiOverviewData.overview.totalStudents) * 100)}% of total students` : 
        '71.5% of total students',
      trend: 'up' as const,
      color: '#059669'
    },
    totalTrades: {
      value: apiOverviewData?.overview?.totalTrades?.toLocaleString() || '15,847',
      subtitle: apiOverviewData?.trends?.trades?.change ? 
        `${apiOverviewData.trends.trades.change > 0 ? '+' : ''}${apiOverviewData.trends.trades.change}% from last week` : 
        '+8.2% from last week',
      trend: (apiOverviewData?.trends?.trades?.change || 0) >= 0 ? 'up' as const : 'down' as const,
      color: '#dc2626'
    },
    totalVolume: {
      value: apiOverviewData?.overview?.totalVolume || '2.4T VND',
      subtitle: apiOverviewData?.trends?.volume?.change ? 
        `${apiOverviewData.trends.volume.change > 0 ? '+' : ''}${apiOverviewData.trends.volume.change}% from last month` : 
        '+15.3% from last month',
      trend: (apiOverviewData?.trends?.volume?.change || 0) >= 0 ? 'up' as const : 'down' as const,
      color: '#7c3aed'
    }
  };

  const handleRefresh = async () => {
    setLocalLoading(true);
    try {
      await actions.refreshAllData();
      setLocalLastUpdated(new Date());
      message.success('Data updated successfully!');
    } catch (error) {
      message.error('Error occurred while updating data');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleTabChange = (key: string) => {
    setActiveTab(key);
  };

  const tabItems = [
    {
      key: 'trading',
      label: 'Trading Activity',
      children: <TradingActivityTab />
    },
    {
      key: 'performance',
      label: 'Investment Performance',
      children: <PerformanceTab />
    },
    {
      key: 'learning',
      label: 'Red Flags & Learning',
      children: <LearningTab />
    },
    {
      key: 'popular',
      label: 'Popular Stocks',
      children: <PopularStocksTab />
    }
  ];

  return (
    <div className={`admin-analytics-screen ${className}`}>
      {/* Header */}
      <div style={{ 
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: '700',
            color: '#1f2937',
            margin: '0 0 8px 0'
          }}>
            Statistics & Analytics
          </h1>
          <p style={{
            fontSize: '1rem',
            color: '#6b7280',
            margin: '0'
          }}>
            Track student investment learning activities
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ 
            fontSize: '0.875rem', 
            color: '#6b7280',
            marginRight: '8px',
            animation: 'fadeIn 0.6s ease-out'
          }}>
            Last updated: {lastUpdated}
          </span>
          <button
            onClick={handleRefresh}
            disabled={localLoading}
            className="refresh-button"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: '#1e40af',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: localLoading ? 'not-allowed' : 'pointer',
              opacity: localLoading ? 0.6 : 1,
              transition: 'all 0.3s ease',
              boxShadow: '0 2px 4px rgba(30, 64, 175, 0.3)'
            }}
          >
            <RefreshCw 
              size={16} 
              style={{ 
                animation: localLoading ? 'spin 1s linear infinite' : 'none',
                transition: 'transform 0.3s ease'
              }} 
            />
            {localLoading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>


      {/* Overview Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }} className="overview-cards-row">
        <Col span={6} className="overview-card-col">
          <AdminMetricCard
            title="Total Students"
            value={overviewData.totalStudents.value}
            subtitle={overviewData.totalStudents.subtitle}
            trend={overviewData.totalStudents.trend}
            color={overviewData.totalStudents.color}
            loading={localLoading}
            className="overview-card-1"
          />
        </Col>
        
        <Col span={6} className="overview-card-col">
          <AdminMetricCard
            title="Active Students"
            value={overviewData.activeStudents.value}
            subtitle={overviewData.activeStudents.subtitle}
            trend={overviewData.activeStudents.trend}
            color={overviewData.activeStudents.color}
            loading={localLoading}
            className="overview-card-2"
          />
        </Col>
        
        <Col span={6} className="overview-card-col">
          <AdminMetricCard
            title="Total Trades"
            value={overviewData.totalTrades.value}
            subtitle={overviewData.totalTrades.subtitle}
            trend={overviewData.totalTrades.trend}
            color={overviewData.totalTrades.color}
            loading={localLoading}
            className="overview-card-3"
          />
        </Col>
        
        <Col span={6} className="overview-card-col">
          <AdminMetricCard
            title="Total Volume"
            value={overviewData.totalVolume.value}
            subtitle={overviewData.totalVolume.subtitle}
            trend={overviewData.totalVolume.trend}
            color={overviewData.totalVolume.color}
            loading={localLoading}
            className="overview-card-4"
          />
        </Col>
      </Row>

      {/* Main Content Tabs */}
      <Card
        style={{
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb'
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={tabItems}
          size="large"
        />
      </Card>
    </div>
  );
};


export default AdminAnalyticsScreen;
