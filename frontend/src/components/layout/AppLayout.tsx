import React from 'react'
import { ProLayout } from '@ant-design/pro-components'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import {
  DashboardOutlined,
  ApiOutlined,
  AppstoreOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
  FileTextOutlined,
  RobotOutlined,
  KeyOutlined,
  ShopOutlined,
  BookOutlined,
  TeamOutlined,
  FileSearchOutlined,
  ShoppingOutlined,
  InboxOutlined,
  UnorderedListOutlined,
  ToolOutlined,
  VideoCameraOutlined,
  ShoppingCartOutlined,
  PlayCircleOutlined,
  CustomerServiceOutlined,
  ThunderboltOutlined,
  MessageOutlined,
} from '@ant-design/icons'
import { message, Button, Space, Dropdown } from 'antd'
import type { MenuProps } from 'antd'

const routes = [
  {
    path: '/dashboard',
    name: '驾驶舱',
    icon: <DashboardOutlined />,
  },
  {
    path: '/workflow',
    name: '工作流',
    icon: <ApiOutlined />,
    children: [
      { path: '/workflow/templates', name: '工作流模版', icon: <FileTextOutlined /> },
      { path: '/agent-templates', name: '智能体模版', icon: <RobotOutlined /> },
      { path: '/apikeys', name: 'API Key管理', icon: <KeyOutlined /> },
    ],
  },
  {
    path: '/apps',
    name: '应用管理',
    icon: <AppstoreOutlined />,
    children: [
      {
        path: '/apps/xianyu',
        name: '闲鱼',
        icon: <ShopOutlined />,
        children: [
          { path: '/apps/xianyu/accounts', name: '账号管理', icon: <UserOutlined /> },
          { path: '/apps/xianyu/products', name: '商品管理', icon: <ShoppingOutlined /> },
          { path: '/apps/xianyu/sources', name: '货源管理', icon: <InboxOutlined /> },
          { path: '/apps/xianyu/orders', name: '订单管理', icon: <UnorderedListOutlined /> },
          { path: '/apps/xianyu/services', name: '服务管理', icon: <ToolOutlined /> },
        ],
      },
      { path: '/apps/english', name: '外语学习', icon: <BookOutlined />,
        children: [
          { path: '/apps/english/users', name: '用户管理', icon: <UserOutlined /> },
          { path: '/apps/english/orders', name: '订单管理', icon: <ShoppingCartOutlined /> },
          { path: '/apps/english/videos', name: '视频管理', icon: <VideoCameraOutlined /> },
          { path: '/apps/english/services', name: '服务管理', icon: <ToolOutlined /> },
        ],
      },
      {
        path: '/apps/eta',
        name: '其他服务',
        icon: <FileTextOutlined />,
        children: [
          { path: '/apps/eta/orders', name: 'ETA订单', icon: <ShoppingCartOutlined /> },
        ],
      },
      { path: '/apps/digital', name: '数字人', icon: <CustomerServiceOutlined />,
        children: [
          { path: '/apps/digital/users', name: '用户管理', icon: <UserOutlined /> },
          { path: '/apps/digital/videos', name: '视频管理', icon: <VideoCameraOutlined /> },
          { path: '/apps/digital/voices', name: '音色管理', icon: <PlayCircleOutlined /> },
        ],
      },
      { path: '/apps/gptplus', name: 'GPT Plus', icon: <ThunderboltOutlined /> },
      { path: '/apps/aiassistant', name: 'AI助手', icon: <MessageOutlined /> },
    ],
  },
  {
    path: '/system',
    name: '系统管理',
    icon: <SettingOutlined />,
    children: [
      { path: '/system/accounts', name: '账号管理', icon: <UserOutlined /> },
      { path: '/system/logs', name: '系统日志', icon: <FileSearchOutlined /> },
      { path: '/system/roles', name: '角色管理', icon: <TeamOutlined /> },
    ],
  },
]

const routeConfig = {
  path: '/',
  routes,
}

const AppLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    message.success('已退出登录')
    navigate('/login')
  }

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: '个人设置',
    },
    {
      key: 'logout',
      label: '退出登录',
      icon: <LogoutOutlined />,
      onClick: handleLogout,
    },
  ]

  return (
    <ProLayout
      title="AI Agent 平台"
      logo={false}
      layout="side"
      fixSiderbar
      fixedHeader
      siderWidth={240}
      breakpoint="lg"
      siderMenuType="group"
      location={{ pathname: location.pathname }}
      route={routeConfig}
      menuItemRender={(item, defaultDom) => {
        if (!item.path) return defaultDom
        return (
          <a onClick={() => navigate(item.path as string)}>
            {defaultDom}
          </a>
        )
      }}
      rightContentRender={() => (
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
          <Button type="text">
            <Space>
              <UserOutlined />
              {user?.name || user?.email || '用户'}
            </Space>
          </Button>
        </Dropdown>
      )}
    >
      {children}
    </ProLayout>
  )
}

export default AppLayout
