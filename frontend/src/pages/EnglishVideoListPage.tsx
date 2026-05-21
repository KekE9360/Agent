import React, { useEffect, useState } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, InputNumber, Space, Tag, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { englishApi, EnglishVideo } from '@/services/english';

const { Option } = Select;
const { TextArea } = Input;

const EnglishVideoListPage: React.FC = () => {
  const [videos, setVideos] = useState<EnglishVideo[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingVideo, setEditingVideo] = useState<EnglishVideo | null>(null);
  const [form] = Form.useForm();
  const [searchParams, setSearchParams] = useState({ 
    search: '', 
    theme: undefined as string | undefined, 
    hobby_tags: undefined as string | undefined,
    difficulty_tags: undefined as string | undefined,
    status: undefined as string | undefined 
  });

  const loadVideos = async () => {
    setLoading(true);
    try {
      const res = await englishApi.listVideos({ page: 1, page_size: 100, ...searchParams });
      setVideos(res.data.items || []);
    } catch (error: any) {
      console.error('Failed to load videos:', error);
      message.error('加载失败: ' + (error.response?.data?.detail || error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, [searchParams]);

  const handleAdd = () => {
    setEditingVideo(null);
    form.resetFields();
    form.setFieldsValue({ status: 'draft', credit_cost: 10 });
    setModalVisible(true);
  };

  const handleEdit = (record: EnglishVideo) => {
    setEditingVideo(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await englishApi.deleteVideo(id);
      message.success('删除成功');
      loadVideos();
    } catch (error: any) {
      message.error('删除失败: ' + (error.response?.data?.detail || error.message));
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingVideo) {
        await englishApi.updateVideo(editingVideo.id, values);
        message.success('更新成功');
      } else {
        await englishApi.createVideo(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadVideos();
    } catch (error: any) {
      console.error('Failed to save:', error);
      message.error('保存失败: ' + (error.response?.data?.detail || error.message || '未知错误'));
    }
  };

  const handleSearch = (values: { 
    search: string; 
    theme: string | undefined; 
    hobby_tags: string | undefined;
    difficulty_tags: string | undefined;
    status: string | undefined 
  }) => {
    setSearchParams(values);
  };

  const handlePublish = async (id: string) => {
    try {
      await englishApi.publishVideo(id);
      message.success('发布成功');
      loadVideos();
    } catch (error: any) {
      message.error('发布失败: ' + (error.response?.data?.detail || error.message));
    }
  };

  const handleUnpublish = async (id: string) => {
    try {
      await englishApi.unpublishVideo(id);
      message.success('下架成功');
      loadVideos();
    } catch (error: any) {
      message.error('下架失败: ' + (error.response?.data?.detail || error.message));
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'published' ? 'green' : 'orange';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'green';
      case 'intermediate': return 'orange';
      case 'advanced': return 'red';
      default: return 'default';
    }
  };

  const columns = [
    {
      title: '视频ID',
      dataIndex: 'id',
      key: 'id',
      width: 100,
      render: (id: string) => id.substring(0, 8),
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: '主题',
      dataIndex: 'theme',
      key: 'theme',
      render: (theme: string) => theme || '-',
    },
    {
      title: '爱好标签',
      dataIndex: 'hobby_tags',
      key: 'hobby_tags',
      render: (tags: string) => tags ? tags.split(',').map((tag, i) => <Tag key={i} color="blue">{tag.trim()}</Tag>) : '-',
    },
    {
      title: '难度标签',
      dataIndex: 'difficulty_tags',
      key: 'difficulty_tags',
      render: (difficulty: string) => {
        const map: Record<string, string> = {
          beginner: '初级',
          intermediate: '中级',
          advanced: '高级',
        };
        return <Tag color={getDifficultyColor(difficulty)}>{map[difficulty] || difficulty || '-'}</Tag>;
      },
    },
    {
      title: '时长',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration: number) => duration ? `${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')}` : '-',
    },
    {
      title: '所需英点',
      dataIndex: 'credit_cost',
      key: 'credit_cost',
      render: (credits: number) => <Tag color="purple">{credits} 英点</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <Tag color={getStatusColor(status)}>{status === 'published' ? '已上架' : '待上架'}</Tag>,
    },
    {
      title: '浏览量',
      dataIndex: 'view_count',
      key: 'view_count',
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
      render: (_: any, record: EnglishVideo) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          {record.status === 'draft' ? (
            <Button type="link" icon={<CheckOutlined />} onClick={() => handlePublish(record.id)}>
              上架
            </Button>
          ) : (
            <Button type="link" icon={<CloseOutlined />} onClick={() => handleUnpublish(record.id)}>
              下架
            </Button>
          )}
          {record.status === 'draft' && (
            <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
              <Button type="link" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <Form layout="inline" onFinish={handleSearch} style={{ marginBottom: 16 }}>
        <Form.Item name="search" label="搜索">
          <Input placeholder="视频ID/标题" style={{ width: 200 }} />
        </Form.Item>
        <Form.Item name="theme" label="主题">
          <Select placeholder="主题" allowClear style={{ width: 120 }}>
            <Option value="conversation">对话</Option>
            <Option value="grammar">语法</Option>
            <Option value="vocabulary">词汇</Option>
            <Option value="listening">听力</Option>
            <Option value="speaking">口语</Option>
          </Select>
        </Form.Item>
        <Form.Item name="hobby_tags" label="爱好标签">
          <Select placeholder="爱好标签" allowClear style={{ width: 120 }}>
            <Option value="travel">旅行</Option>
            <Option value="music">音乐</Option>
            <Option value="sports">运动</Option>
            <Option value="food">美食</Option>
            <Option value="tech">科技</Option>
          </Select>
        </Form.Item>
        <Form.Item name="difficulty_tags" label="难度">
          <Select placeholder="难度" allowClear style={{ width: 120 }}>
            <Option value="beginner">初级</Option>
            <Option value="intermediate">中级</Option>
            <Option value="advanced">高级</Option>
          </Select>
        </Form.Item>
        <Form.Item name="status" label="状态">
          <Select placeholder="状态" allowClear style={{ width: 120 }}>
            <Option value="draft">待上架</Option>
            <Option value="published">已上架</Option>
          </Select>
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
            搜索
          </Button>
        </Form.Item>
        <Form.Item>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加视频
          </Button>
        </Form.Item>
      </Form>

      <Table
        columns={columns}
        dataSource={videos}
        loading={loading}
        rowKey="id"
        pagination={{ total: videos.length, pageSize: 100 }}
      />

      <Modal
        title={editingVideo ? '编辑视频' : '添加视频'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入标题' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item name="url" label="视频URL" rules={[{ required: true, message: '请输入视频URL' }]}>
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="audio_url" label="音频URL">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="subtitle_url" label="字幕URL">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="theme" label="主题">
            <Select allowClear>
              <Option value="conversation">对话</Option>
              <Option value="grammar">语法</Option>
              <Option value="vocabulary">词汇</Option>
              <Option value="listening">听力</Option>
              <Option value="speaking">口语</Option>
            </Select>
          </Form.Item>
          <Form.Item name="hobby_tags" label="爱好标签">
            <Select mode="multiple" allowClear placeholder="选择爱好标签">
              <Option value="travel">旅行</Option>
              <Option value="music">音乐</Option>
              <Option value="sports">运动</Option>
              <Option value="food">美食</Option>
              <Option value="tech">科技</Option>
            </Select>
          </Form.Item>
          <Form.Item name="difficulty_tags" label="难度标签">
            <Select allowClear>
              <Option value="beginner">初级</Option>
              <Option value="intermediate">中级</Option>
              <Option value="advanced">高级</Option>
            </Select>
          </Form.Item>
          <Form.Item name="duration" label="时长(秒)">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="credit_cost" label="所需英点" rules={[{ required: true }]}>
            <InputNumber min={1} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select>
              <Option value="draft">待上架</Option>
              <Option value="published">已上架</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default EnglishVideoListPage;
