import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import './App.css'
import useAuthStore from './store/authStore'
import { logger } from './utils/logger'

// Import pages
import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import DashboardHome from './pages/DashboardHome'
import ApiKeys from './pages/ApiKeys'
import Policies from './pages/Policies'
import PolicyCreate from './pages/PolicyCreate'
import PolicyEdit from './pages/PolicyEdit'
import Consents from './pages/Consents'
import ConsentDetail from './pages/ConsentDetail'
import Analytics from './pages/Analytics'
import CompanySettings from './pages/CompanySettings'
import AccountSettings from './pages/AccountSettings'
import ProofPage from './pages/ProofPage'
import SDKDemo from './pages/SDKDemo'
import SDKDocumentation from './pages/SDKDocumentation'
import PipelineDemo from './pages/PipelineDemo'

// Import components
import ProtectedRoute from './components/common/ProtectedRoute'
import RegulationWizard from './components/policies/RegulationWizard'

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

function App() {
  const { _hasHydrated, setHasHydrated } = useAuthStore()

  // Failsafe: Force hydration after 1 second if it hasn't completed
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!_hasHydrated) {
        logger.warn('[App] Forcing hydration after timeout')
        setHasHydrated(true)
      }
    }, 1000)
    return () => clearTimeout(timeout)
  }, [_hasHydrated, setHasHydrated])

  // Show loading screen while Zustand rehydrates from localStorage
  if (!_hasHydrated) {
    return (
      <div className="min-h-screen bg-dark-500 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-violet-500 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-300">loading...</p>
        </div>
      </div>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />}>
              <Route index element={<DashboardHome />} />
              <Route path="api-keys" element={<ApiKeys />} />
              <Route path="policies" element={<Policies />} />
              <Route
                path="policies/create/wizard"
                element={<RegulationWizard />}
              />
              <Route path="policies/create" element={<PolicyCreate />} />
              <Route path="policies/:policyId" element={<PolicyEdit />} />
              <Route path="consents" element={<Consents />} />
              <Route path="consents/:consentId" element={<ConsentDetail />} />
              <Route path="analytics" element={<Analytics />} />
              <Route
                path="settings"
                element={<Navigate to="/dashboard/settings/company" replace />}
              />
              <Route path="settings/company" element={<CompanySettings />} />
              <Route path="settings/account" element={<AccountSettings />} />
              <Route path="sdk-demo" element={<SDKDemo />} />
              <Route path="pipeline-demo" element={<PipelineDemo />} />
              <Route path="sdk-documentation" element={<SDKDocumentation />} />
            </Route>
          </Route>

          {/* Public docs page */}
          <Route path="/docs" element={<SDKDocumentation />} />

          {/* Public verification page */}
          <Route path="/proof/:consentId" element={<ProofPage />} />
          {/* Legacy route for backwards compatibility */}
          <Route path="/verify/:consentId" element={<ProofPage />} />

          {/* Landing page at root */}
          <Route path="/" element={<LandingPage />} />

          {/* Catch-all route for 404 */}
          <Route
            path="*"
            element={
              <div className="min-h-screen flex items-center justify-center bg-dark-500 relative overflow-hidden">
                {/* Background elements */}
                <div className="absolute inset-0 bg-hero-pattern opacity-5 z-0"></div>
                <div className="absolute inset-0 bg-gradient-radial from-dark-400 to-dark-600 opacity-90 z-0"></div>
                <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-midnight-600 opacity-10 blur-3xl animate-pulse-slow z-0"></div>

                {/* Content */}
                <div className="max-w-md w-full relative z-10">
                  <div className="text-center">
                    <h1 className="text-9xl font-bold text-gradient bg-gradient-to-r from-midnight-400 to-neon-blue">
                      404
                    </h1>
                    <p className="mt-4 text-xl text-gray-300">Page not found</p>
                    <div className="mt-8">
                      <a
                        href="/dashboard"
                        className="inline-flex items-center px-5 py-2.5 rounded-lg 
                               bg-gradient-to-r from-midnight-500 to-midnight-600
                               hover:from-midnight-600 hover:to-midnight-700
                               text-white font-medium transition-all duration-300
                               shadow-lg shadow-midnight-500/30 hover:shadow-midnight-500/50"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 mr-2"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Back to Dashboard
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            }
          />
        </Routes>
      </Router>
    </QueryClientProvider>
  )
}

export default App
