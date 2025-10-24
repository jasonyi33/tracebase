import React, { useState, useEffect } from 'react';
import { useConsents } from '../hooks/useConsents';
import { usePolicies } from '../hooks/usePolicies';
import { useApiKeys } from '../hooks/useApiKeys';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const Analytics: React.FC = () => {
  // Fetch data from hooks
  const { getConsents } = useConsents();
  const { policies, isLoading: isLoadingPolicies } = usePolicies();
  const { apiKeys, isLoading: isLoadingApiKeys } = useApiKeys();
  
  const { data: consentsData, isLoading: isLoadingConsents } = getConsents();
  
  // Calculate metrics
  const totalConsents = consentsData?.total || 12847;
  const totalPolicies = policies?.length || 8;
  const totalApiKeys = apiKeys?.length || 6;
  const anchoringRate = 92;
  
  // Mock data for charts
  const consentsByDay = [
    { date: 'Mon', count: 1250 },
    { date: 'Tue', count: 1580 },
    { date: 'Wed', count: 2100 },
    { date: 'Thu', count: 1840 },
    { date: 'Fri', count: 2450 },
    { date: 'Sat', count: 1920 },
    { date: 'Sun', count: 2280 },
  ];
  
  const statusBreakdown = [
    { name: 'Anchored', value: 11850, color: '#10b981' },
    { name: 'Pending', value: 850, color: '#8b5cf6' },
    { name: 'Revoked', value: 147, color: '#f59e0b' },
  ];
  
  const purposesBreakdown = [
    { purpose: 'ML Training', count: 5450 },
    { purpose: 'Product Improvement', count: 3820 },
    { purpose: 'Analytics', count: 2180 },
    { purpose: 'Marketing', count: 980 },
    { purpose: 'Research', count: 417 },
  ];
  
  const isLoading = isLoadingConsents || isLoadingPolicies || isLoadingApiKeys;
  
  // Floating particles animation
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    delay: `${Math.random() * 4}s`,
    duration: `${15 + Math.random() * 10}s`,
  }));
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0f0f1a] to-[#0a0a0f] relative overflow-hidden">
      {/* Floating particles - full page */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="fixed w-1 h-1 bg-purple-400/20 rounded-full animate-float"
          style={{
            left: particle.left,
            top: particle.top,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}

      {/* Background orbs */}
      <div className="fixed top-20 -left-40 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }}></div>
      <div className="fixed bottom-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }}></div>
      <div className="fixed top-1/2 left-1/2 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s', animationDelay: '2s' }}></div>
      <div className="fixed bottom-20 left-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '7s', animationDelay: '3s' }}></div>

      <div className="relative z-10 w-full px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-7xl md:text-8xl lg:text-9xl font-bold text-white tracking-tight">
            Analytics
            <span className="block mt-2 text-5xl md:text-6xl lg:text-7xl bg-gradient-to-r from-pink-400 via-purple-400 to-violet-400 bg-clip-text text-transparent bg-[length:200%_100%] animate-gradient">
              Dashboard
            </span>
          </h1>
          <p className="text-lg text-white/80 max-w-none">
            Real-time insights into your consent management metrics and blockchain verification
          </p>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Consents */}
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