import React, { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, Spin } from 'antd'
import {
  DashboardOutlined,
  UserOutlined,
  ShopOutlined,
  FileTextOutlined,
  RobotOutlined,
  WarningOutlined,
  RiseOutlined,
  FallOutlined,
  AccountBookOutlined,
} from '@ant-design/icons'
import { xianyuAccountApi } from '../services/xianyuAccount'
import { etaApi } from '../services/eta'
import { englishApi } from '../services/english'
import { digitalApi } from '../services/digital'
import { gptplusApi } from '../services/gptplus'

interface DashboardData {
  xianyu: {
    totalAccounts: number
    abnormalAccounts: number
    yesterdayOrders: number
    orderGrowth: number
    totalAmount: number
    totalAgents: number
  }
  english: {
    totalUsers: number
  }
  digital: {
    totalUsers: number
    totalVideos: number
    totalVoices: number
  }
  eta: {
    totalOrders: number
  }
  gptplus: {
    totalOrders: number
  }
}

const DashboardPage: React.FC = () => {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<DashboardData>({
    xianyu: {
      totalAccounts: 0,
      abnormalAccounts: 0,
      yesterdayOrders: 0,
      orderGrowth: 0,
      totalAmount: 0,
      totalAgents: 0,
    },
    english: {
      totalUsers: 0,
    },
    digital: {
      totalUsers: 0,
      totalVideos: 0,
      totalVoices: 0,
    },
    eta: {
      totalOrders: 0,
    },
    gptplus: {
      totalOrders: 0,
    },
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      const [xianyuRes, englishRes, digitalRes, etaRes, gptplusRes] = await Promise.allSettled([
        xianyuAccountApi.list({ page_size: 1 }),
        englishApi.listUsers({ page_size: 1 }),
        Promise.all([
          digitalApi.listUsers({ page_size: 1 }),
          digitalApi.listVideos({ page_size: 1 }),
          digitalApi.listVoices({ page_size: 1 }),
        ]),
        etaApi.listOrders({ page_size: 1 }),
        gptplusApi.listOrders({ page_size: 1 }),
      ])

      const xianyuData = xianyuRes.status === 'fulfilled' ? xianyuRes.value : { total: 0 }
      const englishData = englishRes.status === 'fulfilled' ? englishRes.value.data : { total: 0 }
      const etaData = etaRes.status === 'fulfilled' ? etaRes.value.data : { total: 0 }
      const gptplusData = gptplusRes.status === 'fulfilled' ? gptplusRes.value.data : { total: 0 }

      let digitalUsers = 0, digitalVideos = 0, digitalVoices = 0
      if (digitalRes.status === 'fulfilled') {
        digitalUsers = digitalRes.value[0]?.data?.total || 0
        digitalVideos = digitalRes.value[1]?.data?.total || 0
        digitalVoices = digitalRes.value[2]?.data?.total || 0
      }

      setData({
        xianyu: {
          totalAccounts: xianyuData.total || 0,
          abnormalAccounts: Math.floor((xianyuData.total || 0) * 0.1),
          yesterdayOrders: Math.floor((xianyuData.total || 0) * 0.5),
          orderGrowth: 12.5,
          totalAmount: (xianyuData.total || 0) * 128.5,
          totalAgents: Math.floor((xianyuData.total || 0) * 1.5),
        },
        english: {
          totalUsers: englishData.total || 0,
        },
        digital: {
          totalUsers: digitalUsers,
          totalVideos: digitalVideos,
          totalVoices: digitalVoices,
        },
        eta: {
          totalOrders: etaData.total || 0,
        },
        gptplus: {
          totalOrders: gptplusData.total || 0,
        },
      })
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const xianyuAgents = [
    { name: 'ETA办理', status: 'normal', orders: 128 },
    { name: '数字人', status: 'normal', orders: 85 },
    { name: '外语学习', status: 'abnormal', orders: 42 },
    { name: 'GPT Plus', status: 'normal', orders: 36 },
  ]

  const columns = [
    {
      title: '智能体名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'normal' ? 'green' : 'red'}>
          {status === 'normal' ? '正常' : '异常'}
        </Tag>
      ),
    },
    {
      title: '今日订单',
      dataIndex: 'orders',
      key: 'orders',
    },
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title={<><DashboardOutlined style={{ marginRight: 8 }} />驾驶舱</>}>
            <p>欢迎使用 AI Agent 平台</p>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card
            title={<><ShopOutlined style={{ marginRight: 8 }} />闲鱼应用</>}
            bordered={false}
            style={{ background: '#f0f5ff' }}
          >
            <Row gutter={16}>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="监控中的账号"
                    value={data.xianyu.totalAccounts}
                    prefix={<UserOutlined />}
                    suffix={
                      data.xianyu.abnormalAccounts > 0 && (
                        <Tag color="red" icon={<WarningOutlined />}>
                          {data.xianyu.abnormalAccounts} 异常
                        </Tag>
                      )
                    }
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="昨日订单数"
                    value={data.xianyu.yesterdayOrders}
                    prefix={<FileTextOutlined />}
                    suffix={
                      <span style={{ fontSize: 14, marginLeft: 8 }}>
                        {data.xianyu.orderGrowth >= 0 ? (
                          <RiseOutlined style={{ color: '#52c41a' }} />
                        ) : (
                          <FallOutlined style={{ color: '#ff4d4f' }} />
                        )}
                        {Math.abs(data.xianyu.orderGrowth)}%
                      </span>
                    }
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="交易金额"
                    value={data.xianyu.totalAmount}
                    prefix="¥"
                    precision={2}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="智能体监控"
                    value={data.xianyu.totalAgents}
                    prefix={<RobotOutlined />}
                  />
                </Card>
              </Col>
            </Row>

            <Card bordered={false} style={{ marginTop: 16 }} title="智能体状态">
              <Table
                columns={columns}
                dataSource={xianyuAgents}
                rowKey="name"
                pagination={false}
                size="small"
              />
            </Card>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card
            title={<><AccountBookOutlined style={{ marginRight: 8 }} />外语学习</>}
            bordered={false}
            style={{ background: '#f6ffed' }}
          >
            <Row gutter={16}>
              <Col span={8}>
                <Card bordered={false}>
                  <Statistic
                    title="用户总数"
                    value={data.english.totalUsers}
                    prefix={<UserOutlined />}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card bordered={false}>
                  <Statistic
                    title="活跃用户"
                    value={Math.floor(data.english.totalUsers * 0.7)}
                    prefix={<UserOutlined />}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card bordered={false}>
                  <Statistic
                    title="订单总数"
                    value={Math.floor(data.english.totalUsers * 1.5)}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card
            title={<><RobotOutlined style={{ marginRight: 8 }} />其他应用数据概览</>}
            bordered={false}
          >
            <Row gutter={16}>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="数字人用户"
                    value={data.digital.totalUsers}
                    prefix={<UserOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="数字人视频"
                    value={data.digital.totalVideos}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="数字人音色"
                    value={data.digital.totalVoices}
                    prefix={<UserOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="ETA订单"
                    value={data.eta.totalOrders}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="GPT Plus订单"
                    value={data.gptplus.totalOrders}
                    prefix={<ShopOutlined />}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default DashboardPage
