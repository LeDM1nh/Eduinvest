import React, { useState } from 'react'
import { Form, Input, InputNumber, Button, Typography, Space, message } from 'antd'
// import { User, Lock, Mail, Phone } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { apiService, RegisterRequest } from '../services/api'

const { Title, Text } = Typography

const Register: React.FC = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onFinish = async (values: any) => {
    setLoading(true)
    try {
      const registerData: RegisterRequest = {
        email: values.email,
        name: `${values.firstName} ${values.lastName}`.trim(),
        phone: values.phone,
        password: values.password,
        confirmPassword: values.confirmPassword,
        birthday: values.birthday
      }

      await apiService.register(registerData)
      
      message.success('Registration successful! Please login.')
      navigate('/login')
    } catch (error: any) {
      message.error(error.message || 'Registration failed!')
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
        <div style={{ width: '100%', maxWidth: '500px' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div style={{ textAlign: 'center' }}>
              <Title level={2} style={{ color: '#38576b', margin: 0 }}>
                Register Account
              </Title>
              <Text type="secondary">
                Create an account to start learning stock investment
              </Text>
            </div>

            <Form
              form={form}
              name="register"
              onFinish={onFinish}
              layout="vertical"
              size="large"
            >
              <div style={{ display: 'flex', gap: '12px' }}>
                <Form.Item
                  name="firstName"
                  label="Họ"
                  rules={[{ required: true, message: 'Please enter your first name!' }]}
                  style={{ flex: 1 }}
                >
                  <Input
                    placeholder="First name"
                    style={{ borderRadius: '8px' }}
                  />
                </Form.Item>
                <Form.Item
                  name="lastName"
                  label="Tên"
                  rules={[{ required: true, message: 'Please enter your last name!' }]}
                  style={{ flex: 1 }}
                >
                  <Input
                    placeholder="Last name"
                    style={{ borderRadius: '8px' }}
                  />
                </Form.Item>
              </div>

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
                name="phone"
                label="Số điện thoại"
                rules={[
                  { required: true, message: 'Please enter your phone number!' },
                  { pattern: /^[0-9]{10,11}$/, message: 'Invalid phone number format!' }
                ]}
              >
                <Input
                  placeholder="Enter your phone number"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item
                name="birthday"
                label="Năm sinh"
                rules={[
                  { required: true, message: 'Please enter your birth year!' },
                  { type: 'number', min: 1950, max: 2010, message: 'Birth year must be between 1950 and 2010!' }
                ]}
              >
                <InputNumber
                  placeholder="E.g: 2000"
                  style={{ width: '100%', borderRadius: '8px' }}
                  min={1950}
                  max={2010}
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="Mật khẩu"
                rules={[
                  { required: true, message: 'Please enter your password!' },
                  { min: 6, message: 'Password must be at least 6 characters!' }
                ]}
              >
                <Input.Password
                  placeholder="Enter your password"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="Xác nhận mật khẩu"
                dependencies={['password']}
                rules={[
                  { required: true, message: 'Please confirm your password!' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve()
                      }
                      return Promise.reject(new Error('Password confirmation does not match!'))
                    },
                  }),
                ]}
              >
                <Input.Password
                  placeholder="Confirm password"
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
                  Register Account
                </Button>
              </Form.Item>
            </Form>

            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">
                Already have an account?{' '}
                <Link to="/login" style={{ color: '#38576b', fontWeight: '600' }}>
                  Login now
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
              Start Your Journey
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
              Smart Investing
            </Title>
            
            <Text style={{ 
              color: 'rgba(255,255,255,0.9)', 
              fontSize: '18px', 
              lineHeight: '1.8',
              fontWeight: '400',
              maxWidth: '500px',
              margin: '0 auto'
            }}>
              Join our community of students and professional teachers
              to enhance your stock investment knowledge
            </Text>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
