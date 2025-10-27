import React from 'react';

interface ProgressGaugeProps {
  value: number;
  max?: number;
  size?: number;
  color?: string;
  label?: string;
  showPercentage?: boolean;
  loading?: boolean;
}

const ProgressGauge: React.FC<ProgressGaugeProps> = ({
  value,
  max = 100,
  size = 200,
  color = '#4CAF50',
  label,
  showPercentage = true,
  loading = false
}) => {
  const percentage = Math.min((value / max) * 100, 100);
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  if (loading) {
    return (
      <div 
        style={{ 
          width: size, 
          height: size, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: '#f5f5f5',
          borderRadius: '50%'
        }}
      >
        <div style={{ fontSize: '24px' }}>⏳</div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E0E0E0"
          strokeWidth="8"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 0.8s ease-in-out'
          }}
        />
      </svg>
      
      {/* Center text */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center'
      }}>
        <div style={{
          fontSize: size * 0.15,
          fontWeight: '700',
          color: color,
          lineHeight: 1
        }}>
          {value.toFixed(2)}
        </div>
        {label && (
          <div style={{
            fontSize: size * 0.08,
            color: '#666',
            marginTop: '4px',
            fontWeight: '500'
          }}>
            {label}
          </div>
        )}
        {showPercentage && (
          <div style={{
            fontSize: size * 0.06,
            color: '#999',
            marginTop: '2px'
          }}>
            {percentage.toFixed(2)}%
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressGauge;
