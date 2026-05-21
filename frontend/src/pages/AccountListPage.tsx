import React from 'react'
import { Card } from 'antd'
import { UserOutlined } from '@ant-design/icons'

const AccountListPage: React.FC = () => {
  return (
    <div>
      <Card title={<div style={{ display: 'flex', alignItems: 'center' }}><UserOutlined style={{ marginRight: 8 }} />账号管理</div>}>
        <p>账号管理页面</p>
      </Card>
    </div>
  )
}

export default AccountListPage
