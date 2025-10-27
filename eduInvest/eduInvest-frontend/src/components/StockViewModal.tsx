import React from 'react';
import { Modal, Tag, Statistic, Row, Col, Card, Typography, Progress, Table, Tabs } from 'antd';

const { Text, Title } = Typography;
const { TabPane } = Tabs;

interface StockViewModalProps {
  visible: boolean;
  onCancel: () => void;
  stockData?: any;
}

const StockViewModal: React.FC<StockViewModalProps> = ({
  visible,
  onCancel,
  stockData
}) => {
  if (!stockData) return null;

  // Calculate derived values
  const changeAmount = stockData.currentPrice * stockData.changePercent / 100;
  const marketCapFormatted = `${(Number(stockData.marketCap || 0) / 1000000000).toFixed(2)}B`;
  const volumeFormatted = stockData.volume || '0M';


  const newsData = [
    { key: '1', title: 'Company announces Q3 business results', date: '2024-01-15', source: 'VnExpress' },
    { key: '2', title: 'New factory expansion project', date: '2024-01-12', source: 'Tuổi Trẻ' },
    { key: '3', title: 'Strategic partnership with international partners', date: '2024-01-10', source: 'Thanh Niên' },
  ];

  const ratingsData = [
    { key: '1', analyst: 'ABC Bank', rating: 'Buy', target: '95,000', date: '2024-01-15' },
    { key: '2', analyst: 'XYZ Company', rating: 'Hold', target: '90,000', date: '2024-01-12' },
    { key: '3', analyst: 'DEF Organization', rating: 'Buy', target: '100,000', date: '2024-01-10' },
  ];

  return (
    <Modal
       title={
         <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
             <Title level={3} style={{ margin: 0, color: '#38576b' }}>
               {stockData.symbol}
             </Title>
             <Tag color={stockData.status === 'active' ? 'green' : 'red'} style={{ fontSize: '12px' }}>
               {stockData.status === 'active' ? 'Active' : 'Inactive'}
             </Tag>
           </div>
           <Text type="secondary" style={{ fontSize: '14px' }}>
             {stockData.name}
           </Text>
         </div>
       }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width="80vw"
      centered
      style={{ top: 10 }}
    >
      <div style={{ 
        padding: '16px 0', 
        maxHeight: '85vh', 
        overflowY: 'auto',
        overflowX: 'hidden'
      }}>
        {/* Price Overview */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col span={8}>
            <Card style={{ textAlign: 'center', height: '100%' }}>
              <Statistic
                title="Current Price"
                value={stockData.currentPrice}
                precision={0}
                valueStyle={{ 
                  color: stockData.changePercent >= 0 ? '#3f8600' : '#cf1322', 
                  fontSize: '24px' 
                }}
                suffix="VND"
              />
              <div style={{ marginTop: 8 }}>
                <Text style={{ 
                  color: stockData.changePercent >= 0 ? '#3f8600' : '#cf1322',
                  fontSize: '14px'
                }}>
                  {stockData.changePercent >= 0 ? '+' : ''}{changeAmount.toFixed(2)} ({stockData.changePercent >= 0 ? '+' : ''}{stockData.changePercent.toFixed(2)}%)
                </Text>
              </div>
            </Card>
          </Col>
          <Col span={8}>
            <Card style={{ textAlign: 'center', height: '100%' }}>
              <Statistic
                title="Market Cap"
                value={marketCapFormatted}
                valueStyle={{ fontSize: '18px' }}
                suffix="VND"
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card style={{ textAlign: 'center', height: '100%' }}>
              <Statistic
                title="Trading Volume"
                value={volumeFormatted}
                valueStyle={{ fontSize: '18px' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Tabs for detailed information */}
        <Tabs defaultActiveKey="overview" size="small">
          <TabPane tab="Overview" key="overview">
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card title="Basic Information" size="small">
                  <Row gutter={[16, 16]}>
                    <Col span={12}>
                      <div style={{ marginBottom: 12 }}>
                        <Text strong>P/E Ratio:</Text>
                        <Text style={{ marginLeft: 8 }}>14.7</Text>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <Text strong>P/B Ratio:</Text>
                        <Text style={{ marginLeft: 8 }}>1.9</Text>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <Text strong>EPS:</Text>
                        <Text style={{ marginLeft: 8 }}>6,054 VND</Text>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <Text strong>ROE:</Text>
                        <Text style={{ marginLeft: 8 }}>12.9%</Text>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ marginBottom: 12 }}>
                        <Text strong>Beta:</Text>
                        <Text style={{ marginLeft: 8 }}>1.0</Text>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <Text strong>Dividend:</Text>
                        <Text style={{ marginLeft: 8 }}>4,000 VND</Text>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <Text strong>Dividend Yield:</Text>
                        <Text style={{ marginLeft: 8 }}>4.5%</Text>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <Text strong>Exchange:</Text>
                        <Text style={{ marginLeft: 8 }}>HOSE</Text>
                      </div>
                    </Col>
                  </Row>
                </Card>
              </Col>
              <Col span={12}>
                <Card title="Shareholders" size="small">
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>Insider Ownership:</span>
                      <span style={{ fontWeight: 'bold' }}>25%</span>
                    </div>
                    <Progress percent={25} strokeColor="#1890ff" showInfo={false} />
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>Institutional Ownership:</span>
                      <span style={{ fontWeight: 'bold' }}>35%</span>
                    </div>
                    <Progress percent={35} strokeColor="#3f8600" showInfo={false} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>Outstanding Shares:</span>
                      <span style={{ fontWeight: 'bold' }}>900,000,000</span>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>
          </TabPane>

          <TabPane tab="News" key="news">
            <Card title="Latest News" size="small">
              <Table
                dataSource={newsData}
                pagination={false}
                size="small"
                scroll={{ x: 0 }}
                columns={[
                  {
                    title: 'Title',
                    dataIndex: 'title',
                    key: 'title',
                    ellipsis: true,
                  },
                  {
                    title: 'Source',
                    dataIndex: 'source',
                    key: 'source',
                    width: 120,
                  },
                  {
                    title: 'Date',
                    dataIndex: 'date',
                    key: 'date',
                    width: 100,
                  },
                ]}
              />
            </Card>
          </TabPane>

          <TabPane tab="Ratings" key="ratings">
            <Card title="Analyst Ratings" size="small">
              <Table
                dataSource={ratingsData}
                pagination={false}
                size="small"
                scroll={{ x: 0 }}
                columns={[
                  {
                    title: 'Analyst',
                    dataIndex: 'analyst',
                    key: 'analyst',
                    ellipsis: true,
                  },
                  {
                    title: 'Rating',
                    dataIndex: 'rating',
                    key: 'rating',
                    width: 100,
                    render: (rating: string) => (
                      <Tag color={rating === 'Buy' ? 'green' : rating === 'Sell' ? 'red' : 'orange'}>
                        {rating}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Target',
                    dataIndex: 'target',
                    key: 'target',
                    width: 120,
                    render: (target: string) => `${target} VND`,
                  },
                  {
                    title: 'Date',
                    dataIndex: 'date',
                    key: 'date',
                    width: 100,
                  },
                ]}
              />
            </Card>
          </TabPane>
        </Tabs>
      </div>
    </Modal>
  );
};

export default StockViewModal;
