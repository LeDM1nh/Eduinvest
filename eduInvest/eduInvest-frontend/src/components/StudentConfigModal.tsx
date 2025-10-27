import React from 'react';
import { Modal, Form, InputNumber, Switch, Button, Select, Divider, Typography, Row, Col, Card } from 'antd';

const { Title } = Typography;
const { Option } = Select;

interface StudentConfigModalProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (values: any) => void;
  loading?: boolean;
}

const StudentConfigModal: React.FC<StudentConfigModalProps> = ({
  visible,
  onCancel,
  onSubmit,
  loading = false
}) => {
  const [form] = Form.useForm();

  const handleSubmit = async (values: any) => {
    try {
      await onSubmit(values);
      form.resetFields();
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  return (
    <Modal
      title="Student Configuration Settings"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
      centered
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          enableAutoEnrollment: true,
          enableProgressTracking: true,
          enableCertificates: true,
          maxCoursesPerStudent: 5,
          passingGrade: 70,
          enableNotifications: true,
          enableRedFlags: true,
          enableTradingSimulation: true
        }}
      >
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Card size="small" style={{ marginBottom: '16px' }}>
              <div style={{ marginBottom: '16px' }}>
                <Title level={5} style={{ margin: 0 }}>Student Management</Title>
              </div>
              
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Form.Item
                    name="maxCoursesPerStudent"
                    label="Maximum courses per student"
                    rules={[{ required: true, message: 'Please enter the maximum number of courses!' }]}
                  >
                    <InputNumber 
                      min={1} 
                      max={20} 
                      style={{ width: '100%' }}
                      placeholder="Enter maximum number of courses"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="enableAutoEnrollment"
                    label="Auto-enroll in courses"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          <Col span={24}>
            <Card size="small" style={{ marginBottom: '16px' }}>
              <div style={{ marginBottom: '16px' }}>
                <Title level={5} style={{ margin: 0 }}>Learning System</Title>
              </div>
              
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Form.Item
                    name="passingGrade"
                    label="Minimum passing grade (%)"
                    rules={[{ required: true, message: 'Please enter the minimum passing grade!' }]}
                  >
                    <InputNumber 
                      min={0} 
                      max={100} 
                      style={{ width: '100%' }}
                      placeholder="Enter minimum passing grade"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="enableProgressTracking"
                    label="Track learning progress"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="enableCertificates"
                    label="Issue completion certificates"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="certificateTemplate"
                    label="Certificate template"
                  >
                    <Select placeholder="Select certificate template">
                      <Option value="basic">Basic</Option>
                      <Option value="premium">Premium</Option>
                      <Option value="custom">Custom</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          <Col span={24}>
            <Card size="small" style={{ marginBottom: '16px' }}>
              <div style={{ marginBottom: '16px' }}>
                <Title level={5} style={{ margin: 0 }}>Investment System</Title>
              </div>
              
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Form.Item
                    name="enableTradingSimulation"
                    label="Enable trading simulation"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="enableRedFlags"
                    label="Red Flags System"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="initialBalance"
                    label="Initial balance (VND)"
                    rules={[{ required: true, message: 'Please enter the initial balance!' }]}
                  >
                    <InputNumber 
                      min={1000000 as any} 
                      max={1000000000 as any} 
                      style={{ width: '100%' }}
                      placeholder="Enter initial balance"
                      formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value: string | undefined) => value!.replace(/\$\s?|(,*)/g, '') as any}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="maxDailyTrades"
                    label="Maximum trades per day"
                    rules={[{ required: true, message: 'Please enter the maximum number of trades!' }]}
                  >
                    <InputNumber 
                      min={1} 
                      max={100} 
                      style={{ width: '100%' }}
                      placeholder="Enter maximum number of trades"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          <Col span={24}>
            <Card size="small">
              <div style={{ marginBottom: '16px' }}>
                <Title level={5} style={{ margin: 0 }}>Notifications and Alerts</Title>
              </div>
              
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Form.Item
                    name="enableNotifications"
                    label="Send notifications to students"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="notificationFrequency"
                    label="Notification frequency"
                  >
                    <Select placeholder="Select notification frequency">
                      <Option value="realtime">Real-time</Option>
                      <Option value="daily">Daily</Option>
                      <Option value="weekly">Weekly</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    name="emailTemplates"
                    label="Email notification templates"
                  >
                    <Select 
                      mode="multiple" 
                      placeholder="Select email templates"
                      style={{ width: '100%' }}
                    >
                      <Option value="welcome">Welcome</Option>
                      <Option value="course_completed">Course completed</Option>
                      <Option value="trading_alert">Trading alert</Option>
                      <Option value="red_flag">Red Flag</Option>
                      <Option value="certificate">Certificate issued</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        <Divider />

        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: '12px',
          marginTop: '24px',
          paddingTop: '16px',
          borderTop: '1px solid #f0f0f0'
        }}>
          <Button onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            type="primary" 
            htmlType="submit"
            loading={loading}
          >
            Save Configuration
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default StudentConfigModal;
