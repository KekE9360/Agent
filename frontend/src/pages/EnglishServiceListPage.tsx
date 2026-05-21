import React, { useState, useEffect, useCallback } from 'react'
import { Card, List, Tag, Space, Button, Empty, Divider, Typography, Avatar, Form, Input, Select, App } from 'antd'
import { SettingOutlined, RobotOutlined, SaveOutlined, PlayCircleOutlined, StopOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import ReactFlow, { 
  Node, 
  Edge, 
  Controls, 
  Background, 
  addEdge, 
  useNodesState, 
  useEdgesState,
  Connection,
  BackgroundVariant,
  Panel,
  NodeTypes,
  Handle,
  Position,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { englishApi, EnglishService } from '../services/english'

const { Text } = Typography

interface ServiceNodeData {
  label: string
  type: 'trigger' | 'action' | 'condition' | 'llm'
  config: Record<string, any>
}

const SERVICE_NAME_MAP: Record<string, string> = {
  speaking: '口语练习',
  listening: '听力训练',
  reading: '阅读理解',
  writing: '写作辅导',
  vocabulary: '词汇记忆',
  ai_tutor: 'AI家教',
}

const SERVICE_DEFAULT_CONFIG: Record<string, any> = {
  speaking: {
    scenario: 'daily',
    difficulty: 'intermediate',
    duration: 30,
  },
  listening: {
    audio_source: 'builtin',
    playback_speed: 1.0,
    transcript: true,
  },
  reading: {
    article_type: 'news',
    word_limit: 500,
    show_translation: true,
  },
  writing: {
    essay_type: 'free',
    ai_feedback: true,
    grammar_check: true,
  },
  vocabulary: {
    method: 'spaced_repetition',
    daily_new: 20,
    review_count: 50,
  },
  ai_tutor: {
    model: 'gpt-4o',
    subject: 'english',
    auto_reply: true,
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

const ServiceNode: React.FC<{ data: ServiceNodeData; selected: boolean }> = ({ data, selected }) => {
  return (
    <div style={{ 
      padding: '10px 15px', 
      border: `2px solid ${NODE_COLORS[data.type]}`, 
      borderRadius: 8, 
      background: 'white',
      minWidth: 120,
      boxShadow: selected ? `0 0 0 2px ${NODE_COLORS[data.type]}40` : '0 2px 8px rgba(0,0,0,0.1)',
    }}>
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

const EnglishServiceListPage: React.FC = () => {
  const queryClient = useQueryClient()
  const { message } = App.useApp()
  
  const [services, setServices] = useState<EnglishService[]>([])
  const [selectedService, setSelectedService] = useState<EnglishService | null>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [loading, setLoading] = useState(false)

  const loadServices = async () => {
    setLoading(true)
    try {
      const res = await englishApi.listServices({ page: 1, page_size: 100 })
      setServices(res.data.items || [])
    } catch (error: any) {
      console.error('Failed to load services:', error)
      message.error('加载失败: ' + (error.message || '未知错误'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadServices()
  }, [])

  const createMutation = useMutation({
    mutationFn: (data: Partial<EnglishService>) => englishApi.createService(data),
    onSuccess: () => {
      message.success('添加成功')
      queryClient.invalidateQueries({ queryKey: ['english-services'] })
      loadServices()
    },
    onError: (error: any) => {
      message.error('添加失败: ' + (error.response?.data?.detail || error.message))
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<EnglishService> }) => englishApi.updateService(id, data),
    onSuccess: () => {
      message.success('更新成功')
      queryClient.invalidateQueries({ queryKey: ['english-services'] })
      loadServices()
    },
    onError: (error: any) => {
      message.error('更新失败: ' + (error.response?.data?.detail || error.message))
    },
  })

  const handleSelectService = (service: EnglishService) => {
    setSelectedService(service)
    try {
      const config = service.config ? JSON.parse(service.config) : { nodes: [], edges: [] }
      if (config.nodes && config.edges) {
        const flowNodes: Node<ServiceNodeData>[] = config.nodes.map((n: any) => ({
          id: n.id,
          type: 'serviceNode',
          position: n.position || { x: 0, y: 0 },
          data: { label: n.label, type: n.type, config: n.config || {} },
        }))
        const flowEdges: Edge[] = config.edges.map((e: any) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          type: 'smoothstep',
          animated: false,
        }))
        setNodes(flowNodes)
        setEdges(flowEdges)
      } else {
        setNodes([])
        setEdges([])
      }
    } catch {
      setNodes([])
      setEdges([])
    }
  }

  const handleAddService = (serviceName: string) => {
    createMutation.mutate({
      user_id: 'default',
      service_name: serviceName,
      service_type: serviceName,
      enabled: true,
      config: JSON.stringify(SERVICE_DEFAULT_CONFIG[serviceName] || {}),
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
      })),
    }
    updateMutation.mutate({
      id: selectedService.id,
      data: {
        config: JSON.stringify(configData),
      },
    })
    message.success('配置已保存')
  }

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({ 
      ...params, 
      type: 'smoothstep',
      animated: false,
    }, eds))
  }, [setEdges])

  const handleAddNode = (type: 'trigger' | 'action' | 'condition' | 'llm', label: string) => {
    const newNode: Node<ServiceNodeData> = {
      id: `node-${Date.now()}`,
      type: 'serviceNode',
      position: { x: Math.random() * 300 + 50, y: Math.random() * 200 + 50 },
      data: { label, type, config: {} },
    }
    setNodes((nds) => nds.concat(newNode))
  }

  const handleUpdateServiceConfig = (serviceData: Partial<EnglishService>) => {
    if (!selectedService) return
    updateMutation.mutate({
      id: selectedService.id,
      data: serviceData,
    })
    setSelectedService({ ...selectedService, ...serviceData } as EnglishService)
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 100px)', gap: 16, padding: '0 16px' }}>
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <SettingOutlined style={{ marginRight: 8 }} />
            服务列表
          </div>
        }
        style={{ width: 280, flexShrink: 0, overflow: 'auto' }}
        extra={
          <Space>
            <Select
              style={{ width: 100 }}
              placeholder="添加服务"
              onChange={(value) => handleAddService(value as string)}
              options={[
                { label: '口语练习', value: 'speaking' },
                { label: '听力训练', value: 'listening' },
                { label: '阅读理解', value: 'reading' },
                { label: '写作辅导', value: 'writing' },
                { label: '词汇记忆', value: 'vocabulary' },
                { label: 'AI家教', value: 'ai_tutor' },
              ]}
            />
          </Space>
        }
      >
        <List
          dataSource={services}
          locale={{ emptyText: '暂无服务' }}
          loading={loading}
          renderItem={(item) => (
            <List.Item
              style={{ 
                cursor: 'pointer', 
                padding: '8px 12px',
                backgroundColor: selectedService?.id === item.id ? '#e6f7ff' : 'transparent',
                borderLeft: selectedService?.id === item.id ? '2px solid #1890ff' : '2px solid transparent',
              }}
              onClick={() => handleSelectService(item)}
            >
              <List.Item.Meta
                avatar={<Avatar icon={<RobotOutlined />} style={{ backgroundColor: item.enabled ? '#52c41a' : '#d9d9d9' }} />}
                title={<Text strong>{item.user_name || item.user_id}</Text>}
                description={
                  <Space direction="vertical" size={0}>
                    <Tag color="blue">{SERVICE_NAME_MAP[item.service_name] || item.service_name}</Tag>
                    <Text type="secondary" style={{ fontSize: 12 }}>{item.enabled ? '运行中' : '已停止'}</Text>
                  </Space>
                }
              />
            </List.Item>
          )}
        />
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
        {selectedService ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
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
            
            <div style={{ flex: 1, position: 'relative' }}>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                fitView
                style={{ background: '#fafafa' }}
              >
                <Controls />
                <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
                {nodes.length === 0 && (
                  <Panel position="top-center" style={{ marginTop: 100 }}>
                    <Empty description="点击上方按钮添加节点开始编排流程" />
                  </Panel>
                )}
              </ReactFlow>
            </div>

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
          </div>
        ) : (
          <Empty description="请从左侧选择服务进行配置" style={{ margin: 'auto' }} />
        )}
      </Card>
    </div>
  )
}

export default EnglishServiceListPage
