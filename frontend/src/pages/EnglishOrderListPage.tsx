import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, InputNumber, Space, Tag, message, Popconfirm, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { englishApi, EnglishOrder, EnglishUser } from '@/services/english';
import dayjs from 'dayjs';

const { Option } = Select;

const EnglishOrderListPage: React.FC = () => {
  const [orders, setOrders] = useState<EnglishOrder[]>([]);
  const [users, setUsers] = useState<EnglishUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingOrder, setEditingOrder] = useState<EnglishOrder | null>(null);
  const [form] = Form.useForm();
  const [searchParams, setSearchParams] = useState({ 
    search: '', 
    status: undefined as string | undefined, 
    package_type: undefined as string | undefined,
    credit_status: undefined as string | undefined 
  });

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await englishApi.listOrders({ page: 1, page_size: 100, ...searchParams });
      setOrders(res.data.items || []);
    } catch (error: any) {
      console.error('Failed to load orders:', error);
      message.error('加载失败: ' + (error.response?.data?.detail || error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await englishApi.listUsers({ page: 1, page_size: 1000 });
      setUsers(res.data.items || []);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  };

  useEffect(() => {
    loadUsers();
    loadOrders();
  }, [searchParams]);

  const handleAdd = () => {
    setEditingOrder(null);
    form.resetFields();
    form.setFieldsValue({ status: 'pending', credit_status: 'pending', package_type: 'basic', price: 0, credit_amount: 0 });
    setModalVisible(true);
  };

  const handleEdit = (record: EnglishOrder) => {
    setEditingOrder(record);
    form.setFieldsValue({
      ...record,
      credited_at: record.credited_at ? dayjs(record.credited_at) : null,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await englishApi.deleteOrder(id);
      message.success('删除成功');
      loadOrders();
    } catch (error: any) {
      message.error('删除失败: ' + (error.response?.data?.detail || error.message));
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const submitData = {
        ...values,
        credited_at: values.credited_at?.toISOString(),
      };
      if (editingOrder) {
        await englishApi.updateOrder(editingOrder.id, submitData);
        message.success('更新成功');
      } else {
        await englishApi.createOrder(submitData);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadOrders();
    } catch (error: any) {
      console.error('Failed to save:', error);
      message.error('保存失败: ' + (error.response?.data?.detail || error.message || '未知错误'));
    }
  };

  const handleSearch = (values: { 
    search: string; 
    status: string | undefined; 
    package_type: string | undefined;
    credit_status: string | undefined 
  }) => {
    setSearchParams(values);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'orange';
      case 'paid': return 'green';
      case 'cancelled': return 'red';
      case 'refunded': return 'gray';
      default: return 'default';
    }
  };

  const getCreditStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'orange';
      case 'credited': return 'green';
      case 'failed': return 'red';
      default: return 'default';
    }
  };

  const getPackageTypeName = (type: string) => {
    switch (type) {
      case 'basic': return '基础套餐';
      case 'standard': return '标准套餐';
      case 'premium': return '高级套餐';
      default: return type;
    }
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'order_no',
      key: 'order_no',
      width: 180,
    },
    {
      title: '用户',
      dataIndex: 'user_name',
      key: 'user_name',
      render: (name: string, record: EnglishOrder) => name || record.user_id,
    },
    {
      title: '套餐类型',
      dataIndex: 'package_type',
      key: 'package_type',
      render: (type: string) => <Tag color="blue">{getPackageTypeName(type)}</Tag>,
    },
    {
      title: '英点数量',
      dataIndex: 'credit_amount',
      key: 'credit_amount',
    },
    {
      title: '金额',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `¥${price}`,
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, string> = {
          pending: '待支付',
          paid: '已支付',
          cancelled: '已取消',
          refunded: '已退款',
        };
        return <Tag color={getStatusColor(status)}>{statusMap[status] || status}</Tag>;
      },
    },
    {
      title: '支付方式',
      dataIndex: 'payment_method',
      key: 'payment_method',
      render: (method: string) => method || '-',
    },
    {
      title: '英点到账状态',
      dataIndex: 'credit_status',
      key: 'credit_status',
      render: (status: string) => {
        const statusMap: Record<string, string> = {
          pending: '待到账',
          credited: '已到账',
          failed: '失败',
        };
        return <Tag color={getCreditStatusColor(status)}>{statusMap[status] || status}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: EnglishOrder) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          {record.status === 'pending' && (
            <Popconfirm title="确定取消订单?" onConfirm={async () => {
              try {
                await englishApi.updateOrder(record.id, { status: 'cancelled' });
                message.success('订单已取消');
                loadOrders();
              } catch (error: any) {
                message.error('操作失败: ' + (error.response?.data?.detail || error.message));
              }
            }}>
              <Button type="link" danger icon={<CloseCircleOutlined />}>
                取消
              </Button>
            </Popconfirm>
          )}
          {record.status === 'paid' && record.credit_status !== 'credited' && (
            <Popconfirm title="确定退款并扣除英点?" onConfirm={async () => {
              try {
                await englishApi.updateOrder(record.id, { status: 'refunded', credit_status: 'failed' });
                message.success('已退款');
                loadOrders();
              } catch (error: any) {
                message.error('操作失败: ' + (error.response?.data?.detail || error.message));
              }
            }}>
              <Button type="link" danger icon={<CloseCircleOutlined />}>
                退款
              </Button>
            </Popconfirm>
          )}
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <Form layout="inline" onFinish={handleSearch} style={{ marginBottom: 16 }}>
        <Form.Item name="search" label="搜索">
          <Input placeholder="订单号/用户昵称" style={{ width: 200 }} />
        </Form.Item>
        <Form.Item name="status" label="订单状态">
          <Select placeholder="订单状态" allowClear style={{ width: 120 }}>
            <Option value="pending">待支付</Option>
            <Option value="paid">已支付</Option>
            <Option value="cancelled">已取消</Option>
            <Option value="refunded">已退款</Option>
          </Select>
        </Form.Item>
        <Form.Item name="package_type" label="套餐类型">
          <Select placeholder="套餐类型" allowClear style={{ width: 120 }}>
            <Option value="basic">基础套餐</Option>
            <Option value="standard">标准套餐</Option>
            <Option value="premium">高级套餐</Option>
          </Select>
        </Form.Item>
        <Form.Item name="credit_status" label="英点状态">
          <Select placeholder="英点状态" allowClear style={{ width: 120 }}>
            <Option value="pending">待到账</Option>
            <Option value="credited">已到账</Option>
            <Option value="failed">失败</Option>
          </Select>
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
            搜索
          </Button>
        </Form.Item>
        <Form.Item>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            创建订单
          </Button>
        </Form.Item>
      </Form>

      <Table
        columns={columns}
        dataSource={orders}
        loading={loading}
        rowKey="id"
        pagination={{ total: orders.length, pageSize: 100 }}
      />

      <Modal
        title={editingOrder ? '编辑订单' : '创建订单'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="user_id" label="用户" rules={[{ required: true, message: '请选择用户' }]}>
            <Select showSearch placeholder="搜索用户" optionFilterProp="children">
              {users.map(user => (
                <Option key={user.id} value={user.id}>
                  {user.wechat_nickname || user.username} ({user.phone || '无手机号'})
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="order_no" label="订单号" rules={[{ required: true, message: '请输入订单号' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="package_type" label="套餐类型" rules={[{ required: true }]}>
            <Select>
              <Option value="basic">基础套餐</Option>
              <Option value="standard">标准套餐</Option>
              <Option value="premium">高级套餐</Option>
            </Select>
          </Form.Item>
          <Form.Item name="credit_amount" label="英点数量" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="price" label="金额" rules={[{ required: true }]}>
            <InputNumber min={0} precision={2} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="订单状态">
            <Select>
              <Option value="pending">待支付</Option>
              <Option value="paid">已支付</Option>
              <Option value="cancelled">已取消</Option>
              <Option value="refunded">已退款</Option>
            </Select>
          </Form.Item>
          <Form.Item name="payment_method" label="支付方式">
            <Select allowClear>
              <Option value="wechat">微信支付</Option>
              <Option value="alipay">支付宝</Option>
              <Option value="card">银行卡</Option>
            </Select>
          </Form.Item>
          <Form.Item name="payment_no" label="支付流水号">
            <Input />
          </Form.Item>
          <Form.Item name="credit_status" label="英点到账状态">
            <Select>
              <Option value="pending">待到账</Option>
              <Option value="credited">已到账</Option>
              <Option value="failed">失败</Option>
            </Select>
          </Form.Item>
          <Form.Item name="credited_at" label="到账时间">
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default EnglishOrderListPage;
