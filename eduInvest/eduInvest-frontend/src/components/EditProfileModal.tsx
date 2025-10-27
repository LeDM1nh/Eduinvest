import React, { useEffect } from 'react';
import { Modal, Form, Input, Button, DatePicker } from 'antd';
import { useProfile } from '../hooks/useApi';
import dayjs from 'dayjs';

interface EditProfileModalProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (values: any) => void;
  loading?: boolean;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({
  visible,
  onCancel,
  onSubmit,
  loading = false
}) => {
  const [form] = Form.useForm();
  const { data: profileData } = useProfile();

  // Load profile data when modal opens
  useEffect(() => {
    if (visible && profileData) {
      form.setFieldsValue({
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        address: profileData.address,
        birthday: profileData.birthday ? dayjs(profileData.birthday) : null
      });
    }
  }, [visible, profileData, form]);

  const handleSubmit = async (values: any) => {
    try {
      // Format birthday for API
      const formattedValues = {
        ...values,
        birthday: values.birthday ? values.birthday.format('YYYY-MM-DD') : null
      };
      await onSubmit(formattedValues);
      form.resetFields();
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  return (
    <Modal
      title="Edit Personal Information"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={600}
      centered
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{}}
      >
        <Form.Item
          name="name"
          label="Full Name"
          rules={[{ required: true, message: 'Please enter your full name!' }]}
        >
          <Input placeholder="Enter your full name" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Please enter your email!' },
            { type: 'email', message: 'Invalid email format!' }
          ]}
        >
          <Input placeholder="Enter your email" />
        </Form.Item>

        <Form.Item
          name="phone"
          label="Phone Number"
          rules={[
            { required: true, message: 'Please enter your phone number!' },
            { pattern: /^[0-9]{10,11}$/, message: 'Invalid phone number format!' }
          ]}
        >
          <Input placeholder="Enter your phone number" />
        </Form.Item>

        <Form.Item
          name="address"
          label="Address"
        >
          <Input placeholder="Enter your address" />
        </Form.Item>

        <Form.Item
          name="birthday"
          label="Date of Birth"
        >
          <DatePicker 
            placeholder="Select date of birth" 
            style={{ width: '100%' }}
            format="DD/MM/YYYY"
          />
        </Form.Item>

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
            Update
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default EditProfileModal;
