import React from 'react'
import { Input, Tabs, List, Tag, Button, Tooltip, Empty } from 'antd'
import { SearchOutlined, PlusOutlined, StarOutlined } from '@ant-design/icons'
import type { Skill, SkillCategory } from '../../types'

const categoryLabels: Record<SkillCategory, string> = {
  customer_service: '客服类',
  order: '订单类',
  product: '商品类',
  marketing: '营销类',
  data: '数据类',
  system: '系统类',
}

const categoryColors: Record<SkillCategory, string> = {
  customer_service: 'blue',
  order: 'green',
  product: 'orange',
  marketing: 'red',
  data: 'purple',
  system: 'default',
}

interface SkillPanelProps {
  skills: Skill[]
  onDragNode: (skill?: Skill) => void
}

const SkillPanel: React.FC<SkillPanelProps> = ({ skills, onDragNode }) => {
  const [searchText, setSearchText] = React.useState('')

  const filteredSkills = skills.filter(skill => {
    const matchSearch = skill.name.toLowerCase().includes(searchText.toLowerCase()) ||
      skill.display_name?.toLowerCase().includes(searchText.toLowerCase())
    return matchSearch
  })

  const categories = ['all', 'customer_service', 'order', 'product', 'marketing', 'data', 'system'] as const

  const getTabItems = () => {
    return categories.map(cat => ({
      key: cat,
      label: cat === 'all' ? '全部' : categoryLabels[cat as SkillCategory],
      children: (
        <div style={{ padding: '0 8px' }}>
          <Input
            placeholder="搜索 Skill"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            style={{ marginBottom: 12 }}
            allowClear
          />
          {filteredSkills.length === 0 ? (
            <Empty description="暂无 Skill" />
          ) : (
            <List
              dataSource={filteredSkills}
              renderItem={(skill) => (
                <List.Item
                  style={{ 
                    padding: '8px 12px', 
                    margin: '4px 0', 
                    background: '#fafafa', 
                    borderRadius: 6,
                    cursor: 'pointer',
                    border: '1px solid #f0f0f0'
                  }}
                  onClick={() => onDragNode(skill)}
                  actions={[
                    <Tooltip title="收藏" key="star">
                      <Button type="text" size="small" icon={<StarOutlined />} />
                    </Tooltip>
                  ]}
                >
                  <List.Item.Meta
                    avatar={<div style={{ 
                      width: 36, 
                      height: 36, 
                      borderRadius: 6, 
                      background: '#e6f7ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18
                    }}>
                      {skill.icon || '🔧'}
                    </div>}
                    title={
                      <div>
                        <span>{skill.display_name || skill.name}</span>
                        <Tag color={categoryColors[skill.category]} style={{ marginLeft: 8 }}>
                          {categoryLabels[skill.category]}
                        </Tag>
                      </div>
                    }
                    description={
                      <div style={{ fontSize: 12, color: '#999' }}>
                        {skill.description || '暂无描述'}
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          )}
        </div>
      ),
    }))
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '12px 12px 0' }}>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          block
          onClick={() => onDragNode()}
        >
          添加节点
        </Button>
      </div>
      <Tabs 
        defaultActiveKey="all" 
        items={getTabItems()}
        style={{ flex: 1, overflow: 'hidden' }}
        tabPosition="left"
        size="small"
      />
    </div>
  )
}

export default SkillPanel
