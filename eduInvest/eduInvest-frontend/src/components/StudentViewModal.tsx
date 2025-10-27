import React from 'react';
import { Modal, Descriptions, Tag, Card } from 'antd';

interface StudentViewModalProps {
  visible: boolean;
  onCancel: () => void;
  studentData: any;
}

const StudentViewModal: React.FC<StudentViewModalProps> = ({
  visible,
  onCancel,
  studentData
}) => {
  if (!studentData) return null;

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'green';
      case 'inactive': return 'red';
      case 'pending': return 'orange';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'inactive': return 'Inactive';
      case 'pending': return 'Pending';
      default: return status;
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
          Student Information
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
      centered
    >
      <div style={{ paddingTop: '16px' }}>
        {/* Detailed Information */}
        <Card 
          style={{ 
            borderRadius: '8px',
            border: 'none'
          }}
        >
          <Descriptions
            bordered
            column={1}
            size="small"
            labelStyle={{ 
              fontWeight: '500',
              color: '#595959',
              backgroundColor: '#fafafa',
              width: '200px'
            }}
            contentStyle={{ 
              color: '#262626',
              backgroundColor: '#fff'
            }}
          >
          <Descriptions.Item label="ID">
            <code>{studentData.id}</code>
          </Descriptions.Item>
          <Descriptions.Item label="Full Name">
            {studentData.name || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            {studentData.email || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Phone Number">
            {studentData.phone || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Birth Year">
            {studentData.birthday || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Address">
            {studentData.address || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Role">
            <Tag color="blue">{studentData.role || 'student'}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={getStatusColor(studentData.status)}>
              {getStatusText(studentData.status)}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Created Date">
            {formatDate(studentData.created_at)}
          </Descriptions.Item>
          <Descriptions.Item label="Last Updated">
            {formatDate(studentData.updated_at)}
          </Descriptions.Item>
        </Descriptions>
        </Card>

        {/* Trading Information - Only show if available */}
        {(studentData.trades || studentData.volume || studentData.profit) && (
          <Card 
            title="Trading Information"
            style={{ 
              marginTop: '16px',
              borderRadius: '8px',
              border: 'none'
            }}
          >
            <Descriptions
              bordered
              column={1}
              size="small"
              labelStyle={{ 
                fontWeight: '500',
                color: '#595959',
                backgroundColor: '#fafafa',
                width: '200px'
              }}
              contentStyle={{ 
                color: '#262626',
                backgroundColor: '#fff'
              }}
            >
              <Descriptions.Item label="Number of Trades">
                <span style={{ fontWeight: '600', color: '#1e40af' }}>
                  {studentData.trades || '0'}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Trading Volume">
                <span style={{ fontWeight: '500' }}>
                  {studentData.volume || '0'} VND
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Profit">
                <span style={{ 
                  fontWeight: '600', 
                  color: studentData.profit && studentData.profit.startsWith('+') ? '#059669' : '#dc2626' 
                }}>
                  {studentData.profit || '0'} VND
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Profit Rate">
                <span style={{ 
                  fontWeight: '500',
                  color: studentData.profitPercent && studentData.profitPercent.startsWith('+') ? '#059669' : '#dc2626'
                }}>
                  {studentData.profitPercent || '0%'}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Last Trade">
                {studentData.lastTrade || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Risk Level">
                <Tag color={
                  studentData.riskLevel === 'low' ? 'green' : 
                  studentData.riskLevel === 'medium' ? 'orange' : 'red'
                }>
                  {studentData.riskLevel === 'low' ? 'Low' : 
                   studentData.riskLevel === 'medium' ? 'Medium' : 'High'}
                </Tag>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}
      </div>
    </Modal>
  );
};

export default StudentViewModal;
