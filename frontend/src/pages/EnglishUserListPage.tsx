import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, InputNumber, Space, Tag, message, Popconfirm, Avatar } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { englishApi, EnglishUser } from '@/services/english';

const { Option } = Select;

const EnglishUserListPage: React.FC = () => {
  const [users, setUsers] = useState<EnglishUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<EnglishUser | null>(null);
  const [form] = Form.useForm();
  const [searchParams, setSearchParams] = useState({ search: '', status: undefined as string | undefined, credit_status: undefined as string | undefined });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await englishApi.listUsers({ page: 1, page_size: 100, ...searchParams });
      setUsers(res.data.items || []);
    } catch (error: any) {
      console.error('Failed to load users:', error);
      message.error('加载失败: ' + (error.response?.data?.detail || error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [searchParams]);

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    form.setFieldsValue({ status: 'active', credit_status: 'pending', credit_points: 0 });
    setModalVisible(true);
  };

  const handleEdit = (record: EnglishUser) => {
    setEditingUser(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await englishApi.deleteUser(id);
      message.success('删除成功');
      loadUsers();
    } catch (error: any) {
      message.error('删除失败: ' + (error.response?.data?.detail || error.message));
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingUser) {
        await englishApi.updateUser(editingUser.id, values);
        message.success('更新成功');
      } else {
        await englishApi.createUser(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadUsers();
    } catch (error: any) {
      console.error('Failed to save:', error);
      message.error('保存失败: ' + (error.response?.data?.detail || error.message || '未知错误'));
    }
  };

  const handleSearch = (values: { search: string; status: string | undefined; credit_status: string | undefined }) => {
    setSearchParams(values);
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'green' : 'red';
  };

  const getCreditStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'orange';
      case 'credited': return 'green';
      case 'failed': return 'red';
      default: return 'default';
    }
  };

  const columns = [
    {
      title: '头像',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 60,
      render: (avatar: string) => avatar ? <Avatar src={avatar} /> : <Avatar>?</Avatar>,
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '微信昵称',
      dataIndex: 'wechat_nickname',
      key: 'wechat_nickname',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
    },
    {
      title: '爱好标签',
      dataIndex: 'hobby_tags',
      key: 'hobby_tags',
      render: (tags: string) => tags ? tags.split(',').map((tag, i) => <Tag key={i} color="blue">{tag.trim()}</Tag>) : '-',
    },
    {
      title: '英点余额',
      dataIndex: 'credit_points',
      key: 'credit_points',
      sorter: (a: EnglishUser, b: EnglishUser) => a.credit_points - b.credit_points,
    },
    {
      title: '英点状态',
      dataIndex: 'credit_status',
      key: 'credit_status',
      render: (status: string) => <Tag color={getCreditStatusColor(status)}>{status === 'pending' ? '待到账' : status === 'credited' ? '已到账' : '失败'}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <Tag color={getStatusColor(status)}>{status === 'active' ? '启用' : '禁用'}</Tag>,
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
      render: (_: any, record: EnglishUser) => (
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
    <Card>
      <Form layout="inline" onFinish={handleSearch} style={{ marginBottom: 16 }}>
        <Form.Item name="search" label="搜索">
          <Input placeholder="用户名/微信昵称" style={{ width: 200 }} />
        </Form.Item>
        <Form.Item name="status" label="状态">
          <Select placeholder="选择状态" allowClear style={{ width: 120 }}>
            <Option value="active">启用</Option>
            <Option value="disabled">禁用</Option>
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
            添加用户
          </Button>
        </Form.Item>
      </Form>

      <Table
        columns={columns}
        dataSource={users}
        loading={loading}
        rowKey="id"
        pagination={{ total: users.length, pageSize: 100 }}
      />

      <Modal
        title={editingUser ? '编辑用户' : '添加用户'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="wechat_nickname" label="微信昵称">
            <Input />
          </Form.Item>
          <Form.Item name="avatar" label="头像URL">
            <Input />
          </Form.Item>
          <Form.Item name="openid" label="OpenID">
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input />
          </Form.Item>
          <Form.Item name="age" label="年龄">
            <InputNumber min={1} max={150} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="hobby_tags" label="爱好标签">
            <Input placeholder="多个标签用逗号分隔" />
          </Form.Item>
          <Form.Item name="credit_points" label="英点余额">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="credit_status" label="英点状态">
            <Select>
              <Option value="pending">待到账</Option>
              <Option value="credited">已到账</Option>
              <Option value="failed">失败</Option>
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select>
              <Option value="active">启用</Option>
              <Option value="disabled">禁用</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default EnglishUserListPage;
