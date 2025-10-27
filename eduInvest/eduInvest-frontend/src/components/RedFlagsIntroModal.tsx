import React from 'react';
import { Modal, Card, Row, Col, Typography, Button } from 'antd';
// Removed icon imports

const { Title, Paragraph, Text } = Typography;

interface RedFlagsIntroModalProps {
  visible: boolean;
  onClose: () => void;
}

const RedFlagsIntroModal: React.FC<RedFlagsIntroModalProps> = ({
  visible,
  onClose
}) => {
  const redFlagTypes = [
    {
      type: 'Financial',
      color: '#F44336',
      description: 'Warnings about company financial situation',
      examples: [
        'Unusually high debt ratio increase',
        'Continuous profit decline',
        'Negative cash flow for multiple quarters',
        'P/E ratio too high compared to industry'
      ]
    },
    {
      type: 'News',
      color: '#FF9800',
      description: 'Warnings from negative news',
      examples: [
        'Financial reports rejected by auditors',
        'Company fined for legal violations',
        'Sudden leadership changes',
        'Negative rumors about products'
      ]
    },
    {
      type: 'Analysis',
      color: '#2196F3',
      description: 'Warnings from technical/fundamental analysis',
      examples: [
        'Stock price breaks important support',
        'Unusual trading volume',
        'Technical indicators show sell signals',
        'Fundamental analysis shows overvaluation'
      ]
    },
    {
      type: 'Leadership',
      color: '#9C27B0',
      description: 'Warnings about management',
      examples: [
        'CEO suddenly resigns',
        'Management sells stocks in bulk',
        'Business strategy changes',
        'Board conflicts'
      ]
    },
    {
      type: 'Shareholders',
      color: '#795548',
      description: 'Warnings about shareholder structure',
      examples: [
        'Major shareholders reduce ownership',
        'Unusual shareholder structure changes',
        'Conflicts of interest between shareholders',
        'Foreign shareholders withdraw capital'
      ]
    },
    {
      type: 'Insider Trading',
      color: '#607D8B',
      description: 'Warnings about insider trading',
      examples: [
        'Insiders sell stocks before bad news',
        'Unusual insider trading',
        'Violations of insider trading regulations',
        'Insider information leaks'
      ]
    }
  ];

  const learningBenefits = [
    {
      title: 'Early Risk Recognition',
      description: 'Learn to detect warning signs before they cause major damage'
    },
    {
      title: 'Improve Analysis Skills',
      description: 'Develop comprehensive ability to evaluate and analyze information'
    },
    {
      title: 'Avoid Repeating Mistakes',
      description: 'Learn from experience to avoid similar mistakes in the future'
    },
    {
      title: 'Build Confidence',
      description: 'Build confidence in making smart investment decisions'
    }
  ];

  return (
    <Modal
      title={
        <span style={{ fontSize: '20px', fontWeight: 'bold' }}>
          Introduction to Red Flags & Lessons
        </span>
      }
      open={visible}
      onCancel={onClose}
      footer={
        <div style={{ textAlign: 'right' }}>
          <Button type="primary" onClick={onClose} size="large">
            I understand, let's start learning!
          </Button>
        </div>
      }
      width={1000}
      centered
      style={{ top: 20 }}
    >
      <div style={{ padding: '8px 0' }}>
        {/* Introduction */}
        <Card style={{ marginBottom: '16px', background: '#f6ffed', border: '1px solid #b7eb8f' }}>
          <div style={{ textAlign: 'center', padding: '12px' }}>
        <Title level={3} style={{ color: '#4CAF50', marginBottom: '12px' }}>
          What are Red Flags?
        </Title>
            <Paragraph style={{ fontSize: '16px', marginBottom: '12px' }}>
              <strong>Red Flags</strong> are warning signs in investment that help you identify potential risks 
              before they cause major damage to your investment portfolio.
            </Paragraph>
            <Paragraph style={{ fontSize: '14px', color: '#666', margin: 0 }}>
              Learning from Red Flags helps you become a smarter investor, 
              capable of making wise investment decisions and avoiding costly mistakes.
            </Paragraph>
          </div>
        </Card>

        {/* Red Flag Types */}
        <Title level={4} style={{ marginBottom: '12px', color: '#1f2937' }}>
          Types of Red Flags
        </Title>
        <Row gutter={[12, 12]} style={{ marginBottom: '20px' }}>
          {redFlagTypes.map((item, index) => (
            <Col span={8} key={index}>
              <Card 
                size="small" 
                style={{ 
                  height: '100%',
                  border: `2px solid ${item.color}20`,
                  background: `${item.color}05`
                }}
              >
                <div style={{ marginBottom: '8px' }}>
                  <Title level={5} style={{ margin: 0, color: item.color }}>
                    {item.type}
                  </Title>
                </div>
                <Paragraph style={{ fontSize: '13px', marginBottom: '8px' }}>
                  {item.description}
                </Paragraph>
                <div>
                  <Text strong style={{ fontSize: '12px', color: '#666' }}>Examples:</Text>
                  <ul style={{ margin: '2px 0 0 0', paddingLeft: '12px', fontSize: '12px' }}>
                    {item.examples.slice(0, 2).map((example, i) => (
                      <li key={i} style={{ color: '#666', marginBottom: '1px' }}>
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Learning Benefits */}
        <Title level={4} style={{ marginBottom: '12px', color: '#1f2937' }}>
          Benefits of Learning from Red Flags
        </Title>
        <Row gutter={[12, 12]} style={{ marginBottom: '20px' }}>
          {learningBenefits.map((benefit, index) => (
            <Col span={12} key={index}>
              <Card size="small" style={{ height: '100%' }}>
                <Title level={5} style={{ color: '#2196F3', marginBottom: '8px' }}>
                  {benefit.title}
                </Title>
                <Paragraph style={{ fontSize: '14px', margin: 0, color: '#666' }}>
                  {benefit.description}
                </Paragraph>
              </Card>
            </Col>
          ))}
        </Row>

        {/* How to Use */}
        <Card style={{ background: '#e6f7ff', border: '1px solid #91d5ff' }}>
          <Title level={4} style={{ color: '#1890ff', marginBottom: '12px' }}>
            How to Use This Tab
          </Title>
          <Row gutter={[12, 8]}>
            <Col span={12}>
              <div style={{ marginBottom: '8px' }}>
                <Text strong style={{ color: '#1890ff' }}>1. Track Red Flags:</Text>
                <Paragraph style={{ margin: '4px 0', fontSize: '14px' }}>
                  View overview of detected Red Flags and categorize by type
                </Paragraph>
              </div>
              <div style={{ marginBottom: '8px' }}>
                <Text strong style={{ color: '#1890ff' }}>2. Learn from History:</Text>
                <Paragraph style={{ margin: '4px 0', fontSize: '14px' }}>
                  Review timeline of encountered Red Flags and how they were handled
                </Paragraph>
              </div>
            </Col>
            <Col span={12}>
              <div style={{ marginBottom: '8px' }}>
                <Text strong style={{ color: '#1890ff' }}>3. Extract Lessons:</Text>
                <Paragraph style={{ margin: '4px 0', fontSize: '14px' }}>
                  Read important lessons and mark as learned to track progress
                </Paragraph>
              </div>
              <div style={{ marginBottom: '8px' }}>
                <Text strong style={{ color: '#1890ff' }}>4. Continuous Improvement:</Text>
                <Paragraph style={{ margin: '4px 0', fontSize: '14px' }}>
                  Track improvement trends and personal learning rates
                </Paragraph>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Call to Action */}
        <div style={{ textAlign: 'center', marginTop: '16px', padding: '12px', background: '#fafafa', borderRadius: '8px' }}>
          <Title level={4} style={{ color: '#1f2937', marginBottom: '8px' }}>
            Ready to Start Your Learning Journey?
          </Title>
          <Paragraph style={{ color: '#666', marginBottom: '0', fontSize: '14px' }}>
            Explore the Red Flags & Lessons tab to become a smarter investor!
          </Paragraph>
        </div>
      </div>
    </Modal>
  );
};

export default RedFlagsIntroModal;
