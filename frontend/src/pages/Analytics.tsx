import React from 'react';
import { useConsents } from '../hooks/useConsents';
import { usePolicies } from '../hooks/usePolicies';
import { useApiKeys } from '../hooks/useApiKeys';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import MetricCard from '../components/analytics/MetricCard';

// Using Recharts library for data visualizations

const Analytics: React.FC = () => {
  // Fetch data from hooks
  const { getConsents } = useConsents();
  const { policies, isLoading: isLoadingPolicies } = usePolicies();
  const { apiKeys, isLoading: isLoadingApiKeys } = useApiKeys();
  
  const { data: consentsData, isLoading: isLoadingConsents } = getConsents();
  
  // Calculate metrics
  const totalConsents = consentsData?.total || 0;
  const totalPolicies = policies?.length || 0;
  const totalApiKeys = apiKeys?.length || 0;
  
  // Mock data for charts (in a real app, this would come from API)
  const consentsByDay = [
    { date: '2023-06-01', count: 5 },
    { date: '2023-06-02', count: 8 },
    { date: '2023-06-03', count: 12 },
    { date: '2023-06-04', count: 7 },
    { date: '2023-06-05', count: 15 },
    { date: '2023-06-06', count: 10 },
    { date: '2023-06-07', count: 18 },
  ];
  
  const statusBreakdown = [
    { name: 'Anchored', value: 65 },
    { name: 'Pending', value: 25 },
    { name: 'Revoked', value: 10 },
  ];
  
  const purposesBreakdown = [
    { purpose: 'ml_training', count: 45 },
    { purpose: 'product_improvement', count: 32 },
    { purpose: 'analytics', count: 28 },
    { purpose: 'marketing', count: 15 },
    { purpose: 'research', count: 10 },
  ];
  
  const isLoading = isLoadingConsents || isLoadingPolicies || isLoadingApiKeys;
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-full">Loading analytics data...</div>;
  }
  
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
        <p className="text-gray-600">Overview of your consent management metrics</p>
      </div>
      
      {/* Key metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard 
          title="Total Consent Records" 
          value={totalConsents} 
          subtitle="All time"
          colorClass="bg-blue-500"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
        
        <MetricCard 
          title="Active Policies" 
          value={totalPolicies}
          colorClass="bg-green-500"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        
        <MetricCard 
          title="API Keys" 
          value={totalApiKeys}
          colorClass="bg-purple-500"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          }
        />
        
        <MetricCard 
          title="Blockchain Anchoring Rate" 
          value="92%"
          subtitle="Last 7 days"
          colorClass="bg-yellow-500"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
        />
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div>
          <h2 className="text-lg font-semibold mb-4">Consents Created (Last 7 days)</h2>
          <div className="w-full h-64 bg-white shadow rounded-lg p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={consentsByDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div>
          <h2 className="text-lg font-semibold mb-4">Consent Status Distribution</h2>
          <div className="w-full h-64 bg-white shadow rounded-lg p-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={(entry) => `${entry.name}: ${entry.value}`}
                >
                  {statusBreakdown.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={
                        entry.name === 'Anchored' ? '#4ade80' : 
                        entry.name === 'Pending' ? '#facc15' : 
                        entry.name === 'Revoked' ? '#f87171' : '#94a3b8'
                      } 
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <div>
        <h2 className="text-lg font-semibold mb-4">Popular Consent Purposes</h2>
        <div className="w-full h-64 bg-white shadow rounded-lg p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={purposesBreakdown}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="purpose" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Recent activity */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">New Consent</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">User ID: user-123</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">5 minutes ago</td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Blockchain Anchoring</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Batch of 12 consents anchored</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">20 minutes ago</td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Policy Created</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">New ML training policy v2.1</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">1 hour ago</td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Consent Revoked</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">User ID: user-456</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">3 hours ago</td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">API Key Created</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">New publishable key for prod</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">1 day ago</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;