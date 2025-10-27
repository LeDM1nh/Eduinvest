import React, { useState } from 'react';
import { Card } from 'antd';
import AnalysisHeader from './AnalysisHeader';
import OverviewCards from './OverviewCards';
import TabNavigation from './TabNavigation';
import PerformanceTab from './tabs/PerformanceTab';
import PsychologyTab from './tabs/PsychologyTab';
import RedFlagsTab from './tabs/RedFlagsTab';
import SkillsTab from './tabs/SkillsTab';
import RankingTab from './tabs/RankingTab';
import RecommendationsTab from './tabs/RecommendationsTab';

const AnalysisScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <PerformanceTab />;
      case 'psychology':
        return <PsychologyTab />;
      case 'redflags':
        return <RedFlagsTab />;
      case 'skills':
        return <SkillsTab />;
      case 'ranking':
        return <RankingTab />;
      case 'recommendations':
        return <RecommendationsTab />;
      default:
        return <PerformanceTab />;
    }
  };

  return (
    <div>
      {/* Header Section */}
      <AnalysisHeader />

      {/* Overview Cards */}
      <OverviewCards />

      {/* Tab Navigation & Content */}
      <Card style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}>
        <TabNavigation 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
        />
        
        {/* Tab Content */}
        <div style={{ minHeight: '400px' }}>
          {renderTabContent()}
        </div>
      </Card>
    </div>
  );
};

export default AnalysisScreen;
