import React from 'react';
import { Card, Skeleton } from 'antd';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface AdminMetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'stable';
  color?: string;
  icon?: React.ReactNode;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

const AdminMetricCard: React.FC<AdminMetricCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  color = '#1e40af',
  icon,
  loading = false,
  onClick,
  className = ''
}) => {
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp size={16} />;
      case 'down':
        return <TrendingDown size={16} />;
      case 'stable':
        return <Minus size={16} />;
      default:
        return null;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return '#059669';
      case 'down':
        return '#dc2626';
      case 'stable':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  };

  if (loading) {
    return (
      <Card
        className={`admin-overview-card ${className}`}
        style={{
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb',
          transition: 'all 0.3s ease',
          cursor: onClick ? 'pointer' : 'default'
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <Skeleton.Input active size="large" style={{ width: '80px', height: '40px', marginBottom: '8px' }} />
          <Skeleton.Input active size="small" style={{ width: '120px', height: '16px', marginBottom: '4px' }} />
          <Skeleton.Input active size="small" style={{ width: '100px', height: '14px' }} />
        </div>
      </Card>
    );
  }

  return (
    <Card
      className={`admin-overview-card ${onClick ? 'clickable' : ''} ${className}`}
      style={{
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        transition: 'all 0.3s ease',
        cursor: onClick ? 'pointer' : 'default',
        height: '100%'
      }}
      onClick={onClick}
      hoverable={!!onClick}
    >
      <div style={{ textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {icon && (
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'center' }}>
            {icon}
          </div>
        )}
        
        <div 
          className="metric-value" 
          style={{ 
            fontSize: '1.7rem',
            fontWeight: '700',
            color: color,
            marginBottom: '8px',
            lineHeight: '1'
          }}
        >
          {value}
        </div>
        
        <div 
          className="metric-label" 
          style={{
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#6b7280',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '4px'
          }}
        >
          {title}
        </div>
        
        {subtitle && (
          <div 
            className="metric-subtitle" 
            style={{
              fontSize: '0.875rem',
              color: '#9ca3af',
              marginBottom: '8px'
            }}
          >
            {subtitle}
          </div>
        )}
        
        {trend && (
          <div 
            className="trend-indicator" 
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: getTrendColor(trend)
            }}
          >
            {getTrendIcon(trend)}
            <span>
              {trend === 'up' && 'Up'}
              {trend === 'down' && 'Down'}
              {trend === 'stable' && 'Stable'}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
};

export default AdminMetricCard;
