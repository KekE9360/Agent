import React from 'react'
import { Form, Input, Select, Button, Divider, Space, InputNumber } from 'antd'
import { CloseOutlined, DeleteOutlined, CopyOutlined } from '@ant-design/icons'
import type { Node } from 'reactflow'
import type { Skill } from '../../types'

interface ConfigPanelProps {
  node: Node
  skills: Skill[]
  onUpdateConfig: (nodeId: string, config: any) => void
  onClose: () => void
}

const ConfigPanel: React.FC<ConfigPanelProps> = ({ node, skills, onUpdateConfig, onClose }) => {
  const [form] = Form.useForm()
  const nodeData = node.data

  React.useEffect(() => {
    form.setFieldsValue({
      label: nodeData.label,
      skill_id: nodeData.skill?.id,
      ...nodeData.config,
    })
  }, [node.id])

  const handleValuesChange = (_: any, allValues: any) => {
    const skill = skills.find(s => s.id === allValues.skill_id)
    onUpdateConfig(node.id, { ...allValues, skill })
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3>节点配置</h3>
        <Button type="text" icon={<CloseOutlined />} onClick={onClose} />
      </div>

      <Form form={form} layout="vertical" onValuesChange={handleValuesChange}>
        <Form.Item name="label" label="节点名称">
          <Input placeholder="请输入节点名称" />
        </Form.Item>

        {nodeData.type === 'start' ? (
          <div>
            <Divider>开始节点</Divider>
            <Form.Item name="welcome_message" label="欢迎语">
              <Input.TextArea rows={3} placeholder="用户进入时的欢迎语" />
            </Form.Item>
          </div>
        ) : (
          <>
            <Form.Item name="skill_id" label="关联 Skill">
              <Select placeholder="请选择 Skill" allowClear>
                {skills.map(skill => (
                  <Select.Option key={skill.id} value={skill.id}>
                    {skill.display_name || skill.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Divider>技能配置</Divider>

            <Form.Item name="timeout" label="超时时间 (秒)">
              <InputNumber min={1} max={300} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="retry_count" label="重试次数">
              <InputNumber min={0} max={5} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="error_handler" label="错误处理">
              <Select placeholder="选择错误处理方式">
                <Select.Option value="return_default">返回默认值</Select.Option>
                <Select.Option value="return_error">返回错误信息</Select.Option>
                <Select.Option value="transfer_human">转人工客服</Select.Option>
              </Select>
            </Form.Item>

            <Divider>输出配置</Divider>

            <Form.Item name="output_format" label="输出格式">
              <Select placeholder="选择输出格式">
                <Select.Option value="text">文本</Select.Option>
                <Select.Option value="json">JSON</Select.Option>
                <Select.Option value="markdown">Markdown</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item name="save_to_variable" label="保存到变量">
              <Input placeholder="变量名" />
            </Form.Item>
          </>
        )}

        <Divider />

        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Button icon={<CopyOutlined />}>复制节点</Button>
          <Button danger icon={<DeleteOutlined />}>删除节点</Button>
        </Space>
      </Form>
    </div>
  )
}

export default ConfigPanel
