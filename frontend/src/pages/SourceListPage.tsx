import React from 'react'
import { Card } from 'antd'
import { InboxOutlined } from '@ant-design/icons'

const SourceListPage: React.FC = () => {
  return (
    <div>
      <Card title={<div style={{ display: 'flex', alignItems: 'center' }}><InboxOutlined style={{ marginRight: 8 }} />货源管理</div>}>
        <p>货源管理页面</p>
      </Card>
    </div>
  )
}

export default SourceListPage
