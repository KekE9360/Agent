import React, { useState } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Card, Tag, message } from 'antd'
import { ModalForm, ProFormText, ProFormSelect } from '@ant-design/pro-form'
import { PlusOutlined, EditOutlined, DeleteOutlined, AppstoreOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { skillApi } from '../services/skill'
import type { Skill } from '../types'

const categoryOptions = [
  { label: '客服类', value: 'customer_service' },
  { label: '订单类', value: 'order' },
  { label: '商品类', value: 'product' },
  { label: '营销类', value: 'marketing' },
  { label: '数据类', value: 'data' },
  { label: '系统类', value: 'system' },
]

const SkillListPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(false)

  const loadSkills = async () => {
    setLoading(true)
    try {
      const res = await skillApi.list({ page: 1, page_size: 100 })
      setSkills(res.items || [])
    } catch (error: any) {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadSkills()
  }, [])

  const createMutation = useMutation({
    mutationFn: (data: Partial<Skill>) => skillApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['skills'] })
      message.success('创建成功')
      loadSkills()
    },
    onError: () => message.error('创建失败'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => skillApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['skills'] })
      message.success('删除成功')
      loadSkills()
    },
    onError: () => message.error('删除失败'),
  })

  return (
    <div>
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <AppstoreOutlined style={{ marginRight: 8 }} />
            Skill组件库
          </div>
        }
      >
        <ProTable<Skill>
          columns={[
            {
              title: '名称',
              dataIndex: 'display_name',
              render: (_: any, record: Skill) => record.display_name || record.name,
            },
            {
              title: '标识',
              dataIndex: 'name',
            },
            {
              title: '描述',
              dataIndex: 'description',
              ellipsis: true,
            },
            {
              title: '分类',
              dataIndex: 'category',
              valueType: 'select',
              valueEnum: {
                customer_service: { text: '客服类', color: 'blue' },
                order: { text: '订单类', color: 'green' },
                product: { text: '商品类', color: 'orange' },
                marketing: { text: '营销类', color: 'red' },
                data: { text: '数据类', color: 'purple' },
                system: { text: '系统类', color: 'default' },
              },
            },
            {
              title: '类型',
              dataIndex: 'type',
              render: (_: any, record: Skill) => (record.type === 'builtin' ? '内置' : '自定义'),
            },
            {
              title: '状态',
              dataIndex: 'is_active',
              render: (_: any, record: Skill) => (
                <Tag color={record.is_active ? 'success' : 'default'}>
                  {record.is_active ? '启用' : '禁用'}
                </Tag>
              ),
            },
            {
              title: '操作',
              key: 'actions',
              render: (_: any, record: Skill) => [
                <a key="edit">
                  <EditOutlined /> 编辑
                </a>,
                record.type !== 'builtin' && (
                  <a key="delete" onClick={() => deleteMutation.mutate(record.id)} style={{ marginLeft: 16, color: '#ff4d4f' }}>
                    <DeleteOutlined /> 删除
                  </a>
                ),
              ],
            },
          ]}
          dataSource={skills}
          rowKey="id"
          loading={loading}
          search={false}
          toolBarRender={() => [
            <ModalForm
              key="create"
              title="新建Skill"
              trigger={
                <a>
                  <PlusOutlined /> 新建Skill
                </a>
              }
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
                label="标识"
                placeholder="如: order_query"
                rules={[{ required: true, message: '请输入标识' }]}
              />
              <ProFormText
                name="display_name"
                label="显示名称"
                placeholder="如: 订单查询"
              />
              <ProFormText
                name="description"
                label="描述"
                placeholder="请输入描述"
              />
              <ProFormSelect
                name="category"
                label="分类"
                placeholder="请选择分类"
                options={categoryOptions}
                rules={[{ required: true, message: '请选择分类' }]}
              />
            </ModalForm>,
          ]}
        />
      </Card>
    </div>
  )
}

export default SkillListPage
