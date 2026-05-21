import React, { useState, useEffect } from 'react'
import { ProTable, type ProColumns } from '@ant-design/pro-components'
import { Card, Tag, message, Space, Popconfirm, Tooltip } from 'antd'
import { ModalForm, ProFormText, ProFormSelect } from '@ant-design/pro-form'
import { PlusOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiKeyApi } from '../services/apiKey'
import type { ApiKey, ApiKeyProvider } from '../types'

const providerOptions = [
  { label: 'OpenAI', value: 'openai' },
  { label: 'Anthropic', value: 'anthropic' },
  { label: 'Custom', value: 'custom' },
]

const modelOptions = [
  { label: 'GPT-4o', value: 'gpt-4o' },
  { label: 'GPT-4o mini', value: 'gpt-4o-mini' },
  { label: 'GPT-4 Turbo', value: 'gpt-4-turbo' },
  { label: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
  { label: 'Claude 3 Opus', value: 'claude-3-opus' },
  { label: 'Claude 3 Sonnet', value: 'claude-3-sonnet' },
  { label: 'Claude 3 Haiku', value: 'claude-3-haiku' },
]

const ApiKeyListPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(false)

  const loadApiKeys = async () => {
    setLoading(true)
    try {
      const response = await apiKeyApi.list({ page: 1, page_size: 100 })
      setApiKeys(response.items || [])
    } catch (error) {
      message.error('加载API Key失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApiKeys()
  }, [])

  const createMutation = useMutation({
    mutationFn: (data: Partial<ApiKey>) => apiKeyApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-keys'] })
      message.success('创建成功')
      loadApiKeys()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '创建失败')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ApiKey> }) => apiKeyApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-keys'] })
      message.success('更新成功')
      loadApiKeys()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '更新失败')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiKeyApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-keys'] })
      message.success('删除成功')
      loadApiKeys()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '删除失败')
    },
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => apiKeyApi.toggle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-keys'] })
      message.success('状态更新成功')
      loadApiKeys()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '操作失败')
    },
  })

  const columns: ProColumns<ApiKey, 'text'>[] = [
    {
      title: (
        <>
          名称
          <Tooltip title="API Key的显示名称，用于识别">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'name',
    },
    {
      title: (
        <>
          服务商
          <Tooltip title="API Key的服务商">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'provider',
      render: (_: React.ReactNode, record: ApiKey) => {
        const labels: Record<ApiKeyProvider, string> = {
          openai: 'OpenAI',
          anthropic: 'Anthropic',
          custom: '自定义',
        }
        const colors: Record<ApiKeyProvider, string> = {
          openai: 'blue',
          anthropic: 'purple',
          custom: 'default',
        }
        return <Tag color={colors[record.provider]}>{labels[record.provider]}</Tag>
      },
    },
    {
      title: (
        <>
          状态
          <Tooltip title="API Key的启用状态">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'enabled',
      render: (_: React.ReactNode, record: ApiKey) => (
        <Tag color={record.enabled ? 'success' : 'default'}>
          {record.enabled ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: (
        <>
          请求次数
          <Tooltip title="使用该API Key的总请求次数">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'usage_requests',
      render: (_: React.ReactNode, record: ApiKey) => record.usage_requests.toLocaleString(),
    },
    {
      title: (
        <>
          Token用量
          <Tooltip title="使用该API Key的总Token消耗量">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'usage_tokens',
      render: (_: React.ReactNode, record: ApiKey) => record.usage_tokens.toLocaleString(),
    },
    {
      title: (
        <>
          最新使用
          <Tooltip title="该API Key最后一次使用的时间">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'last_used_at',
      valueType: 'dateTime',
      render: (_: React.ReactNode, record: ApiKey) => record.last_used_at || '从未使用',
    },
    {
      title: (
        <>
          创建时间
          <Tooltip title="该API Key的创建时间">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'created_at',
      valueType: 'dateTime',
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: React.ReactNode, record: ApiKey) => (
        <Space>
          <ModalForm
            key="edit"
            title="编辑API Key"
            trigger={<a><EditOutlined /> 编辑</a>}
            onFinish={async (values) => {
              await updateMutation.mutateAsync({ id: record.id, data: values })
              return true
            }}
            initialValues={{
              name: record.name,
              api_key: record.api_key,
              base_url: record.base_url,
              models: record.models,
              enabled: record.enabled,
            }}
            layout="horizontal"
            colProps={{ span: 12 }}
            width={600}
          >
            <ProFormText
              name="name"
              label={
                <>
                  名称
                  <Tooltip title="API Key的显示名称，用于识别">
                    <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                  </Tooltip>
                </>
              }
              placeholder="请输入API Key名称"
              rules={[{ required: true, message: '请输入API Key名称' }]}
            />
            <ProFormText.Password
              name="api_key"
              label={
                <>
                  API Key
                  <Tooltip title="服务商提供的API Key">
                    <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                  </Tooltip>
                </>
              }
              placeholder="请输入API Key"
            />
            <ProFormText
              name="base_url"
              label={
                <>
                  Base URL
                  <Tooltip title="自定义API的Base URL（可选）">
                    <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                  </Tooltip>
                </>
              }
              placeholder="请输入Base URL"
            />
            <ProFormSelect
              name="models"
              label={
                <>
                  支持模型
                  <Tooltip title="该API Key支持的模型列表">
                    <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                  </Tooltip>
                </>
              }
              placeholder="请选择支持的模型"
              fieldProps={{
                mode: 'multiple',
              }}
              options={modelOptions}
            />
            <ProFormSelect
              name="enabled"
              label={
                <>
                  状态
                  <Tooltip title="API Key的启用状态">
                    <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                  </Tooltip>
                </>
              }
              options={[
                { label: '启用', value: true },
                { label: '禁用', value: false },
              ]}
            />
          </ModalForm>
          <a onClick={() => toggleMutation.mutate(record.id)}>
            {record.enabled ? (
              <>
                <CloseCircleOutlined /> 禁用
              </>
            ) : (
              <>
                <CheckCircleOutlined /> 启用
              </>
            )}
          </a>
          <Popconfirm
            title="确定删除该API Key吗？"
            description="删除后将无法恢复，关联的智能体将无法使用该API Key"
            onConfirm={() => deleteMutation.mutate(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <a style={{ color: '#ff4d4f' }}>
              <DeleteOutlined /> 删除
            </a>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card title="API Key 管理">
        <ProTable<ApiKey>
          columns={columns}
          dataSource={apiKeys}
          rowKey="id"
          loading={loading}
          search={{
            filterType: 'light',
          }}
          toolBarRender={() => [
            <ModalForm
              key="create"
              title="新建API Key"
              trigger={<a><PlusOutlined /> 新建</a>}
              onFinish={async (values) => {
                await createMutation.mutateAsync(values)
                return true
              }}
              layout="horizontal"
              colProps={{ span: 12 }}
              width={600}
            >
              <ProFormText
                name="name"
                label={
                  <>
                    名称
                    <Tooltip title="API Key的显示名称，用于识别">
                      <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                    </Tooltip>
                  </>
                }
                placeholder="请输入API Key名称"
                rules={[{ required: true, message: '请输入API Key名称' }]}
              />
              <ProFormSelect
                name="provider"
                label={
                  <>
                    服务商
                    <Tooltip title="API Key的服务商">
                      <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                    </Tooltip>
                  </>
                }
                placeholder="请选择服务商"
                initialValue="openai"
                options={providerOptions}
                rules={[{ required: true, message: '请选择服务商' }]}
              />
              <ProFormText.Password
                name="api_key"
                label={
                  <>
                    API Key
                    <Tooltip title="服务商提供的API Key">
                      <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                    </Tooltip>
                  </>
                }
                placeholder="请输入API Key"
                rules={[{ required: true, message: '请输入API Key' }]}
              />
              <ProFormText
                name="base_url"
                label={
                  <>
                    Base URL
                    <Tooltip title="自定义API的Base URL（可选）">
                      <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                    </Tooltip>
                  </>
                }
                placeholder="请输入Base URL"
              />
              <ProFormSelect
                name="models"
                label={
                  <>
                    支持模型
                    <Tooltip title="该API Key支持的模型列表">
                      <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
                    </Tooltip>
                  </>
                }
                placeholder="请选择支持的模型"
                fieldProps={{
                  mode: 'multiple',
                }}
                options={modelOptions}
              />
            </ModalForm>,
          ]}
        />
      </Card>
    </div>
  )
}

export default ApiKeyListPage
