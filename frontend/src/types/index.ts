export interface User {
  id: string
  email: string
  name?: string
  tenant_id?: string
  role?: string
  status: string
  created_at: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  name?: string
  tenant_name?: string
}

export interface Agent {
  id: string
  name: string
  description?: string
  icon?: string
  category?: string
  status: AgentStatus
  version: number
  published_version?: number
  shop_id?: string
  config?: Record<string, unknown>
  created_at: string
  updated_at: string
}

export type AgentStatus = 'draft' | 'configuring' | 'debugging' | 'published' | 'stopped'

export interface AgentVersion {
  id: string
  agent_id: string
  version: number
  flow_data: FlowData
  config: Record<string, unknown>
  status: string
  published_at?: string
  created_at: string
}

export interface FlowNode {
  id: string
  type: string
  skill_id?: string
  name?: string
  position: { x: number; y: number }
  config: Record<string, unknown>
  connections: Record<string, unknown>
}

export interface FlowEdge {
  id: string
  source: string
  target: string
  source_handle?: string
  target_handle?: string
  condition?: Record<string, unknown>
}

export interface FlowData {
  nodes: FlowNode[]
  edges: FlowEdge[]
  viewport: { x: number; y: number; zoom: number }
}

export interface Skill {
  id: string
  name: string
  display_name?: string
  description?: string
  category: SkillCategory
  type: SkillType
  icon?: string
  input_schema: Record<string, unknown>
  output_schema: Record<string, unknown>
  config_template: Record<string, unknown>
  is_active: boolean
  created_at: string
}

export type SkillCategory = 'customer_service' | 'order' | 'product' | 'marketing' | 'data' | 'system'
export type SkillType = 'builtin' | 'custom'

export type TemplateStatus = 'enabled' | 'disabled'

export type TemplateType = 'agent' | 'workflow'

export type ApiKeyProvider = 'openai' | 'anthropic' | 'custom'

export interface ApiKey {
  id: string
  name: string
  provider: ApiKeyProvider
  api_key: string
  base_url?: string
  models: string[]
  enabled: boolean
  usage_tokens: number
  usage_requests: number
  last_used_at?: string
  created_by?: string
  created_at: string
  updated_at: string
}

export interface XianyuProduct {
  id: string
  tenant_id: string
  port_id?: string
  account_id?: string
  external_id?: string
  item_biz_type?: number
  sp_biz_type?: number
  channel_cat_id?: string
  channel_pv?: Record<string, any>
  title: string
  description?: string
  images: string[]
  price: number
  original_price?: number
  express_fee?: number
  stock: number
  outer_id?: string
  stuff_status?: number
  province?: number
  city?: number
  district?: number
  service_support?: string
  sku_items?: any[]
  report_data?: Record<string, any>
  status: XianyuProductStatus
  external_url?: string
  sync_error?: string
  last_synced_at?: string
  published_at?: string
  created_at: string
  updated_at: string
}

export type XianyuProductStatus = 'pending' | 'synced' | 'published' | 'unpublished' | 'failed'

export interface XianyuPort {
  id: string
  tenant_id: string
  name: string
  api_endpoint?: string
  api_key?: string
  status: XianyuAccountStatus
  created_at: string
  updated_at: string
}

export interface XianyuCategory {
  id: string
  tenant_id: string
  channel_cat_id?: string
  name: string
  parent_id?: string
  level: number
  biz_type?: number
  created_at: string
}

export interface XianyuOrder {
  id: string
  tenant_id: string
  account_id: string
  product_id?: string
  order_no: string
  buyer_name?: string
  buyer_phone?: string
  buyer_address?: string
  product_title: string
  product_price: number
  quantity: number
  total_amount: number
  status: string
  payment_method?: string
  payment_time?: string
  shipping_method?: string
  tracking_no?: string
  shipped_time?: string
  completed_time?: string
  external_id?: string
  created_at: string
  updated_at: string
}

export interface KnowledgeBase {
  id: string
  tenant_id: string
  name: string
  description?: string
  type: string
  content?: string
  file_path?: string
  status: string
  token_count: number
  created_by?: string
  created_at: string
  updated_at: string
}

export interface Template {
  id: string
  name: string
  template_key: string
  description?: string
  template_type: TemplateType
  prompt?: string
  context?: string
  model?: string
  temperature?: number
  max_tokens?: number
  flow_data?: string
  status: TemplateStatus
  created_at: string
  updated_at?: string
}

export type XianyuAccountStatus = 'enabled' | 'disabled' | 'pending'

export interface XianyuAccount {
  id: string
  tenant_id: string
  port_id?: string
  authorize_id?: number
  authorize_expires?: number
  user_identity?: string
  user_name?: string
  user_nick?: string
  shop_name?: string
  is_pro: boolean
  is_deposit_enough: boolean
  service_support?: string
  is_valid: boolean
  is_trial: boolean
  valid_end_time?: number
  remark?: string
  status: XianyuAccountStatus
  last_synced_at?: string
  created_at: string
  updated_at?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface DebugSession {
  session_id: string
  agent_id: string
  version: number
  status: string
}

export interface DebugExecuteResponse {
  session_id: string
  output: string
  nodes_executed: Array<{
    node_id: string
    type: string
    skill_name?: string
    status: string
  }>
  duration_ms: number
  status: string
  error?: string
}

export interface MetricsResponse {
  agent_id: string
  total_calls: number
  success_rate: number
  avg_duration_ms: number
  error_count: number
  period_start: string
  period_end: string
}
