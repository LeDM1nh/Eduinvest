import React from 'react';
import { Modal, Descriptions, Tag, Card, Table, Progress, Statistic, Row, Col } from 'antd';
import { TrendingUp, TrendingDown, DollarSign, Activity, Target } from 'lucide-react';

interface TradingDetailsModalProps {
  visible: boolean;
  onCancel: () => void;
  tradingData: any;
}

const TradingDetailsModal: React.FC<TradingDetailsModalProps> = ({
  visible,
  onCancel,
  tradingData
}) => {
  if (!tradingData) return null;

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'green';
      case 'medium': return 'orange';
      case 'high': return 'red';
      default: return 'default';
    }
  };

  const getRiskLevelText = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'Low';
      case 'medium': return 'Medium';
      case 'high': return 'High';
      default: return riskLevel;
    }
  };

  const getProfitColor = (profit: string) => {
    if (!profit) return '#6b7280';
    return profit.startsWith('+') ? '#059669' : '#dc2626';
  };

  // Mock trading history data - in real app, this would come from API
  const tradingHistory = [
    {
      id: '1',
      symbol: 'VCB',
      type: 'Buy',
      quantity: 100,
      price: 85000,
      total: 8500000,
      date: '2024-01-15 14:30',
      profit: '+150000',
      status: 'completed'
    },
    {
      id: '2',
      symbol: 'VIC',
      type: 'Sell',
      quantity: 50,
      price: 45000,
      total: 2250000,
      date: '2024-01-14 16:45',
      profit: '+250000',
      status: 'completed'
    },
    {
      id: '3',
      symbol: 'HPG',
      type: 'Buy',
      quantity: 200,
      price: 25000,
      total: 5000000,
      date: '2024-01-13 10:15',
      profit: '-100000',
      status: 'completed'
    }
  ];

  const historyColumns = [
    {
      title: 'Stock Symbol',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (symbol: string) => (
        <span style={{ fontWeight: 'bold', color: '#1e40af' }}>{symbol}</span>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'Buy' ? 'green' : 'red'}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center' as const,
    },
    {
      title: 'Price (VND)',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => price.toLocaleString('vi-VN'),
      align: 'right' as const,
    },
    {
      title: 'Total Amount (VND)',
      dataIndex: 'total',
      key: 'total',
      render: (total: number) => total.toLocaleString('vi-VN'),
      align: 'right' as const,
    },
    {
      title: 'Profit',
      dataIndex: 'profit',
      key: 'profit',
      render: (profit: string) => (
        <span style={{ 
          color: getProfitColor(profit),
          fontWeight: '600'
        }}>
          {profit} VND
        </span>
      ),
      align: 'right' as const,
    },
    {
      title: 'Trading Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => formatDate(date),
    },
  ];

  return (
    <Modal
      title={
        <div style={{ 
          fontSize: '20px', 
          fontWeight: '600', 
          color: '#38576b',
          textAlign: 'center',
          width: '100%'
        }}>
          Trading Details - {tradingData.student}
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={1200}
      centered
    >
      <div style={{ paddingTop: '16px' }}>
        {/* Overview Statistics */}
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Statistic
                title="Total Trades"
                value={tradingData.trades}
                prefix={<Activity size={16} />}
                valueStyle={{ color: '#1e40af' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Statistic
                title="Volume"
                value={tradingData.volume}
                prefix={<DollarSign size={16} />}
                valueStyle={{ color: '#059669' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Statistic
                title="Profit"
                value={tradingData.profit}
                prefix={tradingData.profit?.startsWith('+') ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                valueStyle={{ 
                  color: getProfitColor(tradingData.profit)
                }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Statistic
                title="Win Rate"
                value={tradingData.profitPercent}
                prefix={<Target size={16} />}
                valueStyle={{ 
                  color: tradingData.profitPercent?.startsWith('+') ? '#059669' : '#dc2626'
                }}
              />
            </Card>
          </Col>
        </Row>

        {/* Student Information */}
        <Card 
          title="Student Information"
          style={{ 
            marginBottom: '16px',
            borderRadius: '8px',
            border: 'none'
          }}
        >
          <Descriptions
            bordered
            column={2}
            size="small"
            labelStyle={{ 
              fontWeight: '500',
              color: '#595959',
              backgroundColor: '#fafafa',
              width: '150px'
            }}
            contentStyle={{ 
              color: '#262626',
              backgroundColor: '#fff'
            }}
          >
            <Descriptions.Item label="Student Name">
              {tradingData.student || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {tradingData.email || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Last Trade">
              {tradingData.lastTrade || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Risk Level">
              <Tag color={getRiskLevelColor(tradingData.riskLevel)}>
                {getRiskLevelText(tradingData.riskLevel)}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Performance Analysis */}
        <Card 
          title="Performance Analysis"
          style={{ 
            marginBottom: '16px',
            borderRadius: '8px',
            border: 'none'
          }}
        >
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <div style={{ marginBottom: '16px' }}>
                <div style={{ marginBottom: '8px', fontWeight: '500' }}>
                  Win Rate: {tradingData.profitPercent}
                </div>
                <Progress 
                  percent={parseFloat(tradingData.profitPercent?.replace('%', '') || '0')} 
                  strokeColor={tradingData.profitPercent?.startsWith('+') ? '#059669' : '#dc2626'}
                  showInfo={false}
                />
              </div>
            </Col>
            <Col span={12}>
              <div style={{ marginBottom: '16px' }}>
                <div style={{ marginBottom: '8px', fontWeight: '500' }}>
                  Risk Level: {getRiskLevelText(tradingData.riskLevel)}
                </div>
                <Progress 
                  percent={
                    tradingData.riskLevel === 'low' ? 25 : 
                    tradingData.riskLevel === 'medium' ? 50 : 75
                  } 
                  strokeColor={getRiskLevelColor(tradingData.riskLevel)}
                  showInfo={false}
                />
              </div>
            </Col>
          </Row>
        </Card>

        {/* Trading History */}
        <Card 
          title="Recent Trading History"
          style={{ 
            borderRadius: '8px',
            border: 'none'
          }}
        >
          <Table
            dataSource={tradingHistory}
            columns={historyColumns}
            pagination={false}
            size="small"
            rowKey="id"
            style={{ marginTop: '16px' }}
          />
        </Card>
      </div>
    </Modal>
  );
};

export default TradingDetailsModal;
