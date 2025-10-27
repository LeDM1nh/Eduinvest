import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, message, Row, Col, Card, Statistic, Radio, Typography, Space, Alert } from 'antd';
// import { DollarSign, CheckCircle, AlertTriangle } from 'lucide-react';

const { Title, Text } = Typography;

interface SellStockModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: (data: any) => void;
  selectedStock: any;
  cashBalance: number;
  loading?: boolean;
}

const SellStockModal: React.FC<SellStockModalProps> = ({
  visible,
  onCancel,
  onConfirm,
  selectedStock,
  // cashBalance,
  loading = false
}) => {
  const [form] = Form.useForm();
  const [quantity, setQuantity] = useState<number>(0);
  const [orderType, setOrderType] = useState<string>('market');
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [agreedToRisk, setAgreedToRisk] = useState<boolean>(false);

  // Update form when selectedStock changes
  useEffect(() => {
    if (selectedStock) {
      setCustomPrice(selectedStock.price);
      form.setFieldsValue({
        quantity: 0,
        orderType: 'market'
      });
    }
  }, [selectedStock, form]);

  const handleCustomPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value.replace(/[^\d]/g, ''));
    setCustomPrice(value || 0);
  };

  const currentPrice = orderType === 'market' ? (selectedStock?.price || 0) : customPrice;
  const formQuantity = form.getFieldValue('quantity') || quantity;
  const totalRevenue = currentPrice * formQuantity;
  const tradingFee = totalRevenue * 0.0015; // 0.15% trading fee
  const netAmount = totalRevenue - tradingFee;
  const maxQuantity = selectedStock?.quantity || 0;
  const canSell = formQuantity > 0 && formQuantity <= maxQuantity;

  const handleSubmit = () => {
    console.log('🚀 SellStockModal - handleSubmit called');
    console.log('🚀 Selected Stock:', selectedStock);
    console.log('🚀 Form Values:', form.getFieldsValue());
    console.log('🚀 Quantity State:', quantity);
    console.log('🚀 Agreed to Risk:', agreedToRisk);
    
    // Validate form first
    form.validateFields().then((values) => {
      const formQuantity = values.quantity;
      console.log('📊 Form Quantity:', formQuantity);
      
      if (!selectedStock || formQuantity <= 0) {
        console.log('❌ Validation failed: No stock or invalid quantity');
        message.error('Please enter a valid quantity!');
        return;
      }

      if (formQuantity > maxQuantity) {
        console.log('❌ Validation failed: Quantity exceeds available');
        message.error(`Quantity cannot exceed ${maxQuantity} shares!`);
        return;
      }

      if (!agreedToRisk) {
        console.log('❌ Validation failed: Not agreed to risk');
        message.error('Please agree to the risk warning!');
        return;
      }

      console.log('✅ Validation passed, calling onConfirm');

      const confirmData = {
        symbol: selectedStock.symbol,
        name: selectedStock.name,
        price: currentPrice,
        quantity: formQuantity,
        orderType: orderType,
        totalRevenue: totalRevenue,
        tradingFee: tradingFee,
        netAmount: netAmount
      };

      console.log('📊 Confirm Data:', confirmData);
      onConfirm(confirmData);
    }).catch((errorInfo) => {
      console.log('❌ Form validation failed:', errorInfo);
    });
  };

  const handleMaxQuantity = () => {
    const maxQty = maxQuantity;
    setQuantity(maxQty);
    form.setFieldsValue({ quantity: maxQty });
    console.log('🔢 Max quantity set, form values:', form.getFieldsValue());
  };

  if (!selectedStock) {
    return null;
  }

  return (
    <Modal
      title="Sell Stock"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
      maskClosable={false}
      centered
    >
      <div style={{ padding: '0 8px' }}>
        {/* Stock information header */}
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
                  {selectedStock.price.toLocaleString()} VND
                </div>
                <div style={{ 
                  color: (selectedStock.change || selectedStock.change_percent || 0) > 0 ? '#3f8600' : '#cf1322',
                  fontSize: '14px',
                  fontWeight: '500'
                }}>
                  {(selectedStock.change || selectedStock.change_percent || 0) > 0 ? '+' : ''}{(selectedStock.change || selectedStock.change_percent || 0)}%
                </div>
              </div>
            </Col>
            <Col span={6}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#666', fontSize: '12px' }}>Owned Quantity</div>
                <div style={{ fontSize: '16px', fontWeight: '500' }}>
                  {selectedStock.quantity.toLocaleString()}
                </div>
              </div>
            </Col>
            <Col span={6}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#666', fontSize: '12px' }}>Current Value</div>
                <div style={{ fontSize: '16px', fontWeight: '500' }}>
                  {(selectedStock.quantity * selectedStock.price).toLocaleString()} VND
                </div>
              </div>
            </Col>
          </Row>
        </Card>

        <Form
          form={form}
          layout="vertical"
          onValuesChange={(changedValues) => {
            if (changedValues.quantity !== undefined) {
              setQuantity(changedValues.quantity);
            }
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Order Type">
                <Radio.Group 
                  value={orderType} 
                  onChange={(e) => setOrderType(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Radio value="market">
                      <div>
                        <div style={{ fontWeight: '500' }}>Market Order</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          Sell at current market price
                        </div>
                      </div>
                    </Radio>
                    <Radio value="limit">
                      <div>
                        <div style={{ fontWeight: '500' }}>Limit Order</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          Sell at desired price
                        </div>
                      </div>
                    </Radio>
                  </Space>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Sell Price">
                <Input
                  value={orderType === 'market' ? 
                    (selectedStock ? `${selectedStock.price.toLocaleString()} VND` : '') :
                    `${customPrice.toLocaleString()} VND`
                  }
                  disabled={orderType === 'market'}
                  onChange={handleCustomPriceChange}
                  style={{ textAlign: 'right', fontWeight: '500' }}
                  suffix="VND"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item 
                label="Sell Quantity"
                name="quantity"
                rules={[
                  { required: true, message: 'Please enter quantity!' },
                  { type: 'number', min: 1, message: 'Quantity must be greater than 0!' },
                  { 
                    validator: (_, value) => {
                      if (value > maxQuantity) {
                        return Promise.reject(`Quantity cannot exceed ${maxQuantity} shares!`);
                      }
                      return Promise.resolve();
                    }
                  }
                ]}
              >
                <Input
                  type="number"
                  min={1}
                  max={maxQuantity}
                  value={quantity}
                  onChange={(e) => {
                    const value = parseInt(e.target.value) || 0;
                    setQuantity(value);
                    form.setFieldsValue({ quantity: value });
                  }}
                  style={{ textAlign: 'right', fontWeight: '500' }}
                  suffix={
                    <Button 
                      type="link" 
                      size="small"
                      onClick={handleMaxQuantity}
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

          {/* Transaction Information */}
          <Card style={{ background: '#f8f9fa', marginBottom: 20 }}>
            <Title level={5} style={{ marginBottom: 16, color: '#38576b' }}>
              Transaction Information
            </Title>
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="Total Revenue"
                  value={totalRevenue}
                  formatter={(value) => `${Number(value).toLocaleString()} VND`}
                  valueStyle={{ color: '#3f8600', fontSize: '18px', fontWeight: 'bold' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="Trading Fee"
                  value={tradingFee}
                  formatter={(value) => `${Number(value).toLocaleString()} VND`}
                  valueStyle={{ color: '#cf1322', fontSize: '16px' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="Net Amount"
                  value={netAmount}
                  formatter={(value) => `${Number(value).toLocaleString()} VND`}
                  valueStyle={{ color: '#1890ff', fontSize: '18px', fontWeight: 'bold' }}
                />
              </Col>
            </Row>
          </Card>

          {/* Risk Warning */}
          <div style={{ marginBottom: 20 }}>
            <Alert
              message="Risk Warning"
              description={
                <div>
                  <div style={{ marginBottom: 8 }}>
                    • Selling stocks may result in missing future price appreciation opportunities
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    • Stock prices may fluctuate significantly after selling
                  </div>
                  <div>
                    • Please consider carefully before making the decision to sell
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

          {/* Risk Agreement Checkbox */}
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
                onChange={(e) => setAgreedToRisk(e.target.checked)}
                style={{ 
                  marginRight: '12px', 
                  transform: 'scale(1.2)',
                  accentColor: '#38576b'
                }}
              />
              <Text style={{ fontSize: '14px', color: '#666' }}>
                I have read and understood the risks of selling stocks. I agree to proceed with this transaction.
              </Text>
            </label>
          </div>

          {/* Buttons */}
          <div style={{ textAlign: 'right', marginTop: '24px' }}>
            <Space>
              <Button 
                onClick={onCancel}
                style={{ 
                  color: '#666',
                  borderColor: '#d9d9d9'
                }}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                danger
                onClick={() => {
                  console.log('🎯 Sell button clicked!');
                  console.log('🎯 Button disabled state:', !canSell || !agreedToRisk || !selectedStock || loading);
                  console.log('🎯 canSell:', canSell);
                  console.log('🎯 agreedToRisk:', agreedToRisk);
                  console.log('🎯 selectedStock:', selectedStock);
                  console.log('🎯 loading:', loading);
                  handleSubmit();
                }}
                disabled={!canSell || !agreedToRisk || !selectedStock || loading}
                loading={loading}
                style={{ 
                  minWidth: '120px',
                  fontSize: '14px',
                  background: '#cf1322',
                  borderColor: '#cf1322',
                  color: 'white'
                }}
              >
                Sell Stock
              </Button>
            </Space>
          </div>
        </Form>
      </div>
    </Modal>
  );
};

export default SellStockModal;
