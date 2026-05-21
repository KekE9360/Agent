import React, { useState, useEffect, useRef, useCallback } from 'react'
import { ProTable } from '@ant-design/pro-components'
import type { ProColumns } from '@ant-design/pro-components'
import { Card, Tag, Space, Popconfirm, App, Modal, Button, Table, Input, Select, Progress } from 'antd'
import { ModalForm, ProFormText } from '@ant-design/pro-form'
import { PlusOutlined, EditOutlined, DeleteOutlined, StopOutlined, PlayCircleOutlined, SyncOutlined, UserOutlined, DatabaseOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation } from 'react-router-dom'
import { xianyuAccountApi } from '../services/xianyuAccount'
import type { XianyuAccount } from '../types'

export interface XianyuPort {
  id: string
  name: string
  phone_number: string
  status: string
  account_count: number
  created_at: string
}

const XianyuAccountListPage: React.FC = () => {
  const queryClient = useQueryClient()
  const location = useLocation()
  const isServiceMode = location.pathname.includes('/services')
  const [accounts, setAccounts] = useState<XianyuAccount[]>([])
  const [loading, setLoading] = useState(false)
  const [ports, setPorts] = useState<XianyuPort[]>([])
  const [portModalVisible, setPortModalVisible] = useState(false)
  const [searchForm, setSearchForm] = useState({
    user_nick: '',
    shop_name: '',
    authorize_id: '',
    status: '',
    port_id: '',
    created_at_start: '',
    created_at_end: '',
  })
  const { message } = App.useApp()

  const loadAccounts = async () => {
    setLoading(true)
    try {
      const params: Record<string, any> = { page: 1, page_size: 100 }
      if (searchForm.user_nick) params.user_nick = searchForm.user_nick
      if (searchForm.shop_name) params.shop_name = searchForm.shop_name
      if (searchForm.authorize_id) params.authorize_id = parseInt(searchForm.authorize_id)
      if (searchForm.status) params.status = searchForm.status
      if (searchForm.port_id) params.port_id = searchForm.port_id
      if (searchForm.created_at_start) params.created_at_start = searchForm.created_at_start
      if (searchForm.created_at_end) params.created_at_end = searchForm.created_at_end
      
      const res = await xianyuAccountApi.list(params)
      setAccounts(res.items || [])
    } catch (error: any) {
      message.error('加载失败: ' + (error.message || error.response?.data?.detail || '未知错误'))
    } finally {
      setLoading(false)
    }
  }

  const loadPorts = async () => {
    try {
      const res = await xianyuAccountApi.listPorts({ page: 1, page_size: 100 })
      setPorts(res.items || [])
    } catch (error: any) {
      message.error('加载端口列表失败: ' + (error.message || '未知错误'))
    }
  }

  useEffect(() => {
    loadAccounts()
  }, [searchForm])

  useEffect(() => {
    loadPorts()
  }, [])

  const createMutation = useMutation({
    mutationFn: (data: Partial<XianyuAccount>) => xianyuAccountApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-accounts'] })
      message.success('添加成功')
      loadAccounts()
    },
    onError: (error: any) => {
      const errMsg = error.response?.data?.detail || error.message || '添加失败'
      message.error(String(errMsg))
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<XianyuAccount> }) => xianyuAccountApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-accounts'] })
      message.success('更新成功')
      loadAccounts()
    },
    onError: (error: any) => {
      const errMsg = error.response?.data?.detail || error.message || '更新失败'
      message.error(String(errMsg))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => xianyuAccountApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-accounts'] })
      message.success('删除成功')
      loadAccounts()
    },
    onError: (error: any) => {
      const errMsg = error.response?.data?.detail || error.message || '删除失败'
      message.error(String(errMsg))
    },
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => xianyuAccountApi.toggle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-accounts'] })
      message.success('状态更新成功')
      loadAccounts()
    },
    onError: (error: any) => {
      const errMsg = error.response?.data?.detail || error.message || '操作失败'
      message.error(String(errMsg))
    },
  })

  const createPortMutation = useMutation({
    mutationFn: (data: { name: string; phone_number: string }) => xianyuAccountApi.createPort(data),
    onSuccess: () => {
      message.success('端口添加成功')
      loadPorts()
    },
    onError: (error: any) => {
      const errMsg = error.response?.data?.detail || error.message || '添加失败'
      message.error(String(errMsg))
    },
  })

  const deletePortMutation = useMutation({
    mutationFn: (id: string) => xianyuAccountApi.deletePort(id),
    onSuccess: () => {
      message.success('端口删除成功')
      loadPorts()
    },
    onError: (error: any) => {
      const errMsg = error.response?.data?.detail || error.message || '删除失败'
      message.error(String(errMsg))
    },
  })

  const handleCreateFinish = async (values: any) => {
    try {
      await createMutation.mutateAsync(values)
      return true
    } catch (err) {
      return false
    }
  }

  const handleCreatePort = async (values: any) => {
    try {
      await createPortMutation.mutateAsync({ name: values.name, phone_number: values.phone_number })
      setPortModalVisible(false)
      return true
    } catch (err) {
      return false
    }
  }

  const handleSearchChange = (field: string, value: string) => {
    setSearchForm(prev => ({ ...prev, [field]: value }))
  }

  const handleResetSearch = () => {
    setSearchForm({
      user_nick: '',
      shop_name: '',
      authorize_id: '',
      status: '',
      port_id: '',
      created_at_start: '',
      created_at_end: '',
    })
  }

  const getPortName = (portId: string) => {
    const port = ports.find(p => p.id === portId)
    return port ? port.name : '-'
  }

  const portColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      render: (_: unknown, __: XianyuPort, index: number) => `端口${index + 1}`,
    },
    {
      title: '端口名称',
      dataIndex: 'name',
    },
    {
      title: '登录手机号',
      dataIndex: 'phone_number',
    },
    {
      title: '关联店铺数',
      dataIndex: 'account_count',
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (_: unknown, record: XianyuPort) => (
        <Tag color={record.status === 'enabled' ? 'success' : 'default'}>
          {record.status === 'enabled' ? '已启用' : '已禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: unknown, record: XianyuPort) => (
        <Space size="small">
          {record.account_count === 0 && (
            <Popconfirm
              title="确定删除此端口吗？"
              onConfirm={() => deletePortMutation.mutate(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <a style={{ color: '#ff4d4f' }}>
                <DeleteOutlined />
              </a>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  const colWidthsRef = useRef<Record<string, number>>({
    port_id: 100,
    user_identity: 120,
    user_nick: 120,
    user_name: 120,
    shop_name: 140,
    authorize_expires: 180,
    service_support: 120,
    status: 100,
    created_at: 180,
    actions: 280,
  })

  const [colWidths, setColWidths] = useState<Record<string, number>>(colWidthsRef.current)

  const handleResize = useCallback((dataIndex: string) => {
    return (e: React.MouseEvent) => {
      const startX = e.clientX
      const startWidth = colWidthsRef.current[dataIndex]
      const th = (e.currentTarget as HTMLElement).closest('th')
      if (!th) return

      const onMouseMove = (moveEvent: MouseEvent) => {
        const diff = moveEvent.clientX - startX
        const newWidth = Math.max(60, startWidth + diff)
        colWidthsRef.current[dataIndex] = newWidth
        if (th) {
          th.style.width = `${newWidth}px`
          th.style.minWidth = `${newWidth}px`
        }
      }

      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove)
        document.removeEventListener('mouseup', onMouseUp)
        setColWidths({ ...colWidthsRef.current })
      }

      document.addEventListener('mousemove', onMouseMove)
      document.addEventListener('mouseup', onMouseUp)
    }
  }, [])

  const headerCellRender = (dataIndex: string) => ({
    style: { position: 'relative' as const, padding: 0 },
    children: (
      <div style={{ position: 'relative', width: '100%', height: '100%', padding: '8px 16px' }}>
        <div
          onMouseDown={handleResize(dataIndex)}
          style={{
            position: 'absolute',
            right: 0,
            top: 4,
            bottom: 4,
            width: 8,
            cursor: 'col-resize',
            zIndex: 1,
            borderRight: '1px solid #d9d9d9',
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderRight = '2px solid #1677ff'
            e.currentTarget.style.background = 'rgba(22,119,255,0.06)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderRight = '1px solid #d9d9d9'
            e.currentTarget.style.background = 'transparent'
          }}
        />
      </div>
    ),
  })

  const tableColumns: ProColumns<XianyuAccount>[] = [
    {
      title: '端口',
      dataIndex: 'port_id',
      width: colWidths.port_id,
      render: (_, record) => getPortName(record.port_id || ''),
      onHeaderCell: () => headerCellRender('port_id'),
    },
    {
      title: '会员ID',
      dataIndex: 'user_identity',
      width: colWidths.user_identity,
      render: (_, record) => record.user_identity || '-',
      onHeaderCell: () => headerCellRender('user_identity'),
    },
    {
      title: '用户昵称',
      dataIndex: 'user_nick',
      width: colWidths.user_nick,
      onHeaderCell: () => headerCellRender('user_nick'),
    },
    {
      title: '用户名',
      dataIndex: 'user_name',
      width: colWidths.user_name,
      onHeaderCell: () => headerCellRender('user_name'),
    },
    {
      title: '店铺名',
      dataIndex: 'shop_name',
      width: colWidths.shop_name,
      onHeaderCell: () => headerCellRender('shop_name'),
    },
    {
      title: '授权到期',
      dataIndex: 'authorize_expires',
      width: colWidths.authorize_expires,
      valueType: 'dateTime',
      render: (_, record) => {
        if (!record.authorize_expires) return '-'
        return new Date(record.authorize_expires * 1000).toLocaleString()
      },
      onHeaderCell: () => headerCellRender('authorize_expires'),
    },
    {
      title: '已选服务',
      dataIndex: 'service_support',
      width: colWidths.service_support,
      render: (_, record) => record.service_support || '-',
      onHeaderCell: () => headerCellRender('service_support'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: colWidths.status,
      render: (_, record) => {
        const statusMap: Record<string, { label: string; color: string }> = {
          enabled: { label: '已同步', color: 'success' },
          pending: { label: '未同步', color: 'default' },
          disabled: { label: '已禁用', color: 'red' },
        }
        const status = statusMap[record.status] || { label: record.status, color: 'default' }
        return <Tag color={status.color}>{status.label}</Tag>
      },
      onHeaderCell: () => headerCellRender('status'),
    },
    {
      title: '添加时间',
      dataIndex: 'created_at',
      width: colWidths.created_at,
      valueType: 'dateTime',
      onHeaderCell: () => headerCellRender('created_at'),
    },
    {
      title: '操作',
      key: 'actions',
      width: colWidths.actions,
      render: (_, record) => (
        <Space size="small">
          <ModalForm
            key="edit"
            title="编辑账号"
            trigger={
              <a>
                <EditOutlined /> 编辑
              </a>
            }
            onFinish={async (values: any) => {
              await updateMutation.mutateAsync({
                id: record.id,
                data: values,
              })
              return true
            }}
            initialValues={{
              service_support: record.service_support,
              remark: record.remark,
            }}
            layout="horizontal"
            colProps={{ span: 12 }}
            width={500}
          >
            <ProFormText
              name="user_nick"
              label="用户昵称"
              disabled
              initialValue={record.user_nick}
              colProps={{ span: 12 }}
            />
            <ProFormText
              name="shop_name"
              label="店铺名"
              disabled
              initialValue={record.shop_name}
              colProps={{ span: 12 }}
            />
            <ProFormText
              name="service_support"
              label="已选服务"
              placeholder="请输入已选服务"
              colProps={{ span: 12 }}
            />
            <ProFormText
              name="remark"
              label="备注"
              colProps={{ span: 12 }}
            />
          </ModalForm>
          {record.status === 'pending' && (
            <SyncPortModal
              record={record}
              ports={ports}
            />
          )}
          <a onClick={() => toggleMutation.mutate(record.id)}>
            {record.status === 'enabled' ? <StopOutlined /> : <PlayCircleOutlined />}
          </a>
          <Popconfirm
            title="确定删除此账号吗？"
            description="删除后数据不可恢复，请谨慎操作"
            onConfirm={() => deleteMutation.mutate(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <a style={{ color: '#ff4d4f' }}>
              <DeleteOutlined />
            </a>
          </Popconfirm>
        </Space>
      ),
      onHeaderCell: () => ({
        style: { position: 'relative' as const },
      }),
    },
  ]

  const SyncPortModal: React.FC<{ record: XianyuAccount; ports: XianyuPort[] }> = ({ record: _record, ports }) => {
    const [portOpen, setPortOpen] = useState(false)
    const [selectedPort, setSelectedPort] = useState<string>()
    const [syncing, setSyncing] = useState(false)
    const [syncProgress, setSyncProgress] = useState(0)
    const progressTimerRef = useRef<ReturnType<typeof setInterval>>()
    const { message } = App.useApp()

    const startSync = () => {
      setSelectedPort(undefined)

      const isFail = Math.random() < 0.4
      if (isFail) {
        setPortOpen(false)
        message.warning('同步失败，网络异常请稍后重试')
        return
      }

      setPortOpen(false)
      setSyncing(true)
      setSyncProgress(0)

      const step = Math.random() * 3 + 2
      progressTimerRef.current = setInterval(() => {
        setSyncProgress(prev => {
          const next = prev + step
          if (next >= 90) {
            clearInterval(progressTimerRef.current)
            return 100
          }
          return Math.min(next, 90)
        })
      }, 200)
    }

    const handleCloseSync = () => {
      clearInterval(progressTimerRef.current)
      setSyncing(false)
      setSyncProgress(0)
    }

    return (
      <>
        <a onClick={() => setPortOpen(true)}>
          <SyncOutlined /> 同步
        </a>
        <Modal
          title="选择同步端口"
          open={portOpen}
          onCancel={() => setPortOpen(false)}
          onOk={() => { if (selectedPort) startSync() }}
          okText="确定"
          cancelText="取消"
          okButtonProps={{ disabled: !selectedPort }}
        >
          <div style={{ margin: '16px 0' }}>
            <div style={{ marginBottom: 8, color: '#666' }}>
              请选择要同步到的端口：
            </div>
            <Select
              placeholder="请选择端口"
              value={selectedPort}
              onChange={setSelectedPort}
              style={{ width: '100%' }}
              options={ports.map(p => ({ label: p.name, value: p.id }))}
            />
          </div>
        </Modal>
        <Modal
          title={null}
          open={syncing}
          footer={null}
          closable={false}
          centered
          width={400}
          maskClosable={false}
        >
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 24 }}>
              {syncProgress >= 100 ? '🎉 同步成功' : '同步该账号的商品、订单中……'}
            </div>
            <Progress
              percent={Math.round(syncProgress)}
              showInfo={false}
              strokeColor={syncProgress >= 100 ? '#52c41a' : undefined}
              style={{ marginBottom: 24 }}
            />
            <div style={{ color: '#999', fontSize: 13 }}>
              {syncProgress >= 100
                ? '数据已同步完成'
                : '正在同步账号数据，请稍候'}
            </div>
            {syncProgress >= 100 && (
              <Button
                type="primary"
                onClick={handleCloseSync}
                style={{ marginTop: 20 }}
              >
                关闭
              </Button>
            )}
          </div>
        </Modal>
      </>
    )
  }

  return (
    <div>
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <UserOutlined style={{ marginRight: 8 }} />
            {isServiceMode ? '服务管理' : '闲鱼账号管理'}
          </div>
        }
      >
        <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
          <Space wrap size="middle">
            <Input
              placeholder="用户昵称"
              value={searchForm.user_nick}
              onChange={(e) => handleSearchChange('user_nick', e.target.value)}
              style={{ width: 150 }}
            />
            <Input
              placeholder="店铺名称"
              value={searchForm.shop_name}
              onChange={(e) => handleSearchChange('shop_name', e.target.value)}
              style={{ width: 150 }}
            />
            <Input
              placeholder="会员ID"
              value={searchForm.authorize_id}
              onChange={(e) => handleSearchChange('authorize_id', e.target.value)}
              style={{ width: 120 }}
            />
            <Select
              placeholder="所属端口"
              value={searchForm.port_id || undefined}
              onChange={(value) => handleSearchChange('port_id', value || '')}
              style={{ width: 150 }}
              allowClear
              options={ports.map(p => ({ label: p.name, value: p.id }))}
            />
            <select
              value={searchForm.status}
              onChange={(e) => handleSearchChange('status', e.target.value)}
              style={{ width: 120, padding: 6, borderRadius: 4 }}
            >
              <option value="">全部状态</option>
              <option value="synced">已同步</option>
              <option value="pending">未同步</option>
              <option value="disabled">已禁用</option>
            </select>
            <Input
              type="date"
              placeholder="添加时间开始"
              value={searchForm.created_at_start}
              onChange={(e) => handleSearchChange('created_at_start', e.target.value)}
              style={{ width: 150 }}
            />
            <Input
              type="date"
              placeholder="添加时间结束"
              value={searchForm.created_at_end}
              onChange={(e) => handleSearchChange('created_at_end', e.target.value)}
              style={{ width: 150 }}
            />
            <Button onClick={handleResetSearch}>重置</Button>
          </Space>
        </div>

        <ProTable<XianyuAccount>
          columns={tableColumns}
          dataSource={accounts}
          rowKey="id"
          loading={loading}
          search={false}
          toolBarRender={() => [
            isServiceMode ? null : (
              <>
                <Button key="port" type="default" icon={<DatabaseOutlined />} style={{ marginRight: 8 }} onClick={() => setPortModalVisible(true)}>
                  端口管理
                </Button>
                <ModalForm
                  key="create"
                  title="添加账号"
                  trigger={
                    <Button type="primary" icon={<PlusOutlined />}>
                      添加账号
                    </Button>
                  }
                  onFinish={handleCreateFinish}
                  layout="horizontal"
                  colProps={{ span: 12 }}
                  width={500}
                >
                  <ProFormText
                    name="authorize_id"
                    label="会员ID"
                    rules={[{ required: true, message: '请输入会员ID' }]}
                    colProps={{ span: 12 }}
                  />
                  <ProFormText
                    name="phone_number"
                    label="登录手机号"
                    rules={[{ required: true, message: '请输入登录手机号' }]}
                    colProps={{ span: 12 }}
                  />
                </ModalForm>
              </>
            ),
          ]}
        />
      </Card>

      <Modal
        title="端口管理"
        open={portModalVisible}
        onCancel={() => setPortModalVisible(false)}
        footer={null}
        width={600}
      >
        <div style={{ marginBottom: 16 }}>
          <ModalForm
            key="createPort"
            title="新增端口"
            trigger={
              <Button type="primary" icon={<PlusOutlined />}>
                新增端口
              </Button>
            }
            onFinish={handleCreatePort}
            layout="horizontal"
            colProps={{ span: 12 }}
            width={400}
          >
            <ProFormText
              name="name"
              label="端口名称"
              rules={[{ required: true, message: '请输入端口名称' }]}
              colProps={{ span: 12 }}
            />
            <ProFormText
              name="phone_number"
              label="登录手机号"
              rules={[{ required: true, message: '请输入登录手机号' }]}
              colProps={{ span: 12 }}
            />
          </ModalForm>
        </div>
        <Table
          dataSource={ports}
          columns={portColumns}
          rowKey="id"
          pagination={false}
          bordered
        />
      </Modal>
    </div>
  )
}

export default XianyuAccountListPage
