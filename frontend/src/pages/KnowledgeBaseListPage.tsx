import React, { useState, useEffect } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Card, Tag, message, Space, Popconfirm, Tooltip } from 'antd'
import { ModalForm, ProFormText, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form'
import { PlusOutlined, EditOutlined, DeleteOutlined, DatabaseOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { knowledgeBaseApi } from '../services/knowledgeBase'
import type { KnowledgeBase } from '../types'

const typeOptions = [
  { label: '文档', value: 'document' },
  { label: 'URL链接', value: 'url' },
  { label: '文件', value: 'file' },
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'disabled' },
]

const KnowledgeBaseListPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([])
  const [loading, setLoading] = useState(false)

  const loadKnowledgeBases = async () => {
    setLoading(true)
    try {
      const response = await knowledgeBaseApi.list({ page: 1, page_size: 100 })
      setKnowledgeBases(response.items || [])
    } catch (error) {
      message.error('加载知识库失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadKnowledgeBases()
  }, [])

  const createMutation = useMutation({
    mutationFn: (data: Partial<KnowledgeBase>) => knowledgeBaseApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-bases'] })
      message.success('创建成功')
      loadKnowledgeBases()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '创建失败')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<KnowledgeBase> }) => knowledgeBaseApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-bases'] })
      message.success('更新成功')
      loadKnowledgeBases()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '更新失败')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => knowledgeBaseApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-bases'] })
      message.success('删除成功')
      loadKnowledgeBases()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '删除失败')
    },
  })

  const columns = [
    {
      title: (
        <>
          知识库名称
          <Tooltip title="知识库的名称标识">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'name',
      ellipsis: true,
    },
    {
      title: (
        <>
          类型
          <Tooltip title="知识库类型">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'type',
      render: (_: React.ReactNode, record: KnowledgeBase) => {
        const labels: Record<string, string> = {
          'document': '文档',
          'url': 'URL链接',
          'file': '文件',
        }
        return labels[record.type] || record.type
      },
    },
    {
      title: (
        <>
          描述
          <Tooltip title="知识库描述">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'description',
      ellipsis: true,
      render: (_: React.ReactNode, record: KnowledgeBase) => record.description || '-',
    },
    {
      title: (
        <>
          Token数量
          <Tooltip title="知识库内容的Token数量">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'token_count',
      render: (_: React.ReactNode, record: KnowledgeBase) => record.token_count.toLocaleString(),
    },
    {
      title: (
        <>
          状态
          <Tooltip title="知识库状态">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'status',
      render: (_: React.ReactNode, record: KnowledgeBase) => {
        const colors: Record<string, string> = {
          'active': 'green',
          'disabled': 'default',
        }
        const labels: Record<string, string> = {
          'active': '启用',
          'disabled': '禁用',
        }
        return <Tag color={colors[record.status]}>{labels[record.status]}</Tag>
      },
    },
    {
      title: (
        <>
          创建时间
          <Tooltip title="知识库创建时间">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'created_at',
      render: (_: React.ReactNode, record: KnowledgeBase) => new Date(record.created_at).toLocaleString(),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: React.ReactNode, record: KnowledgeBase) => (
        <Space>
          <ModalForm
            key="edit"
            title="编辑知识库"
            trigger={<a><EditOutlined /> 编辑</a>}
            onFinish={async (values) => {
              await updateMutation.mutateAsync({ id: record.id, data: values })
              return true
            }}
            initialValues={{
              name: record.name,
              description: record.description,
              type: record.type,
              content: record.content,
              status: record.status,
            }}
            layout="horizontal"
            colProps={{ span: 12 }}
            width={600}
          >
            <ProFormText
              name="name"
              label="知识库名称"
              rules={[{ required: true }]}
            />
            <ProFormTextArea
              name="description"
              label="描述"
              rows={3}
            />
            <ProFormSelect
              name="type"
              label="类型"
              options={typeOptions}
            />
            <ProFormTextArea
              name="content"
              label="知识库内容"
              placeholder="请输入知识库内容，支持文本格式"
              rows={6}
            />
            <ProFormSelect
              name="status"
              label="状态"
              options={statusOptions}
            />
          </ModalForm>
          <Popconfirm
            title="确定删除该知识库吗？"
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
      <Card title={<div style={{ display: 'flex', alignItems: 'center' }}><DatabaseOutlined style={{ marginRight: 8 }} />知识库管理</div>}>
        <ProTable<KnowledgeBase>
          columns={columns}
          dataSource={knowledgeBases}
          rowKey="id"
          loading={loading}
          search={{
            filterType: 'light',
          }}
          toolBarRender={() => [
            <ModalForm
              key="create"
              title="新建知识库"
              trigger={<a><PlusOutlined /> 新建知识库</a>}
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
                label="知识库名称"
                rules={[{ required: true }]}
              />
              <ProFormTextArea
                name="description"
                label="描述"
                rows={3}
              />
              <ProFormSelect
                name="type"
                label="类型"
                options={typeOptions}
                initialValue="document"
              />
              <ProFormTextArea
                name="content"
                label="知识库内容"
                placeholder="请输入知识库内容，支持文本格式"
                rows={6}
              />
            </ModalForm>,
          ]}
        />
      </Card>
    </div>
  )
}

export default KnowledgeBaseListPage
