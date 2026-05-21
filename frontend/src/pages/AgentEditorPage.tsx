import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Layout, Tabs, Button, message, Spin, Space, Modal, Tag } from 'antd'
import { 
  SaveOutlined, BugOutlined, RocketOutlined, 
  LeftOutlined, ZoomInOutlined, ZoomOutOutlined,
  FullscreenOutlined, ClearOutlined, UndoOutlined, RedoOutlined,
  InfoCircleOutlined, PlusOutlined
} from '@ant-design/icons'
import ReactFlow, { 
  Node, Edge, Controls, Background, MiniMap, 
  addEdge, useNodesState, useEdgesState,
  Connection, BackgroundVariant, NodeTypes,
  MarkerType
} from 'reactflow'
import 'reactflow/dist/style.css'
import { agentApi } from '../services/agent'
import { skillApi } from '../services/skill'
import type { Agent, Skill, FlowData, FlowNode, FlowEdge } from '../types'
import SkillPanel from '../components/skill/SkillPanel'
import ConfigPanel from '../components/config/ConfigPanel'
import DebugPanel from '../components/debug/DebugPanel'
import AgentNode from '../components/nodes/AgentNode'

const { Sider, Content } = Layout

const nodeTypes: NodeTypes = {
  agent: AgentNode,
}

