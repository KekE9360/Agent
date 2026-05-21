import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, Space, Tag, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, DownloadOutlined, EyeOutlined } from '@ant-design/icons';
import { etaApi, EtaOrder } from '@/services/eta';

const { Option } = Select;

const EtaOrderListPage: React.FC = () => {
  const [orders, setOrders] = useState<EtaOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [editingOrder, setEditingOrder] = useState<EtaOrder | null>(null);
  const [form] = Form.useForm();
  const [searchParams, setSearchParams] = useState({ 
    search: '', 
    status: undefined as string | undefined, 
  });

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await etaApi.listOrders({ page: 1, page_size: 100, ...searchParams });
      setOrders(res.data.items || []);
    } catch (error: any) {
      console.error('Failed to load orders:', error);
      message.error('加载失败: ' + (error.response?.data?.detail || error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [searchParams]);

  const handleAdd = () => {
    setEditingOrder(null);
    form.resetFields();
    form.setFieldsValue({ status: 'processing', source: 'xianyu' });
    setModalVisible(true);
  };

  const handleEdit = (record: EtaOrder) => {
    setEditingOrder(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handlePreview = (url: string) => {
    setPreviewUrl(url);
    setPreviewVisible(true);
  };

  const handleDownload = (url: string) => {
    window.open(url, '_blank');
  };

  const handleDelete = async (id: string) => {
    try {
      await etaApi.deleteOrder(id);
      message.success('删除成功');
      loadOrders();
    } catch (error: any) {
      message.error('删除失败: ' + (error.response?.data?.detail || error.message));
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingOrder) {
        await etaApi.updateOrder(editingOrder.id, values);
        message.success('更新成功');
      } else {
        await etaApi.createOrder(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadOrders();
    } catch (error: any) {
      console.error('Failed to save:', error);
      message.error('保存失败: ' + (error.response?.data?.detail || error.message || '未知错误'));
    }
  };

  const handleSearch = (values: { search: string; status: string | undefined }) => {
    setSearchParams(values);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processing': return 'blue';
      case 'completed': return 'green';
      case 'cancelled': return 'red';
      case 'failed': return 'gray';
      default: return 'default';
    }
  };

  const getStatusName = (status: string) => {
    switch (status) {
      case 'processing': return '办理中';
      case 'completed': return '已完成';
      case 'cancelled': return '已取消';
      case 'failed': return '失败';
      default: return status;
    }
  };

  const getGenderName = (gender: string) => {
    switch (gender) {
      case 'male': return '男';
      case 'female': return '女';
      default: return gender || '-';
    }
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'user_name',
      key: 'user_name',
      width: 100,
    },
    {
      title: '出生日期',
      dataIndex: 'birth_date',
      key: 'birth_date',
      width: 120,
      render: (date: string) => date || '-',
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      width: 80,
      render: (gender: string) => getGenderName(gender),
    },
    {
      title: 'ETA下载链接',
      dataIndex: 'result_pdf_url',
      key: 'result_pdf_url',
      width: 150,
      render: (url: string) => url ? (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => handlePreview(url)}>
            预览
          </Button>
          <Button type="link" icon={<DownloadOutlined />} onClick={() => handleDownload(url)}>
            下载
          </Button>
        </Space>
      ) : '-',
    },
    {
      title: '下单时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => <Tag color={getStatusColor(status)}>{getStatusName(status)}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: EtaOrder) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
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
    <div style={{ padding: 24 }}>
      <Card>
        <Form layout="inline" onFinish={handleSearch} style={{ marginBottom: 16 }}>
          <Form.Item name="search" label="搜索">
            <Input placeholder="姓名" style={{ width: 200 }} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select placeholder="选择状态" allowClear style={{ width: 120 }}>
              <Option value="processing">办理中</Option>
              <Option value="completed">已完成</Option>
              <Option value="cancelled">已取消</Option>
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
              添加订单
            </Button>
          </Form.Item>
        </Form>

        <Table
          columns={columns}
          dataSource={orders}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 20 }}
        />
      </Card>

      <Modal
        title={editingOrder ? '编辑订单' : '添加订单'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="user_name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="birth_date" label="出生日期">
            <Input placeholder="如: 1999.5.6" />
          </Form.Item>
          <Form.Item name="gender" label="性别">
            <Select placeholder="请选择性别">
              <Option value="male">男</Option>
              <Option value="female">女</Option>
            </Select>
          </Form.Item>
          <Form.Item name="passport_name" label="护照姓名">
            <Input />
          </Form.Item>
          <Form.Item name="passport_number" label="护照号码">
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input />
          </Form.Item>
          <Form.Item name="eta_id" label="ETA ID">
            <Input />
          </Form.Item>
          <Form.Item name="result_pdf_url" label="ETA下载链接">
            <Input />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select>
              <Option value="processing">办理中</Option>
              <Option value="completed">已完成</Option>
              <Option value="cancelled">已取消</Option>
              <Option value="failed">失败</Option>
            </Select>
          </Form.Item>
          <Form.Item name="source" label="订单来源">
            <Select disabled>
              <Option value="xianyu">闲鱼应用</Option>
            </Select>
          </Form.Item>
          <Form.Item name="order_no" label="订单号">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="预览PDF"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={[
          <Button key="download" type="primary" icon={<DownloadOutlined />} onClick={() => handleDownload(previewUrl)}>
            下载
          </Button>,
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            关闭
          </Button>
        ]}
        width={800}
      >
        <iframe
          src={previewUrl}
          style={{ width: '100%', height: '600px', border: 'none' }}
          title="PDF Preview"
        />
      </Modal>
    </div>
  );
};

export default EtaOrderListPage;
