import React, { useState, useEffect } from 'react'
import { ProTable, ProColumns } from '@ant-design/pro-components'
import { Card, Space, Button, Tag, Select, Input, Popconfirm, App, Modal, Form } from 'antd'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { DigitalUser } from '../services/digital'
import { digitalApi } from '../services/digital'

const { Search } = Input

const statusOptions = [
  { label: '全部', value: '' },
  { label: '正常', value: 'normal' },
  { label: '禁用', value: 'disabled' },
  { label: '冻结', value: 'frozen' },
]

const DigitalUserListPage: React.FC = () => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [users, setUsers] = useState<DigitalUser[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState<DigitalUser | null>(null)
  const [form] = Form.useForm()

  const loadUsers = async () => {
    setLoading(true)
    try {
      const response = await digitalApi.listUsers({
        page: current,
        page_size: pageSize,
        search: search || undefined,
        status: status || undefined,
      })
      setUsers(response.data.items)
      setTotal(response.data.total)
    } catch (error: any) {
      message.error(error.response?.data?.detail || '加载用户失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [current, pageSize, search, status])

  const handleEdit = (record: DigitalUser) => {
    setEditingUser(record)
    form.setFieldsValue({
      username: record.username,
      phone: record.phone,
      status: record.status,
    })
    setEditModalVisible(true)
  }

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingUser) {
        await digitalApi.updateUser(editingUser.id, values)
        message.success('更新成功')
        setEditModalVisible(false)
        loadUsers()
      }
    } catch (error: any) {
      message.error(error.response?.data?.detail || '更新失败')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await digitalApi.deleteUser(id)
      message.success('删除成功')
      loadUsers()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '删除失败')
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await digitalApi.updateUser(id, { status: newStatus })
      message.success('状态更新成功')
      loadUsers()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '状态更新失败')
    }
  }

  const getStatusTag = (status: string) => {
    const colorMap: Record<string, string> = {
      normal: 'green',
      disabled: 'red',
      frozen: 'orange',
    }
    const nameMap: Record<string, string> = {
      normal: '正常',
      disabled: '禁用',
      frozen: '冻结',
    }
    return <Tag color={colorMap[status]}>{nameMap[status] || status}</Tag>
  }

  const columns: ProColumns<DigitalUser>[] = [
    {
      title: '用户ID',
      dataIndex: 'id',
      key: 'id',
      width: 220,
      ellipsis: true,
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      width: 120,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
    },
    {
      title: '账号状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (_, record) => getStatusTag(record.status),
    },
    {
      title: '关联数字人数量',
      dataIndex: 'digital_count',
      key: 'digital_count',
      width: 130,
      render: (_: any, record: DigitalUser) => record.digital_count || 0,
    },
    {
      title: '关联音色数量',
      dataIndex: 'voice_count',
      key: 'voice_count',
      width: 130,
      render: (_: any, record: DigitalUser) => record.voice_count || 0,
    },
    {
      title: '注册时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (_: any, record: DigitalUser) => new Date(record.created_at).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button
            type="link"
            onClick={() => handleStatusChange(record.id, record.status === 'normal' ? 'disabled' : 'normal')}
          >
            {record.status === 'normal' ? '禁用' : '启用'}
          </Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <ProTable<DigitalUser>
          columns={columns}
          dataSource={users}
          loading={loading}
          rowKey="id"
          pagination={{
            current,
            pageSize,
            total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (page, size) => {
              setCurrent(page)
              setPageSize(size)
            },
          }}
          toolBarRender={() => [
            <Select
              key="status"
              placeholder="账号状态"
              style={{ width: 120 }}
              allowClear
              value={status}
              onChange={setStatus}
              options={statusOptions}
            />,
            <Search
              key="search"
              placeholder="搜索用户ID、用户名、手机号"
              allowClear
              onSearch={(value) => {
                setSearch(value)
                setCurrent(1)
              }}
              style={{ width: 250 }}
            />,
          ]}
        />
      </Card>

      <Modal
        title="编辑用户"
        open={editModalVisible}
        onOk={handleEditSubmit}
        onCancel={() => setEditModalVisible(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input />
          </Form.Item>
          <Form.Item name="status" label="账号状态">
            <Select
              options={[
                { label: '正常', value: 'normal' },
                { label: '禁用', value: 'disabled' },
                { label: '冻结', value: 'frozen' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default DigitalUserListPage
