import React, { useEffect } from 'react';
import { Modal, Form, Select, Button } from 'antd';

interface StudentEditModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: (values: any) => void;
  studentData: any;
  loading?: boolean;
}

const StudentEditModal: React.FC<StudentEditModalProps> = ({
  visible,
  onCancel,
  onConfirm,
  studentData,
  loading = false
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (visible && studentData) {
      form.setFieldsValue({
        status: studentData.status
      });
    }
  }, [visible, studentData, form]);

  const handleSubmit = async (values: any) => {
    try {
      await onConfirm(values);
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  return (
    <Modal
      title={
        <div style={{ 
          fontSize: '18px', 
          fontWeight: '600', 
          color: '#38576b',
          textAlign: 'center',
          width: '100%'
        }}>
          Update Student Status
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={400}
      centered
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        style={{ paddingTop: '16px' }}
      >
        <Form.Item
          name="status"
          label="Status"
          rules={[
            { required: true, message: 'Please select a status!' }
          ]}
        >
          <Select
            placeholder="Select status"
          >
            <Select.Option value="active">Active</Select.Option>
            <Select.Option value="inactive">Inactive</Select.Option>
            <Select.Option value="pending">Pending</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button
            onClick={onCancel}
            style={{ marginRight: '8px' }}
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
            Update
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default StudentEditModal;
