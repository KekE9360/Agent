import React, { useState, useEffect, useCallback } from 'react'
import { Card, Tag, Space, Button, Drawer, Form, Input, Select, Switch, Empty, Divider, Typography } from 'antd'
import { RobotOutlined, SaveOutlined, PlayCircleOutlined, StopOutlined, MessageOutlined, SendOutlined, CloseOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import ReactFlow, { 
  Controls, 
  Background, 
  addEdge, 
  useNodesState, 
  useEdgesState,
  Connection,
  BackgroundVariant,
  Panel,
  Handle,
  Position,
  NodeTypes,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { xianyuAccountApi, AccountService } from '../services/xianyuAccount'
import type { XianyuAccount } from '../types'

const { Text } = Typography

interface ServiceNodeData {
  label: string
  type: 'trigger' | 'action' | 'condition' | 'llm'
  config: Record<string, any>
}

const SERVICE_NAME_MAP: Record<string, string> = {
  source: '货源获取',
  pricing: '智能调价',
  shipping: '自动发货',
}

const SERVICE_DEFAULT_CONFIG: Record<string, any> = {
  source: {
    keywords: [],
    minPrice: 0,
    maxPrice: 10000,
    categories: [],
    refreshInterval: 60,
  },
  pricing: {
    model: 'gpt-4o',
    strategy: 'dynamic',
    minMargin: 5,
    maxMargin: 50,
    priceAdjustInterval: 300,
  },
  shipping: {
    autoShip: true,
    shippingTemplate: '',
    messageTemplate: '',
  },
}

const SERVICE_DEFAULT_FLOW: Record<string, { nodes: any[]; edges: any[] }> = {
  shipping: {
    nodes: [
      { id: 'trigger-1', type: 'trigger', label: '新订单触发', config: { triggerType: 'new_order' }, position: { x: 50, y: 200 } },
      { id: 'action-1', type: 'action', label: '获取订单信息', config: { actionType: 'fetch_order' }, position: { x: 250, y: 200 } },
      { id: 'condition-1', type: 'condition', label: '检查库存', config: { conditionType: 'check_stock' }, position: { x: 450, y: 200 } },
      { id: 'action-2', type: 'action', label: '自动发货', config: { actionType: 'auto_ship' }, position: { x: 650, y: 120 } },
      { id: 'action-3', type: 'action', label: '发送通知', config: { actionType: 'send_notification' }, position: { x: 650, y: 280 } },
      { id: 'llm-1', type: 'llm', label: '生成回复', config: { model: 'gpt-4o', prompt: '生成发货通知' }, position: { x: 850, y: 200 } },
    ],
    edges: [
      { id: 'e1', source: 'trigger-1', target: 'action-1' },
      { id: 'e2', source: 'action-1', target: 'condition-1' },
      { id: 'e3', source: 'condition-1', target: 'action-2', label: '有货' },
      { id: 'e4', source: 'condition-1', target: 'action-3', label: '缺货' },
      { id: 'e5', source: 'action-2', target: 'llm-1' },
      { id: 'e6', source: 'action-3', target: 'llm-1' },
    ],
  },
  source: {
    nodes: [
      { id: 'trigger-1', type: 'trigger', label: '定时扫描', config: { triggerType: 'schedule', interval: 60 }, position: { x: 50, y: 200 } },
      { id: 'action-1', type: 'action', label: '搜索货源', config: { actionType: 'search_source' }, position: { x: 250, y: 200 } },
      { id: 'condition-1', type: 'condition', label: '价格合适?', config: { conditionType: 'price_check' }, position: { x: 450, y: 200 } },
      { id: 'action-2', type: 'action', label: '记录商品', config: { actionType: 'record_product' }, position: { x: 650, y: 120 } },
      { id: 'llm-1', type: 'llm', label: 'AI评估', config: { model: 'gpt-4o', prompt: '评估商品价值' }, position: { x: 650, y: 280 } },
    ],
    edges: [
      { id: 'e1', source: 'trigger-1', target: 'action-1' },
      { id: 'e2', source: 'action-1', target: 'condition-1' },
      { id: 'e3', source: 'condition-1', target: 'action-2', label: '是' },
      { id: 'e4', source: 'condition-1', target: 'llm-1', label: '否' },
    ],
  },
  pricing: {
    nodes: [
      { id: 'trigger-1', type: 'trigger', label: '定时检查', config: { triggerType: 'schedule', interval: 300 }, position: { x: 50, y: 200 } },
      { id: 'action-1', type: 'action', label: '获取竞品价', config: { actionType: 'fetch_competitor' }, position: { x: 250, y: 200 } },
      { id: 'llm-1', type: 'llm', label: '智能定价', config: { model: 'gpt-4o', prompt: '计算最优价格' }, position: { x: 450, y: 200 } },
      { id: 'action-2', type: 'action', label: '更新价格', config: { actionType: 'update_price' }, position: { x: 650, y: 200 } },
    ],
    edges: [
      { id: 'e1', source: 'trigger-1', target: 'action-1' },
      { id: 'e2', source: 'action-1', target: 'llm-1' },
      { id: 'e3', source: 'llm-1', target: 'action-2' },
    ],
  },
}

const MODEL_OPTIONS = [
  { label: 'GPT-4o', value: 'gpt-4o' },
  { label: 'GPT-4o-mini', value: 'gpt-4o-mini' },
  { label: 'GPT-4', value: 'gpt-4' },
  { label: 'GPT-3.5-turbo', value: 'gpt-3.5-turbo' },
  { label: 'Claude-3-opus', value: 'claude-3-opus' },
  { label: 'Claude-3-sonnet', value: 'claude-3-sonnet' },
]

const NODE_COLORS: Record<string, string> = {
  trigger: '#52c41a',
  action: '#1890ff',
  condition: '#faad14',
  llm: '#722ed1',
}

const ServiceNode: React.FC<{ data: ServiceNodeData; selected: boolean; onClick?: () => void }> = ({ data, selected, onClick }) => {
  return (
    <div 
      onClick={onClick}
      style={{ 
        padding: '10px 15px', 
        border: `2px solid ${NODE_COLORS[data.type]}`, 
        borderRadius: 8, 
        background: 'white',
        minWidth: 120,
        cursor: 'pointer',
        boxShadow: selected ? `0 0 0 2px ${NODE_COLORS[data.type]}40` : '0 2px 8px rgba(0,0,0,0.1)',
      }}
    >
      <Handle type="target" position={Position.Left} style={{ background: NODE_COLORS[data.type] }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Tag color={NODE_COLORS[data.type]} style={{ margin: 0 }}>{data.type}</Tag>
        <Text strong>{data.label}</Text>
      </div>
      <Handle type="source" position={Position.Right} style={{ background: NODE_COLORS[data.type] }} />
    </div>
  )
}

const nodeTypes: NodeTypes = {
  serviceNode: ServiceNode,
}

const TRIGGER_TYPES = [
  { label: '新订单触发', value: 'new_order' },
  { label: '定时触发', value: 'schedule' },
  { label: '手动触发', value: 'manual' },
  { label: 'Webhook触发', value: 'webhook' },
]

const ACTION_TYPES = [
  { label: '获取订单信息', value: 'fetch_order' },
  { label: '检查库存', value: 'check_stock' },
  { label: '自动发货', value: 'auto_ship' },
  { label: '发送通知', value: 'send_notification' },
  { label: '搜索货源', value: 'search_source' },
  { label: '记录商品', value: 'record_product' },
  { label: '获取竞品价', value: 'fetch_competitor' },
  { label: '更新价格', value: 'update_price' },
]

const CONDITION_TYPES = [
  { label: '检查库存', value: 'check_stock' },
  { label: '价格检查', value: 'price_check' },
  { label: '库存充足?', value: 'stock_sufficient' },
  { label: '价格合适?', value: 'price_acceptable' },
]

interface NodeConfigFormProps {
  node: any
  onSave: (data: any) => void
  onCancel: () => void
}

const NodeConfigForm: React.FC<NodeConfigFormProps> = ({ node, onSave, onCancel }) => {
  const [form] = Form.useForm()
  const nodeType = node?.data?.type
  const nodeConfig = node?.data?.config || {}

  useEffect(() => {
    form.setFieldsValue({
      label: node?.data?.label || '',
      type: nodeType,
      ...nodeConfig,
    })
  }, [node, form, nodeType])

  const renderTriggerFields = () => (
    <>
      <Form.Item name="triggerType" label="触发类型" rules={[{ required: true }]}>
        <Select options={TRIGGER_TYPES} placeholder="选择触发类型" />
      </Form.Item>
      <Form.Item name="interval" label="触发间隔(秒)" extra="仅定时触发时有效">
        <Input type="number" placeholder="如: 60" />
      </Form.Item>
      <Form.Item name="webhookUrl" label="Webhook URL" extra="仅Webhook触发时有效">
        <Input placeholder="输入Webhook地址" />
      </Form.Item>
    </>
  )

  const renderActionFields = () => (
    <>
      <Form.Item name="actionType" label="动作类型" rules={[{ required: true }]}>
        <Select options={ACTION_TYPES} placeholder="选择动作类型" />
      </Form.Item>
      <Form.Item name="shippingTemplate" label="发货模板" extra="自动发货时使用">
        <Input.TextArea rows={3} placeholder="输入发货模板内容" />
      </Form.Item>
      <Form.Item name="messageTemplate" label="通知模板" extra="发送通知时使用">
        <Input.TextArea rows={3} placeholder="输入通知模板内容" />
      </Form.Item>
      <Form.Item name="keywords" label="搜索关键词" extra="搜索货源时使用">
        <Input.TextArea rows={2} placeholder="输入关键词，用逗号分隔" />
      </Form.Item>
      <Form.Item name="minPrice" label="最低价格">
        <Input type="number" placeholder="如: 100" />
      </Form.Item>
      <Form.Item name="maxPrice" label="最高价格">
        <Input type="number" placeholder="如: 1000" />
      </Form.Item>
    </>
  )

  const renderConditionFields = () => (
    <>
      <Form.Item name="conditionType" label="条件类型" rules={[{ required: true }]}>
        <Select options={CONDITION_TYPES} placeholder="选择条件类型" />
      </Form.Item>
      <Form.Item name="threshold" label="阈值" extra="判断条件的数值阈值">
        <Input type="number" placeholder="如: 10" />
      </Form.Item>
      <Form.Item name="trueLabel" label="满足条件分支名称">
        <Input placeholder="如: 有货" />
      </Form.Item>
      <Form.Item name="falseLabel" label="不满足条件分支名称">
        <Input placeholder="如: 缺货" />
      </Form.Item>
    </>
  )

  const renderLLMFields = () => (
    <>
      <Form.Item name="model" label="AI模型" rules={[{ required: true }]}>
        <Select options={MODEL_OPTIONS} placeholder="选择AI模型" />
      </Form.Item>
      <Form.Item name="prompt" label="提示词" rules={[{ required: true }]}>
        <Input.TextArea rows={4} placeholder="输入AI提示词，指导AI如何处理" />
      </Form.Item>
      <Form.Item name="temperature" label="Temperature" extra="控制输出的随机性 (0-2)">
        <Input type="number" step="0.1" min="0" max="2" placeholder="如: 0.7" />
      </Form.Item>
      <Form.Item name="maxTokens" label="最大Token数">
        <Input type="number" placeholder="如: 1000" />
      </Form.Item>
    </>
  )

  const handleSubmit = (values: any) => {
    const { label, ...rest } = values
    const config = { ...rest }
    onSave({ label, config })
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
    >
      <Form.Item name="label" label="节点名称" rules={[{ required: true }]}>
        <Input placeholder="输入节点名称" />
      </Form.Item>

      {nodeType === 'trigger' && renderTriggerFields()}
      {nodeType === 'action' && renderActionFields()}
      {nodeType === 'condition' && renderConditionFields()}
      {nodeType === 'llm' && renderLLMFields()}

      <Form.Item>
        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
          <Button onClick={onCancel}>取消</Button>
          <Button type="primary" htmlType="submit">保存</Button>
        </Space>
      </Form.Item>
    </Form>
  )
}

const XianyuServiceListPage: React.FC = () => {
  const queryClient = useQueryClient()
  
  const [services, setServices] = useState<AccountService[]>([])
  const [accounts, setAccounts] = useState<XianyuAccount[]>([])
  const [selectedService, setSelectedService] = useState<AccountService | null>(null)
  const [configDrawerVisible, setConfigDrawerVisible] = useState(false)
  const [nodeDrawerVisible, setNodeDrawerVisible] = useState(false)
  const [selectedNode, setSelectedNode] = useState<any>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  const [form] = Form.useForm()

  const loadAccounts = async () => {
    try {
      const res = await xianyuAccountApi.list({ page: 1, page_size: 100 })
      setAccounts(res.items || [])
    } catch (error: any) {
      console.error('Failed to load accounts:', error)
    }
  }

  const loadServices = async () => {
    try {
      const res = await xianyuAccountApi.listServices({
        page: 1,
        page_size: 100,
      })
      setServices(res.items || [])
    } catch (error: any) {
      console.error('Failed to load services:', error)
    }
  }

  useEffect(() => {
    loadAccounts()
    loadServices()
    
    const flowPreset = SERVICE_DEFAULT_FLOW['shipping']
    if (flowPreset) {
      const flowNodes = flowPreset.nodes.map((n: any) => ({
        id: n.id,
        type: 'serviceNode',
        position: n.position || { x: 0, y: 0 },
        data: { label: n.label, type: n.type, config: n.config || {} },
      }))
      const flowEdges = flowPreset.edges.map((e: any) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        type: 'smoothstep',
        animated: false,
        label: e.label,
      }))
      setNodes(flowNodes)
      setEdges(flowEdges)
    }
  }, [])

  useEffect(() => {
    if (services.length > 0 && !selectedService) {
      const shippingService = services.find(s => s.service_name === 'shipping')
      if (shippingService) {
        handleSelectService(shippingService)
      } else {
        handleSelectService(services[0])
      }
    }
  }, [services])

  const createMutation = useMutation({
    mutationFn: (data: Partial<AccountService>) => xianyuAccountApi.createService(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-services'] })
      loadServices()
    },
    onError: (err: any) => {
      console.error('Create failed:', err)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AccountService> }) =>
      xianyuAccountApi.updateService(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-services'] })
      loadServices()
    },
    onError: (err: any) => {
      console.error('Update failed:', err)
    },
  })

  const handleSelectService = (service: AccountService) => {
    setSelectedService(service)
    try {
      const config = service.config ? JSON.parse(service.config) : { nodes: [], edges: [] }
      if (config.nodes && config.edges && config.nodes.length > 0) {
        const flowNodes = config.nodes.map((n: any) => ({
          id: n.id,
          type: 'serviceNode',
          position: n.position || { x: 0, y: 0 },
          data: { label: n.label || n.data?.label || '', type: n.type || n.data?.type || 'action', config: n.config || n.data?.config || {} },
        }))
        const flowEdges = config.edges.map((e: any) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          type: 'smoothstep',
          animated: false,
          label: e.label,
        }))
        setNodes(flowNodes)
        setEdges(flowEdges)
      } else {
        const flowPreset = SERVICE_DEFAULT_FLOW[service.service_name]
        if (flowPreset) {
          const flowNodes = flowPreset.nodes.map((n: any) => ({
            id: n.id,
            type: 'serviceNode',
            position: n.position || { x: 0, y: 0 },
            data: { label: n.label, type: n.type, config: n.config || {} },
          }))
          const flowEdges = flowPreset.edges.map((e: any) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            type: 'smoothstep',
            animated: false,
            label: e.label,
          }))
          setNodes(flowNodes)
          setEdges(flowEdges)
        } else {
          setNodes([])
          setEdges([])
        }
      }
    } catch {
      const flowPreset = SERVICE_DEFAULT_FLOW[service.service_name]
      if (flowPreset) {
        const flowNodes = flowPreset.nodes.map((n: any) => ({
          id: n.id,
          type: 'serviceNode',
          position: n.position || { x: 0, y: 0 },
          data: { label: n.label, type: n.type, config: n.config || {} },
        }))
        const flowEdges = flowPreset.edges.map((e: any) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          type: 'smoothstep',
          animated: false,
          label: e.label,
        }))
        setNodes(flowNodes)
        setEdges(flowEdges)
      } else {
        setNodes([])
        setEdges([])
      }
    }
    setChatMessages([])
  }

  const handleAddService = (serviceName: string) => {
    if (accounts.length === 0) {
      console.warn('请先添加账号')
      return
    }
    const defaultConfig = SERVICE_DEFAULT_CONFIG[serviceName] || {}
    const flowPreset = SERVICE_DEFAULT_FLOW[serviceName]
    const configData = {
      ...defaultConfig,
      ...(flowPreset || { nodes: [], edges: [] }),
    }
    createMutation.mutate({
      account_id: accounts[0].id,
      service_name: serviceName,
      enabled: true,
      config: JSON.stringify(configData),
    })
  }

  const handleSaveConfig = () => {
    if (!selectedService) return
    const configData = {
      nodes: nodes.map(n => ({
        id: n.id,
        type: n.data.type,
        label: n.data.label,
        config: n.data.config,
        position: n.position,
      })),
      edges: edges.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label as string,
      })),
    }
    updateMutation.mutate({
      id: selectedService.id,
      data: {
        config: JSON.stringify(configData),
      },
    })
    console.log('配置已保存')
  }

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({ 
      ...params, 
      type: 'smoothstep',
      animated: false,
    }, eds))
  }, [setEdges])

  const onNodeClick = useCallback((_: any, node: any) => {
    setSelectedNode(node)
    setNodeDrawerVisible(true)
  }, [])

  const handleNodeConfigSave = (updatedData: any) => {
    setNodes((nds) => 
      nds.map((n) => 
        n.id === selectedNode.id 
          ? { ...n, data: { ...n.data, ...updatedData } }
          : n
      )
    )
    setNodeDrawerVisible(false)
    setSelectedNode(null)
  }

  const handleAddNode = (type: 'trigger' | 'action' | 'condition' | 'llm', label: string) => {
    const newNode = {
      id: `node-${Date.now()}`,
      type: 'serviceNode',
      position: { x: Math.random() * 300 + 50, y: Math.random() * 200 + 50 },
      data: { label, type, config: {} },
    }
    setNodes((nds) => nds.concat(newNode))
  }

  const handleSendMessage = async () => {
    if (!chatInput.trim() || chatLoading) return
    
    const userMsg = chatInput.trim()
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setChatInput('')
    setChatLoading(true)

    setTimeout(() => {
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: `我理解了，您想要调整"${selectedService?.account_name}"的${SERVICE_NAME_MAP[selectedService?.service_name || '']}服务配置。\n\n请问您具体想调整哪些方面？例如：\n1. 修改触发条件\n2. 调整价格策略\n3. 改变自动发货规则\n\n请告诉我您的需求，我来帮您配置。`,
      }])
      setChatLoading(false)
    }, 1000)
  }

  const handleUpdateServiceConfig = (serviceData: Partial<AccountService>) => {
    if (!selectedService) return
    updateMutation.mutate({
      id: selectedService.id,
      data: serviceData,
    })
    setSelectedService({ ...selectedService, ...serviceData } as AccountService)
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 100px)', gap: 16, padding: '0 16px' }}>
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <MessageOutlined style={{ marginRight: 8, color: '#722ed1' }} />
            AI 助手
          </div>
        }
        style={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column' }}
        bodyStyle={{ padding: 0, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
      >
        <div style={{ flex: 1, overflow: 'auto', padding: 12 }}>
          {chatMessages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
              <MessageOutlined style={{ fontSize: 40, marginBottom: 16, color: '#722ed1' }} />
              <p>我是您的智能助手</p>
              <p style={{ fontSize: 12 }}>可以帮您配置当前服务</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div
                    style={{
                      maxWidth: '85%',
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: msg.role === 'user' ? '#1890ff' : '#f5f5f5',
                      color: msg.role === 'user' ? 'white' : '#333',
                      fontSize: 14,
                      lineHeight: 1.5,
                    }}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <div style={{ padding: '10px 14px', borderRadius: 12, background: '#f5f5f5' }}>
                    <span style={{ animation: 'pulse 1s infinite' }}>思考中...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <div style={{ padding: 12, borderTop: '1px solid #f0f0f0' }}>
          <Input.TextArea
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onPressEnter={(e) => {
              if (!e.shiftKey) {
                e.preventDefault()
                handleSendMessage()
              }
            }}
            placeholder="描述您的需求，如：帮我添加一个库存检查节点"
            autoSize={{ minRows: 2, maxRows: 4 }}
            style={{ resize: 'none' }}
          />
          <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSendMessage}
              loading={chatLoading}
              disabled={!chatInput.trim()}
            >
              发送
            </Button>
          </div>
        </div>
      </Card>

      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ marginRight: 8, width: 16, height: 16, borderRadius: '50%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }} />
            流程编排画布
          </div>
        }
        style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
        extra={
          selectedService ? (
            <Space>
              <Button 
                type={selectedService.enabled ? 'default' : 'primary'}
                icon={selectedService.enabled ? <StopOutlined /> : <PlayCircleOutlined />}
                onClick={() => handleUpdateServiceConfig({ enabled: !selectedService.enabled })}
              >
                {selectedService.enabled ? '停止' : '启动'}
              </Button>
              <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveConfig}>
                保存配置
              </Button>
            </Space>
          ) : null
        }
        bodyStyle={{ padding: 0, flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        <div style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Text type="secondary">当前服务:</Text>
            {services.length > 0 ? (
              <Space size="small">
                {services.map((service) => (
                  <Tag
                    key={service.id}
                    color={selectedService?.id === service.id ? 'blue' : 'default'}
                    style={{ cursor: 'pointer', margin: 0 }}
                    onClick={() => handleSelectService(service)}
                  >
                    <Space size={4}>
                      <RobotOutlined />
                      {SERVICE_NAME_MAP[service.service_name] || service.service_name}
                    </Space>
                  </Tag>
                ))}
              </Space>
            ) : (
              <Text type="secondary">暂无服务</Text>
            )}
          </div>
          <Select
            style={{ width: 120 }}
            placeholder="添加服务"
            onChange={(value) => handleAddService(value as string)}
            options={[
              { label: '货源获取', value: 'source' },
              { label: '智能调价', value: 'pricing' },
              { label: '自动发货', value: 'shipping' },
            ]}
          />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {selectedService && (
            <div style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Text type="secondary">添加节点:</Text>
              {Object.entries(NODE_COLORS).map(([type, color]) => (
                <Button
                  key={type}
                  size="small"
                  style={{ borderColor: color, color: color }}
                  onClick={() => handleAddNode(type as any, type === 'trigger' ? '触发器' : type === 'action' ? '动作' : type === 'condition' ? '条件' : 'AI模型')}
                >
                  + {type === 'trigger' ? '触发器' : type === 'action' ? '动作' : type === 'condition' ? '条件' : 'AI模型'}
                </Button>
              ))}
            </div>
          )}
          
          <div style={{ flex: 1, position: 'relative' }}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              fitView
              style={{ background: '#fafafa' }}
            >
              <Controls />
              <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
              {nodes.length === 0 && (
                <Panel position="top-center" style={{ marginTop: 100 }}>
                  <Empty description={selectedService ? "点击上方按钮添加节点开始编排流程" : "自动发货流程"} />
                </Panel>
              )}
              {nodeDrawerVisible && selectedNode && (
                <Panel position="bottom-right" style={{ position: 'absolute', right: 10, top: 10, width: 320, zIndex: 10 }}>
                  <Card
                    size="small"
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>编辑节点: {selectedNode?.data?.label || ''}</span>
                        <Button
                          type="text"
                          size="small"
                          icon={<CloseOutlined />}
                          onClick={() => {
                            setNodeDrawerVisible(false)
                            setSelectedNode(null)
                          }}
                        />
                      </div>
                    }
                    style={{ width: '100%', maxHeight: 'calc(100vh - 300px)', overflow: 'auto' }}
                  >
                    <NodeConfigForm
                      node={selectedNode}
                      onSave={handleNodeConfigSave}
                      onCancel={() => {
                        setNodeDrawerVisible(false)
                        setSelectedNode(null)
                      }}
                    />
                  </Card>
                </Panel>
              )}
            </ReactFlow>
          </div>

          {selectedService && (
            <>
              <Divider style={{ margin: 0 }} />
              
              <div style={{ padding: '8px 12px' }}>
                <Text type="secondary">快速配置:</Text>
                <Form layout="inline" style={{ marginTop: 8 }}>
                  <Form.Item label="模型">
                    <Select
                      style={{ width: 120 }}
                      value={selectedService.model}
                      onChange={(value) => handleUpdateServiceConfig({ model: value })}
                      options={MODEL_OPTIONS}
                      placeholder="选择模型"
                    />
                  </Form.Item>
                  <Form.Item label="API Key">
                    <Input.Password
                      style={{ width: 200 }}
                      value={selectedService.api_key}
                      onChange={(e) => handleUpdateServiceConfig({ api_key: e.target.value })}
                      placeholder="输入API Key"
                    />
                  </Form.Item>
                </Form>
              </div>
            </>
          )}
        </div>
      </Card>

      <Drawer
        title="服务配置"
        placement="right"
        width={400}
        open={configDrawerVisible}
        onClose={() => setConfigDrawerVisible(false)}
      >
        {selectedService && (
          <Form
            form={form}
            layout="vertical"
            initialValues={selectedService}
            onFinish={(values) => {
              updateMutation.mutate({ id: selectedService.id, data: values })
              setConfigDrawerVisible(false)
            }}
          >
            <Form.Item name="service_name" label="服务名称">
              <Input disabled />
            </Form.Item>
            <Form.Item name="model" label="AI模型">
              <Select options={MODEL_OPTIONS} />
            </Form.Item>
            <Form.Item name="api_key" label="API Key">
              <Input.Password />
            </Form.Item>
            <Form.Item name="enabled" label="状态" valuePropName="checked">
              <Switch checkedChildren="启用" unCheckedChildren="禁用" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                保存
              </Button>
            </Form.Item>
          </Form>
        )}
      </Drawer>
    </div>
  )
}

export default XianyuServiceListPage
