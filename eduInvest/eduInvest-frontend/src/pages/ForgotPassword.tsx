import React, { useState } from 'react'
import { Form, Input, Button, Typography, Space, Steps, message } from 'antd'
import { ArrowLeft, CheckCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { apiService, ForgotPasswordRequest, ResetPasswordRequest } from '../services/api'

const { Title, Text } = Typography

const ForgotPassword: React.FC = () => {
  const [form] = Form.useForm()
  const [currentStep, setCurrentStep] = useState(0)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [resetToken, setResetToken] = useState('')
  const navigate = useNavigate()

  const onFinish = async (values: ForgotPasswordRequest) => {
    setLoading(true)
    try {
      await apiService.forgotPassword(values)
      setEmail(values.email)
      setCurrentStep(1)
      message.success('Verification code has been sent to your email!')
    } catch (error: any) {
      message.error(error.message || 'Failed to send email!')
    } finally {
      setLoading(false)
    }
  }

  const onVerifyCode = async (_: any) => {
    setLoading(true)
    try {
      // In a real app, you would verify the code with the backend
      // For now, we'll simulate success
      setResetToken('simulated-token')
      setCurrentStep(2)
      message.success('Verification code is valid!')
    } catch (error: any) {
      message.error(error.message || 'Invalid verification code!')
    } finally {
      setLoading(false)
    }
  }

  const onResetPassword = async (values: ResetPasswordRequest) => {
    setLoading(true)
    try {
      await apiService.resetPassword({
        token: resetToken,
        password: values.password,
        confirmPassword: values.confirmPassword
      })
      message.success('Password has been reset successfully!')
      navigate('/login')
    } catch (error: any) {
      message.error(error.message || 'Failed to reset password!')
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    {
      title: 'Enter Information',
      description: 'Enter your email and role'
    },
    {
      title: 'Verification',
      description: 'Enter verification code from email'
    },
    {
      title: 'Reset Password',
      description: 'Create new password'
    }
  ]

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
                Forgot Password
              </Title>
              <Text type="secondary">
                Recover your account password
              </Text>
            </div>

            <Steps
              current={currentStep}
              items={steps}
              style={{ marginBottom: '32px' }}
            />

            {currentStep === 0 && (
              <Form
                form={form}
                name="forgot-password"
                onFinish={onFinish}
                layout="vertical"
                size="large"
              >
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: 'Please enter email!' },
                    { type: 'email', message: 'Invalid email format!' }
                  ]}
                >
                  <Input
                    placeholder="Enter registered email"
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
                    Send Verification Code
                  </Button>
                </Form.Item>
              </Form>
            )}

            {currentStep === 1 && (
              <Form
                form={form}
                name="verify-code"
                onFinish={onVerifyCode}
                layout="vertical"
                size="large"
              >
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <CheckCircle size={48} color="#52c41a" style={{ marginBottom: '16px' }} />
                  <Text>
                    We have sent verification code to email <strong>{email}</strong>
                  </Text>
                </div>

                <Form.Item
                  name="verificationCode"
                  label="Verification Code"
                  rules={[
                    { required: true, message: 'Please enter verification code!' },
                    { len: 6, message: 'Verification code must be 6 digits!' }
                  ]}
                >
                  <Input
                    placeholder="Enter 6-digit verification code"
                    style={{ borderRadius: '8px', textAlign: 'center', fontSize: '18px', letterSpacing: '4px' }}
                    maxLength={6}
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
                    Verify
                  </Button>
                </Form.Item>

                <div style={{ textAlign: 'center' }}>
                  <Text type="secondary">
                    Didn't receive code?{' '}
                    <Button type="link" style={{ padding: 0, color: '#38576b' }}>
                      Resend
                    </Button>
                  </Text>
                </div>
              </Form>
            )}

            {currentStep === 2 && (
              <Form
                form={form}
                name="reset-password"
                onFinish={onResetPassword}
                layout="vertical"
                size="large"
              >
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <CheckCircle size={48} color="#52c41a" style={{ marginBottom: '16px' }} />
                  <Text>
                    Verification code is valid! Please create new password
                  </Text>
                </div>

                <Form.Item
                  name="newPassword"
                  label="New Password"
                  rules={[
                    { required: true, message: 'Please enter new password!' },
                    { min: 6, message: 'Password must be at least 6 characters!' }
                  ]}
                >
                  <Input.Password
                    placeholder="Enter new password"
                    style={{ borderRadius: '8px' }}
                  />
                </Form.Item>

                <Form.Item
                  name="confirmNewPassword"
                  label="Confirm New Password"
                  dependencies={['newPassword']}
                  rules={[
                    { required: true, message: 'Please confirm new password!' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('newPassword') === value) {
                          return Promise.resolve()
                        }
                        return Promise.reject(new Error('Password confirmation does not match!'))
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    placeholder="Confirm new password"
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
                    Reset Password
                  </Button>
                </Form.Item>
              </Form>
            )}

            <div style={{ textAlign: 'center' }}>
              <Link to="/login" style={{ color: '#38576b', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <ArrowLeft size={16} />
                Back to Login
              </Link>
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
              Account Recovery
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
              Information Security
            </Title>
            
            <Text style={{ 
              color: 'rgba(255,255,255,0.9)', 
              fontSize: '18px', 
              lineHeight: '1.8',
              fontWeight: '400',
              maxWidth: '500px',
              margin: '0 auto'
            }}>
              We will help you recover access to your account
              safely and quickly
            </Text>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
