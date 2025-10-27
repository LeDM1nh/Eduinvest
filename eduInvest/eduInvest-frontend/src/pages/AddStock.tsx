import React from 'react';
import { Layout, Card, Form, Input, InputNumber, Select, Button, message, Row, Col } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { useCreateStock } from '../hooks/useApi';

const { Header, Content } = Layout;

const AddStock: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { mutate: createStock, loading: createStockLoading } = useCreateStock();

  const handleSubmit = async (values: any) => {
    try {
      await createStock(values);
      message.success('Stock added successfully!');
      navigate('/admin');
    } catch (error: any) {
      message.error(error.message || 'Error occurred while adding stock!');
    }
  };

  const handleCancel = () => {
    navigate('/admin');
  };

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
            onClick={handleCancel}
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
            <Plus size={24} color="white" />
            <span style={{ color: 'white', fontSize: '18px', fontWeight: '500' }}>
              Add New Stock
            </span>
          </div>
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Card style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
          >
            {/* Basic Information */}
            <Card 
              title="Basic Information" 
              style={{ marginBottom: '24px' }}
              size="small"
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="symbol"
                    label="Stock Symbol"
                    rules={[
                      { required: true, message: 'Please enter stock symbol!' },
                      { min: 2, message: 'Stock symbol must be at least 2 characters!' },
                      { max: 10, message: 'Stock symbol cannot exceed 10 characters!' }
                    ]}
                  >
                    <Input placeholder="Enter stock symbol" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="name"
                    label="Company Name"
                    rules={[
                      { required: true, message: 'Please enter company name!' },
                      { min: 2, message: 'Company name must be at least 2 characters!' },
                      { max: 200, message: 'Company name cannot exceed 200 characters!' }
                    ]}
                  >
                    <Input placeholder="Enter company name" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="sector"
                    label="Sector"
                    rules={[
                      { required: true, message: 'Please select sector!' }
                    ]}
                  >
                    <Select placeholder="Select sector">
                      <Select.Option value="Energy">Energy</Select.Option>
                      <Select.Option value="Banking">Banking</Select.Option>
                      <Select.Option value="Consumer">Consumer</Select.Option>
                      <Select.Option value="Real Estate">Real Estate</Select.Option>
                      <Select.Option value="Technology">Technology</Select.Option>
                      <Select.Option value="Healthcare">Healthcare</Select.Option>
                      <Select.Option value="Materials">Materials</Select.Option>
                      <Select.Option value="Utilities">Utilities</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="industry"
                    label="Industry"
                    rules={[
                      { required: true, message: 'Please enter industry!' }
                    ]}
                  >
                    <Input placeholder="Enter industry" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="exchange"
                    label="Exchange"
                    rules={[
                      { required: true, message: 'Please select exchange!' }
                    ]}
                  >
                    <Select placeholder="Select exchange">
                      <Select.Option value="HOSE">HOSE</Select.Option>
                      <Select.Option value="HNX">HNX</Select.Option>
                      <Select.Option value="UPCOM">UPCOM</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            {/* Price Information */}
            <Card 
              title="Price Information" 
              style={{ marginBottom: '24px' }}
              size="small"
            >
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="currentPrice"
                    label="Current Price (VND)"
                    rules={[
                      { required: true, message: 'Please enter current price!' },
                      { type: 'number', min: 0, message: 'Price must be greater than 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter current price"
                      style={{ width: '100%' }}
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="changePercent"
                    label="Change (%)"
                    initialValue={0}
                  >
                    <InputNumber
                      placeholder="Enter change percentage"
                      style={{ width: '100%' }}
                      step={0.01}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="changeAmount"
                    label="Change (VND)"
                    initialValue={0}
                  >
                    <InputNumber
                      placeholder="Enter change amount"
                      style={{ width: '100%' }}
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="high52w"
                    label="52-Week High (VND)"
                    rules={[
                      { type: 'number', min: 0, message: 'Price must be greater than or equal to 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter 52-week high"
                      style={{ width: '100%' }}
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="low52w"
                    label="52-Week Low (VND)"
                    rules={[
                      { type: 'number', min: 0, message: 'Price must be greater than or equal to 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter 52-week low"
                      style={{ width: '100%' }}
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="isActive"
                    label="Status"
                    rules={[
                      { required: true, message: 'Please select status!' }
                    ]}
                    initialValue={true}
                  >
                    <Select placeholder="Select status">
                      <Select.Option value={true}>Active</Select.Option>
                      <Select.Option value={false}>Inactive</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            {/* Trading Information */}
            <Card 
              title="Trading Information" 
              style={{ marginBottom: '24px' }}
              size="small"
            >
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="volume"
                    label="Volume"
                    rules={[
                      { required: true, message: 'Please enter volume!' }
                    ]}
                  >
                    <Input placeholder="E.g: 1.2M, 500K" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="avgVolume"
                    label="Average Volume"
                    rules={[
                      { required: true, message: 'Please enter average volume!' }
                    ]}
                  >
                    <Input placeholder="E.g: 1.5M, 800K" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="marketCap"
                    label="Market Cap (VND)"
                    rules={[
                      { required: true, message: 'Please enter market cap!' },
                      { type: 'number', min: 0, message: 'Market cap must be greater than 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter market cap"
                      style={{ width: '100%' }}
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            {/* Financial Ratios */}
            <Card 
              title="Financial Ratios" 
              style={{ marginBottom: '24px' }}
              size="small"
            >
              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item
                    name="peRatio"
                    label="P/E Ratio"
                    rules={[
                      { type: 'number', min: 0, message: 'P/E must be greater than or equal to 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter P/E ratio"
                      style={{ width: '100%' }}
                      step={0.01}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    name="pbRatio"
                    label="P/B Ratio"
                    rules={[
                      { type: 'number', min: 0, message: 'P/B must be greater than or equal to 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter P/B ratio"
                      style={{ width: '100%' }}
                      step={0.01}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    name="eps"
                    label="EPS (VND)"
                    rules={[
                      { type: 'number', min: 0, message: 'EPS must be greater than or equal to 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter EPS"
                      style={{ width: '100%' }}
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    name="roe"
                    label="ROE (%)"
                    rules={[
                      { type: 'number', min: 0, message: 'ROE must be greater than or equal to 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter ROE"
                      style={{ width: '100%' }}
                      step={0.01}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item
                    name="beta"
                    label="Beta"
                    rules={[
                      { type: 'number', min: 0, message: 'Beta must be greater than or equal to 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter Beta"
                      style={{ width: '100%' }}
                      step={0.01}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    name="dividend"
                    label="Dividend (VND)"
                    rules={[
                      { type: 'number', min: 0, message: 'Dividend must be greater than or equal to 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter dividend"
                      style={{ width: '100%' }}
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    name="dividendYield"
                    label="Dividend Yield (%)"
                    rules={[
                      { type: 'number', min: 0, message: 'Dividend yield must be greater than or equal to 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter dividend yield"
                      style={{ width: '100%' }}
                      step={0.01}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    name="sharesOutstanding"
                    label="Outstanding Shares"
                    rules={[
                      { required: true, message: 'Please enter outstanding shares!' },
                      { type: 'number', min: 0, message: 'Number of shares must be greater than 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter outstanding shares"
                      style={{ width: '100%' }}
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            {/* Ownership Information */}
            <Card 
              title="Ownership Information" 
              style={{ marginBottom: '24px' }}
              size="small"
            >
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="floatShares"
                    label="Float Shares"
                    rules={[
                      { required: true, message: 'Please enter float shares!' },
                      { type: 'number', min: 0, message: 'Number of shares must be greater than 0!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter float shares"
                      style={{ width: '100%' }}
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="insiderOwnership"
                    label="Insider Ownership (%)"
                    rules={[
                      { type: 'number', min: 0, max: 100, message: 'Ownership percentage must be 0-100%!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter insider ownership"
                      style={{ width: '100%' }}
                      step={0.01}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="institutionalOwnership"
                    label="Institutional Ownership (%)"
                    rules={[
                      { type: 'number', min: 0, max: 100, message: 'Ownership percentage must be 0-100%!' }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter institutional ownership"
                      style={{ width: '100%' }}
                      step={0.01}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            {/* Action Buttons */}
            <div style={{ textAlign: 'right', paddingTop: '24px', borderTop: '1px solid #f0f0f0' }}>
              <Button
                onClick={handleCancel}
                style={{ 
                  marginRight: '12px',
                  color: '#666'
                }}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createStockLoading}
                style={{
                  backgroundColor: '#38576b',
                  borderColor: '#38576b'
                }}
              >
                Add Stock
              </Button>
            </div>
          </Form>
        </Card>
      </Content>
    </Layout>
  );
};

export default AddStock;
