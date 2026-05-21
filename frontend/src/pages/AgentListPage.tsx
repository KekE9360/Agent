import React, { useState } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Card, Statistic, Modal, message, Tag, Tooltip } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, PlayCircleOutlined, StopOutlined, RobotOutlined, BarChartOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { agentApi } from '../services/agent'
import { templateApi } from '../services/template'
import { knowledgeBaseApi } from '../services/knowledgeBase'
import type { Agent, AgentStatus, Template, KnowledgeBase } from '../types'
import { ProForm, ProFormText, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form'

const statusConfig: Record<AgentStatus, { color: string; text: string }> = {
  draft: { color: 'default', text: '草稿' },
  configuring: { color: 'processing', text: '配置中' },
  debugging: { color: 'warning', text: '调试中' },
  published: { color: 'success', text: '已发布' },
  stopped: { color: 'error', text: '已停用' },
}

const AgentListPage: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [agents, setAgents] = useState<Agent[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editAgent, setEditAgent] = useState<Agent | null>(null)

  const loadAgents = async () => {
    setLoading(true)
    try {
      const res = await agentApi.list({ page: 1, page_size: 100 })
      setAgents(res.items || [])
    } catch (error: any) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const loadTemplates = async () => {
    try {
      const res = await templateApi.list({ page: 1, page_size: 100, template_type: 'agent' })
      setTemplates(res.items || [])
    } catch (error: any) {
      console.log('加载模板失败')
    }
  }

  const loadKnowledgeBases = async () => {
    try {
      const res = await knowledgeBaseApi.list({ page: 1, page_size: 100 })
      setKnowledgeBases(res.items || [])
    } catch (error: any) {
      console.log('加载知识库失败')
    }
  }

  React.useEffect(() => {
    loadAgents()
    loadTemplates()
    loadKnowledgeBases()
  }, [])

  const handleCreate = () => {
    setEditAgent(null)
    setModalVisible(true)
  }

  const handleEdit = (agent: Agent) => {
    navigate(`/agent/${agent.id}`)
  }

  const handleDelete = async (id: string) => {
    try {
      await agentApi.delete(id)
      message.success('删除成功')
      loadAgents()
    } catch (error: any) {
      message.error('删除失败')
    }
  }

  const handlePublish = async (agent: Agent) => {
    try {
      await agentApi.update(agent.id, { status: 'published' })
      message.success('发布成功')
      loadAgents()
    } catch (error: any) {
      message.error('发布失败')
    }
  }

  const handleStop = async (agent: Agent) => {
    try {
      await agentApi.update(agent.id, { status: 'stopped' })
      message.success('已停用')
      loadAgents()
    } catch (error: any) {
      message.error('操作失败')
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      if (editAgent) {
        await agentApi.update(editAgent.id, values)
        message.success('更新成功')
      } else {
        let createData = { ...values }
        
        if (values.template_id) {
          const template = await templateApi.get(values.template_id)
          createData = {
            ...createData,
            prompt: template.prompt || createData.prompt,
            context: template.context || createData.context,
            model: template.model || createData.model,
            temperature: template.temperature || createData.temperature,
            max_tokens: template.max_tokens || createData.max_tokens,
          }
          delete createData.template_id
        }
        
        if (!createData.knowledge_base_id || createData.knowledge_base_id === '') {
          delete createData.knowledge_base_id
        }
        
        await agentApi.create(createData)
        message.success('创建成功')
      }
      setModalVisible(false)
      loadAgents()
    } catch (error: any) {
      message.error('操作失败')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        <Card style={{ flex: 1 }}>
          <Statistic title="Agent 总数" value={agents.length} prefix={<RobotOutlined />} />
        </Card>
        <Card style={{ flex: 1 }}>
          <Statistic title="已发布" value={agents.filter(a => a.status === 'published').length} prefix={<PlayCircleOutlined />} valueStyle={{ color: '#52c41a' }} />
        </Card>
        <Card style={{ flex: 1 }}>
          <Statistic title="调试中" value={agents.filter(a => a.status === 'debugging').length} prefix={<BarChartOutlined />} valueStyle={{ color: '#faad14' }} />
        </Card>
        <Card style={{ flex: 1 }}>
          <Statistic title="草稿" value={agents.filter(a => a.status === 'draft').length} prefix={<EditOutlined />} />
        </Card>
      </div>

      <Card>
        <ProTable<Agent>
          columns={[
            {
              title: 'Agent',
              dataIndex: 'name',
              render: (_: any, record: Agent) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <RobotOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                  <div>
                    <div style={{ fontWeight: 500 }}>{record.name}</div>
                    <div style={{ fontSize: 12, color: '#999' }}>{record.description || '暂无描述'}</div>
                  </div>
                </div>
              ),
            },
            {
              title: '状态',
              dataIndex: 'status',
              render: (_: any, record: Agent) => {
                const config = statusConfig[record.status] || statusConfig.draft
                return <Tag color={config.color}>{config.text}</Tag>
              },
            },
            {
              title: '版本',
              dataIndex: 'version',
              render: (_: any, record: Agent) => `v${record.version || 1}`,
            },
            {
              title: '更新时间',
              dataIndex: 'updated_at',
              valueType: 'dateTime',
            },
            {
              title: '操作',
              key: 'action',
              render: (_: any, record: Agent) => (
                <div>
                  <a onClick={() => handleEdit(record)}><EditOutlined /> 编辑</a>
                  {record.status === 'published' ? (
                    <a onClick={() => handleStop(record)} style={{ marginLeft: 16, color: '#ff4d4f' }}><StopOutlined /> 停用</a>
                  ) : (
                    <a onClick={() => handlePublish(record)} style={{ marginLeft: 16 }}><PlayCircleOutlined /> 发布</a>
                  )}
                  <a onClick={() => handleDelete(record.id)} style={{ marginLeft: 16, color: '#ff4d4f' }}><DeleteOutlined /></a>
                </div>
              ),
            },
          ]}
          dataSource={agents}
          rowKey="id"
          loading={loading}
          search={false}
          toolBarRender={() => [
            <a key="create" onClick={handleCreate}>
              <PlusOutlined /> 新建 Agent
            </a>,
          ]}
        />
      </Card>

      <Modal
        title={editAgent ? '编辑 Agent' : '新建 Agent'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <ProForm
          onFinish={handleSubmit}
          initialValues={editAgent || { status: 'draft' }}
        >
          <ProFormText
            name="name"
            label={
              <>
                名称
                <Tooltip title="智能体的显示名称，用于在列表和页面中识别">
                  <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                </Tooltip>
              </>
            }
            placeholder="请输入 Agent 名称"
            rules={[{ required: true, message: '请输入名称' }]}
          />
          <ProFormText
            name="description"
            label={
              <>
                描述
                <Tooltip title="智能体的简短描述，说明这个智能体的用途">
                  <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                </Tooltip>
              </>
            }
            placeholder="请输入描述"
          />
          <ProFormSelect
            name="category"
            label={
              <>
                分类
                <Tooltip title="智能体的分类标签，用于组织和筛选">
                  <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                </Tooltip>
              </>
            }
            placeholder="请选择分类"
            options={[
              { label: '智能客服', value: 'customer_service' },
              { label: '订单助手', value: 'order' },
              { label: '商品运营', value: 'product' },
              { label: '营销助手', value: 'marketing' },
            ]}
          />
          {!editAgent && (
            <ProFormSelect
              name="template_id"
              label={
                <>
                  从模板创建
                  <Tooltip title="选择一个模板，快速填充配置信息">
                    <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                  </Tooltip>
                </>
              }
              placeholder="选择模板快速创建（可选）"
              options={[
                { label: '不使用模板', value: '' },
                ...templates.map(t => ({ label: t.name, value: t.id }))
              ]}
            />
          )}
          <ProFormSelect
            name="knowledge_base_id"
            label={
              <>
                知识库
                <Tooltip title="选择一个知识库，智能体可以使用其中的知识进行回答">
                  <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                </Tooltip>
              </>
            }
            placeholder="选择知识库（可选）"
            options={[
              { label: '不使用知识库', value: '' },
              ...knowledgeBases.map(kb => ({ label: kb.name, value: kb.id }))
            ]}
          />
          <ProFormTextArea
            name="prompt"
            label={
              <>
                系统提示词
                <Tooltip title="定义智能体的行为、角色和能力。这是核心配置，直接影响智能体的响应">
                  <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                </Tooltip>
              </>
            }
            placeholder="请输入智能体的系统提示词，定义智能体的行为和角色"
            rows={4}
          />
          <ProFormTextArea
            name="context"
            label={
              <>
                上下文信息
                <Tooltip title="提供背景知识、参考资料等，帮助智能体更好地理解任务">
                  <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                </Tooltip>
              </>
            }
            placeholder="请输入上下文信息，可以包含背景知识、参考资料等"
            rows={3}
          />
          <ProFormSelect
            name="model"
            label={
              <>
                AI模型
                <Tooltip title="选择智能体使用的大语言模型">
                  <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                </Tooltip>
              </>
            }
            placeholder="请选择AI模型"
            options={[
              { label: 'GPT-4o', value: 'gpt-4o' },
              { label: 'GPT-4o-mini', value: 'gpt-4o-mini' },
              { label: 'GPT-4 Turbo', value: 'gpt-4-turbo' },
              { label: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
              { label: 'Claude 3 Opus', value: 'claude-3-opus' },
              { label: 'Claude 3 Sonnet', value: 'claude-3-sonnet' },
            ]}
          />
          <ProFormText
            name="temperature"
            label={
              <>
                Temperature
                <Tooltip title="控制输出的随机性：0.0-1.0 更确定，1.0-2.0 更有创意">
                  <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                </Tooltip>
              </>
            }
            placeholder="0.0-2.0"
            fieldProps={{ type: 'number', step: 0.1, min: 0, max: 2 }}
          />
          <ProFormText
            name="max_tokens"
            label={
              <>
                最大Token数
                <Tooltip title="限制智能体单次响应的最大长度（token数量）">
                  <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                </Tooltip>
              </>
            }
            placeholder="请输入最大Token数"
            fieldProps={{ type: 'number', min: 1, max: 128000 }}
          />
          {!editAgent && (
            <ProFormSelect
              name="status"
              label={
                <>
                  状态
                  <Tooltip title="智能体的初始状态，草稿状态可以继续编辑">
                    <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                  </Tooltip>
                </>
              }
              options={[
                { label: '草稿', value: 'draft' },
                { label: '配置中', value: 'configuring' },
              ]}
            />
          )}
        </ProForm>
      </Modal>
    </div>
  )
}

export default AgentListPage
