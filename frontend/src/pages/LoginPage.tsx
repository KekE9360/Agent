import React from 'react'
import { ProForm, ProFormText } from '@ant-design/pro-form'
import { Card, App, Typography } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate, Link } from 'react-router-dom'
import { authApi } from '../services/auth'
import { useAuthStore } from '../stores/authStore'

const { Text } = Typography

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const { message } = App.useApp()

  const handleSubmit = async (values: { username: string; password: string }) => {
    try {
      const tokens = await authApi.login(values)
      const user = await authApi.getProfile()
      setAuth(user, tokens)
      message.success('登录成功')
      navigate('/agents')
    } catch (error: any) {
      message.error(error.response?.data?.detail || '登录失败')
      throw error
    }
  }

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      background: '#f5f5f5'
    }}>
      <Card style={{ width: 400, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 8 }}>AI Agent 平台</h1>
          <p style={{ color: '#999' }}>低代码可视化 AI Agent 管理系统</p>
        </div>
        <div style={{ marginBottom: 16, padding: '8px 12px', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            演示账号：admin@example.com / admin123
          </Text>
        </div>
        <ProForm
          onFinish={handleSubmit}
          layout="vertical"
        >
          <ProFormText
            name="username"
            placeholder="请输入邮箱"
            fieldProps={{
              prefix: <UserOutlined />,
              size: 'large',
            }}
            rules={[{ required: true, message: '请输入邮箱' }]}
          />
          <ProFormText
            name="password"
            placeholder="请输入密码"
            fieldProps={{
              prefix: <LockOutlined />,
              type: 'password',
              size: 'large',
            }}
            rules={[{ required: true, message: '请输入密码' }]}
          />
        </ProForm>
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          还没有账号？{' '}
          <Link to="/register" style={{ color: '#1890ff' }}>
            立即注册
          </Link>
        </div>
      </Card>
    </div>
  )
}

export default LoginPage
