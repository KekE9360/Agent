import React, { useState, useEffect } from 'react'
import { ProTable, ProColumns } from '@ant-design/pro-components'
import { Card, Space, Button, Tag, Select, Input, Popconfirm, App, Modal, Descriptions, Divider, Alert } from 'antd'
import { EyeOutlined, DeleteOutlined, CheckOutlined, CloseOutlined, PlayCircleOutlined, SyncOutlined } from '@ant-design/icons'
import type { DigitalVideo } from '../services/digital'
import { digitalApi } from '../services/digital'

const { Search } = Input

const typeOptions = [
  { label: '全部类型', value: '' },
  { label: '视频', value: 'video' },
  { label: '字幕', value: 'subtitle' },
  { label: '音频', value: 'audio' },
]

const statusOptions = [
  { label: '全部状态', value: '' },
  { label: '待审核', value: 'pending' },
  { label: '审核中', value: 'reviewing' },
  { label: '通过', value: 'approved' },
  { label: '驳回', value: 'rejected' },
]

const analysisStatusOptions = [
  { label: '全部', value: '' },
  { label: '待分析', value: 'pending' },
  { label: '分析中', value: 'analyzing' },
  { label: '已完成', value: 'completed' },
]

const DigitalVideoListPage: React.FC = () => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [videos, setVideos] = useState<DigitalVideo[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [analysisStatus, setAnalysisStatus] = useState('')
  const [selectedVideo, setSelectedVideo] = useState<DigitalVideo | null>(null)
  const [modalVisible, setModalVisible] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)

  const loadVideos = async () => {
    setLoading(true)
    try {
      const response = await digitalApi.listVideos({
        page: current,
        page_size: pageSize,
        search: search || undefined,
        type: type || undefined,
        status: status || undefined,
        analysis_status: analysisStatus || undefined,
      })
      setVideos(response.data.items)
      setTotal(response.data.total)
    } catch (error: any) {
      message.error(error.response?.data?.detail || '加载视频失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadVideos()
  }, [current, pageSize, search, type, status, analysisStatus])

  const handleDelete = async (id: string) => {
    try {
      await digitalApi.deleteVideo(id)
      message.success('删除成功')
      loadVideos()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '删除失败')
    }
  }

  const handleAnalyze = async (video: DigitalVideo) => {
    setAnalyzing(true)
    try {
      await digitalApi.analyzeVideo(video.id)
      message.success('分析完成')
      loadVideos()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '分析失败')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleConfirm = async (video: DigitalVideo, confirmed: boolean) => {
    try {
      await digitalApi.confirmVideo(video.id, confirmed)
      if (confirmed) {
        message.success('已确认，开始处理视频')
      } else {
        message.info('已取消确认')
      }
      loadVideos()
    } catch (error: any) {
      message.error(error.response?.data?.detail || '操作失败')
    }
  }

  const showAnalysisDetail = (video: DigitalVideo) => {
    setSelectedVideo(video)
    setModalVisible(true)
  }

  const getTypeTag = (type: string) => {
    const colorMap: Record<string, string> = {
      video: 'blue',
      subtitle: 'purple',
      audio: 'orange',
    }
    const nameMap: Record<string, string> = {
      video: '视频',
      subtitle: '字幕',
      audio: '音频',
    }
    return <Tag color={colorMap[type]}>{nameMap[type] || type}</Tag>
  }

  const getStatusTag = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'default',
      reviewing: 'processing',
      approved: 'success',
      rejected: 'error',
    }
    const nameMap: Record<string, string> = {
      pending: '待审核',
      reviewing: '审核中',
      approved: '通过',
      rejected: '驳回',
    }
    return <Tag color={colorMap[status]}>{nameMap[status] || status}</Tag>
  }

  const getAnalysisStatusTag = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'default',
      analyzing: 'processing',
      completed: 'success',
    }
    const nameMap: Record<string, string> = {
      pending: '待分析',
      analyzing: '分析中',
      completed: '已完成',
    }
    return <Tag color={colorMap[status] || 'default'}>{nameMap[status] || status}</Tag>
  }

  const getProcessedStatusTag = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'default',
      processing: 'processing',
      completed: 'success',
      failed: 'error',
    }
    const nameMap: Record<string, string> = {
      pending: '待处理',
      processing: '处理中',
      completed: '已完成',
      failed: '失败',
    }
    return <Tag color={colorMap[status] || 'default'}>{nameMap[status] || status}</Tag>
  }

  const columns: ProColumns<DigitalVideo>[] = [
    {
      title: '素材ID',
      dataIndex: 'id',
      key: 'id',
      width: 220,
      ellipsis: true,
    },
    {
      title: '素材名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '上传用户',
      dataIndex: 'username',
      key: 'username',
      width: 120,
      render: (_: any, record: DigitalVideo) => record.username || '-',
    },
    {
      title: '素材类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (_: any, record: DigitalVideo) => getTypeTag(record.type),
    },
    {
      title: '文件大小',
      dataIndex: 'file_size',
      key: 'file_size',
      width: 100,
      render: (_: any, record: DigitalVideo) => record.file_size ? `${(record.file_size / 1024 / 1024).toFixed(2)} MB` : '-',
    },
    {
      title: '时长',
      dataIndex: 'duration',
      key: 'duration',
      width: 80,
      render: (_: any, record: DigitalVideo) => record.duration ? `${Math.floor(record.duration / 60)}:${(record.duration % 60).toString().padStart(2, '0')}` : '-',
    },
    {
      title: '分析状态',
      dataIndex: 'analysis_status',
      key: 'analysis_status',
      width: 100,
      render: (_: any, record: DigitalVideo) => getAnalysisStatusTag(record.analysis_status || 'pending'),
    },
    {
      title: '处理状态',
      dataIndex: 'processed_status',
      key: 'processed_status',
      width: 100,
      render: (_: any, record: DigitalVideo) => getProcessedStatusTag(record.processed_status || 'pending'),
    },
    {
      title: '审核状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (_: any, record: DigitalVideo) => getStatusTag(record.status),
    },
    {
      title: '上传时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (_: any, record: DigitalVideo) => new Date(record.created_at).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => showAnalysisDetail(record)}>
            详情
          </Button>
          {record.analysis_status === 'pending' && (
            <Button type="link" icon={<SyncOutlined spin={analyzing} />} onClick={() => handleAnalyze(record)} loading={analyzing}>
              分析
            </Button>
          )}
          {record.analysis_status === 'completed' && !record.user_confirmed && (
            <>
              <Button type="link" icon={<CheckOutlined />} onClick={() => handleConfirm(record, true)}>
                确认
              </Button>
              <Button type="link" danger icon={<CloseOutlined />} onClick={() => handleConfirm(record, false)}>
                拒绝
              </Button>
            </>
          )}
          {record.processed_status === 'completed' && record.processed_url && (
            <Button type="link" icon={<PlayCircleOutlined />}>
              查看处理后
            </Button>
          )}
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
        <ProTable<DigitalVideo>
          columns={columns}
          dataSource={videos}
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
              placeholder="素材类型"
              style={{ width: 120 }}
              allowClear
              value={type}
              onChange={(value) => {
                setType(value)
                setCurrent(1)
              }}
              options={typeOptions}
            />,
            <Select
              key="status"
              placeholder="审核状态"
              style={{ width: 120 }}
              allowClear
              value={status}
              onChange={(value) => {
                setStatus(value)
                setCurrent(1)
              }}
              options={statusOptions}
            />,
            <Select
              key="analysisStatus"
              placeholder="分析状态"
              style={{ width: 120 }}
              allowClear
              value={analysisStatus}
              onChange={(value) => {
                setAnalysisStatus(value)
                setCurrent(1)
              }}
              options={analysisStatusOptions}
            />,
            <Search
              key="search"
              placeholder="搜索素材ID、名称"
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
        title="视频分析详情"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
      >
        {selectedVideo && (
          <>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="素材名称">{selectedVideo.name}</Descriptions.Item>
              <Descriptions.Item label="上传用户">{selectedVideo.username || '-'}</Descriptions.Item>
              <Descriptions.Item label="素材类型">{getTypeTag(selectedVideo.type)}</Descriptions.Item>
              <Descriptions.Item label="文件大小">
                {selectedVideo.file_size ? `${(selectedVideo.file_size / 1024 / 1024).toFixed(2)} MB` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="时长">
                {selectedVideo.duration ? `${Math.floor(selectedVideo.duration / 60)}:${(selectedVideo.duration % 60).toString().padStart(2, '0')}` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="分析状态">
                {getAnalysisStatusTag(selectedVideo.analysis_status || 'pending')}
              </Descriptions.Item>
              <Descriptions.Item label="处理状态" span={2}>
                {getProcessedStatusTag(selectedVideo.processed_status || 'pending')}
              </Descriptions.Item>
            </Descriptions>

            {selectedVideo.analysis_status === 'completed' && (
              <>
                <Divider>分析结果</Divider>
                {selectedVideo.analysis_issues && selectedVideo.analysis_issues !== '未发现问题' && (
                  <Alert
                    type="warning"
                    message="发现的问题"
                    description={
                      <ul style={{ margin: 0, paddingLeft: 20 }}>
                        {selectedVideo.analysis_issues.split(',').map((issue, idx) => (
                          <li key={idx}>{issue}</li>
                        ))}
                      </ul>
                    }
                    style={{ marginBottom: 16 }}
                  />
                )}
                {selectedVideo.analysis_suggestions && (
                  <Alert
                    type="success"
                    message="优化建议"
                    description={selectedVideo.analysis_suggestions}
                    style={{ marginBottom: 16 }}
                  />
                )}
                {!selectedVideo.user_confirmed && (
                  <div style={{ textAlign: 'center', marginTop: 16 }}>
                    <Button type="primary" icon={<CheckOutlined />} onClick={() => {
                      handleConfirm(selectedVideo, true)
                      setModalVisible(false)
                    }} style={{ marginRight: 8 }}>
                      确认并开始处理
                    </Button>
                    <Button icon={<CloseOutlined />} onClick={() => {
                      handleConfirm(selectedVideo, false)
                      setModalVisible(false)
                    }}>
                      取消
                    </Button>
                  </div>
                )}
                {selectedVideo.user_confirmed && selectedVideo.processed_status === 'processing' && (
                  <Alert
                    type="info"
                    message="视频处理中"
                    description="视频正在后台处理中，请稍候..."
                    style={{ marginTop: 16 }}
                  />
                )}
                {selectedVideo.processed_status === 'completed' && selectedVideo.processed_url && (
                  <Alert
                    type="success"
                    message="处理完成"
                    description="视频已处理完成，可以查看处理后的视频"
                    style={{ marginTop: 16 }}
                  />
                )}
              </>
            )}
          </>
        )}
      </Modal>
    </div>
  )
}

export default DigitalVideoListPage
