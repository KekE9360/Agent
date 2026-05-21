import React, { useState, useEffect } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Card, Tag, message, Space, Popconfirm, Tooltip, Image, Upload } from 'antd'
import { ModalForm, ProFormText, ProFormSelect, ProFormTextArea, ProFormDigit } from '@ant-design/pro-form'
import { PlusOutlined, EditOutlined, DeleteOutlined, ShoppingOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { xianyuApi } from '../services/xianyu'
import { xianyuAccountApi } from '../services/xianyuAccount'
import api from '../services/api'
import type { XianyuProduct, XianyuAccount, XianyuPort } from '../types'

const statusOptions = [
  { label: '待同步', value: 'pending' },
  { label: '已同步', value: 'synced' },
  { label: '已发布', value: 'published' },
  { label: '已下架', value: 'unpublished' },
  { label: '同步失败', value: 'failed' },
]

const ProductListPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [products, setProducts] = useState<XianyuProduct[]>([])
  const [accounts, setAccounts] = useState<XianyuAccount[]>([])
  const [ports, setPorts] = useState<XianyuPort[]>([])
  const [loading, setLoading] = useState(false)
  const [portsLoading, setPortsLoading] = useState(false)
  const [accountsLoading, setAccountsLoading] = useState(false)

  const loadPorts = async () => {
    setPortsLoading(true)
    try {
      const res = await api.get('/xianyu/ports', { params: { page: 1, page_size: 100 } })
      setPorts(res.data.items || [])
    } catch (error) {
      console.error('加载端口失败', error)
    } finally {
      setPortsLoading(false)
    }
  }

  const loadAccounts = async () => {
    setAccountsLoading(true)
    try {
      const res = await xianyuAccountApi.list({ page: 1, page_size: 100 })
      setAccounts(res.items || [])
    } catch (error) {
      console.error('加载账号失败', error)
    } finally {
      setAccountsLoading(false)
    }
  }

  const loadProducts = async () => {
    setLoading(true)
    try {
      const response = await xianyuApi.listProducts({ page: 1, page_size: 100 })
      setProducts(response.items || [])
    } catch (error) {
      message.error('加载商品失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
    loadPorts()
    loadAccounts()
  }, [])

  const createMutation = useMutation({
    mutationFn: (data: Partial<XianyuProduct>) => xianyuApi.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-products'] })
      message.success('创建成功')
      loadProducts()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '创建失败')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<XianyuProduct> }) => xianyuApi.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-products'] })
      message.success('更新成功')
      loadProducts()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '更新失败')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => xianyuApi.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['xianyu-products'] })
      message.success('删除成功')
      loadProducts()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '删除失败')
    },
  })

  const columns = [
    {
      title: (
        <>
          商品图片
          <Tooltip title="商品的主图预览">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'images',
      width: 100,
      render: (_: React.ReactNode, record: XianyuProduct) => {
        const images = record.images || []
        if (images && images.length > 0) {
          return <Image src={images[0]} width={60} height={60} style={{ objectFit: 'cover' }} />
        }
        return <span>-</span>
      },
    },
    {
      title: (
        <>
          商品名称
          <Tooltip title="商品的标题名称">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'title',
      ellipsis: true,
    },
    {
      title: (
        <>
          类目
        </>
      ),
      dataIndex: 'channel_cat_id',
      render: (_: React.ReactNode, record: XianyuProduct) => record.channel_cat_id || '-',
    },
    {
      title: (
        <>
          新旧程度
        </>
      ),
      dataIndex: 'stuff_status',
      render: (_: React.ReactNode, record: XianyuProduct) => {
        const stuffStatus = record.stuff_status
        const labels: Record<number, string> = {
          100: '全新',
        }
        return <Tag color={stuffStatus === 100 ? 'green' : 'orange'}>
          {stuffStatus !== undefined ? (labels[stuffStatus] || '未知') : '-'}
        </Tag>
      },
    },
    {
      title: (
        <>
          价格
          <Tooltip title="商品售价">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'price',
      render: (_: React.ReactNode, record: XianyuProduct) => `¥${record.price.toFixed(2)}`,
    },
    {
      title: (
        <>
          原价
          <Tooltip title="商品原价">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'original_price',
      render: (_: React.ReactNode, record: XianyuProduct) => record.original_price ? `¥${record.original_price.toFixed(2)}` : '-',
    },
    {
      title: (
        <>
          库存
          <Tooltip title="商品库存数量">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'stock',
    },
    {
      title: (
        <>
          销量
          <Tooltip title="商品销售数量">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'sales_count',
    },
    {
      title: (
        <>
          状态
          <Tooltip title="商品状态">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'status',
      render: (_: React.ReactNode, record: XianyuProduct) => {
        const status = record.status
        const colors: Record<string, string> = {
          'published': 'green',
          'unpublished': 'default',
          'draft': 'orange',
        }
        const labels: Record<string, string> = {
          'published': '已发布',
          'unpublished': '已下架',
          'draft': '草稿',
        }
        return <Tag color={colors[status]}>{labels[status]}</Tag>
      },
    },
    {
      title: (
        <>
          创建时间
          <Tooltip title="商品创建时间">
            <QuestionCircleOutlined style={{ marginLeft: 4, color: '#999' }} />
          </Tooltip>
        </>
      ),
      dataIndex: 'created_at',
      render: (_: React.ReactNode, record: XianyuProduct) => new Date(record.created_at).toLocaleString(),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: React.ReactNode, record: XianyuProduct) => (
        <Space>
          <ModalForm
            key="edit"
            title="编辑商品"
            trigger={<a><EditOutlined /> 编辑</a>}
            onFinish={async (values) => {
              await updateMutation.mutateAsync({ id: record.id, data: values })
              return true
            }}
            initialValues={{
              port_id: record.port_id,
              account_id: record.account_id,
              title: record.title,
              description: record.description,
              images: record.images,
              channel_pv: record.channel_pv ? JSON.stringify(record.channel_pv) : undefined,
              price: record.price,
              original_price: record.original_price,
              express_fee: record.express_fee,
              channel_cat_id: record.channel_cat_id,
              stock: record.stock,
              outer_id: record.outer_id,
              stuff_status: record.stuff_status,
              status: record.status,
            }}
            layout="horizontal"
            labelCol={{ span: 6, style: { textAlign: 'right' } }}
            wrapperCol={{ span: 18, style: { textAlign: 'left' } }}
            width={900}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormSelect
                  name="port_id"
                  label="端口选择"
                  placeholder="请选择端口"
                  options={ports.map(p => ({ label: p.name, value: p.id }))}
                  colProps={{ span: 24 }}
                  fieldProps={{ loading: portsLoading }}
                />
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormSelect
                  name="account_id"
                  label="账号选择"
                  placeholder="请选择账号"
                  options={accounts.map(a => ({ label: a.user_nick || a.shop_name || a.id, value: a.id }))}
                  colProps={{ span: 24 }}
                  fieldProps={{ loading: accountsLoading }}
                />
              </div>
              <div style={{ width: '100%' }}>
                <ProFormText
                  name="title"
                  label="商品标题"
                  rules={[{ required: true, message: '请输入商品标题' }]}
                  colProps={{ span: 24 }}
                  labelCol={{ span: 3 }}
                  wrapperCol={{ span: 21 }}
                />
              </div>
              <div style={{ width: '100%' }}>
                <ProFormTextArea
                  name="description"
                  label="商品描述"
                  rows={2}
                  colProps={{ span: 24 }}
                  labelCol={{ span: 3 }}
                  wrapperCol={{ span: 21 }}
                />
              </div>
              <div style={{ width: '100%', display: 'flex', alignItems: 'flex-start' }}>
                <div style={{ width: '12.5%', paddingTop: 4, textAlign: 'right', paddingRight: 12 }}>商品图片</div>
                <div style={{ width: '87.5%' }}>
                  <Upload
                    listType="picture-card"
                    maxCount={9}
                    defaultFileList={(record.images || []).map((url: string, index: number) => ({
                      uid: String(index),
                      name: `image-${index}`,
                      status: 'done',
                      url: url,
                    }))}
                    beforeUpload={(file) => {
                      const isImage = file.type.startsWith('image/')
                      if (!isImage) {
                        message.error('只能上传图片文件!')
                        return Upload.LIST_IGNORE
                      }
                      const isLt5M = file.size / 1024 / 1024 < 5
                      if (!isLt5M) {
                        message.error('图片大小不能超过5MB!')
                        return Upload.LIST_IGNORE
                      }
                      return false
                    }}
                  >
                    <div>
                      <PlusOutlined />
                      <div style={{ marginTop: 8, fontSize: 12 }}>上传图片</div>
                    </div>
                  </Upload>
                  <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>最多上传9张图片，单张不超过5MB</div>
                </div>
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormText
                  name="channel_cat_id"
                  label="商品类目"
                  placeholder="请输入类目ID"
                  colProps={{ span: 24 }}
                />
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormTextArea
                  name="channel_pv"
                  label="商品属性"
                  placeholder='如: [{"property_name":"交易形式","value_name":"代下单"}]'
                  rows={2}
                  colProps={{ span: 24 }}
                />
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormDigit
                  name="price"
                  label="商品价格(元)"
                  rules={[{ required: true, message: '请输入商品价格' }]}
                  colProps={{ span: 24 }}
                />
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormDigit
                  name="original_price"
                  label="原价(元)"
                  colProps={{ span: 24 }}
                />
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormDigit
                  name="express_fee"
                  label="快递费(元)"
                  colProps={{ span: 24 }}
                />
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormDigit
                  name="stock"
                  label="库存"
                  min={0}
                  colProps={{ span: 24 }}
                />
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormText
                  name="outer_id"
                  label="外部ID"
                  placeholder="商家自定义商品编码"
                  colProps={{ span: 24 }}
                />
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormSelect
                  name="stuff_status"
                  label="新旧程度"
                  options={[
                    { label: '全新', value: 100 },
                  ]}
                  colProps={{ span: 24 }}
                />
              </div>
              <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                <ProFormSelect
                  name="status"
                  label="状态"
                  options={statusOptions}
                  colProps={{ span: 24 }}
                />
              </div>
            </div>
          </ModalForm>
          <Popconfirm
            title="确定删除该商品吗？"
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
      <Card title={<div style={{ display: 'flex', alignItems: 'center' }}><ShoppingOutlined style={{ marginRight: 8 }} />商品管理</div>}>
        <ProTable<XianyuProduct>
          columns={columns}
          dataSource={products}
          rowKey="id"
          loading={loading}
          search={{
            filterType: 'light',
          }}
          toolBarRender={() => [
            <ModalForm
              key="create"
              title="新建商品"
              trigger={<a><PlusOutlined /> 新建商品</a>}
              onFinish={async (values) => {
                await createMutation.mutateAsync(values)
                return true
              }}
              layout="horizontal"
              labelCol={{ span: 6, style: { textAlign: 'right' } }}
              wrapperCol={{ span: 18, style: { textAlign: 'left' } }}
              width={900}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormSelect
                    name="port_id"
                    label="端口选择"
                    placeholder="请选择端口"
                    options={ports.map(p => ({ label: p.name, value: p.id }))}
                    rules={[{ required: true, message: '请选择端口' }]}
                    colProps={{ span: 24 }}
                    fieldProps={{ loading: portsLoading }}
                  />
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormSelect
                    name="account_id"
                    label="账号选择"
                    placeholder="请选择账号"
                    options={accounts.map(a => ({ label: a.user_nick || a.shop_name || a.id, value: a.id }))}
                    rules={[{ required: true, message: '请选择账号' }]}
                    colProps={{ span: 24 }}
                    fieldProps={{ loading: accountsLoading }}
                  />
                </div>
                <div style={{ width: '100%' }}>
                  <ProFormText
                    name="title"
                    label="商品标题"
                    rules={[{ required: true, message: '请输入商品标题' }]}
                    colProps={{ span: 24 }}
                    labelCol={{ span: 3 }}
                    wrapperCol={{ span: 21 }}
                  />
                </div>
                <div style={{ width: '100%' }}>
                  <ProFormTextArea
                    name="description"
                    label="商品描述"
                    rows={2}
                    colProps={{ span: 24 }}
                    labelCol={{ span: 3 }}
                    wrapperCol={{ span: 21 }}
                  />
                </div>
                <div style={{ width: '100%', display: 'flex', alignItems: 'flex-start' }}>
                  <div style={{ width: '12.5%', paddingTop: 4, textAlign: 'right', paddingRight: 12 }}>商品图片</div>
                  <div style={{ width: '87.5%' }}>
                    <Upload
                      listType="picture-card"
                      maxCount={9}
                      beforeUpload={(file) => {
                      const isImage = file.type.startsWith('image/')
                      if (!isImage) {
                        message.error('只能上传图片文件!')
                        return Upload.LIST_IGNORE
                      }
                      const isLt5M = file.size / 1024 / 1024 < 5
                      if (!isLt5M) {
                        message.error('图片大小不能超过5MB!')
                        return Upload.LIST_IGNORE
                      }
                      return false
                    }}
                  >
                    <div>
                      <PlusOutlined />
                      <div style={{ marginTop: 8, fontSize: 12 }}>上传图片</div>
                    </div>
                  </Upload>
                  <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>最多上传9张图片，单张不超过5MB</div>
                  </div>
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormText
                    name="channel_cat_id"
                    label="商品类目"
                    placeholder="请输入类目ID"
                    rules={[{ required: true, message: '请输入商品类目' }]}
                    colProps={{ span: 24 }}
                  />
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormTextArea
                    name="channel_pv"
                    label="商品属性"
                    placeholder='如: [{"property_name":"交易形式","value_name":"代下单"}]'
                    rows={2}
                    colProps={{ span: 24 }}
                  />
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormDigit
                    name="price"
                    label="商品价格(元)"
                    rules={[{ required: true, message: '请输入商品价格' }]}
                    colProps={{ span: 24 }}
                  />
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormDigit
                    name="original_price"
                    label="原价(元)"
                    colProps={{ span: 24 }}
                  />
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormDigit
                    name="express_fee"
                    label="快递费(元)"
                    colProps={{ span: 24 }}
                  />
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormDigit
                    name="stock"
                    label="库存"
                    min={0}
                    initialValue={0}
                    colProps={{ span: 24 }}
                  />
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormText
                    name="outer_id"
                    label="外部ID"
                    placeholder="商家自定义商品编码"
                    colProps={{ span: 24 }}
                  />
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormSelect
                    name="stuff_status"
                    label="新旧程度"
                    options={[
                      { label: '全新', value: 100 },
                    ]}
                    initialValue={100}
                    colProps={{ span: 24 }}
                  />
                </div>
                <div style={{ width: 'calc(50% - 8px)', minWidth: 'calc(50% - 8px)' }}>
                  <ProFormSelect
                    name="status"
                    label="状态"
                    options={statusOptions}
                    initialValue="pending"
                    colProps={{ span: 24 }}
                  />
                </div>
              </div>
            </ModalForm>,
          ]}
        />
      </Card>
    </div>
  )
}

export default ProductListPage
