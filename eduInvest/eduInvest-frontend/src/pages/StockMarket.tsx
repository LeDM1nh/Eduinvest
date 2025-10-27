import React, { useState } from 'react';
import { Layout, Card, Row, Col, Statistic, Button, Table, message, Spin } from 'antd';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStocks, useBuyStock, useBalance } from '../hooks/useApi';
import ErrorAlert from '../components/ErrorAlert';
import BuyStockModal from '../components/BuyStockModal';

const { Header, Content } = Layout;

const StockMarket: React.FC = () => {
  const navigate = useNavigate();
  const [selectedStock, setSelectedStock] = useState<any>(null);
  const [buyModalVisible, setBuyModalVisible] = useState(false);

  // Use API hook to fetch stocks
  const { data: stocksData, loading: stocksLoading, error: stocksError } = useStocks({ limit: 100 });
  const { data: balanceData } = useBalance();
  const { mutate: buyStock, loading: buyLoading } = useBuyStock();
  
  // Extract stocks from API response
  // API response structure: { data: [...], pagination: {...} }
  const availableStocks = stocksData?.data || [];
  
  // Format stocks data for BuyStockModal
  const formattedStocksData = availableStocks.map(stock => {
    const changePercent = parseFloat(stock.changePercent) || 0;
    
    return {
      id: stock.id,
      symbol: stock.symbol,
      name: stock.name,
      price: parseFloat(stock.currentPrice) || 0,
      change: changePercent,
      change_percent: changePercent,
      changePercent: changePercent, // Add this for compatibility
      volume: stock.volume || '0',
      marketCap: stock.marketCap || '0',
      pe: parseFloat(stock.peRatio) || 0,
      sector: stock.sector || 'N/A'
    };
  });

  const handleBuyStock = (record: any) => {
    setSelectedStock(record);
    setBuyModalVisible(true);
  };

  const handleBuyStockSubmit = async (data: any) => {
    try {
      // Find stock by symbol to get stockId
      const selectedStock = formattedStocksData.find(stock => stock.symbol === data.symbol);
      
      if (!selectedStock) {
        message.error('Stock information not found!');
        return;
      }

      const buyData = {
        stockId: selectedStock.id,
        quantity: data.quantity,
        orderType: data.orderType,
        price: data.price
      };

      const result = await buyStock(buyData);
      
      if (result && (result.id || result.transactionId)) {
        const transactionId = result.id || result.transactionId;
        message.success(`Stock purchase successful! Transaction: ${transactionId}`);
        setBuyModalVisible(false);
        setSelectedStock(null);
      } else {
        message.error('Stock purchase failed!');
      }
    } catch (error) {
      message.error('Stock purchase failed!');
    }
  };

  const handleViewDetail = (record: any) => {
    navigate(`/stock/${record.id}`);
  };

  // Show loading state
  if (stocksLoading) {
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
              onClick={() => navigate('/student-dashboard')}
              style={{ 
                color: 'white', 
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              Go Back
            </Button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={24} color="white" />
              <span style={{ color: 'white', fontSize: '18px', fontWeight: '500' }}>
                Stock Market
              </span>
            </div>
          </div>
        </Header>
        <Content style={{ padding: '24px', textAlign: 'center' }}>
          <Spin size="large" />
          <div style={{ marginTop: '16px', fontSize: '16px', color: '#666' }}>
            Loading stock list...
          </div>
        </Content>
      </Layout>
    );
  }

  // Show error state
  if (stocksError) {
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
              onClick={() => navigate('/student-dashboard')}
              style={{ 
                color: 'white', 
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              Go Back
            </Button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={24} color="white" />
              <span style={{ color: 'white', fontSize: '18px', fontWeight: '500' }}>
                Stock Market
              </span>
            </div>
          </div>
        </Header>
        <Content style={{ padding: '24px', textAlign: 'center' }}>
          <ErrorAlert
            type="error"
            title="Data Loading Error"
            description="Unable to load stock list. Please try again later."
          />
        </Content>
      </Layout>
    );
  }

  // Show empty state - but still show the table structure
  // if (!availableStocks || availableStocks.length === 0) {
  //   return (
  //     <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
  //       <Header style={{ 
  //         background: '#38576b', 
  //         padding: '0 24px', 
  //         display: 'flex', 
  //         alignItems: 'center',
  //         justifyContent: 'space-between',
  //         boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  //       }}>
  //         <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
  //           <Button 
  //             type="text" 
  //             icon={<ArrowLeft size={20} />}
  //             onClick={() => navigate('/student-dashboard')}
  //             style={{ 
  //               color: 'white', 
  //               fontSize: '16px',
  //               display: 'flex',
  //               alignItems: 'center',
  //               gap: '8px'
  //             }}
  //           >
  //             Back
  //           </Button>
  //           <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
  //             <TrendingUp size={24} color="white" />
  //             <span style={{ color: 'white', fontSize: '18px', fontWeight: '500' }}>
  //               Stock Market
  //             </span>
  //           </div>
  //         </div>
  //       </Header>
  //       <Content style={{ padding: '24px', textAlign: 'center' }}>
  //         <ErrorAlert
  //           type="info"
  //           title="Không có dữ liệu"
  //           description="Không có cổ phiếu nào trên thị trường. Vui lòng thử lại sau."
  //         />
  //       </Content>
  //     </Layout>
  //   );
  // }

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
            onClick={() => navigate('/student-dashboard')}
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
            <TrendingUp size={24} color="white" />
            <span style={{ color: 'white', fontSize: '18px', fontWeight: '500' }}>
              Stock Market
            </span>
          </div>
        </div>
        <div style={{ color: 'white', fontSize: '14px' }}>
          Last Updated: {new Date().toLocaleString('en-US')}
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        {/* Overview Statistics */}
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
              <Statistic 
                title="Total Stocks" 
                value={availableStocks.length} 
                valueStyle={{ color: '#38576b', fontSize: '24px', fontWeight: 'bold' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
              <Statistic 
                title="Gainers" 
                value={availableStocks.filter(s => parseFloat(String(s.changePercent || '0')) > 0).length} 
                valueStyle={{ color: '#3f8600', fontSize: '24px', fontWeight: 'bold' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
              <Statistic 
                title="Losers" 
                value={availableStocks.filter(s => parseFloat(String(s.changePercent || '0')) < 0).length} 
                valueStyle={{ color: '#cf1322', fontSize: '24px', fontWeight: 'bold' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
              <Statistic 
                title="Unchanged" 
                value={availableStocks.filter(s => parseFloat(String(s.changePercent || '0')) === 0).length} 
                valueStyle={{ color: '#666', fontSize: '24px', fontWeight: 'bold' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Stock List Table */}
        <Card 
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={20} />
              <span>Stock Market List</span>
            </div>
          }
          style={{ borderRadius: '8px' }}
        >
          <Table
            dataSource={availableStocks}
            pagination={false}
            size="middle"
            rowKey="symbol"
            style={{ marginTop: '16px' }}
            locale={{
              emptyText: (
                <div style={{ padding: '40px', textAlign: 'center', color: '#1890ff' }}>
                  <div style={{ fontSize: '16px', marginBottom: '8px' }}>No stocks available</div>
                  <div style={{ fontSize: '14px' }}>System is updating market data</div>
                </div>
              )
            }}
          >
            <Table.Column
              title="Code"
              dataIndex="symbol"
              key="symbol"
              width={100}
              fixed="left"
              render={(symbol) => (
                <div style={{ 
                  fontWeight: 'bold', 
                  color: '#38576b',
                  fontSize: '16px'
                }}>
                  {symbol}
                </div>
              )}
            />
            <Table.Column
              title="Company Name"
              dataIndex="name"
              key="name"
              width={250}
              fixed="left"
              render={(name, record) => (
                <div>
                  <div style={{ fontWeight: '500', fontSize: '14px' }}>{name}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>{record.sector || 'N/A'}</div>
                </div>
              )}
            />
            <Table.Column
              title="Current Price"
              dataIndex="currentPrice"
              key="currentPrice"
              width={140}
              align="right"
              render={(price) => (
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                  {price ? parseFloat(price).toLocaleString() : 'N/A'} VND
                </div>
              )}
              sorter={(a, b) => parseFloat(a.currentPrice || 0) - parseFloat(b.currentPrice || 0)}
            />
            <Table.Column
              title="Change (%)"
              dataIndex="changePercent"
              key="changePercent"
              width={120}
              align="right"
              render={(change) => {
                const changeValue = parseFloat(change || 0);
                return (
                  <div style={{ 
                    color: changeValue > 0 ? '#3f8600' : changeValue < 0 ? '#cf1322' : '#666',
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}>
                    {changeValue > 0 ? '+' : ''}{changeValue.toFixed(2)}%
                  </div>
                );
              }}
              sorter={(a, b) => parseFloat(a.changePercent || 0) - parseFloat(b.changePercent || 0)}
            />
            <Table.Column
              title="Volume"
              dataIndex="volume"
              key="volume"
              width={120}
              align="right"
              render={(volume) => (
                <div style={{ fontSize: '13px' }}>{volume ? volume.toLocaleString() : 'N/A'}</div>
              )}
            />
            <Table.Column
              title="Market Cap (B VND)"
              dataIndex="marketCap"
              key="marketCap"
              width={150}
              align="right"
              render={(marketCap) => (
                <div style={{ fontSize: '13px' }}>
                  {marketCap ? (parseFloat(marketCap) / 1000000000).toFixed(1) : 'N/A'}
                </div>
              )}
              sorter={(a, b) => parseFloat(a.marketCap || 0) - parseFloat(b.marketCap || 0)}
            />
            <Table.Column
              title="P/E"
              dataIndex="peRatio"
              key="peRatio"
              width={100}
              align="right"
              render={(pe) => (
                <div style={{ fontSize: '13px' }}>{pe ? parseFloat(pe).toFixed(1) : 'N/A'}</div>
              )}
              sorter={(a, b) => parseFloat(a.peRatio || 0) - parseFloat(b.peRatio || 0)}
            />
            <Table.Column
              title="Actions"
              key="action"
              width={180}
              fixed="right"
              align="center"
              render={(_, record) => (
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => handleViewDetail(record)}
                    style={{ 
                      fontSize: '12px',
                      fontWeight: '500',
                      color: '#38576b'
                    }}
                  >
                    Details
                  </Button>
                  <Button 
                    type="primary" 
                    size="small"
                    onClick={() => handleBuyStock(record)}
                    style={{ 
                      fontSize: '12px',
                      fontWeight: '500'
                    }}
                  >
                    Buy
                  </Button>
                </div>
              )}
            />
          </Table>
        </Card>
      </Content>

      <BuyStockModal
        visible={buyModalVisible}
        onCancel={() => {
          setBuyModalVisible(false);
          setSelectedStock(null);
        }}
        onConfirm={handleBuyStockSubmit}
        availableStocks={formattedStocksData}
        selectedStock={selectedStock}
        cashBalance={balanceData?.cashBalance || 0}
        loading={buyLoading}
      />
    </Layout>
  );
};

export default StockMarket;
