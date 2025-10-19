import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './App.css'

// Import pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DashboardHome from './pages/DashboardHome';
import ApiKeys from './pages/ApiKeys';
import Policies from './pages/Policies';
import PolicyCreate from './pages/PolicyCreate';
import PolicyEdit from './pages/PolicyEdit';
import Consents from './pages/Consents';
import ConsentDetail from './pages/ConsentDetail';
import Analytics from './pages/Analytics';
import ProofPage from './pages/ProofPage';

// Import components
import ProtectedRoute from './components/common/ProtectedRoute';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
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
              <Route path="policies/create" element={<PolicyCreate />} />
              <Route path="policies/:policyId" element={<PolicyEdit />} />
              <Route path="consents" element={<Consents />} />
              <Route path="consents/:consentId" element={<ConsentDetail />} />
              <Route path="analytics" element={<Analytics />} />
            </Route>
          </Route>
          
          {/* Public verification page */}
          <Route path="/verify/:consentId" element={<ProofPage />} />
          
          {/* Redirect root to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Catch-all route for 404 */}
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="max-w-md w-full">
                <div className="text-center">
                  <h1 className="text-9xl font-bold text-gray-900">404</h1>
                  <p className="mt-4 text-lg text-gray-600">Page not found</p>
                  <div className="mt-6">
                    <a
                      href="/dashboard"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      Go to Dashboard
                    </a>
                  </div>
                </div>
              </div>
            </div>
          } />
        </Routes>
      </Router>
    </QueryClientProvider>
  )
}

export default App
