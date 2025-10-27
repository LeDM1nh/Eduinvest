import React from 'react';
import { Row, Col, Card, List, Tag, Button, Progress, Timeline, Spin } from 'antd';
import { useRecommendationsAnalysis } from '../../../hooks/useApi';

const RecommendationsTab: React.FC = () => {
  const { data: recommendationsData, loading, error } = useRecommendationsAnalysis();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: '#ff4d4f' }}>
        Unable to load recommendations data
      </div>
    );
  }

  // Extract data from API response
  const personalizedRecommendationsData = recommendationsData?.data?.personalizedRecommendations || [];
  const learningPathData = recommendationsData?.data?.learningPath || {};
  // const practiceExercisesData = recommendationsData?.data?.practiceExercises || [];
  // const caseStudiesData = recommendationsData?.data?.caseStudies || [];
  // const improvementPlanData = recommendationsData?.data?.improvementPlan || {};

  const personalizedRecommendations = personalizedRecommendationsData.length > 0 ? personalizedRecommendationsData.map((rec: any) => ({
    priority: rec.priority,
    category: rec.category,
    title: rec.title,
    description: rec.description,
    actionItems: rec.actionItems,
    estimatedTime: rec.estimatedTime,
    difficulty: rec.difficulty
  })) : [
    {
      priority: 'High',
      category: 'Risk Management',
      title: 'Improve Risk Management Skills',
      description: 'You need to learn how to set reasonable stop-loss and manage position size better',
      actionItems: [
        'Learn 2% risk rule for each trade',
        'Practice setting stop-loss before entering trades',
        'Use position sizing calculator'
      ],
      estimatedTime: '2 weeks',
      difficulty: 'Medium'
    },
    {
      priority: 'Medium',
      category: 'Technical Analysis',
      title: 'Improve Technical Analysis Skills',
      description: 'Your technical analysis score is low, need to improve to make better decisions',
      actionItems: [
        'Learn basic chart patterns (Head & Shoulders, Double Top/Bottom)',
        'Practice with RSI, MACD, Moving Averages indicators',
        'Analyze at least 5 stocks daily'
      ],
      estimatedTime: '3 weeks',
      difficulty: 'Hard'
    },
    {
      priority: 'Low',
      category: 'Trading Psychology',
      title: 'Control Emotions When Trading',
      description: 'Need to learn how to control FOMO and Loss Aversion for more effective trading',
      actionItems: [
        'Set up clear trading plan',
        'Practice meditation before trading',
        'Keep trading journal to analyze emotions'
      ],
      estimatedTime: '4 weeks',
      difficulty: 'Hard'
    }
  ];

  const learningPath = {
    currentLevel: learningPathData.currentLevel || 'Intermediate',
    nextLevel: learningPathData.nextLevel || 'Advanced',
    requiredSkills: learningPathData.requiredSkills || ['Advanced Technical Analysis', 'Risk Management', 'Trading Psychology'],
    courses: learningPathData.courses || [
      {
        title: 'Technical Analysis from A-Z',
        description: 'Comprehensive technical analysis course for beginners',
        duration: '6 weeks',
        difficulty: 'Intermediate',
        url: '#'
      },
      {
        title: 'Risk Management in Investment',
        description: 'Learn how to protect capital and maximize profits',
        duration: '4 weeks',
        difficulty: 'Beginner',
        url: '#'
      },
      {
        title: 'Trading Psychology',
        description: 'Control emotions and build strong mentality',
        duration: '3 weeks',
        difficulty: 'Intermediate',
        url: '#'
      }
    ]
  };

  const practiceExercises = [
    {
      title: 'Simulation Trading',
      description: 'Practice trading with virtual account of 100 million VND',
      type: 'Simulation',
      duration: '2 weeks',
      skill: 'Comprehensive'
    },
    {
      title: 'Technical Analysis Quiz',
      description: 'Test knowledge about chart patterns and indicators',
      type: 'Quiz',
      duration: '30 minutes',
      skill: 'Technical Analysis'
    },
    {
      title: 'Case Study: VIC 2023',
      description: 'Detailed analysis of VIC stock in 2023',
      type: 'Case Study',
      duration: '1 week',
      skill: 'Fundamental Analysis'
    }
  ];

  const caseStudies = [
    {
      title: 'Banking Stock Analysis',
      description: 'Learn how to analyze banking stocks with specific indicators',
      difficulty: 'Hard',
      relevantSkills: ['Fundamental Analysis', 'Industry Analysis'],
      estimatedTime: '2 weeks'
    },
    {
      title: 'Value Investing',
      description: 'Learn Warren Buffett\'s value investing methodology',
      difficulty: 'Medium',
      relevantSkills: ['Fundamental Analysis', 'Valuation'],
      estimatedTime: '1 week'
    },
    {
      title: 'Trading During Crisis',
      description: 'How to respond and take advantage of opportunities during crisis periods',
      difficulty: 'Hard',
      relevantSkills: ['Trading Psychology', 'Risk Management'],
      estimatedTime: '1 week'
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return '#F44336';
      case 'Medium': return '#FF9800';
      case 'Low': return '#4CAF50';
      default: return '#666';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return '#4CAF50';
      case 'Medium': return '#FF9800';
      case 'Hard': return '#F44336';
      default: return '#666';
    }
  };

  return (
    <div>
      {/* Personalized Recommendations */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={24}>
          <Card title="Personalized Recommendations" style={{ borderRadius: '12px' }}>
            <List
              dataSource={personalizedRecommendations}
              renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <Tag color={getPriorityColor(item.priority)}>{item.priority}</Tag>
                        <span style={{ fontWeight: 'bold' }}>{item.title}</span>
                        <Tag color={getDifficultyColor(item.difficulty)}>{item.difficulty}</Tag>
                        <Tag color="#2196F3">{item.estimatedTime}</Tag>
                      </div>
                    }
                    description={
                      <div>
                        <p style={{ margin: '4px 0', color: '#666' }}>{item.description}</p>
                        <div style={{ marginTop: '8px' }}>
                          <h5 style={{ color: '#4CAF50', margin: '0 0 4px 0', fontSize: '12px' }}>Actions to take:</h5>
                          <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px' }}>
                            {item.actionItems.map((action: any, i: any) => (
                              <li key={i} style={{ color: '#666' }}>{action}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    }
                  />
                  <Button type="primary" size="small">
                    Start
                  </Button>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Learning Path */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={12}>
          <Card title="Learning Path" style={{ borderRadius: '12px' }}>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Current Level</span>
                <Tag color="blue">{learningPath.currentLevel}</Tag>
              </div>
              <Progress 
                percent={60} 
                strokeColor="#2196F3" 
                showInfo={false}
                style={{ marginBottom: '20px' }}
              />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Next Level</span>
                <Tag color="green">{learningPath.nextLevel}</Tag>
              </div>
              <Progress 
                percent={40} 
                strokeColor="#4CAF50" 
                showInfo={false}
              />
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ color: '#FF9800', marginBottom: '8px' }}>Required Skills:</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {learningPath.requiredSkills.map((skill: any, index: any) => (
                  <Tag key={index} color="orange">{skill}</Tag>
                ))}
              </div>
            </div>
          </Card>
        </Col>
        
        <Col span={12}>
          <Card title="Recommended Courses" style={{ borderRadius: '12px' }}>
            <List
              dataSource={learningPath.courses}
              renderItem={(course: any) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 'bold' }}>{course.title}</span>
                        <Tag color={getDifficultyColor(course.difficulty)}>{course.difficulty}</Tag>
                        <Tag color="#2196F3">{course.duration}</Tag>
                      </div>
                    }
                    description={course.description}
                  />
                  <Button type="link" size="small">
                    View Details
                  </Button>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Practice Exercises */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        <Col span={12}>
          <Card title="Practice Exercises" style={{ borderRadius: '12px' }}>
            <List
              dataSource={practiceExercises}
              renderItem={(exercise) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 'bold' }}>{exercise.title}</span>
                        <Tag color="#2196F3">{exercise.type}</Tag>
                        <Tag color="#FF9800">{exercise.duration}</Tag>
                      </div>
                    }
                    description={
                      <div>
                        <p style={{ margin: '4px 0', color: '#666' }}>{exercise.description}</p>
                        <Tag color="#4CAF50" style={{ fontSize: '10px' }}>{exercise.skill}</Tag>
                      </div>
                    }
                  />
                  <Button type="primary" size="small">
                    Start
                  </Button>
                </List.Item>
              )}
            />
          </Card>
        </Col>
        
        <Col span={12}>
          <Card title="Case Studies" style={{ borderRadius: '12px' }}>
            <List
              dataSource={caseStudies}
              renderItem={(study) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 'bold' }}>{study.title}</span>
                        <Tag color={getDifficultyColor(study.difficulty)}>{study.difficulty}</Tag>
                        <Tag color="#2196F3">{study.estimatedTime}</Tag>
                      </div>
                    }
                    description={
                      <div>
                        <p style={{ margin: '4px 0', color: '#666' }}>{study.description}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                          {study.relevantSkills.map((skill, index) => (
                            <Tag key={index} color="blue" style={{ fontSize: '10px' }}>{skill}</Tag>
                          ))}
                        </div>
                      </div>
                    }
                  />
                  <Button type="link" size="small">
                    View Details
                  </Button>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Improvement Plan */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="4-Week Improvement Plan" style={{ borderRadius: '12px' }}>
            <Timeline
              items={[
                {
                  children: (
                    <div>
                      <h4 style={{ color: '#F44336', margin: '0 0 8px 0' }}>Week 1: Risk Management</h4>
                      <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                        <li>Learn 2% risk rule</li>
                        <li>Practice setting stop-loss</li>
                        <li>Use position sizing calculator</li>
                      </ul>
                    </div>
                  ),
                  color: 'red'
                },
                {
                  children: (
                    <div>
                      <h4 style={{ color: '#FF9800', margin: '0 0 8px 0' }}>Week 2: Technical Analysis</h4>
                      <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                        <li>Learn basic chart patterns</li>
                        <li>Practice with RSI, MACD</li>
                        <li>Analyze 5 stocks/day</li>
                      </ul>
                    </div>
                  ),
                  color: 'orange'
                },
                {
                  children: (
                    <div>
                      <h4 style={{ color: '#2196F3', margin: '0 0 8px 0' }}>Week 3: Trading Psychology</h4>
                      <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                        <li>Set up trading plan</li>
                        <li>Practice meditation</li>
                        <li>Keep trading journal</li>
                      </ul>
                    </div>
                  ),
                  color: 'blue'
                },
                {
                  children: (
                    <div>
                      <h4 style={{ color: '#4CAF50', margin: '0 0 8px 0' }}>Week 4: Summary & Evaluation</h4>
                      <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '14px' }}>
                        <li>Practice simulation trading</li>
                        <li>Take comprehensive test</li>
                        <li>Evaluate progress and plan next steps</li>
                      </ul>
                    </div>
                  ),
                  color: 'green'
                }
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default RecommendationsTab;
