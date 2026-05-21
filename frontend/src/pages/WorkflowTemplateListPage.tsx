import React, { useState } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Card, Tag, message, Space, Popconfirm } from 'antd'
import { ModalForm, ProFormText, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form'
import { PlusOutlined, EditOutlined, DeleteOutlined, StopOutlined, PlayCircleOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { templateApi } from '../services/template'
import type { Template, TemplateType } from '../types'

const WorkflowTemplateListPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(false)
  const templateType: TemplateType = 'workflow'

  const loadTemplates = async () => {
    setLoading(true)
    try {
      const res = await templateApi.list({ page: 1, page_size: 100, template_type: templateType })
      setTemplates(res.items || [])
    } catch (error: any) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadTemplates()
  }, [])

  const createMutation = useMutation({
    mutationFn: (data: Partial<Template>) => templateApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      message.success('创建成功')
      loadTemplates()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '创建失败')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Template> }) => templateApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      message.success('更新成功')
      loadTemplates()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '更新失败')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => templateApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      message.success('删除成功')
      loadTemplates()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '删除失败')
    },
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => templateApi.toggle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      message.success('状态更新成功')
      loadTemplates()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '操作失败')
    },
  })

  const statusOptions = [
    { label: '启用', value: 'enabled' },
    { label: '禁用', value: 'disabled' },
  ]

  const columns = [
    {
      title: '模版名称',
      dataIndex: 'name',
    },
    {
      title: '模版说明',
      dataIndex: 'description',
      ellipsis: true,
      render: (_: React.ReactNode, record: Template) => record.description || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (_: React.ReactNode, record: Template) => (
        <Tag color={record.status === 'enabled' ? 'success' : 'default'}>
          {record.status === 'enabled' ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      render: (_: React.ReactNode, record: Template) => new Date(record.created_at).toLocaleString(),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: React.ReactNode, record: Template) => (
        <Space>
          <ModalForm
            key="edit"
            title="编辑模版"
            trigger={
              <a>
                <EditOutlined /> 编辑
              </a>
            }
            onFinish={async (values) => {
              await updateMutation.mutateAsync({ id: record.id, data: values })
              return true
            }}
            initialValues={{
              name: record.name,
              description: record.description,
              flow_data: record.flow_data,
              status: record.status,
            }}
            layout="horizontal"
            colProps={{ span: 12 }}
            width={600}
          >
            <ProFormText
              name="name"
              label="模版名称"
              placeholder="请输入模版名称"
              rules={[{ required: true, message: '请输入模版名称' }]}
            />
            <ProFormTextArea
              name="description"
              label="模版说明"
              placeholder="请输入模版说明"
              rows={2}
            />
            <ProFormTextArea
              name="flow_data"
              label="工作流配置"
              placeholder='请输入JSON格式的工作流配置，包含nodes和edges'
              rows={10}
              fieldProps={{
                style: { fontFamily: 'monospace' }
              }}
            />
            <ProFormSelect
              name="status"
              label="状态"
              options={statusOptions}
            />
          </ModalForm>
          <a onClick={() => toggleMutation.mutate(record.id)}>
            {record.status === 'enabled' ? (
              <>
                <StopOutlined /> 禁用
              </>
            ) : (
              <>
                <PlayCircleOutlined /> 启用
              </>
            )}
          </a>
          <Popconfirm
            title="确定删除此模版吗？"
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
      <Card title="工作流模版">
        <ProTable<Template>
          columns={columns}
          dataSource={templates}
          rowKey="id"
          loading={loading}
          search={{
            filterType: 'light',
          }}
          toolBarRender={() => [
            <ModalForm
              key="create"
              title="新建工作流模版"
              trigger={
                <a>
                  <PlusOutlined /> 新建
                </a>
              }
              onFinish={async (values) => {
                await createMutation.mutateAsync({
                  ...values,
                  template_type: templateType,
                })
                return true
              }}
              layout="horizontal"
              colProps={{ span: 12 }}
              width={600}
            >
              <ProFormText
                name="name"
                label="模版名称"
                placeholder="请输入模版名称"
                rules={[{ required: true, message: '请输入模版名称' }]}
              />
              <ProFormText
                name="template_key"
                label="模版标识"
                placeholder="以 _ 开头"
                rules={[
                  { required: true, message: '请输入模版标识' },
                  { pattern: /^_[a-zA-Z0-9_]{2,29}$/, message: '以 _ 开头，3-30个字符' },
                ]}
              />
              <ProFormTextArea
                name="description"
                label="模版说明"
                placeholder="请输入模版说明"
                rows={2}
              />
              <ProFormTextArea
                name="flow_data"
                label="工作流配置"
                placeholder='请输入JSON格式的工作流配置，包含nodes和edges'
                rows={10}
                fieldProps={{
                  style: { fontFamily: 'monospace' }
                }}
              />
            </ModalForm>,
          ]}
        />
      </Card>
    </div>
  )
}

export default WorkflowTemplateListPage
