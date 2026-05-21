import React, { useState } from 'react'
import { Input, Button, Tag, Space, Empty, Timeline } from 'antd'
import { SendOutlined, ClearOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons'
import api from '../../services/api'
import type { DebugExecuteResponse } from '../../types'

interface DebugPanelProps {
  agentId: string
}

const DebugPanel: React.FC<DebugPanelProps> = ({ agentId }) => {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [logs, setLogs] = useState<Array<{
    type: 'input' | 'output' | 'node' | 'error'
    content: string
    time: string
    details?: any
  }>>([])
  const [result, setResult] = useState<DebugExecuteResponse | null>(null)

  const handleSend = async () => {
    if (!input.trim()) return
    
    setLoading(true)
    setLogs(prev => [...prev, { 
      type: 'input', 
      content: input, 
      time: new Date().toLocaleTimeString() 
    }])
    
    try {
      const response = await api.post(`/debug/execute`, {
        agent_id: agentId,
        user_input: input,
      })
      
      const data = response.data
      setResult(data)
      
      setLogs(prev => [...prev, { 
        type: 'output', 
        content: data.output, 
        time: new Date().toLocaleTimeString() 
      }])
      
      if (data.nodes_executed?.length > 0) {
        data.nodes_executed.forEach((node: any) => {
          setLogs(prev => [...prev, {
            type: 'node',
            content: `执行节点: ${node.skill_name || node.node_id}`,
            time: new Date().toLocaleTimeString(),
            details: node
          }])
        })
      }
    } catch (error: any) {
      setLogs(prev => [...prev, { 
        type: 'error', 
        content: error.response?.data?.detail || '执行失败', 
        time: new Date().toLocaleTimeString() 
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setLogs([])
    setResult(null)
    setInput('')
  }

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'input':
        return <Tag color="blue">输入</Tag>
      case 'output':
        return <Tag color="green">输出</Tag>
      case 'node':
        return <Tag color="orange">节点</Tag>
      case 'error':
        return <Tag color="red">错误</Tag>
      default:
        return null
    }
  }

  return (
    <div style={{ height: 500, display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="输入测试内容..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onSearch={handleSend}
          enterButton={<SendOutlined />}
          loading={loading}
          disabled={loading}
        />
      </div>
      
      <div style={{ flex: 1, overflow: 'auto', background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
        {logs.length === 0 ? (
          <Empty description="输入内容开始调试" />
        ) : (
          <Timeline
            items={logs.map((log, index) => ({
              dot: getLogIcon(log.type),
              children: (
                <div key={index}>
                  <div>{log.content}</div>
                  {log.details && (
                    <pre style={{ fontSize: 11, color: '#666', marginTop: 4 }}>
                      {JSON.stringify(log.details, null, 2)}
                    </pre>
                  )}
                  <div style={{ fontSize: 11, color: '#999' }}>{log.time}</div>
                </div>
              ),
            }))}
          />
        )}
      </div>
      
      {result && (
        <div style={{ marginTop: 12, padding: 12, background: '#f0f5ff', borderRadius: 4 }}>
          <Space>
            <span>执行状态:</span>
            {result.status === 'success' ? (
              <Tag icon={<CheckCircleOutlined />} color="success">成功</Tag>
            ) : (
              <Tag icon={<CloseCircleOutlined />} color="error">失败</Tag>
            )}
            <span>耗时: {result.duration_ms}ms</span>
          </Space>
        </div>
      )}
      
      <div style={{ marginTop: 8, textAlign: 'right' }}>
        <Button icon={<ClearOutlined />} onClick={handleClear}>清空</Button>
      </div>
    </div>
  )
}

export default DebugPanel
