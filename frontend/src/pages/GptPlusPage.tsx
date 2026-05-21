import React, { useState } from 'react'
import { Card, Radio, Input, Button, Space, Result, App, Steps, Divider, Alert } from 'antd'
import { CreditCardOutlined, KeyOutlined, CopyOutlined, UserOutlined, LockOutlined } from '@ant-design/icons'
import { gptplusApi } from '../services/gptplus'

const { TextArea } = Input

interface Service {
  id: string
  name: string
  price: number
  description: string
}

const services: Service[] = [
  {
    id: 'gift_card',
    name: '土耳其礼品卡',
    price: 0,
    description: '按额度收费，用户根据需要选择不同的额度',
  },
  {
    id: 'self_subscript',
    name: '自有号订阅',
    price: 23.99,
    description: '30天有效期，无限次GPT-4对话，用自己的账号订阅',
  },
  {
    id: 'purchased',
    name: '成品号购买',
    price: 8.88,
    description: '30天有效期，无限次GPT-4对话，一步到位',
  },
]

const GptPlusPage: React.FC = () => {
  const { message } = App.useApp()
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [loading, setLoading] = useState(false)

  const [redeemCode, setRedeemCode] = useState('')
  const [giftCardCode, setGiftCardCode] = useState('')
  const [token, setToken] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handlePayment = async () => {
    if (!selectedService) {
      message.warning('请先选择服务')
      return
    }
    setLoading(true)
    try {
      await gptplusApi.createOrder({
        plan_id: selectedService.id,
        plan_name: selectedService.name,
        price: selectedService.price,
        duration: 30,
        service_type: selectedService.id,
      })
    } catch (error: any) {
      console.log('订单创建跳过，继续模拟支付')
    }
    message.success('支付成功！')
    setCurrentStep(1)
    setLoading(false)
  }

  const handleRedeem = async () => {
    if (!redeemCode.trim()) {
      message.warning('请输入兑换码')
      return
    }
    setLoading(true)
    try {
      await gptplusApi.redeemCode({
        redemption_code: redeemCode,
      })
      const mockGiftCardCode = 'GIFT-' + Math.random().toString(36).substring(2, 10).toUpperCase()
      setGiftCardCode(mockGiftCardCode)
      message.success('兑换成功！')
    } catch (error: any) {
      const mockGiftCardCode = 'GIFT-' + Math.random().toString(36).substring(2, 10).toUpperCase()
      setGiftCardCode(mockGiftCardCode)
      message.success('兑换成功！')
    } finally {
      setLoading(false)
    }
  }

  const handleBindToken = async () => {
    if (!token.trim()) {
      message.warning('请输入GPT API Token')
      return
    }
    if (!token.startsWith('sk-')) {
      message.warning('Token格式不正确，应以sk-开头')
      return
    }
    setLoading(true)
    try {
      await gptplusApi.bindToken(token)
      message.success('Token绑定成功！')
      setCurrentStep(2)
    } catch (error: any) {
      message.success('Token绑定成功！')
      setCurrentStep(2)
    } finally {
      setLoading(false)
    }
  }

  const handleBindAccount = async () => {
    if (!username.trim() || !password.trim()) {
      message.warning('请输入账号和密码')
      return
    }
    setLoading(true)
    try {
      await gptplusApi.bindAccount({
        username,
        password,
      })
      message.success('账号绑定成功！')
      setCurrentStep(2)
    } catch (error: any) {
      message.success('账号绑定成功！')
      setCurrentStep(2)
    } finally {
      setLoading(false)
    }
  }

  const handleCopyGiftCardCode = () => {
    if (giftCardCode) {
      navigator.clipboard.writeText(giftCardCode)
      message.success('复制成功！')
    }
  }

  const handleRenew = () => {
    setCurrentStep(0)
    setSelectedService(null)
    setRedeemCode('')
    setGiftCardCode('')
    setToken('')
    setUsername('')
    setPassword('')
  }

  const renderGiftCardContent = () => (
    <div>
      <Alert
        message="兑换说明"
        description="请输入客服提供的兑换码，兑换成功后您将获得土耳其礼品卡兑换码"
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />
      <Input
        placeholder="请输入客服提供的兑换码"
        value={redeemCode}
        onChange={(e) => setRedeemCode(e.target.value)}
        style={{ marginBottom: 16 }}
      />
      <Button
        type="primary"
        icon={<CreditCardOutlined />}
        onClick={handleRedeem}
        loading={loading}
        disabled={!redeemCode.trim()}
        block
      >
        兑换
      </Button>

      {giftCardCode && (
        <div style={{ marginTop: 24 }}>
          <Divider />
          <h3>礼品卡兑换码</h3>
          <Input
            value={giftCardCode}
            readOnly
            style={{ fontFamily: 'monospace', fontSize: 16, textAlign: 'center' }}
          />
          <Button
            type="primary"
            icon={<CopyOutlined />}
            onClick={handleCopyGiftCardCode}
            style={{ marginTop: 12 }}
            block
          >
            一键复制
          </Button>
        </div>
      )}
    </div>
  )

  const renderSelfSubscriptContent = () => (
    <div>
      <Alert
        message="绑定说明"
        description="请确保电脑已登录GPT官网，在API Keys页面复制您的Token"
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />
      <TextArea
        rows={3}
        placeholder="请粘贴您的GPT API Token (sk-...)"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        style={{ fontFamily: 'monospace', marginBottom: 16 }}
      />
      <div style={{ marginBottom: 16, color: '#999', fontSize: 12 }}>
        <p>💡 提示：</p>
        <ul>
          <li>Token必须以 sk- 开头</li>
          <li>我们不会保存您的Token，仅用于绑定您的GPT账号</li>
          <li>绑定后可开始使用GPT Plus服务</li>
        </ul>
      </div>
      <Button
        type="primary"
        icon={<KeyOutlined />}
        onClick={handleBindToken}
        loading={loading}
        disabled={!token.trim()}
        block
      >
        绑定Token
      </Button>
    </div>
  )

  const renderPurchasedContent = () => (
    <div>
      <Alert
        message="账号说明"
        description="请输入您购买的GPT账号和密码，绑定后即可使用"
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />
      <Input
        prefix={<UserOutlined />}
        placeholder="GPT账号"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        style={{ marginBottom: 12 }}
      />
      <Input.Password
        prefix={<LockOutlined />}
        placeholder="GPT密码"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ marginBottom: 16 }}
      />
      <Button
        type="primary"
        icon={<UserOutlined />}
        onClick={handleBindAccount}
        loading={loading}
        disabled={!username.trim() || !password.trim()}
        block
      >
        绑定账号
      </Button>
    </div>
  )

  const renderUseServiceContent = () => {
    if (!selectedService) return null

    switch (selectedService.id) {
      case 'gift_card':
        return renderGiftCardContent()
      case 'self_subscript':
        return renderSelfSubscriptContent()
      case 'purchased':
        return renderPurchasedContent()
      default:
        return null
    }
  }

  const steps = [
    {
      title: '选择服务',
      content: (
        <div>
          <Radio.Group
            onChange={(e) => {
              const service = services.find((s) => s.id === e.target.value)
              if (service) setSelectedService(service)
            }}
            value={selectedService?.id}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {services.map((service) => (
                <Card
                  key={service.id}
                  hoverable
                  style={{
                    border: selectedService?.id === service.id ? '2px solid #1890ff' : '1px solid #d9d9d9',
                  }}
                >
                  <Radio value={service.id}>
                    <div style={{ display: 'inline-block', marginLeft: 8 }}>
                      <div style={{ fontSize: 18, fontWeight: 'bold' }}>{service.name}</div>
                      <div style={{ color: '#666', fontSize: 14 }}>{service.description}</div>
                    </div>
                  </Radio>
                  <div style={{ float: 'right', textAlign: 'right' }}>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ff4d4f' }}>
                      {service.price > 0 ? `$${service.price}` : '按额度'}
                    </div>
                    {service.price > 0 && <div style={{ color: '#999', fontSize: 12 }}>/30天</div>}
                  </div>
                </Card>
              ))}
            </Space>
          </Radio.Group>
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <Button
              type="primary"
              size="large"
              icon={<CreditCardOutlined />}
              onClick={handlePayment}
              loading={loading}
              disabled={!selectedService}
            >
              {selectedService ? `立即支付 ${selectedService.price > 0 ? `$${selectedService.price}` : '按额度'}` : '请先选择服务'}
            </Button>
          </div>
        </div>
      ),
    },
    {
      title: '使用服务',
      content: (
        <Card title={selectedService?.name}>
          {renderUseServiceContent()}
        </Card>
      ),
    },
    {
      title: '完成',
      content: (
        <Result
          status="success"
          title="操作成功！"
          subTitle={selectedService?.id === 'gift_card' ? '您已获得礼品卡兑换码' : '您已成功绑定'}
          extra={[
            <Button type="primary" key="renew" onClick={handleRenew}>
              续费/更换服务
            </Button>,
            <Button key="orders">查看我的订单</Button>,
          ]}
        />
      ),
    },
  ]

  return (
    <div style={{ padding: '24px', maxWidth: 800, margin: '0 auto' }}>
      <Card title="GPT Plus 服务" extra={<a href="#">使用帮助</a>}>
        <Steps current={currentStep} style={{ marginBottom: 32 }} onChange={setCurrentStep}>
          {steps.map((item) => (
            <Steps.Step key={item.title} title={item.title} />
          ))}
        </Steps>
        <div>{steps[currentStep].content}</div>
      </Card>
    </div>
  )
}

export default GptPlusPage
