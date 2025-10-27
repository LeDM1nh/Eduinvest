import React from 'react';
import { Button } from 'antd';

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { key: 'overview', label: 'Performance Overview' },
    { key: 'psychology', label: 'Psychology Analysis' },
    { key: 'redflags', label: 'Red Flags & Lessons' },
    { key: 'skills', label: 'Skills Analysis' },
    { key: 'ranking', label: 'Ranking & Comparison' },
    { key: 'recommendations', label: 'Recommendations & Improvement' }
  ];

  return (
    <div style={{ 
      display: 'flex', 
      gap: '8px', 
      marginBottom: '24px',
      borderBottom: '1px solid #f0f0f0',
      paddingBottom: '16px',
      overflowX: 'auto'
    }}>
      {tabs.map(tab => (
        <Button
          key={tab.key}
          type={activeTab === tab.key ? 'primary' : 'text'}
          size="large"
          onClick={() => onTabChange(tab.key)}
          style={{
            padding: '12px 20px',
            borderRadius: '8px',
            fontWeight: '500',
            fontSize: '14px',
            height: 'auto',
            border: activeTab === tab.key ? '1px solid #1890ff' : '1px solid #f0f0f0',
            background: activeTab === tab.key ? '#1890ff' : '#fafafa',
            color: activeTab === tab.key ? 'white' : '#666',
            whiteSpace: 'nowrap',
            minWidth: 'fit-content'
          }}
        >
          {tab.label}
        </Button>
      ))}
    </div>
  );
};

export default TabNavigation;
