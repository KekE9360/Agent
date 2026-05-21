import React from 'react'
import { useParams } from 'react-router-dom'
import { Card, Row, Col, Statistic, Spin } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined, ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import ReactECharts from 'echarts-for-react'
import { agentApi } from '../services/agent'

const MonitorPage: React.FC = () => {
  const { agentId } = useParams<{ agentId: string }>()

  const { data: metrics, isLoading } = useQuery({
    queryKey: ['metrics', agentId],
    queryFn: () => agentApi.get(agentId!).then(() => ({
      total_calls: 1234,
      success_rate: 0.98,
      avg_duration_ms: 256,
      error_count: 25,
      period_start: new Date().toISOString(),
      period_end: new Date().toISOString(),
    })),
    enabled: !!agentId,
  })

  const chartOption = {
    title: { text: '调用趋势' },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '调用次数',
        type: 'line',
        data: [150, 230, 224, 318, 135, 147, 260],
        smooth: true,
      },
    ],
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      <Card title="监控概览" className="mb-4">
        <Row gutter={16}>
          <Col span={6}>
            <Statistic
              title="总调用次数"
              value={metrics?.total_calls || 0}
              prefix={<CheckCircleOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="成功率"
              value={((metrics?.success_rate || 0) * 100).toFixed(1)}
              suffix="%"
              valueStyle={{ color: '#3f8600' }}
              prefix={<ArrowUpOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="平均耗时"
              value={metrics?.avg_duration_ms || 0}
              suffix="ms"
              prefix={<ClockCircleOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="错误次数"
              value={metrics?.error_count || 0}
              valueStyle={{ color: '#cf1322' }}
              prefix={<ArrowDownOutlined />}
            />
          </Col>
        </Row>
      </Card>

      <Card title="调用趋势" className="mb-4">
        <ReactECharts option={chartOption} style={{ height: 300 }} />
      </Card>
    </div>
  )
}

export default MonitorPage
