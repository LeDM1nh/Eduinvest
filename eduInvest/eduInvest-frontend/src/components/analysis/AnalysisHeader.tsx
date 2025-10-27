import React from 'react';

const AnalysisHeader: React.FC = () => {
  return (
    <div style={{ 
      padding: '20px'
    }}>
      <div>
        <h1 style={{ 
          fontSize: '1.5rem', // Smaller font size
          fontWeight: '600', 
          margin: '0 0 8px 0',
          color: '#1f2937'
        }}>
          Analysis & Evaluation
        </h1>
        <p style={{ 
          fontSize: '1rem', // Smaller font size
          margin: '0',
          color: '#6b7280'
        }}>
          Comprehensive evaluation of your investment capabilities
        </p>
      </div>
    </div>
  );
};

export default AnalysisHeader;
