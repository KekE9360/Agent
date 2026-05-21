import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card } from 'antd'
import { StopOutlined } from '@ant-design/icons'

interface EndNodeData {
  name: string
}

const EndNode: React.FC<NodeProps<EndNodeData>> = ({ data, selected }) => {
  return (
    <Card
      size="small"
      className={`min-w-[150px] ${selected ? 'border-blue-500 border-2' : ''}`}
      style={{ background: '#fff1f0' }}
    >
      <Handle type="target" position={Position.Top} className="!bg-blue-500" />
      <div className="flex items-center">
        <StopOutlined className="text-red-500 mr-2" />
        <span className="font-medium">{data.name || '结束'}</span>
      </div>
    </Card>
  )
}

export default EndNode
