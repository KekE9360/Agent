import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import AgentListPage from './pages/AgentListPage'
import AgentEditorPage from './pages/AgentEditorPage'
import SkillListPage from './pages/SkillListPage'
import WorkflowTemplateListPage from './pages/WorkflowTemplateListPage'
import MonitorPage from './pages/MonitorPage'
import ApiKeyListPage from './pages/ApiKeyListPage'
import AccountListPage from './pages/AccountListPage'
import SystemLogPage from './pages/SystemLogPage'
import RoleListPage from './pages/RoleListPage'
import ProductListPage from './pages/ProductListPage'
import SourceListPage from './pages/SourceListPage'
import OrderListPage from './pages/OrderListPage'
import XianyuAccountListPage from './pages/XianyuAccountListPage'
import XianyuServiceListPage from './pages/XianyuServiceListPage'
import EnglishUserListPage from './pages/EnglishUserListPage'
import EnglishOrderListPage from './pages/EnglishOrderListPage'
import EnglishVideoListPage from './pages/EnglishVideoListPage'
import EnglishServiceListPage from './pages/EnglishServiceListPage'
import EtaOrderListPage from './pages/EtaOrderListPage'
import DigitalUserListPage from './pages/DigitalUserListPage'
import DigitalVideoListPage from './pages/DigitalVideoListPage'
import DigitalVoiceListPage from './pages/DigitalVoiceListPage'
import GptPlusPage from './pages/GptPlusPage'
import AIChatWidget from './components/AIChatWidget'
import AIAssistantPage from './pages/AIAssistantPage'

function App() {
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        <Route path="/dashboard" element={<DashboardPage />} />
        
        <Route path="/agents" element={<AgentListPage />} />
        <Route path="/agent/:agentId" element={<AgentEditorPage />} />
        <Route path="/skills" element={<SkillListPage />} />
        
        <Route path="/workflow/templates" element={<WorkflowTemplateListPage />} />
        <Route path="/agent-templates" element={<WorkflowTemplateListPage />} />
        <Route path="/apikeys" element={<ApiKeyListPage />} />
        
        <Route path="/apps/xianyu" element={<AgentListPage />} />
        <Route path="/apps/xianyu/accounts" element={<XianyuAccountListPage />} />
        <Route path="/apps/xianyu/products" element={<ProductListPage />} />
        <Route path="/apps/xianyu/sources" element={<SourceListPage />} />
        <Route path="/apps/xianyu/orders" element={<OrderListPage />} />
        <Route path="/apps/xianyu/services" element={<XianyuServiceListPage />} />
        <Route path="/apps/english" element={<AgentListPage />} />
        <Route path="/apps/english/users" element={<EnglishUserListPage />} />
        <Route path="/apps/english/orders" element={<EnglishOrderListPage />} />
        <Route path="/apps/english/videos" element={<EnglishVideoListPage />} />
        <Route path="/apps/english/services" element={<EnglishServiceListPage />} />
        <Route path="/apps/eta/orders" element={<EtaOrderListPage />} />
        <Route path="/apps/digital/users" element={<DigitalUserListPage />} />
        <Route path="/apps/digital/videos" element={<DigitalVideoListPage />} />
        <Route path="/apps/digital/voices" element={<DigitalVoiceListPage />} />
        <Route path="/apps/gptplus" element={<GptPlusPage />} />
        <Route path="/apps/aiassistant" element={<AIAssistantPage />} />
        
        <Route path="/system/accounts" element={<AccountListPage />} />
        <Route path="/system/logs" element={<SystemLogPage />} />
        <Route path="/system/roles" element={<RoleListPage />} />
        
        <Route path="/monitor/:agentId" element={<MonitorPage />} />
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <AIChatWidget />
    </AppLayout>
  )
}

export default App
