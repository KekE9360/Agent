import { MOCK_USER, MOCK_TOKEN, MOCK_PORTS, MOCK_ACCOUNTS, MOCK_SERVICES } from './data'

const delay = () => new Promise(r => setTimeout(r, 100 + Math.random() * 200))

interface MockRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  url: string
  params?: Record<string, any>
  data?: any
}

interface MockResponse {
  status: number
  data: any
}

const routes: Array<{
  match: (req: MockRequest) => boolean
  handler: (req: MockRequest) => Promise<MockResponse>
}> = []

function route(method: string, pattern: RegExp, handler: (req: MockRequest, match: RegExpExecArray) => any) {
  routes.push({
    match: (req) => req.method === method && pattern.test(req.url),
    handler: async (req) => {
      await delay()
      const m = pattern.exec(req.url)!
      const result = handler(req, m)
      return { status: 200, data: result }
    },
  })
}

// Auth
route('POST', /\/api\/v1\/auth\/login$/, (req) => {
  const body = typeof req.data === 'string' ? JSON.parse(req.data) : req.data
  if (body.username === 'admin@example.com' && body.password === 'admin123') {
    return { access_token: MOCK_TOKEN.access_token, refresh_token: MOCK_TOKEN.refresh_token, token_type: 'bearer', expires_in: 1800 }
  }
  throw { status: 401, data: { detail: '邮箱或密码错误' } }
})

route('POST', /\/api\/v1\/auth\/register$/, (req) => {
  const body = typeof req.data === 'string' ? JSON.parse(req.data) : req.data
  return { ...MOCK_USER, email: body.email, name: body.name || body.email }
})

route('GET', /\/api\/v1\/auth\/profile$/, () => MOCK_USER)

// Ports
route('GET', /\/api\/v1\/xianyu\/ports$/, (req) => {
  const status = req.params?.status
  let items = [...MOCK_PORTS]
  if (status) items = items.filter(p => p.status === status)
  return { items, total: items.length, page: 1, page_size: 100, total_pages: 1 }
})

route('POST', /\/api\/v1\/xianyu\/ports$/, (req) => {
  const body = typeof req.data === 'string' ? JSON.parse(req.data) : req.data
  const newPort = {
    id: `port-${Date.now()}`,
    name: body.name,
    phone_number: body.phone_number,
    status: 'enabled',
    account_count: 0,
    created_at: new Date().toISOString(),
  }
  MOCK_PORTS.push(newPort)
  return newPort
})

route('DELETE', /\/api\/v1\/xianyu\/ports\/([^/]+)$/, (_req, m) => {
  const id = m[1]
  const idx = MOCK_PORTS.findIndex(p => p.id === id)
  if (idx >= 0) MOCK_PORTS.splice(idx, 1)
  return { success: true }
})

// Accounts
route('GET', /\/api\/v1\/xianyu\/accounts$/, (req) => {
  const { status, user_nick, shop_name, authorize_id, port_id } = req.params || {}
  let items = [...MOCK_ACCOUNTS]
  if (status) items = items.filter(a => a.status === status)
  if (user_nick) items = items.filter(a => a.user_nick.includes(user_nick))
  if (shop_name) items = items.filter(a => a.shop_name.includes(shop_name))
  if (authorize_id) items = items.filter(a => a.authorize_id === Number(authorize_id))
  if (port_id) items = items.filter(a => a.port_id === port_id)
  return { items, total: items.length, page: 1, page_size: 100, total_pages: 1 }
})

route('POST', /\/api\/v1\/xianyu\/accounts$/, () => MOCK_ACCOUNTS[0])

route('PUT', /\/api\/v1\/xianyu\/accounts\/([^/]+)$/, (req, m) => {
  const body = typeof req.data === 'string' ? JSON.parse(req.data) : req.data
  const acc = MOCK_ACCOUNTS.find(a => a.id === m[1])
  if (acc) Object.assign(acc, body)
  return acc || MOCK_ACCOUNTS[0]
})

route('DELETE', /\/api\/v1\/xianyu\/accounts\/([^/]+)$/, (_req, m) => {
  const idx = MOCK_ACCOUNTS.findIndex(a => a.id === m[1])
  if (idx >= 0) MOCK_ACCOUNTS.splice(idx, 1)
  return { success: true }
})

route('POST', /\/api\/v1\/xianyu\/accounts\/([^/]+)\/toggle$/, (_req, m) => {
  const acc = MOCK_ACCOUNTS.find(a => a.id === m[1])
  if (acc) acc.status = acc.status === 'enabled' ? 'disabled' : 'enabled'
  return acc || MOCK_ACCOUNTS[0]
})

// Services
route('GET', /\/api\/v1\/xianyu\/accounts\/services$/, (req) => {
  const { account_id } = req.params || {}
  let items = [...MOCK_SERVICES]
  if (account_id) items = items.filter(s => s.account_id === account_id)
  return { items, total: items.length, page: 1, page_size: 100, total_pages: 1 }
})

route('POST', /\/api\/v1\/xianyu\/accounts\/services$/, (req) => {
  const body = typeof req.data === 'string' ? JSON.parse(req.data) : req.data
  const newSvc = { ...body, id: `svc-${Date.now()}`, created_at: new Date().toISOString() }
  MOCK_SERVICES.push(newSvc)
  return newSvc
})

route('PUT', /\/api\/v1\/xianyu\/accounts\/services\/([^/]+)$/, (req, m) => {
  const body = typeof req.data === 'string' ? JSON.parse(req.data) : req.data
  const svc = MOCK_SERVICES.find(s => s.id === m[1])
  if (svc) Object.assign(svc, body)
  return svc || MOCK_SERVICES[0]
})

route('DELETE', /\/api\/v1\/xianyu\/accounts\/services\/([^/]+)$/, (_req, m) => {
  const idx = MOCK_SERVICES.findIndex(s => s.id === m[1])
  if (idx >= 0) MOCK_SERVICES.splice(idx, 1)
  return { success: true }
})

export async function handleMockRequest(req: MockRequest): Promise<MockResponse> {
  for (const r of routes) {
    if (r.match(req)) {
      return r.handler(req)
    }
  }
  throw { status: 404, data: { detail: `Mock 路由未匹配: ${req.method} ${req.url}` } }
}
