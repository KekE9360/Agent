import React, { useState, useEffect } from 'react'
import { ProTable, ProColumns } from '@ant-design/pro-components'
import { Card, Space, Button, Tag, Select, Input, Popconfirm, App, Modal, Form } from 'antd'
import { EditOutlined, DeleteOutlined, PlayCircleOutlined } from '@ant-design/icons'
import type { DigitalVoice } from '../services/digital'
import { digitalApi } from '../services/digital'

const { Search } = Input

const voiceTypeOptions = [
  { label: '全部类型', value: '' },
  { label: '男声', value: 'male' },
  { label: '女声', value: 'female' },
  { label: '童声', value: 'child' },
  { label: '方言', value: 'dialect' },
  { label: '商务音', value: 'business' },
]

const statusOptions = [
  { label: '全部状态', value: '' },
  { label: '启用', value: 'enabled' },
  { label: '禁用', value: 'disabled' },
]

const DigitalVoiceListPage: React.FC = () => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [voices, setVoices] = useState<DigitalVoice[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [editingVoice, setEditingVoice] = useState<DigitalVoice | null>(null)
  const [form] = Form.useForm()

  const loadVoices = async () => {
    setLoading(true)
    try {
      const response = await digitalApi.listVoices({
        page: current,
        page_size: pageSize,
        search: search || undefined,
        type: type || undefined,
        status: status || undefined,
      })
      setVoices(response.data.items)
      setTotal(response.data.total)
    } catch (error: any) {
      message.error(error.response?.data?.detail || '加载音色失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadVoices()
  }, [current, pageSize, search, type, status])

  const handleEdit = (record: DigitalVoice) => {
    setEditingVoice(record)
    form.setFieldsValue({
      name: record.name,
      type: record.type,
      status: record.status,
    })
    setEditModalVisible(true)
  }

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingVoice) {
        await digitalApi.updateVoice(editingVoice.id, values)
        message.success('更新成功')
        setEditModalVisible(false)
        loadVoices()
      }
    } catch (error: any) {
      message.error(error.response?.data?.detail || '更新失败')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await digitalApi.deleteVoice(id)
      message.success('删除成功')
      loadVoices()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '删除失败')
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await digitalApi.updateVoice(id, { status: newStatus })
      message.success('状态更新成功')
      loadVoices()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '状态更新失败')
    }
  }

  const getTypeTag = (type: string) => {
    const colorMap: Record<string, string> = {
      male: 'blue',
      female: 'pink',
      child: 'purple',
      dialect: 'orange',
      business: 'cyan',
    }
    const nameMap: Record<string, string> = {
      male: '男声',
      female: '女声',
      child: '童声',
      dialect: '方言',
      business: '商务音',
    }
    return <Tag color={colorMap[type]}>{nameMap[type] || type}</Tag>
  }

  const getStatusTag = (status: string) => {
    const colorMap: Record<string, string> = {
      enabled: 'green',
      disabled: 'red',
    }
    const nameMap: Record<string, string> = {
      enabled: '启用',
      disabled: '禁用',
    }
    return <Tag color={colorMap[status]}>{nameMap[status] || status}</Tag>
  }

  const columns: ProColumns<DigitalVoice>[] = [
    {
      title: '音色ID',
      dataIndex: 'id',
      key: 'id',
      width: 220,
      ellipsis: true,
    },
    {
      title: '音色名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '音色类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (_, record) => getTypeTag(record.type),
    },
    {
      title: '音色状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (_, record) => getStatusTag(record.status),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (_: any, record: DigitalVoice) => new Date(record.created_at).toLocaleString(),
    },
    {
      title: '更新时间',
      dataIndex: 'updated_at',
      key: 'updated_at',
      width: 180,
      render: (_: any, record: DigitalVoice) => new Date(record.updated_at).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<PlayCircleOutlined />}>
            预览
          </Button>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button
            type="link"
            onClick={() => handleStatusChange(record.id, record.status === 'enabled' ? 'disabled' : 'enabled')}
          >
            {record.status === 'enabled' ? '禁用' : '启用'}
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
        <ProTable<DigitalVoice>
          columns={columns}
          dataSource={voices}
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
              key="type"
              placeholder="音色类型"
              style={{ width: 120 }}
              allowClear
              value={type}
              onChange={setType}
              options={voiceTypeOptions}
            />,
            <Select
              key="status"
              placeholder="音色状态"
              style={{ width: 120 }}
              allowClear
              value={status}
              onChange={setStatus}
              options={statusOptions}
            />,
            <Search
              key="search"
              placeholder="搜索音色ID、音色名称"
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
        title="编辑音色"
        open={editModalVisible}
        onOk={handleEditSubmit}
        onCancel={() => setEditModalVisible(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="音色名称"
            rules={[{ required: true, message: '请输入音色名称' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="type" label="音色类型">
            <Select
              options={[
                { label: '男声', value: 'male' },
                { label: '女声', value: 'female' },
                { label: '童声', value: 'child' },
                { label: '方言', value: 'dialect' },
                { label: '商务音', value: 'business' },
              ]}
            />
          </Form.Item>
          <Form.Item name="status" label="音色状态">
            <Select
              options={[
                { label: '启用', value: 'enabled' },
                { label: '禁用', value: 'disabled' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default DigitalVoiceListPage
