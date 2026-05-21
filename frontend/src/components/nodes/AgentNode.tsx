import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'

interface AgentNodeData {
  label: string
  type?: string
  skill?: {
    id: string
    name: string
    display_name?: string
    category: string
  }
  config?: any
}

const AgentNode: React.FC<NodeProps<AgentNodeData>> = ({ data, selected }) => {
  const getNodeColor = () => {
    if (data.type === 'start') return '#52c41a'
    if (data.skill?.category === 'customer_service') return '#1890ff'
    if (data.skill?.category === 'order') return '#52c41a'
    if (data.skill?.category === 'product') return '#fa8c16'
    if (data.skill?.category === 'marketing') return '#f5222d'
    return '#722ed1'
  }

  return (
    <div style={{
      padding: '10px 16px',
      borderRadius: 8,
      background: '#fff',
      border: selected ? `2px solid ${getNodeColor()}` : `1px solid ${getNodeColor()}`,
      boxShadow: selected ? `0 0 8px ${getNodeColor()}40` : '0 2px 4px rgba(0,0,0,0.1)',
      minWidth: 150,
    }}>
      {data.type !== 'start' && (
        <Handle 
          type="target" 
          position={Position.Top} 
          style={{ background: getNodeColor() }}
        />
      )}
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          width: 24,
          height: 24,
          borderRadius: 4,
          background: getNodeColor(),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: 12,
          fontWeight: 'bold'
        }}>
          {data.type === 'start' ? 'S' : 'N'}
        </div>
        <div>
          <div style={{ fontWeight: 500, fontSize: 13 }}>{data.label}</div>
          {data.skill && (
            <div style={{ fontSize: 11, color: '#999' }}>
              {data.skill.display_name || data.skill.name}
            </div>
          )}
        </div>
      </div>
      
      {data.type !== 'start' && (
        <Handle 
          type="source" 
          position={Position.Bottom} 
          style={{ background: getNodeColor() }}
        />
      )}
    </div>
  )
}

export default AgentNode
