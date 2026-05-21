import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card, Tag } from 'antd'
import { ThunderboltOutlined } from '@ant-design/icons'

interface SkillNodeData {
  name: string
  skill_id?: string
  category?: string
  config?: Record<string, unknown>
}

const categoryColors: Record<string, string> = {
  customer_service: 'blue',
  order: 'green',
  product: 'orange',
  marketing: 'purple',
  data: 'cyan',
  system: 'default',
}

const categoryLabels: Record<string, string> = {
  customer_service: '客服',
  order: '订单',
  product: '商品',
  marketing: '营销',
  data: '数据',
  system: '系统',
}

const SkillNode: React.FC<NodeProps<SkillNodeData>> = ({ data, selected }) => {
  return (
    <Card
      size="small"
      className={`min-w-[180px] ${selected ? 'border-blue-500 border-2' : ''}`}
      style={{ background: '#fff' }}
    >
      <Handle type="target" position={Position.Top} className="!bg-blue-500" />
      <div className="flex items-center mb-2">
        <ThunderboltOutlined className="text-blue-500 mr-2" />
        <span className="font-medium">{data.name || 'Skill'}</span>
      </div>
      {data.category && (
        <Tag color={categoryColors[data.category] || 'default'}>
          {categoryLabels[data.category] || data.category}
        </Tag>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-blue-500" />
    </Card>
  )
}

export default SkillNode
