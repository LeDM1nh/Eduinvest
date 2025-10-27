import React from 'react';
import { Layout, Card, Form, Input, InputNumber, Select, Button, Row, Col, message, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Edit3 } from 'lucide-react';

const { Header, Content } = Layout;
const { TextArea } = Input;

const StockEdit: React.FC = () => {
  const navigate = useNavigate();
  const { stockId } = useParams<{ stockId: string }>();
  const [form] = Form.useForm();
  const [loading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  // Mock data - in real app, this would come from API
  const [stockData, setStockData] = React.useState({
    symbol: 'GAS',
    name: 'Vietnam Gas Corporation',
    currentPrice: 89000,
    changePercent: -2.1,
    changeAmount: -1910,
    volume: '1.5M',
    marketCap: '80100000000',
    peRatio: 14.7,
    pbRatio: 1.9,
    eps: 6054,
    roe: 12.9,
    sector: 'Energy',
    industry: 'Gas',
    exchange: 'HOSE',
    high52w: 95000,
    low52w: 78000,
    avgVolume: '1.3M',
    beta: 1.0,
    dividend: 4000,
    dividendYield: 4.5,
    sharesOutstanding: '900000000',
    floatShares: '675000000',
    insiderOwnership: 25,
    institutionalOwnership: 35,
    isActive: true,
    description: 'Vietnam Gas Corporation is the leading company in the gas sector in Vietnam...',
    website: 'https://www.petrovietnamgas.com.vn',
    logo: 'https://example.com/gas-logo.png',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-20'
  });

  React.useEffect(() => {
    // Load stock data based on stockId
    // In real app: fetchStockData(stockId)
    form.setFieldsValue(stockData);
  }, [stockId, form]);

  const handleSave = async (values: any) => {
    setSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update stock data
      setStockData(prev => ({ ...prev, ...values }));
      
      message.success('Stock updated successfully!');
      navigate('/admin');
    } catch (error) {
      message.error('An error occurred while updating the stock!');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin');
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading data...</div>
      </div>
    );
  }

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
            <Edit3 size={24} color="white" />
            <span style={{ color: 'white', fontSize: '18px', fontWeight: '500' }}>
              Edit - {stockData.symbol} - {stockData.name}
            </span>
          </div>
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          style={{ maxWidth: '1200px', margin: '0 auto' }}
        >
          {/* Basic Information */}
          <Card title="Basic Information" style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Form.Item
                  name="symbol"
                  label="Stock Symbol"
                  rules={[
                    { required: true, message: 'Please enter stock symbol!' },
                    { min: 2, max: 10, message: 'Stock symbol must be 2-10 characters!' }
                  ]}
                >
                  <Input placeholder="E.g: GAS, VCB, VNM" />
                </Form.Item>
              </Col>
              <Col span={16}>
                <Form.Item
                  name="name"
                  label="Company Name"
                  rules={[
                    { required: true, message: 'Please enter company name!' },
                    { min: 5, max: 100, message: 'Company name must be 5-100 characters!' }
                  ]}
                >
                  <Input placeholder="E.g: Vietnam Gas Corporation" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Form.Item
                  name="sector"
                  label="Sector"
                  rules={[{ required: true, message: 'Please select sector!' }]}
                >
                  <Select placeholder="Select sector">
                    <Select.Option value="Energy">Energy</Select.Option>
                    <Select.Option value="Banking">Banking</Select.Option>
                    <Select.Option value="Consumer">Consumer</Select.Option>
                    <Select.Option value="Real Estate">Real Estate</Select.Option>
                    <Select.Option value="Retail">Retail</Select.Option>
                    <Select.Option value="Materials">Materials</Select.Option>
                    <Select.Option value="Technology">Technology</Select.Option>
                    <Select.Option value="Healthcare">Healthcare</Select.Option>
                    <Select.Option value="Transportation">Transportation</Select.Option>
                    <Select.Option value="Other">Other</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="industry"
                  label="Industry"
                  rules={[{ required: true, message: 'Please enter industry!' }]}
                >
                  <Input placeholder="E.g: Gas, Commercial Banking" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Form.Item
                  name="exchange"
                  label="Exchange"
                  rules={[{ required: true, message: 'Please select exchange!' }]}
                >
                  <Select placeholder="Select exchange">
                    <Select.Option value="HOSE">HOSE</Select.Option>
                    <Select.Option value="HNX">HNX</Select.Option>
                    <Select.Option value="UPCOM">UPCOM</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="isActive"
                  label="Status"
                  rules={[{ required: true, message: 'Please select status!' }]}
                >
                  <Select placeholder="Select status">
                    <Select.Option value={true}>Active</Select.Option>
                    <Select.Option value={false}>Suspended</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Price Information */}
          <Card title="Price Information" style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Form.Item
                  name="currentPrice"
                  label="Current Price (VND)"
                  rules={[
                    { required: true, message: 'Please enter current price!' },
                    { type: 'number', min: 1000, message: 'Price must be greater than 1,000 VND!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 89000"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="changePercent"
                  label="Change (%)"
                  rules={[
                    { required: true, message: 'Please enter change percentage!' },
                    { type: 'number', min: -100, max: 100, message: 'Change percentage must be between -100% and 100%!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: -2.1"
                    step={0.1}
                    precision={2}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="changeAmount"
                  label="Change (VND)"
                  rules={[
                    { required: true, message: 'Please enter change amount!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: -1910"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Form.Item
                  name="high52w"
                  label="52-Week High (VND)"
                  rules={[
                    { required: true, message: 'Please enter 52-week high!' },
                    { type: 'number', min: 1000, message: 'Price must be greater than 1,000 VND!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 95000"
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
                    { required: true, message: 'Please enter 52-week low!' },
                    { type: 'number', min: 1000, message: 'Price must be greater than 1,000 VND!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 78000"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="marketCap"
                  label="Market Cap (VND)"
                  rules={[
                    { required: true, message: 'Please enter market cap!' },
                    { type: 'number', min: 1000000, message: 'Market cap must be greater than 1,000,000 VND!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 80100000000"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Financial Metrics */}
          <Card title="Financial Metrics" style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Form.Item
                  name="peRatio"
                  label="P/E Ratio"
                  rules={[
                    { required: true, message: 'Please enter P/E Ratio!' },
                    { type: 'number', min: 0, message: 'P/E Ratio must be greater than 0!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 14.7"
                    step={0.1}
                    precision={2}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="pbRatio"
                  label="P/B Ratio"
                  rules={[
                    { required: true, message: 'Please enter P/B Ratio!' },
                    { type: 'number', min: 0, message: 'P/B Ratio must be greater than 0!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 1.9"
                    step={0.1}
                    precision={2}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="eps"
                  label="EPS (VND)"
                  rules={[
                    { required: true, message: 'Please enter EPS!' },
                    { type: 'number', min: 0, message: 'EPS must be greater than 0!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 6054"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Form.Item
                  name="roe"
                  label="ROE (%)"
                  rules={[
                    { required: true, message: 'Please enter ROE!' },
                    { type: 'number', min: -100, max: 100, message: 'ROE must be between -100% and 100%!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 12.9"
                    step={0.1}
                    precision={2}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="beta"
                  label="Beta"
                  rules={[
                    { required: true, message: 'Please enter Beta!' },
                    { type: 'number', min: 0, message: 'Beta must be greater than 0!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 1.0"
                    step={0.1}
                    precision={2}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="dividend"
                  label="Cổ tức (VND)"
                  rules={[
                    { required: true, message: 'Please enter dividend!' },
                    { type: 'number', min: 0, message: 'Dividend must be greater than or equal to 0!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 4000"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Form.Item
                  name="dividendYield"
                  label="Tỷ suất cổ tức (%)"
                  rules={[
                    { required: true, message: 'Please enter dividend yield!' },
                    { type: 'number', min: 0, max: 100, message: 'Dividend yield must be between 0% and 100%!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 4.5"
                    step={0.1}
                    precision={2}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="sharesOutstanding"
                  label="Cổ phiếu lưu hành"
                  rules={[
                    { required: true, message: 'Please enter shares outstanding!' },
                    { type: 'number', min: 1, message: 'Shares outstanding must be greater than 0!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 900000000"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="floatShares"
                  label="Cổ phiếu tự do"
                  rules={[
                    { required: true, message: 'Please enter float shares!' },
                    { type: 'number', min: 1, message: 'Float shares must be greater than 0!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 675000000"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Volume & Ownership */}
          <Card title="Volume & Ownership" style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Form.Item
                  name="volume"
                  label="Trading Volume"
                  rules={[
                    { required: true, message: 'Please enter trading volume!' }
                  ]}
                >
                  <Input placeholder="E.g: 1.5M" />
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
                  <Input placeholder="E.g: 1.3M" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="insiderOwnership"
                  label="Insider Ownership (%)"
                  rules={[
                    { required: true, message: 'Please enter insider ownership!' },
                    { type: 'number', min: 0, max: 100, message: 'Insider ownership must be between 0% and 100%!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 25"
                    step={0.1}
                    precision={2}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Form.Item
                  name="institutionalOwnership"
                  label="Institutional Ownership (%)"
                  rules={[
                    { required: true, message: 'Please enter institutional ownership!' },
                    { type: 'number', min: 0, max: 100, message: 'Institutional ownership must be between 0% and 100%!' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="E.g: 35"
                    step={0.1}
                    precision={2}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Additional Information */}
          <Card title="Additional Information" style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Form.Item
                  name="website"
                  label="Website"
                  rules={[
                    { type: 'url', message: 'Please enter a valid URL!' }
                  ]}
                >
                  <Input placeholder="E.g: https://www.company.com" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="logo"
                  label="Logo URL"
                  rules={[
                    { type: 'url', message: 'Please enter a valid URL!' }
                  ]}
                >
                  <Input placeholder="E.g: https://example.com/logo.png" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="description"
              label="Company Description"
              rules={[
                { max: 1000, message: 'Description cannot exceed 1000 characters!' }
              ]}
            >
              <TextArea
                rows={4}
                placeholder="Company description, history, business activities..."
                maxLength={1000}
                showCount
              />
            </Form.Item>
          </Card>

          {/* Action Buttons */}
          <Card>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <Button size="large" onClick={handleCancel}>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={saving}
                icon={<Save size={16} />}
                style={{ backgroundColor: '#38576b', borderColor: '#38576b' }}
              >
                Save Changes
              </Button>
            </div>
          </Card>

        </Form>
      </Content>
    </Layout>
  );
};

export default StockEdit;
