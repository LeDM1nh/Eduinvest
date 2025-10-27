import React, { useState } from 'react'
import { Form, Input, Button, Typography, Space, Divider, message } from 'antd'
// import { User, Lock, Mail, ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { apiService, LoginRequest } from '../services/api'

const { Title, Text } = Typography

const Login: React.FC = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onFinish = async (values: LoginRequest) => {
    setLoading(true)
    try {
      const response = await apiService.login({
        email: values.email,
        password: values.password
      })
      
      // Store token and user data
      apiService.setToken(response.access_token)
      apiService.setUser(response.user)
      
      message.success('Login successful!')
      
      // Redirect based on user role
      if (response.user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/student-dashboard')
      }
    } catch (error: any) {
      message.error(error.message || 'Login failed!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#f8f9fa'
    }}>
      {/* Left side - Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        background: 'white'
      }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div style={{ textAlign: 'center' }}>
              <Title level={2} style={{ color: '#38576b', margin: 0 }}>
                Login
              </Title>
              <Text type="secondary">
                Stock investment education platform
              </Text>
            </div>

            <Form
              form={form}
              name="login"
              onFinish={onFinish}
              layout="vertical"
              size="large"
            >
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Please enter your email!' },
                  { type: 'email', message: 'Invalid email format!' }
                ]}
              >
                <Input
                  placeholder="Enter your email"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="Mật khẩu"
                rules={[{ required: true, message: 'Please enter your password!' }]}
              >
                <Input.Password
                  placeholder="Enter your password"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>


              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  style={{
                    width: '100%',
                    height: '48px',
                    background: '#38576b',
                    borderColor: '#38576b',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600'
                  }}
                >
                  Login
                </Button>
              </Form.Item>
            </Form>

            <div style={{ textAlign: 'center' }}>
              <Link to="/forgot-password" style={{ color: '#38576b' }}>
                Forgot password?
              </Link>
            </div>

            <Divider>
              <Text type="secondary">Or</Text>
            </Divider>

            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">
                Don't have an account?{' '}
                <Link to="/register" style={{ color: '#38576b', fontWeight: '600' }}>
                  Register now
                </Link>
              </Text>
            </div>
          </Space>
        </div>
      </div>

      {/* Right side - Background Image */}
      <div style={{
        flex: 1,
        background: 'linear-gradient(135deg, #38576b 0%, #2c4a5c 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("/images/wallpaper.jpg") center/cover',
          opacity: 0.3
        }} />
        <div style={{
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
          color: 'white',
          padding: '60px 40px',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          <div style={{
            background: 'rgba(0, 0, 0, 0.2)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '50px 40px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)'
          }}>
            <Title level={1} style={{ 
              color: 'white', 
              marginBottom: '20px', 
              fontSize: '52px',
              fontWeight: '700',
              letterSpacing: '2px',
              textShadow: '0 4px 8px rgba(0, 0, 0, 0.3)'
            }}>
              EduInvest
            </Title>
            
            <div style={{
              width: '60px',
              height: '2px',
              background: 'rgba(255, 255, 255, 0.3)',
              margin: '0 auto 25px',
              borderRadius: '1px'
            }} />
            
            <Title level={3} style={{ 
              color: 'white', 
              marginBottom: '20px', 
              fontWeight: '500',
              fontSize: '24px',
              letterSpacing: '1px'
            }}>
              Stock investment education platform
            </Title>
            
            <Text style={{ 
              color: 'rgba(255,255,255,0.9)', 
              fontSize: '18px', 
              lineHeight: '1.8',
              fontWeight: '400',
              maxWidth: '500px',
              margin: '0 auto'
            }}>
              Learn smart and sustainable investing with professional courses
              designed for students
            </Text>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
