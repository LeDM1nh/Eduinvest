import React, { useState, useEffect } from 'react';
import { Layout, Card, Tabs, Button, message, Row, Col, Statistic, Progress, Spin } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings, AlertTriangle } from 'lucide-react';
import { apiService } from '../services/api';

// Import tab components
import NewsTab from '../components/stock-configuration/NewsTab';
import AnalystTab from '../components/stock-configuration/AnalystTab';
import FinancialsTab from '../components/stock-configuration/FinancialsTab';
import LeadershipTab from '../components/stock-configuration/LeadershipTab';
import ShareholdersTab from '../components/stock-configuration/ShareholdersTab';
import InsiderTradingTab from '../components/stock-configuration/InsiderTradingTab';
import CompanyHistoryTab from '../components/stock-configuration/CompanyHistoryTab';

const { Header, Content } = Layout;

interface StockConfigurationData {
  stock: {
    id: string;
    symbol: string;
    name: string;
    currentPrice: number;
    sector: string;
    industry: string;
  };
  configuration: {
    news: { total: number; redFlags: number; positive: number; };
    analystRatings: { total: number; redFlags: number; positive: number; };
    financials: { total: number; redFlags: number; positive: number; };
    leadership: { total: number; redFlags: number; positive: number; };
    shareholders: { total: number; redFlags: number; positive: number; };
    insiderTrading: { total: number; redFlags: number; positive: number; };
    companyHistory: { total: number; redFlags: number; positive: number; };
  };
  summary: {
    totalConfigurations: number;
    totalRedFlags: number;
    totalPositive: number;
  };
}

