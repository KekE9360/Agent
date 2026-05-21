import React, { useState, useEffect } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Card, Tag, message, Space, Popconfirm, Tooltip, Modal } from 'antd'
import { ModalForm, ProFormText, ProFormSelect, ProFormTextArea, ProFormDigit } from '@ant-design/pro-form'
import { PlusOutlined, EditOutlined, DeleteOutlined, UnorderedListOutlined, QuestionCircleOutlined, FileTextOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { xianyuApi } from '../services/xianyu'
import type { XianyuOrder } from '../types'

const statusOptions = [
  { label: '待付款', value: 'pending' },
  { label: '已付款', value: 'paid' },
  { label: '已发货', value: 'shipped' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
]

const paymentMethodOptions = [
  { label: '支付宝', value: 'alipay' },
  { label: '微信支付', value: 'wechat' },
  { label: '银行卡', value: 'bank' },
]

const OrderListPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [orders, setOrders] = useState<XianyuOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<XianyuOrder | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

  const loadOrders = async () => {
    setLoading(true)
    try {
      const response = await xianyuApi.listOrders({ page: 1, page_size: 100 })
      setOrders(response.items || [])
    } catch (error) {
      message.error('加载订单失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const createMutation = useMutation({
    mutationFn: (data: Partial<XianyuOrder>) => xianyuApi.createOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-orders'] })
      message.success('创建成功')
      loadOrders()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '创建失败')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<XianyuOrder> }) => xianyuApi.updateOrder(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-orders'] })
      message.success('更新成功')
      loadOrders()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '更新失败')
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => xianyuApi.updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-orders'] })
      message.success('状态更新成功')
      loadOrders()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '操作失败')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => xianyuApi.deleteOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-orders'] })
      message.success('删除成功')
      loadOrders()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '删除失败')
    },
  })

  const getNextStatus = (status: string) => {
    const transitions: Record<string, { next: string; label: string }> = {
      'pending': { next: 'paid', label: '确认付款' },
      'paid': { next: 'shipped', label: '确认发货' },
      'shipped': { next: 'completed', label: '确认完成' },
    }
    return transitions[status]
  }

  const columns = [
    {
      title: (
        <>
          订单编号
          <Tooltip title="订单的唯一标识">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'order_no',
      ellipsis: true,
    },
    {
      title: (
        <>
          商品名称
          <Tooltip title="订单中的商品名称">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'product_title',
      ellipsis: true,
    },
    {
      title: (
        <>
          买家
          <Tooltip title="买家姓名">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'buyer_name',
      render: (_: React.ReactNode, record: XianyuOrder) => record.buyer_name || '-',
    },
    {
      title: (
        <>
          数量
          <Tooltip title="购买数量">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'quantity',
    },
    {
      title: (
        <>
          单价
          <Tooltip title="商品单价">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'product_price',
      render: (_: React.ReactNode, record: XianyuOrder) => `¥${record.product_price.toFixed(2)}`,
    },
    {
      title: (
        <>
          订单总额
          <Tooltip title="订单总金额">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'total_amount',
      render: (_: React.ReactNode, record: XianyuOrder) => `¥${record.total_amount.toFixed(2)}`,
    },
    {
      title: (
        <>
          状态
          <Tooltip title="订单状态">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'status',
      render: (_: React.ReactNode, record: XianyuOrder) => {
        const status = record.status
        const colors: Record<string, string> = {
          'pending': 'orange',
          'paid': 'blue',
          'shipped': 'cyan',
          'completed': 'green',
          'cancelled': 'red',
        }
        const labels: Record<string, string> = {
          'pending': '待付款',
          'paid': '已付款',
          'shipped': '已发货',
          'completed': '已完成',
          'cancelled': '已取消',
        }
        return <Tag color={colors[status]}>{labels[status]}</Tag>
      },
    },
    {
      title: (
        <>
          付款时间
          <Tooltip title="付款时间">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'payment_time',
      render: (_: React.ReactNode, record: XianyuOrder) => record.payment_time ? new Date(record.payment_time).toLocaleString() : '-',
    },
    {
      title: (
        <>
          发货时间
          <Tooltip title="发货时间">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'shipped_time',
      render: (_: React.ReactNode, record: XianyuOrder) => record.shipped_time ? new Date(record.shipped_time).toLocaleString() : '-',
    },
    {
      title: (
        <>
          创建时间
          <Tooltip title="订单创建时间">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'created_at',
      render: (_: React.ReactNode, record: XianyuOrder) => new Date(record.created_at).toLocaleString(),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: React.ReactNode, record: XianyuOrder) => {
        const nextStatus = getNextStatus(record.status)
        return (
          <Space>
            <a onClick={() => { setSelectedOrder(record); setShowDetailModal(true) }}>
              <FileTextOutlined /> 详情
            </a>
            <ModalForm
              key="edit"
              title="编辑订单"
              trigger={<a><EditOutlined /> 编辑</a>}
              onFinish={async (values) => {
                await updateMutation.mutateAsync({ id: record.id, data: values })
                return true
              }}
              initialValues={{
                buyer_name: record.buyer_name,
                buyer_phone: record.buyer_phone,
                buyer_address: record.buyer_address,
                payment_method: record.payment_method,
                shipping_method: record.shipping_method,
                tracking_no: record.tracking_no,
              }}
              layout="horizontal"
              colProps={{ span: 12 }}
              width={600}
            >
              <ProFormText
                name="buyer_name"
                label="买家姓名"
              />
              <ProFormText
                name="buyer_phone"
                label="买家电话"
              />
              <ProFormTextArea
                name="buyer_address"
                label="收货地址"
                rows={3}
              />
              <ProFormSelect
                name="payment_method"
                label="付款方式"
                options={paymentMethodOptions}
              />
              <ProFormText
                name="shipping_method"
                label="发货方式"
              />
              <ProFormText
                name="tracking_no"
                label="运单号"
              />
            </ModalForm>
            {nextStatus && (
              <a onClick={() => updateStatusMutation.mutate({ id: record.id, status: nextStatus.next })}>
                {nextStatus.label}
              </a>
            )}
            <Popconfirm
              title="确定删除该订单吗？"
              onConfirm={() => deleteMutation.mutate(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <a style={{ color: '#ff4d4f' }}>
                <DeleteOutlined /> 删除
              </a>
            </Popconfirm>
          </Space>
        )
      },
    },
  ]

  return (
    <div>
      <Card title={<div style={{ display: 'flex', alignItems: 'center' }}><UnorderedListOutlined style={{ marginRight: 8 }} />订单管理</div>}>
        <ProTable<XianyuOrder>
          columns={columns}
          dataSource={orders}
          rowKey="id"
          loading={loading}
          search={{
            filterType: 'light',
          }}
          toolBarRender={() => [
            <ModalForm
              key="create"
              title="新建订单"
              trigger={<a><PlusOutlined /> 新建订单</a>}
              onFinish={async (values) => {
                await createMutation.mutateAsync(values)
                return true
              }}
              layout="horizontal"
              colProps={{ span: 12 }}
              width={600}
            >
              <ProFormText
                name="order_no"
                label="订单编号"
                rules={[{ required: true }]}
              />
              <ProFormText
                name="product_title"
                label="商品名称"
                rules={[{ required: true }]}
              />
              <ProFormDigit
                name="product_price"
                label="商品单价"
                rules={[{ required: true }]}
              />
              <ProFormDigit
                name="quantity"
                label="数量"
                min={1}
                initialValue={1}
              />
              <ProFormDigit
                name="total_amount"
                label="订单总额"
                rules={[{ required: true }]}
              />
              <ProFormText
                name="buyer_name"
                label="买家姓名"
              />
              <ProFormText
                name="buyer_phone"
                label="买家电话"
              />
              <ProFormTextArea
                name="buyer_address"
                label="收货地址"
                rows={3}
              />
              <ProFormSelect
                name="status"
                label="订单状态"
                options={statusOptions}
                initialValue="pending"
              />
            </ModalForm>,
          ]}
        />
      </Card>

      <Modal
        title="订单详情"
        open={showDetailModal}
        onCancel={() => setShowDetailModal(false)}
        footer={null}
        width={600}
      >
        {selectedOrder && (
          <div className="order-detail">
            <div style={{ marginBottom: 16 }}>
              <h3 style={{ marginBottom: 8 }}>基本信息</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span><strong>订单编号：</strong>{selectedOrder.order_no}</span>
                <Tag color={selectedOrder.status === 'completed' ? 'green' : selectedOrder.status === 'shipped' ? 'cyan' : selectedOrder.status === 'paid' ? 'blue' : 'orange'}>
                  {{
                    'pending': '待付款',
                    'paid': '已付款',
                    'shipped': '已发货',
                    'completed': '已完成',
                    'cancelled': '已取消'
                  }[selectedOrder.status]}
                </Tag>
              </div>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <h3 style={{ marginBottom: 8 }}>商品信息</h3>
              <p><strong>商品名称：</strong>{selectedOrder.product_title}</p>
              <p><strong>单价：</strong>¥{selectedOrder.product_price.toFixed(2)}</p>
              <p><strong>数量：</strong>{selectedOrder.quantity}</p>
              <p><strong>总额：</strong>¥{selectedOrder.total_amount.toFixed(2)}</p>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <h3 style={{ marginBottom: 8 }}>买家信息</h3>
              <p><strong>姓名：</strong>{selectedOrder.buyer_name || '-'}</p>
              <p><strong>电话：</strong>{selectedOrder.buyer_phone || '-'}</p>
              <p><strong>地址：</strong>{selectedOrder.buyer_address || '-'}</p>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <h3 style={{ marginBottom: 8 }}>物流信息</h3>
              <p><strong>付款方式：</strong>{selectedOrder.payment_method || '-'}</p>
              <p><strong>付款时间：</strong>{selectedOrder.payment_time || '-'}</p>
              <p><strong>发货方式：</strong>{selectedOrder.shipping_method || '-'}</p>
              <p><strong>运单号：</strong>{selectedOrder.tracking_no || '-'}</p>
              <p><strong>发货时间：</strong>{selectedOrder.shipped_time || '-'}</p>
              <p><strong>完成时间：</strong>{selectedOrder.completed_time || '-'}</p>
            </div>
            
            <div>
              <h3 style={{ marginBottom: 8 }}>时间记录</h3>
              <p><strong>创建时间：</strong>{selectedOrder.created_at}</p>
              <p><strong>更新时间：</strong>{selectedOrder.updated_at}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default OrderListPage
