import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Select, message, Row, Col, Card, Radio, Divider, Typography, Space, Alert } from 'antd';
import { TrendingUp } from 'lucide-react';

const { Text } = Typography;

interface BuyStockModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: (data: any) => void;
  availableStocks: any[];
  selectedStock?: any;
  cashBalance: number;
  loading?: boolean;
}

const BuyStockModal: React.FC<BuyStockModalProps> = ({
  visible,
  onCancel,
  onConfirm,
  availableStocks,
  selectedStock: propSelectedStock,
  cashBalance,
  loading = false
}) => {
  const [form] = Form.useForm();
  const [selectedStock, setSelectedStock] = useState<any>(propSelectedStock);
  const [quantity, setQuantity] = useState<number>(0);
  const [orderType, setOrderType] = useState<string>('market');
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [agreedToRisk, setAgreedToRisk] = useState<boolean>(false);

  // Update selectedStock when prop changes
  useEffect(() => {
    if (propSelectedStock) {
      setSelectedStock(propSelectedStock);
      // Auto-select the stock in the form
      form?.setFieldsValue({ 
        stock: propSelectedStock.symbol,
        price: propSelectedStock.price,
        customPrice: propSelectedStock.price 
      });
      setCustomPrice(propSelectedStock.price);
    }
  }, [propSelectedStock, form]);


  const handleStockChange = (value: string) => {
    const stock = availableStocks.find(s => s.symbol === value);
    setSelectedStock(stock);
    if (stock) {
      form?.setFieldsValue({ 
        price: stock.price,
        customPrice: stock.price 
      });
      setCustomPrice(stock.price);
    }
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const qty = parseInt(e.target.value) || 0;
    setQuantity(qty);
    // Sync with form field
    form?.setFieldsValue({ quantity: qty });
  };

  const handleOrderTypeChange = (e: any) => {
    setOrderType(e.target.value);
  };

  const handleCustomPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const price = parseFloat(e.target.value) || 0;
    setCustomPrice(price);
  };

  const currentPrice = orderType === 'market' ? (selectedStock?.price || 0) : customPrice;
  const formQuantity = form?.getFieldValue('quantity') || quantity;
  const totalCost = currentPrice * formQuantity;
  const tradingFee = totalCost * 0.0015; // 0.15% trading fee
  const totalAmount = totalCost + tradingFee;
  const canAfford = totalAmount <= cashBalance;
  const maxQuantity = Math.floor(cashBalance / currentPrice);

  const handleSubmit = () => {
    console.log('🚀 BuyStockModal - handleSubmit called');
    console.log('🚀 Selected Stock:', selectedStock);
    console.log('🚀 Form Values:', form?.getFieldsValue());
    console.log('🚀 Quantity State:', quantity);
    console.log('🚀 Agreed to Risk:', agreedToRisk);
    
    // Validate form first
    form?.validateFields().then((values) => {
      console.log('✅ Form validation passed, values:', values);
      
      const formQuantity = values.quantity || 0;
      console.log('📊 Form Quantity:', formQuantity);
      
      if (!selectedStock || formQuantity <= 0) {
        console.log('❌ Validation failed: No stock or invalid quantity');
        message.error('Please select a stock and enter quantity!');
        return;
      }

      if (!canAfford) {
        console.log('❌ Validation failed: Cannot afford');
        message.error('Insufficient balance to buy!');
        return;
      }

      if (!agreedToRisk) {
        console.log('❌ Validation failed: Not agreed to risk');
        message.error('Please confirm you understand the investment risks!');
        return;
      }

      const confirmData = {
        symbol: selectedStock.symbol,
        name: selectedStock.name,
        price: currentPrice,
        quantity: formQuantity,
        orderType: orderType,
        totalCost: totalCost,
        tradingFee: tradingFee,
        totalAmount: totalAmount
      };

      console.log('📤 Sending data to onConfirm:', confirmData);
      console.log('📤 onConfirm function:', onConfirm);

      onConfirm(confirmData);

      console.log('🔄 Resetting form...');
      form?.resetFields();
      setSelectedStock(null);
      setQuantity(0);
      setOrderType('market');
      setCustomPrice(0);
      setAgreedToRisk(false);
      console.log('✅ Form reset completed');
    }).catch((errorInfo) => {
      console.log('❌ Form validation failed:', errorInfo);
    });
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <TrendingUp size={24} color="#38576b" />
          <span style={{ fontSize: '18px', fontWeight: '600' }}>Place Buy Order</span>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={1000}
      centered
      maskClosable={false}
    >
      <div style={{ padding: '0 8px' }}>
        {/* Stock information header */}
        {selectedStock && (
          <Card style={{ marginBottom: 20, background: '#f8f9fa' }}>
            <Row gutter={24} align="middle">
              <Col span={6}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#38576b' }}>
                    {selectedStock.symbol}
                  </div>
                  <div style={{ color: '#666', fontSize: '14px' }}>
                    {selectedStock.name}
                  </div>
                </div>
              </Col>
              <Col span={6}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#38576b' }}>
                    {selectedStock.price.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND
                  </div>
                  <div style={{ 
                    color: (selectedStock.changePercent || selectedStock.change_percent || selectedStock.change || 0) > 0 ? '#3f8600' : '#cf1322',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>
                    {(selectedStock.changePercent || selectedStock.change_percent || selectedStock.change || 0) > 0 ? '+' : ''}{(selectedStock.changePercent || selectedStock.change_percent || selectedStock.change || 0).toFixed(2)}%
                  </div>
                </div>
              </Col>
              <Col span={6}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: '#666', fontSize: '12px' }}>Volume</div>
                  <div style={{ fontSize: '16px', fontWeight: '500' }}>
                    {selectedStock.volume}
                  </div>
                </div>
              </Col>
              <Col span={6}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: '#666', fontSize: '12px' }}>Available Balance</div>
                  <div style={{ fontSize: '16px', fontWeight: '500', color: '#1890ff' }}>
                    {cashBalance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND
                  </div>
                </div>
              </Col>
            </Row>
          </Card>
        )}

        <Form form={form} layout="vertical">
          <Row gutter={24}>
            {/* Cột trái - Form đặt lệnh */}
            <Col span={14}>
              <Card title="Order Information" style={{ marginBottom: 16 }}>
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item
                      label="Select Stock"
                      name="stock"
                      rules={[{ required: true, message: 'Please select a stock!' }]}
                    >
                      <Select
                        placeholder="Search stocks..."
                        onChange={handleStockChange}
                        showSearch
                        optionFilterProp="children"
                      >
                        {availableStocks.map(stock => {
                          const changeValue = stock.changePercent || stock.change_percent || stock.change || 0;
                          return (
                            <Select.Option key={stock.symbol} value={stock.symbol}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>{stock.symbol} - {stock.name}</span>
                                <span style={{ 
                                  color: changeValue > 0 ? '#3f8600' : '#cf1322',
                                  fontWeight: '500'
                                }}>
                                  {changeValue > 0 ? '+' : ''}{changeValue}%
                                </span>
                              </div>
                            </Select.Option>
                          );
                        })}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="Order Type" name="orderType">
                      <Radio.Group value={orderType} onChange={handleOrderTypeChange}>
                        <Space direction="vertical">
                          <Radio value="market">
                            <div>
                              <div style={{ fontWeight: '500' }}>Market Order</div>
                              <div style={{ fontSize: '12px', color: '#666' }}>Buy at current price</div>
                            </div>
                          </Radio>
                          <Radio value="limit">
                            <div>
                              <div style={{ fontWeight: '500' }}>Limit Order</div>
                              <div style={{ fontSize: '12px', color: '#666' }}>Buy at specified price</div>
                            </div>
                          </Radio>
                        </Space>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="Buy Price">
                      <Input
                        value={orderType === 'market' ? 
                          (selectedStock ? `${selectedStock.price.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND` : '') :
                          `${customPrice.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND`
                        }
                        disabled={orderType === 'market'}
                        onChange={handleCustomPriceChange}
                        style={{ textAlign: 'right', fontWeight: '500' }}
                      />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label="Quantity"
                      name="quantity"
                      rules={[
                        { required: true, message: 'Please enter quantity!' },
                        { type: 'number', min: 1, message: 'Quantity must be greater than 0!' }
                      ]}
                    >
                      <Input
                        type="number"
                        placeholder="Enter quantity"
                        onChange={handleQuantityChange}
                        style={{ textAlign: 'right' }}
                        suffix={
                          <Button 
                            type="link" 
                            size="small"
                            onClick={() => {
                              console.log('🔢 Max quantity clicked, maxQuantity:', maxQuantity);
                              setQuantity(maxQuantity);
                              form?.setFieldsValue({ quantity: maxQuantity });
                              console.log('🔢 Max quantity set, form values:', form?.getFieldsValue());
                            }}
                            disabled={!selectedStock}
                            style={{ color: '#38576b' }}
                          >
                            Max
                          </Button>
                        }
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="Max Quantity">
                      <Input
                        value={selectedStock ? maxQuantity.toLocaleString() : '0'}
                        disabled
                        style={{ textAlign: 'right' }}
                        suffix="shares"
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Card>
            </Col>

            {/* Cột phải - Thông tin tài chính */}
            <Col span={10}>
              <Card title="Financial Information" style={{ marginBottom: 16 }}>
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Buy Price:</span>
                      <span style={{ fontWeight: '500' }}>{currentPrice.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Quantity:</span>
                      <span style={{ fontWeight: '500' }}>{formQuantity.toLocaleString()} shares</span>
                    </div>
                    <Divider style={{ margin: '12px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Subtotal:</span>
                      <span style={{ fontWeight: '500' }}>{totalCost.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Trading Fee (0.15%):</span>
                      <span style={{ fontWeight: '500' }}>{tradingFee.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND</span>
                    </div>
                    <Divider style={{ margin: '12px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontWeight: '600' }}>Total:</span>
                      <span style={{ fontWeight: '600', fontSize: '16px', color: canAfford ? '#3f8600' : '#cf1322' }}>
                        {totalAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND
                      </span>
                    </div>
                  </div>
                </Space>
              </Card>

              <Card title="Account Balance">
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>Current Balance:</span>
                      <span style={{ fontWeight: '500', color: '#1890ff' }}>{cashBalance.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>After Purchase:</span>
                      <span style={{ 
                        fontWeight: '500', 
                        color: canAfford ? '#3f8600' : '#cf1322' 
                      }}>
                        {(cashBalance - totalAmount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} VND
                      </span>
                    </div>
                  </div>
                </Space>
              </Card>
            </Col>
          </Row>

          {/* Cảnh báo rủi ro */}
          <div style={{ marginBottom: 20 }}>
            <Alert
              message="Risk Warning"
              description={
                <div>
                  <div style={{ marginBottom: 8 }}>
                    • Stock investment carries risks, you may lose part or all of your investment
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    • Stock prices can fluctuate significantly and cannot be predicted accurately
                  </div>
                  <div>
                    • Please consider carefully before making investment decisions
                  </div>
                </div>
              }
              type="warning"
              showIcon={false}
              style={{ 
                border: 'none',
                background: '#fff7e6',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Checkbox đồng ý rủi ro */}
          <div style={{ 
            marginBottom: 20, 
            padding: '16px', 
            background: '#f8f9fa', 
            borderRadius: '8px',
            border: '1px solid #e8e8e8'
          }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={agreedToRisk}
                onChange={(e) => {
                  console.log('✅ Risk agreement changed:', e.target.checked);
                  setAgreedToRisk(e.target.checked);
                }}
                style={{ 
                  marginRight: '12px', 
                  transform: 'scale(1.2)',
                  accentColor: '#38576b'
                }}
              />
              <Text style={{ fontSize: '14px', color: '#666' }}>
                I have read and understand the investment risks. I agree to proceed with this transaction.
              </Text>
            </label>
          </div>

          {/* Footer buttons */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '12px', 
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #f0f0f0'
          }}>
            <Button 
              onClick={onCancel}
              style={{ 
                fontSize: '14px',
                color: '#666',
                borderColor: '#d9d9d9'
              }}
            >
              Cancel
            </Button>
            <Button 
              type="primary" 
              onClick={() => {
                console.log('🎯 Buy button clicked!');
                console.log('🎯 Button disabled state:', !canAfford || formQuantity <= 0 || !agreedToRisk || !selectedStock || loading);
                console.log('🎯 canAfford:', canAfford);
                console.log('🎯 formQuantity:', formQuantity);
                console.log('🎯 agreedToRisk:', agreedToRisk);
                console.log('🎯 selectedStock:', selectedStock);
                console.log('🎯 loading:', loading);
                handleSubmit();
              }}
              disabled={!canAfford || formQuantity <= 0 || !agreedToRisk || !selectedStock || loading}
              loading={loading}
              style={{ 
                minWidth: '120px',
                fontSize: '14px'
              }}
            >
              {loading ? 'Processing...' : 'Place Buy Order'}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};

export default BuyStockModal;