const StockConfiguration: React.FC = () => {
  const { stockId } = useParams<{ stockId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<StockConfigurationData | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchConfigurationData();
  }, [stockId]);

  const fetchConfigurationData = async () => {
    try {
      setLoading(true);
      const response = await apiService.getStockConfiguration(stockId || '');
      if (response.success) {
        setData(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch configuration data');
      }
    } catch (error) {
      console.error('Error fetching configuration data:', error);
      message.error('Error loading configuration data');
      
      // Fallback to mock data if API fails
      const mockData: StockConfigurationData = {
        stock: {
          id: stockId || '',
          symbol: 'ABC',
          name: 'ABC Company',
          currentPrice: 45000,
          sector: 'Technology',
          industry: 'Software'
        },
        configuration: {
          news: { total: 10, redFlags: 3, positive: 7 },
          analystRatings: { total: 5, redFlags: 1, positive: 4 },
          financials: { total: 8, redFlags: 2, positive: 6 },
          leadership: { total: 4, redFlags: 1, positive: 3 },
          shareholders: { total: 6, redFlags: 1, positive: 5 },
          insiderTrading: { total: 12, redFlags: 4, positive: 8 },
          companyHistory: { total: 15, redFlags: 5, positive: 10 }
        },
        summary: {
          totalConfigurations: 60,
          totalRedFlags: 17,
          totalPositive: 43
        }
      };
      setData(mockData);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/admin');
  };

  const getRedFlagPercentage = (redFlags: number, total: number) => {
    return total > 0 ? Math.round((redFlags / total) * 100) : 0;
  };

  const getStatusColor = (redFlags: number, total: number) => {
    const percentage = getRedFlagPercentage(redFlags, total);
    if (percentage >= 50) return '#ff4d4f';
    if (percentage >= 25) return '#faad14';
    return '#52c41a';
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading configuration data...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <AlertTriangle size={48} color="#ff4d4f" />
        <div style={{ marginTop: '16px', fontSize: '16px' }}>Configuration data not found</div>
      </div>
    );
  }

  const tabItems = [
    {
      key: 'overview',
      label: 'Overview',
      children: (
        <div>
          {/* Stock Info */}
          <Card style={{ marginBottom: '24px' }}>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Stock Symbol"
                    value={data.stock.symbol}
                    valueStyle={{ color: '#38576b', fontSize: '24px', fontWeight: 'bold' }}
                  />
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Company Name"
                    value={data.stock.name}
                    valueStyle={{ color: '#38576b', fontSize: '18px' }}
                  />
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Current Price"
                    value={data.stock.currentPrice}
                    suffix="VND"
                    valueStyle={{ color: '#52c41a', fontSize: '20px' }}
                  />
                </div>
              </Col>
            </Row>
            <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
              <Col span={12}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Sector"
                    value={data.stock.sector}
                    valueStyle={{ fontSize: '14px', fontWeight: 'bold', color: '#38576b' }}
                  />
                </div>
              </Col>
              <Col span={12}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Industry"
                    value={data.stock.industry}
                    valueStyle={{ fontSize: '14px', fontWeight: 'bold', color: '#38576b' }}
                  />
                </div>
              </Col>
            </Row>
          </Card>

          {/* Configuration Summary */}
          <Card title="Configuration Overview" style={{ marginBottom: '24px' }}>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Total Configurations"
                    value={data.summary.totalConfigurations}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Red Flags"
                    value={data.summary.totalRedFlags}
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Positive Information"
                    value={data.summary.totalPositive}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </div>
              </Col>
            </Row>
          </Card>

          {/* Configuration Details */}
          <Card title="Configuration Details">
            <Row gutter={[16, 16]}>
              {Object.entries(data.configuration).map(([key, config]) => (
                <Col span={8} key={key}>
                  <Card size="small">
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <span style={{ color: '#1890ff', fontSize: '24px', fontWeight: 'bold' }}>
                          {config.total}
                        </span>
                        <span style={{ color: '#666', marginLeft: '4px' }}>total</span>
                      </div>
                      <Progress
                        percent={getRedFlagPercentage(config.redFlags, config.total)}
                        strokeColor={getStatusColor(config.redFlags, config.total)}
                        format={() => `${config.redFlags}/${config.total} red flags`}
                        size="small"
                      />
                      <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
                        {config.positive} positive, {config.redFlags} red flags
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </div>
      )
    },
    {
      key: 'news',
      label: 'News & Events',
      children: <NewsTab stockId={stockId || ''} />
    },
    {
      key: 'analyst',
      label: 'Analysis & Ratings',
      children: <AnalystTab stockId={stockId || ''} />
    },
    {
      key: 'financials',
      label: 'Financial Reports',
      children: <FinancialsTab stockId={stockId || ''} />
    },
    {
      key: 'leadership',
      label: 'Leadership',
      children: <LeadershipTab stockId={stockId || ''} />
    },
    {
      key: 'shareholders',
      label: 'Shareholders & Trading',
      children: <ShareholdersTab stockId={stockId || ''} />
    },
    {
      key: 'insider-trading',
      label: 'Insider Trading',
      children: <InsiderTradingTab stockId={stockId || ''} />
    },
    {
      key: 'company-history',
      label: 'Company History',
      children: <CompanyHistoryTab stockId={stockId || ''} />
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Header style={{ 
        background: '#38576b', 
        padding: '0 24px', 
        display: 'flex', 
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Button 
            type="text" 
            icon={<ArrowLeft size={20} />}
            onClick={handleBack}
            style={{ 
              color: 'white', 
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            Back
          </Button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings size={24} color="white" />
            <span style={{ color: 'white', fontSize: '18px', fontWeight: '500' }}>
              Configuration - {data.stock.symbol} - {data.stock.name}
            </span>
          </div>
        </div>
      </Header>

      <Content style={{ padding: '24px', height: 'calc(100vh - 64px)', overflow: 'auto' }}>
        <Card
          style={{
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e5e7eb',
            height: '100%'
          }}
        >
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems}
            size="large"
            style={{ height: '100%' }}
          />
        </Card>
      </Content>
    </Layout>
  );
};

export default StockConfiguration;
