import React from 'react';
import { Modal, Button } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

interface DeleteConfirmModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title?: string;
  content?: string;
  loading?: boolean;
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  visible,
  onCancel,
  onConfirm,
  title = 'Confirm Delete',
  content = 'Are you sure you want to delete this item? This action cannot be undone.',
  loading = false
}) => {
  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: '20px' }} />
          <span style={{ fontSize: '16px', fontWeight: '600' }}>{title}</span>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button 
          key="cancel" 
          onClick={onCancel} 
          disabled={loading}
          style={{
            border: '1px solid #d9d9d9',
            boxShadow: 'none',
            color: '#666',
            backgroundColor: '#fff'
          }}
          onFocus={(e) => {
            e.target.style.outline = 'none';
            e.target.style.boxShadow = 'none';
            e.target.style.borderColor = '#d9d9d9';
          }}
        >
          Cancel
        </Button>,
        <Button
          key="confirm"
          type="primary"
          danger
          onClick={onConfirm}
          loading={loading}
          style={{
            borderRadius: '6px',
            fontWeight: '500',
            border: 'none',
            boxShadow: 'none'
          }}
          onFocus={(e) => {
            e.target.style.outline = 'none';
            e.target.style.boxShadow = 'none';
          }}
        >
          Delete
        </Button>
      ]}
      centered
      width={400}
      style={{
        borderRadius: '8px'
      }}
    >
      <div style={{ padding: '8px 0' }}>
        <p style={{ 
          margin: 0, 
          fontSize: '14px', 
          color: '#666',
          lineHeight: '1.5'
        }}>
          {content}
        </p>
      </div>
    </Modal>
  );
};

export default DeleteConfirmModal;
