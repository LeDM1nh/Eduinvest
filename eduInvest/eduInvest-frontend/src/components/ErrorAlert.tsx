import React from 'react';
import { Typography } from 'antd';

const { Text, Paragraph } = Typography;

interface ErrorAlertProps {
  type?: 'error' | 'warning' | 'info' | 'success';
  title?: string;
  description?: string;
  closable?: boolean;
  onClose?: () => void;
  style?: React.CSSProperties;
  className?: string;
}

const ErrorAlert: React.FC<ErrorAlertProps> = ({
  type = 'error',
  title,
  description,
  closable = false,
  onClose,
  style,
  className
}) => {

  const getTextColor = () => {
    switch (type) {
      case 'error':
        return '#ff4d4f';
      case 'warning':
        return '#faad14';
      case 'info':
        return '#38576b'; // Website primary color
      case 'success':
        return '#52c41a';
      default:
        return '#ff4d4f';
    }
  };

  const textColor = getTextColor();

  return (
    <div 
      className={className}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '8px',
        padding: '0',
        margin: '0',
        background: 'transparent',
        border: 'none',
        ...style
      }}
    >
      <div style={{ flex: 1, minWidth: 0, paddingTop: '8px' }}>
        {title && (
          <Text 
            strong 
            style={{ 
              color: textColor,
              fontSize: '14px',
              lineHeight: '1.4',
              display: 'block',
              marginBottom: description ? '4px' : '0'
            }}
          >
            {title}
          </Text>
        )}
        
        {description && (
          <Paragraph 
            style={{ 
              color: textColor,
              fontSize: '13px',
              lineHeight: '1.4',
              margin: '0',
              opacity: 0.8
            }}
          >
            {description}
          </Paragraph>
        )}
      </div>

      {closable && (
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: textColor,
            cursor: 'pointer',
            padding: '0',
            marginLeft: '8px',
            fontSize: '16px',
            lineHeight: '1',
            opacity: 0.6,
            transition: 'opacity 0.2s',
            flexShrink: 0
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '0.6';
          }}
        >
          ×
        </button>
      )}
    </div>
  );
};

export default ErrorAlert;
