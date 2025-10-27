import React, { useState } from 'react';
import { Layout, Card, Row, Col, Statistic, Button, Tabs, Table, List, Avatar, Tag, Progress, Divider, Typography, message, Spin, Timeline } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import BuyStockModal from '../components/BuyStockModal';
import ErrorAlert from '../components/ErrorAlert';
import { ArrowLeft, TrendingUp, Newspaper } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { 
  useStock, 
  useStockPrices, 
  useStockNews, 
  useStockRatings,
  useCompanyInfo,
  useFinancials,
  useShareholders,
  useBuyStock,
  useBalance
} from '../hooks/useApi';
import { ERROR_MESSAGES } from '../config/api';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const StockDetail: React.FC = () => {
  const navigate = useNavigate();
  const { stockId } = useParams<{ stockId: string }>();
  const [buyModalVisible, setBuyModalVisible] = useState(false);

  // API hooks
  const { data: stockData, loading: stockLoading, error: stockError } = useStock(stockId || '');
  const { data: priceHistory, loading: priceLoading } = useStockPrices(stockId || '', {
    period: 'daily',
    limit: 30
  });
  const { data: newsData, loading: newsLoading } = useStockNews(stockId || '', 10);
  const { data: ratingsData, loading: ratingsLoading } = useStockRatings(stockId || '');
  const { data: companyInfo, loading: companyLoading } = useCompanyInfo(stockId || '', {
    includeHistory: true,
    historyLimit: 10,
    includeLeadership: true,
    leadershipLimit: 20,
    includeRedFlags: false
  });
  const { data: financialsData, loading: financialsLoading } = useFinancials(stockId || '', {
    limit: 10,
    sortOrder: 'desc',
    includeRedFlags: false
  });
  const { data: shareholdersData, loading: shareholdersLoading } = useShareholders(stockId || '', {
    limit: 20,
    sortOrder: 'asc',
    includeRedFlags: false
  });

  // Debug financials data
  console.log('📊 Financials data:', financialsData);
  console.log('👥 Shareholders data:', shareholdersData);
  
  // Helper function to get financials data
  const getFinancialsData = () => {
    if (!financialsData) return null;
    // If financialsData has data property, use it, otherwise use financialsData directly
    return financialsData.data || financialsData;
  };
  
  const financialsArray = getFinancialsData();
  console.log('📊 Financials array:', financialsArray);
  
  // Helper function to get shareholders data
  const getShareholdersData = () => {
    if (!shareholdersData) return null;
    // If shareholdersData has data property, use it, otherwise use shareholdersData directly
    return shareholdersData.data || shareholdersData;
  };
  
  const shareholdersArray = getShareholdersData();
  console.log('👥 Shareholders array:', shareholdersArray);
  
  const { data: balanceData } = useBalance();
  
  // Mutation hooks
  const { mutate: buyStock, loading: buyLoading } = useBuyStock();

  // Calculate derived values from API data
  const changeAmount = stockData ? (parseFloat(stockData.currentPrice) * parseFloat(stockData.changePercent) / 100) : 0;
  const marketCapFormatted = stockData ? `${(Number(stockData.marketCap) / 1000000000).toFixed(0)}B` : '0B';
  const volumeFormatted = stockData ? stockData.volume : '0M';

  // Debug price history data
  console.log('📈 Price history data:', priceHistory);
  
  // Format price history data for chart
  const chartData = priceHistory?.map(item => {
    // API trả về date dạng YYYY-MM-DD, format thành DD/MM
    let formattedDate = 'N/A';
    
    if (item.date) {
      try {
        const date = new Date(item.date);
        if (!isNaN(date.getTime())) {
          formattedDate = date.toLocaleDateString('vi-VN', { month: '2-digit', day: '2-digit' });
        }
      } catch (error) {
        console.warn('Invalid date format:', item.date);
      }
    }
    
    return {
      date: formattedDate,
      open: item.open || 0,
      high: item.high || 0,
      low: item.low || 0,
      close: item.close || 0,
      volume: item.volume || 0
    };
  }) || [];
  
  console.log('📊 Chart data:', chartData);
  
  // Fallback data if no price history available
  const finalChartData = chartData.length > 0 ? chartData : [
    { date: '01/01', open: 85000, high: 87000, low: 84000, close: 86000, volume: 1200000 },
    { date: '02/01', open: 86000, high: 88000, low: 85000, close: 87000, volume: 1500000 },
    { date: '03/01', open: 87000, high: 89000, low: 86000, close: 88000, volume: 1800000 },
    { date: '04/01', open: 88000, high: 90000, low: 87000, close: 89000, volume: 2000000 },
    { date: '05/01', open: 89000, high: 91000, low: 88000, close: 90000, volume: 1600000 },
    { date: '08/01', open: 90000, high: 92000, low: 89000, close: 91000, volume: 1400000 },
    { date: '09/01', open: 91000, high: 93000, low: 90000, close: 92000, volume: 1700000 },
    { date: '10/01', open: 92000, high: 94000, low: 91000, close: 93000, volume: 1900000 },
    { date: '11/01', open: 93000, high: 95000, low: 92000, close: 94000, volume: 2100000 },
    { date: '12/01', open: 94000, high: 96000, low: 93000, close: 95000, volume: 1800000 },
    { date: '15/01', open: 95000, high: 97000, low: 94000, close: 96000, volume: 2200000 },
    { date: '16/01', open: 96000, high: 98000, low: 95000, close: 97000, volume: 2000000 },
    { date: '17/01', open: 97000, high: 99000, low: 96000, close: 98000, volume: 2300000 },
    { date: '18/01', open: 98000, high: 100000, low: 97000, close: 99000, volume: 2500000 },
    { date: '19/01', open: 99000, high: 101000, low: 98000, close: 100000, volume: 2400000 },
    { date: '22/01', open: 100000, high: 102000, low: 99000, close: 101000, volume: 2600000 },
    { date: '23/01', open: 101000, high: 103000, low: 100000, close: 102000, volume: 2800000 },
    { date: '24/01', open: 102000, high: 104000, low: 101000, close: 103000, volume: 2700000 },
    { date: '25/01', open: 103000, high: 105000, low: 102000, close: 104000, volume: 2900000 },
    { date: '26/01', open: 104000, high: 106000, low: 103000, close: 105000, volume: 3000000 }
  ];

  // Format news data for display
  const formattedNewsData = newsData?.data?.map((item: any) => ({
    title: item.title,
    time: new Date(item.publishedAt).toLocaleString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit'
    }),
    source: item.source,
    sentiment: item.sentiment
  })) || [];

  // Format analyst ratings for display
  const ratingsArray = Array.isArray(ratingsData) ? ratingsData : ratingsData?.data || [];
  const formattedRatingsData = ratingsArray.map((item: any) => ({
    firm: item.firmName || item.analystName || 'N/A',
    rating: item.rating === 'buy' ? 'Mua' : item.rating === 'hold' ? 'Giữ' : 'Bán',
    target: item.targetPrice,
    change: 'Giữ nguyên' // This would need to be calculated based on previous ratings
  }));

  const handleBuyStock = () => {
    setBuyModalVisible(true);
  };

  const handleBuyStockSubmit = async (data: any) => {
    try {
      const result = await buyStock({
        stockId: stockData?.id || '',
        quantity: data.quantity,
        orderType: data.orderType,
        price: parseFloat(data.price) // Convert string to number
      });
      
      if (result && (result.id || result.transactionId)) {
        const transactionId = result.id || result.transactionId;
        message.success(`Stock purchase successful! Transaction: ${transactionId}`);
        setBuyModalVisible(false);
      } else {
        message.error('Stock purchase failed!');
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : ERROR_MESSAGES.SERVER_ERROR);
    }
  };

  const tabItems = [
    {
      key: 'overview',
      label: 'Overview',
      children: (
        <div>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={8}>
              <Card style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Current Price"
                    value={parseFloat(stockData?.currentPrice || '0') || 0}
                    precision={0}
                    valueStyle={{ color: (parseFloat(stockData?.changePercent || '0') || 0) > 0 ? '#3f8600' : '#cf1322', fontSize: '24px' }}
                    suffix="VND"
                  />
                  <div style={{ marginTop: 8 }}>
                    <Text style={{ color: (parseFloat(stockData?.changePercent || '0') || 0) > 0 ? '#3f8600' : '#cf1322' }}>
                      {(parseFloat(stockData?.changePercent || '0') || 0) > 0 ? '+' : ''}{changeAmount.toFixed(0)} ({(parseFloat(stockData?.changePercent || '0') || 0) > 0 ? '+' : ''}{(parseFloat(stockData?.changePercent || '0') || 0).toFixed(2)}%)
                    </Text>
                  </div>
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Market Cap"
                    value={marketCapFormatted}
                    valueStyle={{ fontSize: '18px' }}
                    suffix="VND"
                  />
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Trading Volume"
                    value={volumeFormatted}
                    valueStyle={{ fontSize: '18px' }}
                  />
                </div>
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={12}>
              <Card title="Basic Information" style={{ height: '100%' }}>
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <div style={{ marginBottom: 12 }}>
                      <Text strong>P/E Ratio:</Text>
                      <Text style={{ marginLeft: 8 }}>{stockData?.peRatio || 'N/A'}</Text>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <Text strong>P/B Ratio:</Text>
                      <Text style={{ marginLeft: 8 }}>{stockData?.pbRatio || 'N/A'}</Text>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <Text strong>EPS:</Text>
                      <Text style={{ marginLeft: 8 }}>{stockData?.eps ? parseFloat(stockData.eps).toLocaleString() : 'N/A'} VND</Text>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <Text strong>ROE:</Text>
                      <Text style={{ marginLeft: 8 }}>{stockData?.roe || 'N/A'}%</Text>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: 12 }}>
                      <Text strong>Beta:</Text>
                      <Text style={{ marginLeft: 8 }}>{stockData?.beta || 'N/A'}</Text>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <Text strong>Dividend:</Text>
                      <Text style={{ marginLeft: 8 }}>{stockData?.dividend ? parseFloat(stockData.dividend).toLocaleString() : 'N/A'} VND</Text>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <Text strong>Dividend Yield:</Text>
                      <Text style={{ marginLeft: 8 }}>{stockData?.dividendYield || 'N/A'}%</Text>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <Text strong>Exchange:</Text>
                      <Text style={{ marginLeft: 8 }}>{stockData?.exchange || 'N/A'}</Text>
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Phân tích kỹ thuật" style={{ height: '100%' }}>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>RSI (14):</span>
                    <span style={{ 
                      color: (parseFloat(stockData?.rsi14 || '0') || 0) > 70 ? '#cf1322' : (parseFloat(stockData?.rsi14 || '0') || 0) < 30 ? '#3f8600' : '#1890ff', 
                      fontWeight: 'bold' 
                    }}>
                      {stockData?.rsi14 || 'N/A'}
                    </span>
                  </div>
                  <Progress 
                    percent={parseFloat(stockData?.rsi14 || '0') || 0} 
                    strokeColor={(parseFloat(stockData?.rsi14 || '0') || 0) > 70 ? '#cf1322' : (parseFloat(stockData?.rsi14 || '0') || 0) < 30 ? '#3f8600' : '#1890ff'} 
                    showInfo={false} 
                  />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>MACD:</span>
                    <span style={{ 
                      color: stockData?.macdSignal === 'positive' ? '#3f8600' : '#cf1322', 
                      fontWeight: 'bold' 
                    }}>
                      {stockData?.macdSignal === 'positive' ? 'Positive' : 'Negative'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>MACD Value:</span>
                    <span style={{ fontWeight: 'bold' }}>{stockData?.macdValue ? parseFloat(stockData.macdValue).toLocaleString() : 'N/A'}</span>
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>MA 20:</span>
                    <span style={{ color: '#722ed1', fontWeight: 'bold' }}>
                      {stockData?.ma20 ? `${parseFloat(stockData.ma20).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>MA 50:</span>
                    <span style={{ color: '#fa8c16', fontWeight: 'bold' }}>
                      {stockData?.ma50 ? `${parseFloat(stockData.ma50).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>MA 200:</span>
                    <span style={{ color: '#13c2c2', fontWeight: 'bold' }}>
                      {stockData?.ma200 ? `${parseFloat(stockData.ma200).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={12}>
              <Card title="Trading Information" style={{ height: '100%' }} bodyStyle={{ padding: '16px' }}>
                <Row gutter={[12, 12]}>
                  <Col span={12}>
                    <div style={{ marginBottom: 8 }}>
                      <Text strong>Support Level:</Text>
                      <Text style={{ marginLeft: 8, color: '#3f8600', fontWeight: 'bold' }}>
                        {stockData?.supportLevel ? `${parseFloat(stockData.supportLevel).toLocaleString()} VND` : 'N/A'}
                      </Text>
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <Text strong>Resistance Level:</Text>
                      <Text style={{ marginLeft: 8, color: '#cf1322', fontWeight: 'bold' }}>
                        {stockData?.resistanceLevel ? `${parseFloat(stockData.resistanceLevel).toLocaleString()} VND` : 'N/A'}
                      </Text>
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <Text strong>Volatility:</Text>
                      <Text style={{ marginLeft: 8 }}>{stockData?.volatility || 'N/A'}%</Text>
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <Text strong>Price Target:</Text>
                      <Text style={{ marginLeft: 8, color: '#1890ff', fontWeight: 'bold' }}>
                        {stockData?.priceTarget ? `${parseFloat(stockData.priceTarget).toLocaleString()} VND` : 'N/A'}
                      </Text>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: 8 }}>
                      <Text strong>Analyst Consensus:</Text>
                      <Text style={{ 
                        marginLeft: 8, 
                        color: stockData?.analystConsensus === 'buy' ? '#3f8600' : 
                               stockData?.analystConsensus === 'sell' ? '#cf1322' : '#fa8c16',
                        fontWeight: 'bold'
                      }}>
                        {stockData?.analystConsensus === 'buy' ? 'Buy' : 
                         stockData?.analystConsensus === 'sell' ? 'Sell' : 
                         stockData?.analystConsensus === 'hold' ? 'Hold' : 'N/A'}
                      </Text>
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <Text strong>Market Status:</Text>
                      <Text style={{ 
                        marginLeft: 8, 
                        color: stockData?.marketStatus === 'open' ? '#3f8600' : '#cf1322',
                        fontWeight: 'bold'
                      }}>
                        {stockData?.marketStatus === 'open' ? 'Open' : 
                         stockData?.marketStatus === 'closed' ? 'Closed' : 
                         stockData?.marketStatus || 'N/A'}
                      </Text>
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <Text strong>Next Earnings:</Text>
                      <Text style={{ marginLeft: 8 }}>
                        {stockData?.nextEarningsDate ? 
                          new Date(stockData.nextEarningsDate).toLocaleDateString('vi-VN') : 'N/A'}
                      </Text>
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <Text strong>Ex-Dividend Date:</Text>
                      <Text style={{ marginLeft: 8 }}>
                        {stockData?.exDividendDate ? 
                          new Date(stockData.exDividendDate).toLocaleDateString('vi-VN') : 'N/A'}
                      </Text>
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Today's Trading Session" style={{ height: '100%' }}>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Open Price:</span>
                    <span style={{ fontWeight: 'bold' }}>
                      {stockData?.high52w ? `${parseFloat(stockData.high52w).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>High Price:</span>
                    <span style={{ color: '#3f8600', fontWeight: 'bold' }}>
                      {stockData?.high52w ? `${parseFloat(stockData.high52w).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Low Price:</span>
                    <span style={{ color: '#cf1322', fontWeight: 'bold' }}>
                      {stockData?.low52w ? `${parseFloat(stockData.low52w).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Current Price:</span>
                    <span style={{ fontWeight: 'bold' }}>
                      {stockData?.currentPrice ? `${parseFloat(stockData.currentPrice).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>52W High:</span>
                    <span style={{ color: '#666' }}>
                      {stockData?.high52w ? `${parseFloat(stockData.high52w).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col span={24}>
              <Card title="Price and Volume Chart">
                {priceLoading ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Spin size="large" />
                    <div style={{ marginTop: 16, color: '#666' }}>Loading chart data...</div>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={finalChartData}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38576b" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#38576b" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" stroke="#666" fontSize={12} />
                    <YAxis stroke="#666" fontSize={12} tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
                    <Tooltip 
                      formatter={(value, name) => {
                        if (name === 'close') {
                          return [`${(value as number).toLocaleString()} VND`, 'Close Price'];
                        } else if (name === 'volume') {
                          return [`${(value as number).toLocaleString()}`, 'Volume'];
                        }
                        return [value, name];
                      }}
                      labelFormatter={(label) => `Date: ${label}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="close"
                      stroke="#38576b"
                      fillOpacity={1}
                      fill="url(#colorPrice)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
                )}
              </Card>
            </Col>
          </Row>
        </div>
      )
    },
    {
      key: 'news',
      label: 'News',
      children: (
        <div>
          <Card title="Latest News">
                  {formattedNewsData.length === 0 && !newsLoading ? (
                    <div style={{ padding: '20px', textAlign: 'center' }}>
                      <ErrorAlert
                        type="info"
                        title="No News"
                        description="No news related to this stock."
                      />
                    </div>
                  ) : (
                    <List
                      dataSource={formattedNewsData}
                      loading={newsLoading}
                      renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Avatar style={{ backgroundColor: '#1890ff' }}>
                        <Newspaper size={16} />
                      </Avatar>
                    }
                    title={item.title}
                    description={
                      <div>
                        <div>{item.source} • {item.time}</div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
                  )}
          </Card>
        </div>
      )
    },
    {
      key: 'company',
      label: 'Company Information',
      children: (
        <div>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={12}>
              <Card title="Basic Information" style={{ height: '100%' }}>
                <div style={{ marginBottom: 16 }}>
                  <Text strong>Full Name:</Text>
                  <Text style={{ marginLeft: 8 }}>{companyInfo?.full_name || stockData?.name || 'N/A'}</Text>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <Text strong>Stock Symbol:</Text>
                  <Text style={{ marginLeft: 8 }}>{stockData?.symbol || 'N/A'}</Text>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <Text strong>Exchange:</Text>
                  <Text style={{ marginLeft: 8 }}>{stockData?.exchange || 'N/A'}</Text>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <Text strong>Sector:</Text>
                  <Text style={{ marginLeft: 8 }}>{stockData?.sector || 'N/A'}</Text>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <Text strong>Industry:</Text>
                  <Text style={{ marginLeft: 8 }}>{stockData?.industry || 'N/A'}</Text>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <Text strong>Founded Year:</Text>
                  <Text style={{ marginLeft: 8 }}>{companyInfo?.founded_year || 'N/A'}</Text>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <Text strong>Headquarters:</Text>
                  <Text style={{ marginLeft: 8 }}>{companyInfo?.headquarters || 'N/A'}</Text>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <Text strong>Website:</Text>
                  <Text style={{ marginLeft: 8 }}>
                    {companyInfo?.website ? (
                      <a href={companyInfo.website} target="_blank" rel="noopener noreferrer">
                        {companyInfo.website}
                      </a>
                    ) : 'N/A'}
                  </Text>
                </div>
                <div>
                  <Text strong>Phone:</Text>
                  <Text style={{ marginLeft: 8 }}>{companyInfo?.phone || 'N/A'}</Text>
                </div>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Leadership" style={{ height: '100%' }}>
                {companyLoading ? (
                  <div style={{ textAlign: 'center', padding: '20px' }}>
                    <Spin size="small" />
                  </div>
                ) : companyInfo?.leadership && companyInfo.leadership.length > 0 ? (
                  <List
                    dataSource={companyInfo.leadership}
                    renderItem={(item) => (
                      <List.Item>
                        <List.Item.Meta
                          title={item.position}
                          description={`${item.name} - ${item.experience_years} years experience`}
                        />
                      </List.Item>
                    )}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    No leadership information
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          <Card title="Company History" style={{ marginBottom: 24 }}>
            {companyLoading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin size="large" />
              </div>
            ) : companyInfo?.history && companyInfo.history.length > 0 ? (
              <Timeline
                items={companyInfo.history.map((event) => ({
                  children: (
                    <div>
                      <Text strong>{event.year}</Text>
                      <div style={{ marginTop: 4 }}>
                        <Text strong style={{ color: '#1890ff' }}>
                          {event.event_title}
                        </Text>
                      </div>
                      <div style={{ marginTop: 4, color: '#666' }}>
                        {event.event_description}
                      </div>
                    </div>
                  ),
                }))}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                No company history information
              </div>
            )}
          </Card>

          <Card title="Legal Information">
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <div style={{ marginBottom: 12 }}>
                  <Text strong>Tax Code:</Text>
                  <Text style={{ marginLeft: 8 }}>{companyInfo?.tax_code || 'N/A'}</Text>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <Text strong>Securities Code:</Text>
                  <Text style={{ marginLeft: 8 }}>{stockData?.symbol || 'N/A'}</Text>
                </div>
                <div>
                  <Text strong>Listing Date:</Text>
                  <Text style={{ marginLeft: 8 }}>
                    {companyInfo?.listing_date ? new Date(companyInfo.listing_date).toLocaleDateString('vi-VN') : 'N/A'}
                  </Text>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ marginBottom: 12 }}>
                  <Text strong>Charter Capital:</Text>
                  <Text style={{ marginLeft: 8 }}>
                    {companyInfo?.charter_capital ? `${(companyInfo.charter_capital / 1000000000).toLocaleString()}B VND` : 'N/A'}
                  </Text>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <Text strong>Outstanding Shares:</Text>
                  <Text style={{ marginLeft: 8 }}>{stockData?.sharesOutstanding ? Number(stockData.sharesOutstanding).toLocaleString() : 'N/A'}</Text>
                </div>
                <div>
                  <Text strong>Par Value:</Text>
                  <Text style={{ marginLeft: 8 }}>
                    {companyInfo?.par_value ? `${companyInfo.par_value.toLocaleString()} VND` : 'N/A'}
                  </Text>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ marginBottom: 12 }}>
                  <Text strong>Registration Date:</Text>
                  <Text style={{ marginLeft: 8 }}>
                    {companyInfo?.registration_date ? new Date(companyInfo.registration_date).toLocaleDateString('vi-VN') : 'N/A'}
                  </Text>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <Text strong>Licensing Authority:</Text>
                  <Text style={{ marginLeft: 8 }}>{companyInfo?.licensingAuthority || 'N/A'}</Text>
                </div>
                <div>
                  <Text strong>Status:</Text>
                  <Tag color={companyInfo?.status === 'Normal Operation' ? 'green' : 'orange'}>
                    {companyInfo?.status || 'N/A'}
                  </Tag>
                </div>
              </Col>
            </Row>
          </Card>
        </div>
      )
    },
    {
      key: 'financials-detail',
      label: 'Financial Reports',
      children: (
        <div>
          <Card title="Income Statement" style={{ marginBottom: 24 }}>
            {financialsLoading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin size="large" />
              </div>
            ) : financialsArray && financialsArray.length > 0 ? (
              <Table
                dataSource={financialsArray}
                columns={[
                  { title: 'Period', dataIndex: 'period', key: 'period' },
                  { 
                    title: 'Revenue (B VND)', 
                    dataIndex: 'revenue', 
                    key: 'revenue', 
                    render: (value) => `${(value / 1000000000000).toFixed(1)}` 
                  },
                  { 
                    title: 'Profit (B VND)', 
                    dataIndex: 'profit', 
                    key: 'profit', 
                    render: (value) => `${(value / 1000000000000).toFixed(1)}` 
                  },
                  { 
                    title: 'EPS (VND)', 
                    dataIndex: 'eps', 
                    key: 'eps', 
                    render: (value) => value.toLocaleString() 
                  },
                  { 
                    title: 'Growth (%)', 
                    dataIndex: 'growth_percent', 
                    key: 'growth_percent', 
                    render: (value) => (
                      <Text style={{ color: value > 0 ? '#3f8600' : '#cf1322' }}>
                        {value > 0 ? '+' : ''}{value}%
                      </Text>
                    )
                  },
                ]}
                pagination={false}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                No financial report data
              </div>
            )}
          </Card>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={12}>
              <Card title="Balance Sheet" style={{ height: '100%' }}>
                {financialsLoading ? (
                  <div style={{ textAlign: 'center', padding: '20px' }}>
                    <Spin size="small" />
                  </div>
                ) : financialsArray && financialsArray.length > 0 ? (
                  <>
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span>Current Assets:</span>
                        <span style={{ fontWeight: 'bold' }}>
                          {financialsArray[0] ? `${(financialsArray[0].current_assets / 1000000000000).toFixed(1)}B VND` : 'N/A'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span>Long-term Assets:</span>
                        <span style={{ fontWeight: 'bold' }}>
                          {financialsArray[0] ? `${(financialsArray[0].long_term_assets / 1000000000000).toFixed(1)}B VND` : 'N/A'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span>Total Assets:</span>
                        <span style={{ fontWeight: 'bold', color: '#38576b' }}>
                          {financialsArray[0] ? `${(financialsArray[0].total_assets / 1000000000000).toFixed(1)}B VND` : 'N/A'}
                        </span>
                      </div>
                    </div>
                    <Divider />
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span>Short-term Debt:</span>
                        <span style={{ fontWeight: 'bold' }}>
                          {financialsArray[0] ? `${(financialsArray[0].short_term_debt / 1000000000000).toFixed(1)}B VND` : 'N/A'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span>Long-term Debt:</span>
                        <span style={{ fontWeight: 'bold' }}>
                          {financialsArray[0] ? `${(financialsArray[0].long_term_debt / 1000000000000).toFixed(1)}B VND` : 'N/A'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span>Equity:</span>
                        <span style={{ fontWeight: 'bold', color: '#3f8600' }}>
                          {financialsArray[0] ? `${(financialsArray[0].equity / 1000000000000).toFixed(1)}B VND` : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    No balance sheet data
                  </div>
                )}
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Cash Flow Statement" style={{ height: '100%' }}>
                {financialsLoading ? (
                  <div style={{ textAlign: 'center', padding: '20px' }}>
                    <Spin size="small" />
                  </div>
                ) : financialsArray && financialsArray.length > 0 ? (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>Operating Cash Flow:</span>
                      <span style={{ 
                        fontWeight: 'bold', 
                        color: financialsArray[0].operating_cash_flow >= 0 ? '#3f8600' : '#cf1322' 
                      }}>
                        {financialsArray[0] ? 
                          `${financialsArray[0].operating_cash_flow >= 0 ? '+' : ''}${(financialsArray[0].operating_cash_flow / 1000000000000).toFixed(1)}B VND` : 
                          'N/A'
                        }
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>Investing Cash Flow:</span>
                      <span style={{ 
                        fontWeight: 'bold', 
                        color: financialsArray[0].investing_cash_flow >= 0 ? '#3f8600' : '#cf1322' 
                      }}>
                        {financialsArray[0] ? 
                          `${financialsArray[0].investing_cash_flow >= 0 ? '+' : ''}${(financialsArray[0].investing_cash_flow / 1000000000000).toFixed(1)}B VND` : 
                          'N/A'
                        }
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>Financing Cash Flow:</span>
                      <span style={{ 
                        fontWeight: 'bold', 
                        color: financialsArray[0].financing_cash_flow >= 0 ? '#3f8600' : '#cf1322' 
                      }}>
                        {financialsArray[0] ? 
                          `${financialsArray[0].financing_cash_flow >= 0 ? '+' : ''}${(financialsArray[0].financing_cash_flow / 1000000000000).toFixed(1)}B VND` : 
                          'N/A'
                        }
                      </span>
                    </div>
                    <Divider />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Net Cash Change:</span>
                      <span style={{ 
                        fontWeight: 'bold', 
                        color: financialsArray[0].net_cash_change >= 0 ? '#3f8600' : '#cf1322' 
                      }}>
                        {financialsArray[0] ? 
                          `${financialsArray[0].net_cash_change >= 0 ? '+' : ''}${(financialsArray[0].net_cash_change / 1000000000000).toFixed(1)}B VND` : 
                          'N/A'
                        }
                      </span>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    No cash flow data
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          <Card title="Key Financial Ratios">
            {financialsLoading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin size="large" />
              </div>
            ) : financialsArray && financialsArray.length > 0 ? (
              <Row gutter={[16, 16]}>
                <Col span={6}>
                  <Statistic
                    title="ROE"
                    value={financialsArray[0]?.roe || 0}
                    suffix="%"
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="ROA"
                    value={financialsArray[0]?.roa || 0}
                    suffix="%"
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Debt/Equity"
                    value={financialsArray[0]?.debt_equity_ratio || 0}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Col>
                <Col span={6}>
                  <Statistic
                    title="Current Ratio"
                    value={financialsArray[0]?.current_ratio || 0}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Col>
              </Row>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                No financial ratios data
              </div>
            )}
          </Card>
        </div>
      )
    },
    {
      key: 'shareholders',
      label: 'Shareholder Information',
      children: (
        <div>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={12}>
              <Card title="Basic Shareholders" style={{ height: '100%' }}>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Insider Ownership:</span>
                    <span style={{ fontWeight: 'bold' }}>{stockData?.insiderOwnership || 'N/A'}%</span>
                  </div>
                  <Progress percent={Number(stockData?.insiderOwnership) || 0} strokeColor="#1890ff" showInfo={false} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Institutional Ownership:</span>
                    <span style={{ fontWeight: 'bold' }}>{stockData?.institutionalOwnership || 'N/A'}%</span>
                  </div>
                  <Progress percent={Number(stockData?.institutionalOwnership) || 0} strokeColor="#3f8600" showInfo={false} />
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Outstanding Shares:</span>
                    <span style={{ fontWeight: 'bold' }}>{stockData?.sharesOutstanding ? Number(stockData.sharesOutstanding).toLocaleString() : 'N/A'}</span>
                  </div>
                </div>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Dividend History" style={{ height: '100%' }}>
                <List
                  dataSource={[
                    { year: '2023', dividend: 1500, yield: 3.3 },
                    { year: '2022', dividend: 1200, yield: 2.8 },
                    { year: '2021', dividend: 1000, yield: 2.5 },
                    { year: '2020', dividend: 800, yield: 2.1 },
                  ]}
                  renderItem={(item) => (
                    <List.Item>
                      <List.Item.Meta
                        title={`Year ${item.year}`}
                        description={`Dividend: ${item.dividend.toLocaleString()} VND`}
                      />
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 'bold', color: '#3f8600' }}>
                          {item.yield}%
                        </div>
                      </div>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          </Row>

          <Card title="Top Shareholders" style={{ marginBottom: 24 }}>
            {shareholdersLoading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin size="large" />
              </div>
            ) : shareholdersArray && shareholdersArray.length > 0 ? (
              <Table
                dataSource={shareholdersArray}
              columns={[
                { title: 'Rank', dataIndex: 'rank', key: 'rank', width: 80 },
                { title: 'Shareholder Name', dataIndex: 'name', key: 'name' },
                { 
                  title: 'Shares', 
                  dataIndex: 'shares', 
                  key: 'shares',
                  render: (value) => value.toLocaleString()
                },
                { 
                  title: 'Percentage (%)', 
                  dataIndex: 'percentage', 
                  key: 'percentage',
                  render: (value) => (
                    <Progress 
                      percent={value} 
                      size="small" 
                      strokeColor={value > 10 ? '#3f8600' : value > 5 ? '#1890ff' : '#fa8c16'}
                    />
                  )
                },
                { 
                  title: 'Type', 
                  dataIndex: 'type', 
                  key: 'type',
                  render: (type) => (
                    <Tag color={type === 'institutional' ? 'blue' : 'green'}>
                      {type === 'institutional' ? 'Institutional' : 'Individual'}
                    </Tag>
                  )
                },
              ]}
              pagination={false}
            />
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                No shareholder information
              </div>
            )}
          </Card>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={12}>
              <Card title="Ownership Structure" style={{ height: '100%' }}>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Insider Ownership:</span>
                    <span style={{ fontWeight: 'bold' }}>{stockData?.insiderOwnership || 'N/A'}%</span>
                  </div>
                  <Progress percent={Number(stockData?.insiderOwnership) || 0} strokeColor="#1890ff" showInfo={false} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Institutional Ownership:</span>
                    <span style={{ fontWeight: 'bold' }}>{stockData?.institutionalOwnership || 'N/A'}%</span>
                  </div>
                  <Progress percent={Number(stockData?.institutionalOwnership) || 0} strokeColor="#3f8600" showInfo={false} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Individual Shareholders:</span>
                    <span style={{ fontWeight: 'bold' }}>40%</span>
                  </div>
                  <Progress percent={40} strokeColor="#fa8c16" showInfo={false} />
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Float Shares:</span>
                    <span style={{ fontWeight: 'bold' }}>{stockData?.floatShares ? Number(stockData.floatShares).toLocaleString() : 'N/A'}</span>
                  </div>
                </div>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Recent Insider Trading" style={{ height: '100%' }}>
                <List
                  dataSource={[
                    { name: 'John Smith', position: 'CEO', action: 'Buy', shares: 10000, date: '15/01/2024', price: 45000 },
                    { name: 'Jane Doe', position: 'CFO', action: 'Sell', shares: 5000, date: '10/01/2024', price: 44000 },
                    { name: 'Mike Johnson', position: 'CTO', action: 'Buy', shares: 8000, date: '05/01/2024', price: 43000 },
                    { name: 'Sarah Wilson', position: 'COO', action: 'Buy', shares: 12000, date: '02/01/2024', price: 42000 },
                  ]}
                  renderItem={(item) => (
                    <List.Item>
                      <List.Item.Meta
                        title={`${item.name} - ${item.position}`}
                        description={`${item.action} ${item.shares.toLocaleString()} shares`}
                      />
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 'bold' }}>
                          {item.price.toLocaleString()} VND
                        </div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          {item.date}
                        </div>
                      </div>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          </Row>

          <Card title="Ownership Change History">
            <Table
              dataSource={[
                { date: '15/01/2024', change: 'Increase', shares: 10000, reason: 'Additional purchase from market' },
                { date: '10/01/2024', change: 'Decrease', shares: 5000, reason: 'Partial sale' },
                { date: '05/01/2024', change: 'Increase', shares: 8000, reason: 'Stock bonus received' },
                { date: '02/01/2024', change: 'Increase', shares: 12000, reason: 'Purchase from other shareholders' },
                { date: '28/12/2023', change: 'Decrease', shares: 3000, reason: 'Transfer' },
              ]}
              columns={[
                { title: 'Date', dataIndex: 'date', key: 'date' },
                { 
                  title: 'Change', 
                  dataIndex: 'change', 
                  key: 'change',
                  render: (change) => (
                    <Tag color={change === 'Increase' ? 'green' : 'red'}>
                      {change}
                    </Tag>
                  )
                },
                { 
                  title: 'Shares', 
                  dataIndex: 'shares', 
                  key: 'shares',
                  render: (value) => value.toLocaleString()
                },
                { title: 'Reason', dataIndex: 'reason', key: 'reason' },
              ]}
              pagination={false}
            />
          </Card>
        </div>
      )
    },
    {
      key: 'analysis',
      label: 'Analysis',
      children: (
        <div>
          <Card title="Analyst Ratings" style={{ marginBottom: 24 }}>
            {ratingsLoading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <div style={{ marginTop: 16, color: '#666' }}>Loading analyst ratings...</div>
              </div>
            ) : formattedRatingsData.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center' }}>
                <ErrorAlert
                  type="info"
                  title="No Ratings"
                  description="No analyst ratings available for this stock."
                />
              </div>
            ) : (
              <Table
                dataSource={formattedRatingsData}
                columns={[
                  { title: 'Firm', dataIndex: 'firm', key: 'firm' },
                  { 
                    title: 'Rating', 
                    dataIndex: 'rating', 
                    key: 'rating',
                    render: (rating) => (
                      <Tag color={rating === 'Buy' ? 'green' : rating === 'Hold' ? 'orange' : 'red'}>
                        {rating}
                      </Tag>
                    )
                  },
                  { title: 'Price Target', dataIndex: 'target', key: 'target', render: (value) => `${value.toLocaleString()} VND` },
                  { 
                    title: 'Change', 
                    dataIndex: 'change', 
                    key: 'change',
                    render: (change) => (
                      <Text style={{ color: change === 'Increase' ? '#3f8600' : change === 'Decrease' ? '#cf1322' : '#666' }}>
                        {change}
                      </Text>
                    )
                  },
                ]}
                pagination={false}
              />
            )}
          </Card>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={12}>
              <Card title="Phân tích kỹ thuật" style={{ height: '100%' }}>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>RSI (14):</span>
                    <span style={{ 
                      color: (parseFloat(stockData?.rsi14 || '0') || 0) > 70 ? '#cf1322' : (parseFloat(stockData?.rsi14 || '0') || 0) < 30 ? '#3f8600' : '#1890ff',
                      fontWeight: 'bold'
                    }}>
                      {stockData?.rsi14 || 'N/A'}
                    </span>
                  </div>
                  <Progress 
                    percent={parseFloat(stockData?.rsi14 || '0') || 0} 
                    strokeColor={(parseFloat(stockData?.rsi14 || '0') || 0) > 70 ? '#cf1322' : (parseFloat(stockData?.rsi14 || '0') || 0) < 30 ? '#3f8600' : '#1890ff'} 
                    showInfo={false} 
                  />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>MACD:</span>
                    <span style={{ 
                      color: stockData?.macdSignal === 'positive' ? '#3f8600' : '#cf1322',
                      fontWeight: 'bold'
                    }}>
                      {stockData?.macdSignal === 'positive' ? 'Positive' : 'Negative'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>MACD Value:</span>
                    <span style={{ fontWeight: 'bold' }}>{stockData?.macdValue ? parseFloat(stockData.macdValue).toLocaleString() : 'N/A'}</span>
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>MA 20:</span>
                    <span style={{ color: '#722ed1', fontWeight: 'bold' }}>
                      {stockData?.ma20 ? `${parseFloat(stockData.ma20).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>MA 50:</span>
                    <span style={{ color: '#fa8c16', fontWeight: 'bold' }}>
                      {stockData?.ma50 ? `${parseFloat(stockData.ma50).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>MA 200:</span>
                    <span style={{ color: '#13c2c2', fontWeight: 'bold' }}>
                      {stockData?.ma200 ? `${parseFloat(stockData.ma200).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                </div>
                <Divider />
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span>Support Level:</span>
                    <span style={{ color: '#3f8600', fontWeight: 'bold' }}>
                      {stockData?.supportLevel ? `${parseFloat(stockData.supportLevel).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Resistance Level:</span>
                    <span style={{ color: '#cf1322', fontWeight: 'bold' }}>
                      {stockData?.resistanceLevel ? `${parseFloat(stockData.resistanceLevel).toLocaleString()} VND` : 'N/A'}
                    </span>
                  </div>
                </div>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Price Forecast" style={{ height: '100%' }}>
                <div style={{ textAlign: 'center', marginBottom: 16 }}>
                  <Title level={3} style={{ color: '#38576b' }}>
                    {stockData?.currentPrice ? parseFloat(stockData.currentPrice).toLocaleString() : 'N/A'} VND
                  </Title>
                  <Text type="secondary">Current Price</Text>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span>Average Target:</span>
                  <span style={{ fontWeight: 'bold', color: '#3f8600' }}>
                    {stockData?.priceTarget ? parseFloat(stockData.priceTarget).toLocaleString() : 'N/A'} VND
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span>Highest Target:</span>
                    <span style={{ fontWeight: 'bold', color: '#3f8600' }}>
                      {stockData?.high52w ? parseFloat(stockData.high52w).toLocaleString() : 'N/A'} VND
                    </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span>Lowest Target:</span>
                  <span style={{ fontWeight: 'bold', color: '#cf1322' }}>
                    {stockData?.low52w ? parseFloat(stockData.low52w).toLocaleString() : 'N/A'} VND
                  </span>
                </div>
                <Divider />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Potential Upside:</span>
                  <span style={{ 
                    fontWeight: 'bold', 
                    color: stockData?.priceTarget && stockData?.currentPrice ? 
                      (parseFloat(stockData.priceTarget) > parseFloat(stockData.currentPrice) ? '#3f8600' : '#cf1322') : '#666'
                  }}>
                    {stockData?.priceTarget && stockData?.currentPrice ? 
                      `${((parseFloat(stockData.priceTarget) - parseFloat(stockData.currentPrice)) / parseFloat(stockData.currentPrice) * 100).toFixed(1)}%` : 
                      'N/A'
                    }
                  </span>
                </div>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Risks and Opportunities" style={{ height: '100%' }}>
                <div style={{ marginBottom: 16 }}>
                  <Text strong style={{ color: '#3f8600' }}>Opportunities:</Text>
                  <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                    <li>Analyst Consensus: <Tag color="green">{stockData?.analystConsensus === 'buy' ? 'Buy' : stockData?.analystConsensus === 'sell' ? 'Sell' : 'Hold'}</Tag></li>
                    <li>Potential Upside: {stockData?.priceTarget && stockData?.currentPrice ? 
                      `${((parseFloat(stockData.priceTarget) - parseFloat(stockData.currentPrice)) / parseFloat(stockData.currentPrice) * 100).toFixed(1)}%` : 'N/A'}</li>
                    <li>Volatility: {stockData?.volatility || 'N/A'}%</li>
                    <li>Beta: {stockData?.beta || 'N/A'}</li>
                  </ul>
                </div>
                <div>
                  <Text strong style={{ color: '#cf1322' }}>Risks:</Text>
                  <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                    <li>RSI: {(parseFloat(stockData?.rsi14 || '0') || 0) > 70 ? 'Overbought' : (parseFloat(stockData?.rsi14 || '0') || 0) < 30 ? 'Oversold' : 'Neutral'}</li>
                    <li>MACD: {stockData?.macdSignal === 'positive' ? 'Positive' : 'Negative'}</li>
                    <li>Support Distance: {stockData?.supportLevel && stockData?.currentPrice ? 
                      `${(((parseFloat(stockData.currentPrice) - parseFloat(stockData.supportLevel)) / parseFloat(stockData.currentPrice)) * 100).toFixed(1)}%` : 'N/A'}</li>
                    <li>Resistance Distance: {stockData?.resistanceLevel && stockData?.currentPrice ? 
                      `${(((parseFloat(stockData.resistanceLevel) - parseFloat(stockData.currentPrice)) / parseFloat(stockData.currentPrice)) * 100).toFixed(1)}%` : 'N/A'}</li>
                  </ul>
                </div>
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={24}>
              <Card title="Fundamental Analysis">
                <Row gutter={[16, 16]}>
                  <Col span={8}>
                    <div style={{ textAlign: 'center', padding: '20px', border: '1px solid #f0f0f0', borderRadius: '8px' }}>
                      <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#38576b', marginBottom: '8px' }}>
                        {stockData?.peRatio || 'N/A'}
                      </div>
                      <div style={{ color: '#666' }}>P/E Ratio</div>
                      <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                        {stockData?.peRatio ? (parseFloat(stockData.peRatio || '0') < 15 ? 'Low' : parseFloat(stockData.peRatio || '0') < 25 ? 'Medium' : 'High') : 'N/A'}
                      </div>
                    </div>
                  </Col>
                  <Col span={8}>
                    <div style={{ textAlign: 'center', padding: '20px', border: '1px solid #f0f0f0', borderRadius: '8px' }}>
                      <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#38576b', marginBottom: '8px' }}>
                        {stockData?.pbRatio || 'N/A'}
                      </div>
                      <div style={{ color: '#666' }}>P/B Ratio</div>
                      <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                        {stockData?.pbRatio ? (parseFloat(stockData.pbRatio || '0') < 1 ? 'Low' : parseFloat(stockData.pbRatio || '0') < 3 ? 'Medium' : 'High') : 'N/A'}
                      </div>
                    </div>
                  </Col>
                  <Col span={8}>
                    <div style={{ textAlign: 'center', padding: '20px', border: '1px solid #f0f0f0', borderRadius: '8px' }}>
                      <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#38576b', marginBottom: '8px' }}>
                        {stockData?.roe || 'N/A'}%
                      </div>
                      <div style={{ color: '#666' }}>ROE</div>
                      <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                        {stockData?.roe ? (parseFloat(stockData.roe) > 15 ? 'Good' : parseFloat(stockData.roe) > 10 ? 'Medium' : 'Low') : 'N/A'}
                      </div>
                    </div>
                  </Col>
                </Row>
                <Divider />
                <Row gutter={[16, 16]}>
                  <Col span={6}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#38576b' }}>
                        {stockData?.eps ? parseFloat(stockData.eps).toLocaleString() : 'N/A'}
                      </div>
                      <div style={{ color: '#666', fontSize: '12px' }}>EPS (VND)</div>
                    </div>
                  </Col>
                  <Col span={6}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#38576b' }}>
                        {stockData?.dividendYield || 'N/A'}%
                      </div>
                      <div style={{ color: '#666', fontSize: '12px' }}>Dividend Yield</div>
                    </div>
                  </Col>
                  <Col span={6}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#38576b' }}>
                        {stockData?.beta || 'N/A'}
                      </div>
                      <div style={{ color: '#666', fontSize: '12px' }}>Beta</div>
                    </div>
                  </Col>
                  <Col span={6}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#38576b' }}>
                        {stockData?.volatility || 'N/A'}%
                      </div>
                      <div style={{ color: '#666', fontSize: '12px' }}>Volatility</div>
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </div>
      )
    }
  ];

  // Show loading state
  if (stockLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px', fontSize: '16px', color: '#666' }}>
          Loading stock information...
        </div>
      </div>
    );
  }

  // Show error state
  if (stockError) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <ErrorAlert
          type="error"
          title="Data Loading Error"
          description="Unable to load stock information. Please try again later."
        />
        <Button 
          type="primary" 
          onClick={() => window.location.reload()}
          style={{ marginTop: '16px' }}
        >
          Try Again
        </Button>
      </div>
    );
  }

  // Show not found state
  if (!stockData) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <ErrorAlert
          type="info"
          title="Stock Not Found"
          description="This stock does not exist or has been deleted."
        />
        <Button 
          type="primary" 
          onClick={() => navigate(-1)}
          style={{ marginTop: '16px' }}
        >
          Back
        </Button>
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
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
            onClick={() => navigate(-1)}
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
              {stockData?.symbol || 'N/A'} - {stockData?.name || 'N/A'}
            </span>
          </div>
        </div>
        <Button 
          type="primary" 
          size="middle"
          onClick={handleBuyStock}
          style={{
            background: 'white',
            borderColor: 'white',
            color: '#38576b',
            borderRadius: '6px',
            fontWeight: '600',
            fontSize: '14px',
            height: '36px',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <TrendingUp size={16} />
          Buy Stock
        </Button>
      </Header>

      <Content style={{
        margin: '24px',
        padding: '24px',
        background: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        minHeight: 'calc(100vh - 112px)'
      }}>
        <Tabs 
          defaultActiveKey="overview" 
          items={tabItems}
          size="large"
          style={{ marginTop: '16px' }}
        />
      </Content>

      <BuyStockModal
        visible={buyModalVisible}
        onCancel={() => setBuyModalVisible(false)}
        onConfirm={handleBuyStockSubmit}
        availableStocks={stockData ? [{
          id: stockData?.id || '',
          symbol: stockData?.symbol || '',
          name: stockData?.name || '',
          price: parseFloat(stockData?.currentPrice) || 0,
          change: parseFloat(stockData?.changePercent) || 0,
          change_percent: parseFloat(stockData?.changePercent) || 0,
          changePercent: parseFloat(stockData?.changePercent) || 0,
          volume: volumeFormatted,
          marketCap: marketCapFormatted,
          pe: parseFloat(stockData?.peRatio) || 0,
          sector: stockData?.sector || ''
        }] : []}
        cashBalance={balanceData?.cashBalance || 0}
        loading={buyLoading}
      />
    </Layout>
  );
};

export default StockDetail;