const AgentEditorPage: React.FC = () => {
  const { agentId } = useParams<{ agentId: string }>()
  const navigate = useNavigate()
  const [agent, setAgent] = useState<Agent | null>(null)
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [activeTab, setActiveTab] = useState<string>('1')
  const [debugVisible, setDebugVisible] = useState(false)
  
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])

  const loadData = async () => {
    if (!agentId) return
    setLoading(true)
    try {
      const [agentRes, skillsRes] = await Promise.all([
        agentApi.get(agentId),
        skillApi.list({ page: 1, page_size: 100 })
      ])
      setAgent(agentRes)
      setSkills(skillsRes.items || [])
      
      const flowData: FlowData = (agentRes.config?.flow_data as FlowData) || { nodes: [], edges: [], viewport: { x: 0, y: 0, zoom: 1 } }
      
      const flowNodes: Node[] = (flowData.nodes || []).map((n: FlowNode) => ({
        id: n.id,
        type: n.type || 'agent',
        position: n.position,
        data: { label: n.name, skill: skillsRes.items?.find(s => s.id === n.skill_id), config: n.config },
      }))
      
      const flowEdges: Edge[] = (flowData.edges || []).map((e: FlowEdge) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.source_handle,
        targetHandle: e.target_handle,
        markerEnd: { type: MarkerType.ArrowClosed },
      }))
      
      if (flowNodes.length === 0) {
        flowNodes.push({
          id: 'start-1',
          type: 'agent',
          position: { x: 250, y: 50 },
          data: { label: '开始', type: 'start' },
        })
      }
      
      setNodes(flowNodes)
      setEdges(flowEdges)
    } catch (error: any) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [agentId])

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({ 
      ...params, 
      markerEnd: { type: MarkerType.ArrowClosed } 
    }, eds))
  }, [setEdges])

  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNode(node)
  }

  const onNodesDelete = () => {
    setSelectedNode(null)
  }

  const handleSave = async () => {
    if (!agent || !agentId) return
    setSaving(true)
    try {
      const flowData: FlowData = {
        nodes: nodes.map(n => ({
          id: n.id,
          type: n.type || 'agent',
          name: n.data.label,
          skill_id: n.data.skill?.id,
          position: n.position,
          config: n.data.config || {},
          connections: {},
        })),
        edges: edges.map(e => ({
          id: e.id,
          source: e.source,
          target: e.target,
          source_handle: e.sourceHandle || undefined,
          target_handle: e.targetHandle || undefined,
        })),
        viewport: { x: 0, y: 0, zoom: 1 },
      }
      
      await agentApi.update(agentId, { 
        config: { ...agent.config, flow_data: flowData } 
      })
      message.success('保存成功')
    } catch (error: any) {
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDebug = () => {
    setDebugVisible(true)
  }

  const handlePublish = async () => {
    if (!agent || !agentId) return
    try {
      await handleSave()
      await agentApi.update(agentId, { status: 'published' })
      message.success('发布成功')
      loadData()
    } catch (error: any) {
      message.error('发布失败')
    }
  }

  const handleAddNode = (skill?: Skill) => {
    const newNode: Node = {
      id: `node-${Date.now()}`,
      type: 'agent',
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: { 
        label: skill?.display_name || skill?.name || '新节点', 
        skill: skill,
        type: skill ? 'skill' : 'default',
        config: {} 
      },
    }
    setNodes((nds) => [...nds, newNode])
  }

  const handleUpdateNodeConfig = (nodeId: string, config: any) => {
    setNodes((nds) => nds.map(node => {
      if (node.id === nodeId) {
        return { ...node, data: { ...node.data, config } }
      }
      return node
    }))
    if (selectedNode?.id === nodeId) {
      setSelectedNode(prev => prev ? { ...prev, data: { ...prev.data, config } } : null)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <Layout style={{ height: 'calc(100vh - 112px)', background: '#fff' }}>
      <Sider 
        width={320} 
        style={{ 
          background: '#fff', 
          borderRight: '1px solid #f0f0f0',
          overflow: 'auto'
        }}
        theme="light"
      >
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          style={{ height: '100%' }}
          items={[
            {
              key: '1',
              label: 'Skill 组件',
              children: (
                <SkillPanel 
                  skills={skills} 
                  onDragNode={handleAddNode}
                />
              ),
            },
            {
              key: '2',
              label: '变量管理',
              children: (
                <div style={{ padding: 16 }}>
                  <div style={{ marginBottom: 16 }}>
                    <Button icon={<PlusOutlined />} block>添加变量</Button>
                  </div>
                  <div style={{ color: '#999', textAlign: 'center', marginTop: 40 }}>
                    点击添加变量
                  </div>
                </div>
              ),
            },
          ]}
        />
      </Sider>
      
      <Content style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ 
          padding: '8px 16px', 
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#fafafa'
        }}>
          <Space>
            <Button icon={<LeftOutlined />} onClick={() => navigate('/agents')}>返回</Button>
            <span style={{ fontWeight: 500 }}>{agent?.name || '未命名 Agent'}</span>
            <Tag color={agent?.status === 'published' ? 'success' : 'default'}>
              {agent?.status === 'published' ? '已发布' : '草稿'}
            </Tag>
          </Space>
          <Space>
            <Button icon={<UndoOutlined />} title="撤销" />
            <Button icon={<RedoOutlined />} title="重做" />
            <Button icon={<ZoomOutOutlined />} title="缩小" />
            <Button icon={<ZoomInOutlined />} title="放大" />
            <Button icon={<FullscreenOutlined />} title="适应画布" />
            <Button icon={<ClearOutlined />} title="清空画布" onClick={() => { setNodes([]); setEdges([]) }} />
          </Space>
          <Space>
            <Button icon={<SaveOutlined />} onClick={handleSave} loading={saving}>保存</Button>
            <Button icon={<BugOutlined />} onClick={handleDebug}>调试</Button>
            <Button type="primary" icon={<RocketOutlined />} onClick={handlePublish}>发布</Button>
          </Space>
        </div>
        
        <div style={{ flex: 1, position: 'relative' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onNodesDelete={onNodesDelete}
            nodeTypes={nodeTypes}
            fitView
            style={{ background: '#f5f5f5' }}
          >
            <Controls />
            <MiniMap nodeColor={() => '#1890ff'} />
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
          </ReactFlow>
        </div>
      </Content>
      
      <Sider 
        width={350} 
        style={{ 
          background: '#fff', 
          borderLeft: '1px solid #f0f0f0',
          overflow: 'auto'
        }}
        theme="light"
      >
        {selectedNode ? (
          <ConfigPanel 
            node={selectedNode}
            skills={skills}
            onUpdateConfig={handleUpdateNodeConfig}
            onClose={() => setSelectedNode(null)}
          />
        ) : (
          <div style={{ padding: 40, textAlign: 'center', color: '#999' }}>
            <InfoCircleOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <div>点击画布上的节点查看配置</div>
          </div>
        )}
      </Sider>

      <Modal
        title="调试 Agent"
        open={debugVisible}
        onCancel={() => setDebugVisible(false)}
        footer={null}
        width={800}
      >
        <DebugPanel agentId={agentId!} />
      </Modal>
    </Layout>
  )
}

export default AgentEditorPage
