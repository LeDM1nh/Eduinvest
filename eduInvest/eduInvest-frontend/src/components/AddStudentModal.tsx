import React from 'react';
import { Modal, Form, Input, Select, InputNumber, Button } from 'antd';

const { Option } = Select;

interface AddStudentModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: (values: any) => Promise<void>;
  loading?: boolean;
}

const AddStudentModal: React.FC<AddStudentModalProps> = ({
  visible,
  onCancel,
  onConfirm,
  loading = false
}) => {
  const [form] = Form.useForm();

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await onConfirm(values);
      form.resetFields();
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        <span style={{ color: '#38576b', fontSize: '18px', fontWeight: '600' }}>
          Add New Student
        </span>
      }
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={600}
      centered
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        style={{ marginTop: '20px' }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Form.Item
            name="name"
            label="Full Name"
            rules={[
              { required: true, message: 'Please enter your full name!' },
              { min: 2, max: 50, message: 'Full name must be 2-50 characters!' }
            ]}
          >
            <Input placeholder="E.g: John Doe" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email!' },
              { type: 'email', message: 'Invalid email format!' }
            ]}
          >
            <Input placeholder="E.g: student@example.com" />
          </Form.Item>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Form.Item
            name="phone"
            label="Phone Number"
            rules={[
              { required: true, message: 'Please enter your phone number!' },
              { pattern: /^[0-9+\-\s()]+$/, message: 'Invalid phone number format!' }
            ]}
          >
            <Input placeholder="E.g: +1234567890" />
          </Form.Item>

          <Form.Item
            name="birthday"
            label="Birth Year"
            rules={[
              { required: true, message: 'Please enter your birth year!' },
              { type: 'number', min: 1950, max: 2010, message: 'Birth year must be between 1950 and 2010!' }
            ]}
          >
            <InputNumber 
              style={{ width: '100%' }} 
              placeholder="E.g: 2000"
              min={1950}
              max={2010}
            />
          </Form.Item>
        </div>

        <Form.Item
          name="address"
          label="Address"
          rules={[
            { max: 200, message: 'Address must not exceed 200 characters!' }
          ]}
        >
          <Input placeholder="E.g: 123 Main St, City, State" />
        </Form.Item>

        <Form.Item
          name="status"
          label="Status"
          rules={[
            { required: true, message: 'Please select a status!' }
          ]}
          initialValue="active"
        >
          <Select placeholder="Select status">
            <Option value="active">Active</Option>
            <Option value="inactive">Inactive</Option>
          </Select>
        </Form.Item>

        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: '12px', 
          marginTop: '24px',
          paddingTop: '16px',
          borderTop: '1px solid #f0f0f0'
        }}>
          <Button 
            onClick={handleCancel}
            style={{ color: '#666' }}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            style={{ 
              backgroundColor: '#38576b', 
              borderColor: '#38576b'
            }}
          >
            Add Student
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddStudentModal;
