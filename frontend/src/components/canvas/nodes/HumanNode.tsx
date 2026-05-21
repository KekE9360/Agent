import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card, Tag } from 'antd'
import { UserSwitchOutlined } from '@ant-design/icons'

interface HumanNodeData {
  name: string
  reason?: string
}

const HumanNode: React.FC<NodeProps<HumanNodeData>> = ({ data, selected }) => {
  return (
    <Card
      size="small"
      className={`min-w-[180px] ${selected ? 'border-blue-500 border-2' : ''}`}
      style={{ background: '#f6ffed' }}
    >
      <Handle type="target" position={Position.Top} className="!bg-blue-500" />
      <div className="flex items-center mb-2">
        <UserSwitchOutlined className="text-green-500 mr-2" />
        <span className="font-medium">{data.name || '转人工'}</span>
      </div>
      {data.reason && <Tag color="green">{data.reason}</Tag>}
      <Handle type="source" position={Position.Bottom} className="!bg-blue-500" />
    </Card>
  )
}

export default HumanNode
