import React from 'react';
import { Layout, Menu, Card, Row, Col, Statistic, Button, List, Avatar, message, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import BuyStockModal from '../components/BuyStockModal';
import SellStockModal from '../components/SellStockModal';
import EditProfileModal from '../components/EditProfileModal';
import ChangePasswordModal from '../components/ChangePasswordModal';
import ErrorAlert from '../components/ErrorAlert';
import AnalysisScreen from '../components/analysis/AnalysisScreen';
import { 
  usePortfolio, 
  usePortfolioStatistics, 
  useStocks, 
  useBalance,
  useBuyStock,
  useSellStock,
  useUpdateProfile,
  useChangePassword
} from '../hooks/useApi';
import { PortfolioData, PortfolioItem } from '../services/api';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../config/api';

const { Header, Sider, Content } = Layout;

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedKey, setSelectedKey] = React.useState('investment');
  const [buyModalVisible, setBuyModalVisible] = React.useState(false);
  const [sellModalVisible, setSellModalVisible] = React.useState(false);
  const [selectedStock, setSelectedStock] = React.useState<any>(null);
  const [selectedSellStock, setSelectedSellStock] = React.useState<any>(null);
  const [editProfileModalVisible, setEditProfileModalVisible] = React.useState(false);
  const [changePasswordModalVisible, setChangePasswordModalVisible] = React.useState(false);

  // API hooks
  const { data: portfolioData, loading: portfolioLoading, error: portfolioError, refetch: refetchPortfolio } = usePortfolio() as { data: PortfolioData | PortfolioItem[] | null, loading: boolean, error: string | null, refetch: () => void };
  const { loading: statsLoading, error: statsError } = usePortfolioStatistics();
  const { data: stocksData, loading: stocksLoading } = useStocks({ limit: 10 });
  const { data: balanceData, loading: balanceLoading, error: balanceError } = useBalance();
  
  // Mutation hooks
  const { mutate: buyStock, loading: buyLoading } = useBuyStock();
  const { mutate: sellStock, loading: sellLoading } = useSellStock();
  const { mutate: updateProfile, loading: updateProfileLoading } = useUpdateProfile();
  const { mutate: changePassword, loading: changePasswordLoading } = useChangePassword();

  const handleLogout = () => {
    // Clear authentication data
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    
    // Show success message
    message.success('Logout successful!');
    
    // Redirect to login page
    setTimeout(() => {
      window.location.href = '/login';
    }, 1000);
  };

  // Handle both old format (array) and new format (object with data/summary)
  const isArrayFormat = Array.isArray(portfolioData);
  const portfolioItems = isArrayFormat ? portfolioData : portfolioData?.data || [];

  // Calculate derived values from API data
  const cashBalance = balanceData?.cashBalance || 0;
  
  // Calculate portfolio values from items
  const totalInvestment = portfolioItems?.reduce((sum, item) => sum + (item.totalInvestment || 0), 0) || 0;
  const totalAssets = portfolioItems?.reduce((sum, item) => sum + (item.currentValue || 0), 0) || 0;
  
  // Calculate profit from current value vs total investment
  const totalProfit = totalAssets - totalInvestment;
  const profitPercentage = totalInvestment > 0 ? (totalProfit / totalInvestment) * 100 : 0;

  // Debug: Log portfolio data (remove in production)
  console.log('Portfolio Data:', portfolioData);
  console.log('Portfolio Items:', portfolioItems);
  console.log('Calculated Values:', { totalInvestment, totalAssets, totalProfit, profitPercentage });


  // Format portfolio data for display
  const formattedPortfolioData = portfolioItems?.map(item => {
    const currentValue = item.currentValue || 0;
    const totalInvestment = item.totalInvestment || 0;
    const profitLoss = currentValue - totalInvestment;
    const profitPercent = totalInvestment > 0 ? (profitLoss / totalInvestment) * 100 : 0;
    
    return {
      symbol: item.symbol,
      name: item.name,
      price: item.currentPrice || 0,
      change: profitPercent,
      quantity: item.quantity || 0,
      totalValue: currentValue,
      profitLoss: profitLoss,
      averagePrice: item.averagePrice || 0,
      totalInvestment: totalInvestment
    };
  }) || [];

  // Format stocks data for display
  const formattedStocksData = stocksData?.data?.map(stock => ({
    id: stock.id,
    symbol: stock.symbol,
    name: stock.name,
    price: parseFloat(stock.currentPrice) || 0,
    change: parseFloat(stock.changePercent) || 0,
    change_percent: parseFloat(stock.changePercent) || 0,
    changePercent: parseFloat(stock.changePercent) || 0,
    volume: stock.volume || '0',
    marketCap: stock.marketCap || '0',
    pe: parseFloat(stock.peRatio) || 0,
    sector: stock.sector || 'N/A'
  })) || [];

  const handleBuyStockClick = (item: any) => {
    setSelectedStock(item);
    setBuyModalVisible(true);
  };

  const handleBuyStock = async (data: any) => {
    try {
      // Find stock by symbol to get stockId
      const selectedStock = formattedStocksData.find(stock => stock.symbol === data.symbol);
      
      if (!selectedStock) {
        message.error('Stock information not found!');
        return;
      }

      const buyData = {
        stockId: selectedStock.id, // Keep as UUID string
        quantity: data.quantity,
        orderType: data.orderType,
        price: parseFloat(data.price) // Convert string to number
      };

      const result = await buyStock(buyData);
      console.log('🔍 Buy stock result:', result);
      
      if (result && (result.id || result.transactionId)) {
        const transactionId = result.id || result.transactionId;
        message.success(`Stock purchase successful! Transaction: ${transactionId}`);
        setBuyModalVisible(false);
        setSelectedStock(null);
        // Refresh portfolio data
        refetchPortfolio();
      } else {
        message.error('Stock purchase failed!');
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : ERROR_MESSAGES.SERVER_ERROR);
    }
  };

  const handleBuyMore = (item: any) => {
    // Set the selected stock for buying more
    setSelectedStock(item);
    setBuyModalVisible(true);
  };

  const handleSellStock = (item: any) => {
    setSelectedSellStock(item);
    setSellModalVisible(true);
  };

  const handleSellStockSubmit = async (data: any) => {
    try {
      // Find stock by symbol to get stockId (same logic as buy)
      const selectedStock = formattedStocksData.find(stock => stock.symbol === selectedSellStock?.symbol);
      
      if (!selectedStock) {
        message.error('Stock information not found!');
        return;
      }
      
      const result = await sellStock({
        stockId: selectedStock.id,
        quantity: data.quantity,
        orderType: data.orderType,
        price: parseFloat(data.price)
      });
      
      
      if (result && (result.id || result.transactionId)) {
        const transactionId = result.id || result.transactionId;
        message.success(`Stock sale successful! Transaction: ${transactionId}`);
        setSellModalVisible(false);
        setSelectedSellStock(null);
        // Refresh portfolio data
        refetchPortfolio();
      } else {
        message.error('Stock sale failed!');
      }
    } catch (error) {
      message.error('Stock sale failed!');
    }
  };

  const handleEditProfile = () => {
    setEditProfileModalVisible(true);
  };

  const handleEditProfileSubmit = async (values: any) => {
    try {
      const result = await updateProfile(values);
      
      if (result) {
        message.success(SUCCESS_MESSAGES.PROFILE_UPDATED);
        setEditProfileModalVisible(false);
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : ERROR_MESSAGES.SERVER_ERROR);
    }
  };

  const handleChangePassword = () => {
    setChangePasswordModalVisible(true);
  };

  const handleChangePasswordSubmit = async (values: any) => {
    try {
      const result = await changePassword(values);
      
      if (result) {
        message.success(SUCCESS_MESSAGES.PASSWORD_CHANGED);
        setChangePasswordModalVisible(false);
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : ERROR_MESSAGES.SERVER_ERROR);
    }
  };

  const menuItems = [
    {
      key: 'investment',
      label: 'Investment',
    },
    {
      key: 'statistics',
      label: 'Analysis & Evaluation',
    },
    {
      key: 'settings',
      label: 'Settings',
    },
  ];

  const renderContent = () => {
    // Show loading state if any critical data is loading
    const isLoading = balanceLoading || portfolioLoading || statsLoading;
    
    if (isLoading) {
      return (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
          <div style={{ marginTop: '16px', fontSize: '16px', color: '#666' }}>
            Loading data...
          </div>
        </div>
      );
    }

    // Debug: Show portfolio data structure (remove in production)
    // if (portfolioData) {
    //   console.log('Portfolio data structure:', {
    //     isArrayFormat,
    //     portfolioItemsLength: portfolioItems?.length || 0,
    //     hasSummary: !!portfolioSummary,
    //     summary: portfolioSummary
    //   });
    // }




    // Show error state only if there are critical API errors (not empty data)
    const hasApiErrors = (balanceError && balanceError !== 'No data received from API') ||
                        (portfolioError && portfolioError !== 'No data received from API') ||
                        (statsError && statsError !== 'No data received from API');
    
    if (hasApiErrors) {
      
      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <ErrorAlert
            type="error"
            title="Data Loading Error"
            description="Unable to load data from server. Please try again later."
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

    switch (selectedKey) {
      case 'investment':
        return (
          <div>
            {/* Account and Balance */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col span={4}>
                <Card style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Cash Balance"
                    value={cashBalance}
                    precision={0}
                    valueStyle={{ color: '#1890ff' }}
                    suffix="VND"
                  />
                </Card>
              </Col>
              <Col span={5}>
                <Card style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Total Assets"
                    value={totalAssets}
                    precision={0}
                    valueStyle={{ color: '#3f8600' }}
                    suffix="VND"
                  />
                </Card>
              </Col>
              <Col span={5}>
                <Card style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Total Investment"
                    value={totalInvestment}
                    precision={0}
                    valueStyle={{ color: '#1890ff' }}
                    suffix="VND"
                  />
                </Card>
              </Col>
              <Col span={5}>
                <Card style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Profit"
                    value={totalProfit}
                    precision={0}
                    valueStyle={{ color: totalProfit >= 0 ? '#3f8600' : '#cf1322' }}
                    suffix="VND"
                  />
                </Card>
              </Col>
              <Col span={5}>
                <Card style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Profit Rate"
                    value={profitPercentage}
                    precision={2}
                    valueStyle={{ color: totalProfit >= 0 ? '#3f8600' : '#cf1322' }}
                    suffix="%"
                  />
                </Card>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              {/* Investment Portfolio */}
              <Col span={12}>
                <Card 
                  title="Investment Portfolio" 
                  extra={
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button 
                        type="primary" 
                        size="middle"
                        onClick={() => setBuyModalVisible(true)}
                      >
                        Buy Stock
                      </Button>
                            <Button 
                              size="middle" 
                              onClick={() => navigate('/trading-history')}
                            >
                              Trading History
                            </Button>
                    </div>
                  }
                >
                  {!portfolioItems || portfolioItems.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center' }}>
                      <ErrorAlert
                        type="info"
                        title="No stocks owned"
                        description="You don't own any stocks yet. Start investing today!"
                      />
                    </div>
                  ) : (
                    <List
                      dataSource={formattedPortfolioData}
                      loading={portfolioLoading}
                      renderItem={(item) => (
                      <List.Item
                        actions={[
                          <Button type="link" size="small" onClick={() => handleBuyMore(item)}>Buy More</Button>,
                          <Button type="link" size="small" danger onClick={() => handleSellStock(item)}>Sell</Button>,
                        ]}
                      >
                        <List.Item.Meta
                          avatar={<Avatar style={{ backgroundColor: '#38576b' }}>{item.symbol}</Avatar>}
                          title={`${item.symbol} - ${item.name}`}
                          description={
                            <div>
                              <div>Current Price: {(item.price || 0).toLocaleString()} VND</div>
                              <div>Avg Buy Price: {(item.averagePrice || 0).toLocaleString()} VND</div>
                              <div style={{ color: Number(item.change || 0) > 0 ? '#3f8600' : '#cf1322' }}>
                                Change: {Number(item.change || 0) > 0 ? '+' : ''}{Number(item.change || 0).toFixed(2)}%
                              </div>
                            </div>
                          }
                        />
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
                            {(item.totalValue || 0).toLocaleString()} VND
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {item.quantity || 0} shares
                          </div>
                          <div style={{ 
                            fontSize: '12px', 
                            color: Number(item.profitLoss || 0) > 0 ? '#3f8600' : '#cf1322',
                            fontWeight: 'bold'
                          }}>
                            {Number(item.profitLoss || 0) > 0 ? '+' : ''}{(item.profitLoss || 0).toLocaleString()} VND
                          </div>
                        </div>
                      </List.Item>
                    )}
                    />
                  )}
                </Card>
              </Col>

              {/* Stock Market */}
              <Col span={12}>
                <Card 
                  title="Stock Market" 
                  extra={<Button size="middle" onClick={() => navigate('/stock-market')}>View All</Button>}
                >
                  {formattedStocksData.length === 0 && !stocksLoading ? (
                    <div style={{ padding: '20px', textAlign: 'center' }}>
                      <ErrorAlert
                        type="info"
                        title="No data"
                        description="Unable to load stock list. Please try again later."
                      />
                    </div>
                  ) : (
                    <List
                      dataSource={formattedStocksData}
                      loading={stocksLoading}
                      renderItem={(item) => (
                      <List.Item
                        actions={[
                          <Button 
                            type="link" 
                            size="small"
                            onClick={() => navigate(`/stock/${item.id}`)}
                            style={{ color: '#38576b' }}
                          >
                            Details
                          </Button>,
                          <Button type="link" size="small" onClick={() => handleBuyStockClick(item)}>Buy</Button>,
                        ]}
                      >
                        <List.Item.Meta
                          avatar={<Avatar style={{ backgroundColor: '#38576b' }}>{item.symbol}</Avatar>}
                          title={`${item.symbol} - ${item.name}`}
                          description={`Price: ${(item.price || 0).toLocaleString()} VND | Volume: ${item.volume || '0'}`}
                        />
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ 
                            fontSize: '14px', 
                            fontWeight: 'bold',
                            color: Number(item.change || 0) > 0 ? '#3f8600' : '#cf1322'
                          }}>
                            {Number(item.change || 0) > 0 ? '+' : ''}{Number(item.change || 0).toFixed(2)}%
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {(item.price || 0).toLocaleString()} VND
                          </div>
                        </div>
                      </List.Item>
                    )}
                    />
                  )}
                </Card>
              </Col>
            </Row>
          </div>
        );
      case 'statistics':
        return <AnalysisScreen />;
      case 'settings':
        return (
          <div>
            <h2 style={{ marginBottom: 24 }}>Account Settings</h2>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card 
                  title="Personal Information" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p style={{ marginBottom: '16px', color: '#666' }}>
                    Edit personal information, email, phone number and address
                  </p>
                  <Button type="primary" onClick={handleEditProfile}>
                    Edit
                  </Button>
                </Card>
              </Col>
              
              <Col span={12}>
                <Card 
                  title="Security" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p style={{ marginBottom: '16px', color: '#666' }}>
                    Change password and account security settings
                  </p>
                  <Button type="primary" onClick={handleChangePassword}>
                    Change Password
                  </Button>
                </Card>
              </Col>
              
              <Col span={12}>
                <Card 
                  title="Notifications" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p style={{ marginBottom: '16px', color: '#666' }}>
                    Configure notifications for trading, courses and Red Flags
                  </p>
                  <Button 
                    type="primary" 
                    onClick={() => message.info('Notification feature is under development!')}
                  >
                    Settings
                  </Button>
                </Card>
              </Col>
              
              <Col span={12}>
                <Card 
                  title="Investment Risk" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p style={{ marginBottom: '16px', color: '#666' }}>
                    Configure risk tolerance and trading limits
                  </p>
                  <Button 
                    type="primary" 
                    onClick={() => message.info('Risk management feature is under development!')}
                  >
                    Configure
                  </Button>
                </Card>
              </Col>
              
              <Col span={12}>
                <Card 
                  title="Courses" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p style={{ marginBottom: '16px', color: '#666' }}>
                    Manage learning progress and certificates
                  </p>
                  <Button 
                    type="primary" 
                    onClick={() => message.info('Course management feature is under development!')}
                  >
                    View Progress
                  </Button>
                </Card>
              </Col>
              
              <Col span={12}>
                <Card 
                  title="Support" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p style={{ marginBottom: '16px', color: '#666' }}>
                    Contact support and report issues
                  </p>
                  <Button 
                    type="primary" 
                    onClick={() => message.info('Support feature is under development!')}
                  >
                    Contact
                  </Button>
                </Card>
              </Col>
            </Row>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={250} style={{ background: '#38576b' }}>
        <div style={{ paddingTop: '20px' }}>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          style={{ 
            height: '100%', 
            borderRight: 0,
            background: 'transparent',
            fontSize: '14px'
          }}
          items={menuItems.map(item => ({
            ...item,
            style: {
              color: '#fff',
              fontSize: '14px'
            }
          }))}
          onClick={({ key }) => setSelectedKey(key)}
        />
        </div>
      </Sider>
      <Layout>
        <Header style={{ 
          padding: '0 24px', 
          background: '#fff', 
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ 
            flex: 1,
            overflow: 'hidden',
            whiteSpace: 'nowrap'
          }}>
            <div style={{
              display: 'inline-block',
              animation: 'marquee 30s linear infinite',
              color: '#38576b',
              fontSize: '20px',
              fontWeight: '500'
            }}>
              Hello, Student! Welcome to the stock investment education platform - A safe and effective place to learn and practice investing. Start your smart investment journey today!
            </div>
          </div>
          <style>
            {`
              @keyframes marquee {
                0% { transform: translateX(100%); }
                100% { transform: translateX(-100%); }
              }
            `}
          </style>
          <Button 
            type="primary" 
            danger 
            size="large"
            onClick={handleLogout}
            style={{
              borderRadius: '8px',
              fontWeight: '500',
              boxShadow: '0 2px 8px rgba(255, 77, 79, 0.3)',
              border: 'none',
              height: '40px',
              padding: '0 20px',
              fontSize: '14px'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = '0 2px 8px rgba(255, 77, 79, 0.3)';
            }}
          >
            Logout
          </Button>
        </Header>
        <Content style={{ 
          margin: '24px', 
          padding: '24px', 
          background: '#fff', 
          borderRadius: '8px',
          minHeight: 'calc(100vh - 112px)'
        }}>
          {renderContent()}
        </Content>
      </Layout>
      
             <BuyStockModal
               visible={buyModalVisible}
               onCancel={() => {
                 setBuyModalVisible(false);
                 setSelectedStock(null);
               }}
               onConfirm={handleBuyStock}
               availableStocks={formattedStocksData}
               selectedStock={selectedStock}
               cashBalance={cashBalance}
               loading={buyLoading}
             />

             <SellStockModal
               visible={sellModalVisible}
               onCancel={() => {
                 setSellModalVisible(false);
                 setSelectedSellStock(null);
               }}
               onConfirm={handleSellStockSubmit}
               selectedStock={selectedSellStock}
               cashBalance={cashBalance}
               loading={sellLoading}
             />

             <EditProfileModal
               visible={editProfileModalVisible}
               onCancel={() => setEditProfileModalVisible(false)}
               onSubmit={handleEditProfileSubmit}
               loading={updateProfileLoading}
             />

             <ChangePasswordModal
               visible={changePasswordModalVisible}
               onCancel={() => setChangePasswordModalVisible(false)}
               onSubmit={handleChangePasswordSubmit}
               loading={changePasswordLoading}
             />
           </Layout>
         );
       };

       export default StudentDashboard;
