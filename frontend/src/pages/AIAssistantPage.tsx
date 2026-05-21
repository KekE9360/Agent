import React from 'react'
import { Card, Button, Typography } from 'antd'
import { CustomerServiceOutlined, MessageOutlined } from '@ant-design/icons'

const { Title, Paragraph } = Typography

declare global {
  interface Window {
    openAIChat?: () => void
  }
}

const AIAssistantPage: React.FC = () => {
  const openChat = () => {
    const event = new CustomEvent('openAIChat')
    window.dispatchEvent(event)
  }

  return (
    <div style={{ padding: '24px', maxWidth: 800, margin: '0 auto' }}>
      <Card>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <CustomerServiceOutlined style={{ fontSize: 64, color: '#1890ff' }} />
          <Title level={2} style={{ marginTop: 24 }}>AI助手</Title>
          <Paragraph>
            点击下方按钮开始与AI助手交流
          </Paragraph>
          <Button 
            type="primary" 
            icon={<MessageOutlined />} 
            size="large" 
            style={{ marginTop: 16 }}
            onClick={openChat}
          >
            开始对话
          </Button>
          <div style={{ marginTop: 24, padding: '20px', background: '#f5f5f5', borderRadius: 8 }}>
            <Paragraph>
              <strong>使用说明：</strong>
            </Paragraph>
            <ul style={{ textAlign: 'left' }}>
              <li>点击"开始对话"按钮或页面右下角的客服图标打开对话窗口</li>
              <li>在输入框中输入您的问题</li>
              <li>点击发送按钮或按回车键发送消息</li>
              <li>AI助手会自动回复您的问题</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default AIAssistantPage
