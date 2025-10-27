import React from 'react';
import { Card, Skeleton } from 'antd';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'stable';
  color?: string;
  icon?: React.ReactNode;
  loading?: boolean;
  size?: 'small' | 'medium' | 'large';
  showProgress?: boolean;
  progressValue?: number;
  progressColor?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  color = '#38576b',
  icon,
  loading = false,
  size = 'medium',
  showProgress = false,
  progressValue = 0,
  progressColor = '#4CAF50'
}) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          cardPadding: '16px',
          iconSize: '40px',
          valueFontSize: '1.5rem',
          titleFontSize: '0.75rem'
        };
      case 'large':
        return {
          cardPadding: '32px',
          iconSize: '80px',
          valueFontSize: '2.2rem',
          titleFontSize: '1rem'
        };
      default: // medium
        return {
          cardPadding: '24px',
          iconSize: '64px',
          valueFontSize: '1.7rem',
          titleFontSize: '0.875rem'
        };
    }
  };

  const sizeStyles = getSizeStyles();

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp size={14} />;
      case 'down':
        return <TrendingDown size={14} />;
      case 'stable':
        return <Minus size={14} />;
      default:
        return null;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return '#4CAF50';
      case 'down':
        return '#F44336';
      case 'stable':
        return '#FF9800';
      default:
        return '#666';
    }
  };

  return (
    <Card 
      style={{ 
        textAlign: 'center', 
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        border: '1px solid #f0f0f0',
        transition: 'all 0.3s ease',
        height: '100%'
      }}
      bodyStyle={{ padding: sizeStyles.cardPadding }}
      className="metric-card"
    >
      {icon && (
        <div style={{
          width: sizeStyles.iconSize,
          height: sizeStyles.iconSize,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${color}, ${color}dd)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
          fontSize: size === 'large' ? '32px' : size === 'small' ? '20px' : '24px'
        }}>
          {icon}
        </div>
      )}
      
      {loading ? (
        <Skeleton 
          active 
          paragraph={{ rows: 2 }}
          title={false}
        />
      ) : (
        <>
          <div style={{ 
            fontSize: sizeStyles.valueFontSize, 
            fontWeight: '700', 
            color: color,
            marginBottom: '8px',
            lineHeight: 1.2
          }}>
            {value}
          </div>
          
          <div style={{ 
            fontSize: sizeStyles.titleFontSize, 
            fontWeight: '500', 
            color: '#666',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: subtitle ? '4px' : '0'
          }}>
            {title}
          </div>
          
          {subtitle && (
            <div style={{ 
              fontSize: size === 'small' ? '0.625rem' : '0.75rem',
              color: '#999',
              marginBottom: trend ? '8px' : '0'
            }}>
              {subtitle}
            </div>
          )}
          
          {trend && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '4px',
              fontSize: size === 'small' ? '0.625rem' : '0.875rem',
              color: getTrendColor(),
              fontWeight: '500'
            }}>
              <span style={{ display: 'flex', alignItems: 'center' }}>
                {getTrendIcon()}
              </span>
              <span>
                {trend === 'up' ? 'Up' : trend === 'down' ? 'Down' : 'Stable'}
              </span>
            </div>
          )}
          
          {showProgress && (
            <div style={{ marginTop: '16px' }}>
              <div style={{
                width: '100%',
                height: '8px',
                background: '#f0f0f0',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${Math.min(progressValue, 100)}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${progressColor}, ${progressColor}aa)`,
                  borderRadius: '4px',
                  transition: 'width 0.8s ease'
                }} />
              </div>
              <div style={{
                fontSize: '0.75rem',
                color: '#666',
                marginTop: '4px'
              }}>
                {progressValue.toFixed(0)}%
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
};

export default MetricCard;
