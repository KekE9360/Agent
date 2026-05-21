import React from 'react'
import { Card } from 'antd'
import { FileSearchOutlined } from '@ant-design/icons'

const SystemLogPage: React.FC = () => {
  return (
    <div>
      <Card title={<div style={{ display: 'flex', alignItems: 'center' }}><FileSearchOutlined style={{ marginRight: 8 }} />系统日志</div>}>
        <p>系统日志页面</p>
      </Card>
    </div>
  )
}

export default SystemLogPage
