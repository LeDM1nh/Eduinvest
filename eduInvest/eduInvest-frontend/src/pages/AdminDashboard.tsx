import React from 'react';
import { Layout, Menu, Card, Row, Col, Button, Table, Tag, message, Input, Select, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { 
  Plus,
  Edit,
  Trash2,
  Eye,
  Upload,
  Settings
} from 'lucide-react';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import StockViewModal from '../components/StockViewModal';
import AddStudentModal from '../components/AddStudentModal';
import StudentViewModal from '../components/StudentViewModal';
import StudentEditModal from '../components/StudentEditModal';
import ErrorAlert from '../components/ErrorAlert';
import AdminAnalyticsScreen from '../components/AdminAnalyticsScreen';
import EditProfileModal from '../components/EditProfileModal';
import ChangePasswordModal from '../components/ChangePasswordModal';
import StudentConfigModal from '../components/StudentConfigModal';
import { AdminAnalyticsProvider } from '../contexts/AdminAnalyticsContext';
import { 
  useStudents, 
  // useStudentStatistics, 
  useCreateStudent, 
  useDeleteStudent,
  useAdminStocks,
} from '../hooks/useApi';

const { Header, Sider, Content } = Layout;

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedKey, setSelectedKey] = React.useState('content');
  const [deleteModalVisible, setDeleteModalVisible] = React.useState(false);
  const [deleteLoading, setDeleteLoading] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<any>(null);
  const [deleteType, setDeleteType] = React.useState<'stock' | 'student'>('stock');
  
  // Stock modals
  const [stockViewModalVisible, setStockViewModalVisible] = React.useState(false);
  const [selectedStock, setSelectedStock] = React.useState<any>(null);
  
  // Student modals
  const [addStudentModalVisible, setAddStudentModalVisible] = React.useState(false);
  const [studentViewModalVisible, setStudentViewModalVisible] = React.useState(false);
  const [studentEditModalVisible, setStudentEditModalVisible] = React.useState(false);
  const [selectedStudent, setSelectedStudent] = React.useState<any>(null);
  
  // Settings modals
  const [editProfileModalVisible, setEditProfileModalVisible] = React.useState(false);
  const [changePasswordModalVisible, setChangePasswordModalVisible] = React.useState(false);
  const [studentConfigModalVisible, setStudentConfigModalVisible] = React.useState(false);
  
  
  // Student management state
  const [studentParams, setStudentParams] = React.useState({
    page: 1,
    limit: 10,
    search: '',
    status: '',
    sort: 'createdAt',
    order: 'asc'
  });

  // Stock management state
  const [stockParams, setStockParams] = React.useState({
    page: 1,
    limit: 20,
    search: '',
    sector: '',
    exchange: '',
    isActive: undefined as boolean | undefined,
    sort: 'createdAt',
    order: 'desc'
  });

  // API hooks
  const { data: studentsApiData, loading: studentsLoading, error: studentsError } = useStudents(studentParams);
  // const { data: studentStatsData, loading: statsLoading, error: statsError } = useStudentStatistics();
  const { mutate: createStudent, loading: createStudentLoading } = useCreateStudent();
  const { mutate: deleteStudent } = useDeleteStudent();
  const { data: stocksApiData, loading: stocksLoading, error: stocksError } = useAdminStocks(stockParams);


  const handleViewStock = (record: any) => {
    setSelectedStock(record);
    setStockViewModalVisible(true);
  };

  const handleEditStock = (record: any) => {
    navigate(`/admin/stock/${record.id}/edit`);
  };

  const handleConfigureStock = (record: any) => {
    navigate(`/admin/stock/${record.id}/configuration`);
  };

  const handleDeleteStock = (record: any) => {
    setSelectedItem(record);
    setDeleteType('stock');
    setDeleteModalVisible(true);
  };

  const handleViewStudent = (record: any) => {
    setSelectedStudent(record);
    setStudentViewModalVisible(true);
  };

  const handleEditStudent = (record: any) => {
    setSelectedStudent(record);
    setStudentEditModalVisible(true);
  };

  const handleEditStudentSubmit = async (values: any) => {
    try {
      // TODO: Implement update student API
      console.log('Update student with values:', values);
      message.success('Student updated successfully!');
      setStudentEditModalVisible(false);
      setSelectedStudent(null);
    } catch (error: any) {
      message.error(error.message || 'An error occurred while updating student!');
    }
  };

  const handleDeleteStudent = (record: any) => {
    setSelectedItem(record);
    setDeleteType('student');
    setDeleteModalVisible(true);
  };

  const handleAddStock = () => {
    navigate('/admin/stock/add');
  };

  const handleImportStocks = () => {
    // TODO: Implement Excel import functionality
    message.info('Excel import feature is under development!');
  };

  // Settings modal handlers
  const handleEditProfile = () => {
    setEditProfileModalVisible(true);
  };

  const handleChangePassword = () => {
    setChangePasswordModalVisible(true);
  };

  const handleStudentConfig = () => {
    setStudentConfigModalVisible(true);
  };

  const handleNotificationConfig = () => {
    message.info('Notification settings feature is under development!');
  };

  const handleSecurityConfig = () => {
    message.info('Security and access control feature is under development!');
  };

  const handlePaymentConfig = () => {
    message.info('Payment settings feature is under development!');
  };

  const handleEditProfileSubmit = async (values: any) => {
    try {
      // TODO: Implement update profile API
      console.log('Update profile with values:', values);
      message.success('Personal information updated successfully!');
      setEditProfileModalVisible(false);
    } catch (error: any) {
      message.error(error.message || 'An error occurred while updating information!');
    }
  };

  const handleChangePasswordSubmit = async (values: any) => {
    try {
      // TODO: Implement change password API
      console.log('Change password with values:', values);
      message.success('Password changed successfully!');
      setChangePasswordModalVisible(false);
    } catch (error: any) {
      message.error(error.message || 'An error occurred while changing password!');
    }
  };

  const handleStudentConfigSubmit = async (values: any) => {
    try {
      // TODO: Implement student config API
      console.log('Update student config with values:', values);
      message.success('Student configuration updated successfully!');
      setStudentConfigModalVisible(false);
    } catch (error: any) {
      message.error(error.message || 'An error occurred while updating configuration!');
    }
  };





  const handleAddStudent = () => {
    setAddStudentModalVisible(true);
  };

  const handleAddStudentSubmit = async (values: any) => {
    try {
      const studentData = {
        email: values.email,
        name: values.name,
        phone: values.phone,
        birthday: values.birthday ? `${values.birthday}-01-01` : undefined,
        address: values.address,
        status: values.status || 'active'
      };
      
      await createStudent(studentData);
      message.success('Student added successfully!');
      setAddStudentModalVisible(false);
    } catch (error: any) {
      message.error(error.message || 'An error occurred while adding student!');
    }
  };

  const confirmDelete = async () => {
    setDeleteLoading(true);
    try {
      if (deleteType === 'stock') {
        // TODO: Implement stock deletion API
        message.success('Stock deleted successfully!');
      } else {
        // Handle student deletion with API
        await deleteStudent(selectedItem.id);
        message.success('Student deleted successfully!');
      }
      
      setDeleteModalVisible(false);
      setSelectedItem(null);
    } catch (error: any) {
      message.error(error.message || 'An error occurred while deleting!');
    } finally {
      setDeleteLoading(false);
    }
  };


  const handleLogout = () => {
    // Clear authentication data
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    
    // Show success message
    message.success('Logout successful!');
    
    // Redirect to login page
    setTimeout(() => {
      window.location.href = '/login';
    }, 1000);
  };

  const stocksColumns = [
    {
      title: 'Stock Code',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (symbol: string) => (
        <span style={{ fontWeight: 'bold', color: '#38576b' }}>{symbol}</span>
      ),
    },
    {
      title: 'Company Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Current Price',
      dataIndex: 'currentPrice',
      key: 'currentPrice',
      render: (price: number) => `${price.toLocaleString()} VND`,
    },
    {
      title: 'Change',
      dataIndex: 'changePercent',
      key: 'changePercent',
      render: (change: number) => (
        <span style={{ color: change >= 0 ? '#3f8600' : '#cf1322' }}>
          {change >= 0 ? '+' : ''}{change}%
        </span>
      ),
    },
    {
      title: 'Sector',
      dataIndex: 'sector',
      key: 'sector',
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Created Date',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('vi-VN');
      },
    },
    {
      title: 'Actions',
      key: 'action',
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button 
            type="link" 
            icon={<Eye size={16} />} 
            size="small"
            onClick={() => handleViewStock(record)}
            style={{ 
              color: '#38576b',
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="View"
          />
          <Button 
            type="link" 
            icon={<Edit size={16} />} 
            size="small"
            onClick={() => handleEditStock(record)}
            style={{ 
              color: '#38576b',
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="Edit"
          />
          <Button 
            type="link" 
            icon={<Settings size={16} />} 
            size="small"
            onClick={() => handleConfigureStock(record)}
            style={{ 
              color: '#38576b',
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="Configure"
          />
          <Button 
            type="link" 
            icon={<Trash2 size={16} />} 
            size="small" 
            danger
            onClick={() => handleDeleteStock(record)}
            style={{ 
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="Delete"
          />
        </div>
      ),
    },
  ];

  const studentsColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Join Date',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('vi-VN');
      },
    },
    {
      title: 'Actions',
      key: 'action',
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button 
            type="link" 
            icon={<Eye size={16} />} 
            size="small"
            onClick={() => handleViewStudent(record)}
            style={{ 
              color: '#38576b',
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="View"
          />
          <Button 
            type="link" 
            icon={<Edit size={16} />} 
            size="small"
            onClick={() => handleEditStudent(record)}
            style={{ 
              color: '#38576b',
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="Edit"
          />
          <Button 
            type="link" 
            icon={<Trash2 size={16} />} 
            size="small" 
            danger
            onClick={() => handleDeleteStudent(record)}
            style={{ 
              border: 'none',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = 'none';
            }}
            title="Delete"
          />
        </div>
      ),
    },
  ];

  const menuItems = [
    {
      key: 'content',
      label: 'Stock Management',
    },
    {
      key: 'students',
      label: 'Student Management',
    },
    {
      key: 'statistics',
      label: 'Statistics',
    },
    {
      key: 'settings',
      label: 'Settings',
    },
  ];

  const renderContent = () => {
    switch (selectedKey) {
      case 'content':
        return (
          <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>Stock Management</h2>
              <div style={{ display: 'flex', gap: '12px' }}>
                <Button 
                  icon={<Upload size={16} />}
                  onClick={handleImportStocks}
                  style={{
                    borderColor: '#38576b',
                    color: '#38576b'
                  }}
                >
                  Import from Excel
                </Button>
                <Button 
                  type="primary" 
                  icon={<Plus size={16} />}
                  onClick={handleAddStock}
                >
                  Add New Stock
                </Button>
              </div>
            </div>
            
            {/* Search and Filter */}
            <div style={{ marginBottom: 16, display: 'flex', gap: '12px' }}>
              <Input.Search
                placeholder="Search by stock code or name..."
                value={stockParams.search}
                onChange={(e) => setStockParams(prev => ({ ...prev, search: e.target.value }))}
                style={{ width: 300 }}
                allowClear
              />
              <Select
                placeholder="Sector"
                value={stockParams.sector}
                onChange={(value) => setStockParams(prev => ({ ...prev, sector: value }))}
                style={{ width: 150 }}
                allowClear
              >
                <Select.Option value="Energy">Energy</Select.Option>
                <Select.Option value="Banking">Banking</Select.Option>
                <Select.Option value="Consumer">Consumer</Select.Option>
                <Select.Option value="Real Estate">Real Estate</Select.Option>
                <Select.Option value="Technology">Technology</Select.Option>
              </Select>
              <Select
                placeholder="Exchange"
                value={stockParams.exchange}
                onChange={(value) => setStockParams(prev => ({ ...prev, exchange: value }))}
                style={{ width: 150 }}
                allowClear
              >
                <Select.Option value="HOSE">HOSE</Select.Option>
                <Select.Option value="HNX">HNX</Select.Option>
                <Select.Option value="UPCOM">UPCOM</Select.Option>
              </Select>
              <Select
                placeholder="Status"
                value={stockParams.isActive}
                onChange={(value) => setStockParams(prev => ({ ...prev, isActive: value }))}
                style={{ width: 150 }}
                allowClear
              >
                <Select.Option value={true}>Active</Select.Option>
                <Select.Option value={false}>Inactive</Select.Option>
              </Select>
              <Select
                placeholder="Sort by"
                value={stockParams.sort}
                onChange={(value) => setStockParams(prev => ({ ...prev, sort: value }))}
                style={{ width: 150 }}
              >
                <Select.Option value="symbol">Stock Code</Select.Option>
                <Select.Option value="name">Company Name</Select.Option>
                <Select.Option value="currentPrice">Current Price</Select.Option>
                <Select.Option value="changePercent">Change %</Select.Option>
                <Select.Option value="volume">Volume</Select.Option>
                <Select.Option value="marketCap">Market Cap</Select.Option>
                <Select.Option value="sector">Sector</Select.Option>
                <Select.Option value="exchange">Exchange</Select.Option>
                <Select.Option value="createdAt">Created Date</Select.Option>
              </Select>
              <Select
                placeholder="Order"
                value={stockParams.order}
                onChange={(value) => setStockParams(prev => ({ ...prev, order: value }))}
                style={{ width: 120 }}
              >
                <Select.Option value="asc">Ascending</Select.Option>
                <Select.Option value="desc">Descending</Select.Option>
              </Select>
            </div>

            {stocksError ? (
              <ErrorAlert
                type="error"
                title="Data Loading Error"
                description="Unable to load stock list. Please try again later."
              />
            ) : (
              <Table 
                columns={stocksColumns} 
                dataSource={stocksApiData?.stocks?.map((stock: any) => ({
                  ...stock,
                  key: stock.id
                })) || []}
                loading={stocksLoading}
                pagination={false}
              />
            )}
          </div>
        );
      case 'students':
        return (
          <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>Student Management</h2>
              <Button 
                type="primary" 
                icon={<Plus size={16} />}
                onClick={handleAddStudent}
              >
                Add Student
              </Button>
            </div>
            
            {/* Search and Filter */}
            <div style={{ marginBottom: 16, display: 'flex', gap: '12px' }}>
              <Input.Search
                placeholder="Search by name or email..."
                value={studentParams.search}
                onChange={(e) => setStudentParams(prev => ({ ...prev, search: e.target.value }))}
                style={{ width: 300 }}
                allowClear
              />
              <Select
                placeholder="Status"
                value={studentParams.status}
                onChange={(value) => setStudentParams(prev => ({ ...prev, status: value }))}
                style={{ width: 150 }}
                allowClear
              >
                <Select.Option value="active">Active</Select.Option>
                <Select.Option value="inactive">Inactive</Select.Option>
              </Select>
              <Select
                placeholder="Sort by"
                value={studentParams.sort}
                onChange={(value) => setStudentParams(prev => ({ ...prev, sort: value }))}
                style={{ width: 150 }}
              >
                <Select.Option value="name">Name</Select.Option>
                <Select.Option value="email">Email</Select.Option>
                <Select.Option value="createdAt">Created Date</Select.Option>
              </Select>
              <Select
                placeholder="Order"
                value={studentParams.order}
                onChange={(value) => setStudentParams(prev => ({ ...prev, order: value }))}
                style={{ width: 120 }}
              >
                <Select.Option value="asc">Ascending</Select.Option>
                <Select.Option value="desc">Descending</Select.Option>
              </Select>
            </div>

            {studentsError ? (
              <ErrorAlert
                type="error"
                title="Data Loading Error"
                description="Unable to load student list. Please try again later."
              />
            ) : (
              <Table 
                columns={studentsColumns} 
                dataSource={studentsApiData?.students?.map((student: any) => ({
                  ...student,
                  key: student.id
                })) || []}
                loading={studentsLoading}
                pagination={false}
              />
            )}
          </div>
        );
      case 'statistics':
        return <AdminAnalyticsScreen />;
      case 'settings':
        return (
          <div>
            <h2 style={{ marginBottom: 24 }}>System Settings</h2>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card 
                  title="Account Settings" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p>Manage admin account information, change password, update profile</p>
                  <Space>
                    <Button type="primary" size="small" onClick={handleEditProfile}>
                      Edit Profile
                    </Button>
                    <Button size="small" onClick={handleChangePassword}>
                      Change Password
                    </Button>
                  </Space>
                </Card>
              </Col>
              <Col span={12}>
                <Card 
                  title="Student Configuration Settings" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p>Set up learning rules, grades, courses and certificates for students</p>
                  <Button type="primary" size="small" onClick={handleStudentConfig}>
                    Configure
                  </Button>
                </Card>
              </Col>
              <Col span={12}>
                <Card 
                  title="Notification Settings" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p>Configure notification system, email, SMS and push notifications</p>
                  <Button type="primary" size="small" onClick={handleNotificationConfig}>
                    Configure
                  </Button>
                </Card>
              </Col>
              <Col span={12}>
                <Card 
                  title="Security and Access Control Settings" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p>Manage access permissions, 2FA authentication, data security</p>
                  <Button type="primary" size="small" onClick={handleSecurityConfig}>
                    Configure
                  </Button>
                </Card>
              </Col>
              <Col span={12}>
                <Card 
                  title="Payment Settings" 
                  size="small"
                  hoverable
                  style={{ cursor: 'pointer' }}
                >
                  <p>Configure payment methods, transaction fees, invoices</p>
                  <Button type="primary" size="small" onClick={handlePaymentConfig}>
                    Configure
                  </Button>
                </Card>
              </Col>
            </Row>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <AdminAnalyticsProvider>
      <Layout style={{ minHeight: '100vh' }}>
      <Sider width={250} style={{ background: '#38576b' }}>
        <div style={{ paddingTop: '20px' }}>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          style={{ 
            height: '100%', 
            borderRight: 0,
            background: 'transparent',
            fontSize: '14px'
          }}
          items={menuItems.map(item => ({
            ...item,
            style: {
              color: '#fff',
              fontSize: '14px'
            }
          }))}
          onClick={({ key }) => setSelectedKey(key)}
        />
        </div>
      </Sider>
      <Layout>
        <Header style={{ 
          padding: '0 24px', 
          background: '#fff', 
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ 
            flex: 1,
            overflow: 'hidden',
            whiteSpace: 'nowrap'
          }}>
            <div style={{
              display: 'inline-block',
              animation: 'marquee 30s linear infinite',
              color: '#38576b',
              fontSize: '20px',
              fontWeight: '500'
            }}>
              Hello, Admin! Welcome to the admin dashboard - Where you manage students, stocks and monitor the stock investment education platform activities. Manage efficiently and ensure the best learning experience for students!
            </div>
          </div>
          <style>
            {`
              @keyframes marquee {
                0% { transform: translateX(100%); }
                100% { transform: translateX(-100%); }
              }
            `}
          </style>
          <Button 
            type="primary" 
            danger 
            size="large"
            onClick={handleLogout}
            style={{
              borderRadius: '8px',
              fontWeight: '500',
              boxShadow: '0 2px 8px rgba(255, 77, 79, 0.3)',
              border: 'none',
              height: '40px',
              padding: '0 20px',
              fontSize: '14px'
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.boxShadow = '0 2px 8px rgba(255, 77, 79, 0.3)';
            }}
          >
            Logout
          </Button>
        </Header>
        <Content style={{ 
          margin: '24px', 
          padding: '24px', 
          background: '#fff', 
          borderRadius: '8px',
          minHeight: 'calc(100vh - 112px)'
        }}>
          {renderContent()}
        </Content>
      </Layout>
      
      <DeleteConfirmModal
        visible={deleteModalVisible}
        onCancel={() => {
          setDeleteModalVisible(false);
          setSelectedItem(null);
        }}
        onConfirm={confirmDelete}
        title={deleteType === 'stock' ? 'Delete Stock' : 'Delete Student'}
        content={
          deleteType === 'stock' 
            ? `Are you sure you want to delete stock "${selectedItem?.symbol} - ${selectedItem?.name}"? This action cannot be undone.`
            : `Are you sure you want to delete student "${selectedItem?.name}"? This action cannot be undone.`
        }
        loading={deleteLoading}
      />

      <StockViewModal
        visible={stockViewModalVisible}
        onCancel={() => {
          setStockViewModalVisible(false);
          setSelectedStock(null);
        }}
        stockData={selectedStock}
      />


      <AddStudentModal
        visible={addStudentModalVisible}
        onCancel={() => setAddStudentModalVisible(false)}
        onConfirm={handleAddStudentSubmit}
        loading={createStudentLoading}
      />

      <StudentViewModal
        visible={studentViewModalVisible}
        onCancel={() => {
          setStudentViewModalVisible(false);
          setSelectedStudent(null);
        }}
        studentData={selectedStudent}
      />

      <StudentEditModal
        visible={studentEditModalVisible}
        onCancel={() => {
          setStudentEditModalVisible(false);
          setSelectedStudent(null);
        }}
        onConfirm={handleEditStudentSubmit}
        studentData={selectedStudent}
        loading={false}
      />

      {/* Settings Modals */}
      <EditProfileModal
        visible={editProfileModalVisible}
        onCancel={() => setEditProfileModalVisible(false)}
        onSubmit={handleEditProfileSubmit}
        loading={false}
      />

      <ChangePasswordModal
        visible={changePasswordModalVisible}
        onCancel={() => setChangePasswordModalVisible(false)}
        onSubmit={handleChangePasswordSubmit}
        loading={false}
      />

      <StudentConfigModal
        visible={studentConfigModalVisible}
        onCancel={() => setStudentConfigModalVisible(false)}
        onSubmit={handleStudentConfigSubmit}
        loading={false}
      />




    </Layout>
    </AdminAnalyticsProvider>
  );
};

export default AdminDashboard;
