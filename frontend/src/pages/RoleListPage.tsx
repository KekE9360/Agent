import React from 'react'
import { Card } from 'antd'
import { TeamOutlined } from '@ant-design/icons'

const RoleListPage: React.FC = () => {
  return (
    <div>
      <Card title={<div style={{ display: 'flex', alignItems: 'center' }}><TeamOutlined style={{ marginRight: 8 }} />角色管理</div>}>
        <p>角色管理页面</p>
      </Card>
    </div>
  )
}

export default RoleListPage
