import { useState } from 'react';
import { useConsents } from '../hooks/useConsents';
import { usePolicies } from '../hooks/usePolicies';
import { useApiKeys } from '../hooks/useApiKeys';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, 
  FileText, 
  Key, 
  CheckCircle 
} from 'lucide-react';

const Analytics = () => {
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

  const recentActivity = [
    { id: '1', action: 'Consent Created', user: 'User #7362', timestamp: '2 minutes ago' },
    { id: '2', action: 'Consent Revoked', user: 'User #5104', timestamp: '15 minutes ago' },
    { id: '3', action: 'Batch Anchored', user: 'System', timestamp: '23 minutes ago' },
    { id: '4', action: 'Policy Updated', user: 'Admin', timestamp: '1 hour ago' },
    { id: '5', action: 'Consent Created', user: 'User #8941', timestamp: '2 hours ago' },
  ];
  
  const isLoading = isLoadingConsents || isLoadingPolicies || isLoadingApiKeys;
  
  return (
    <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Animated Background Elements - FULL PAGE */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      </div>

      {/* Floating Particles - FULL PAGE */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-pink-400/40 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${3 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>

      {/* Hero Section */}
      <div className="relative space-y-6 text-center w-full px-4 z-10">
        <div className="flex items-center justify-center gap-4">
          <h1 className="text-7xl md:text-8xl lg:text-9xl font-bold text-white tracking-tight">
            Analytics Dashboard
          </h1>
        </div>
        
        <p className="text-lg text-white/70 max-w-4xl mx-auto">
          Real-time insights into consent patterns, user engagement, and blockchain verification metrics
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="relative grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 w-full px-4 z-10">
        {/* Total Consents */}
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-pink-500/20">
          {/* Morphing border gradient */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 blur-xl bg-[length:200%_100%] animate-gradient"></div>
          
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="w-8 h-8 text-pink-400" />
            <div className="px-3 py-1.5 rounded-full bg-pink-500/20 text-pink-400 text-sm font-medium">
              Total
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-6xl font-bold text-white">{totalConsents.toLocaleString()}</p>
            <p className="text-lg text-white/90 font-medium">Total Consents</p>
            <p className="text-base text-white/70">All time consent records</p>
          </div>
        </div>

        {/* Active Policies */}
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/20">
          {/* Morphing border gradient */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 blur-xl bg-[length:200%_100%] animate-gradient"></div>
          
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          
          <div className="flex items-center justify-between mb-4">
            <FileText className="w-8 h-8 text-emerald-400" />
            <div className="px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium">
              Active
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-6xl font-bold text-white">{totalPolicies}</p>
            <p className="text-lg text-white/90 font-medium">Active Policies</p>
            <p className="text-base text-white/70">Live consent policies</p>
          </div>
        </div>

        {/* API Keys */}
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/20">
          {/* Morphing border gradient */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500 via-violet-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 blur-xl bg-[length:200%_100%] animate-gradient"></div>
          
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          
          <div className="flex items-center justify-between mb-4">
            <Key className="w-8 h-8 text-purple-400" />
            <div className="px-3 py-1.5 rounded-full bg-purple-500/20 text-purple-400 text-sm font-medium">
              Keys
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-6xl font-bold text-white">{totalApiKeys}</p>
            <p className="text-lg text-white/90 font-medium">API Keys</p>
            <p className="text-base text-white/70">Active authentication keys</p>
          </div>
        </div>

        {/* Anchoring Rate */}
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-amber-500/20">
          {/* Morphing border gradient */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 blur-xl bg-[length:200%_100%] animate-gradient"></div>
          
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          
          <div className="flex items-center justify-between mb-4">
            <CheckCircle className="w-8 h-8 text-amber-400" />
            <div className="px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-400 text-sm font-medium">
              Rate
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-6xl font-bold text-white">{anchoringRate}%</p>
            <p className="text-lg text-white/90 font-medium">Anchoring Rate</p>
            <p className="text-base text-white/70">Successfully anchored</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-6 w-full px-4 z-10">
        {/* Consents Over Time */}
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl transition-all duration-500 hover:scale-[1.01] hover:shadow-2xl hover:shadow-pink-500/10">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-10 blur-xl bg-[length:200%_100%] animate-gradient"></div>
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          
          <h3 className="text-2xl font-bold text-white mb-6">Consents Created</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={consentsByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="date" stroke="#ffffff60" style={{ fontSize: '14px' }} />
              <YAxis stroke="#ffffff60" style={{ fontSize: '14px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a2e', 
                  border: '1px solid #ffffff20',
                  borderRadius: '12px',
                  color: '#fff'
                }} 
              />
              <Line type="monotone" dataKey="count" stroke="#ec4899" strokeWidth={3} dot={{ fill: '#ec4899', r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status Breakdown */}
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl transition-all duration-500 hover:scale-[1.01] hover:shadow-2xl hover:shadow-purple-500/10">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500 via-violet-500 to-purple-500 opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-10 blur-xl bg-[length:200%_100%] animate-gradient"></div>
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          
          <h3 className="text-2xl font-bold text-white mb-6">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusBreakdown}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {statusBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a2e', 
                  border: '1px solid #ffffff20',
                  borderRadius: '12px',
                  color: '#fff'
                }} 
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Popular Purposes Chart */}
      <div className="relative w-full px-4 z-10">
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl transition-all duration-500 hover:scale-[1.01] hover:shadow-2xl hover:shadow-violet-500/10">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-violet-500 opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-10 blur-xl bg-[length:200%_100%] animate-gradient"></div>
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          
          <h3 className="text-2xl font-bold text-white mb-6">Popular Purposes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={purposesBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="purpose" stroke="#ffffff60" style={{ fontSize: '14px' }} />
              <YAxis stroke="#ffffff60" style={{ fontSize: '14px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a2e', 
                  border: '1px solid #ffffff20',
                  borderRadius: '12px',
                  color: '#fff'
                }} 
              />
              <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="relative w-full px-4 z-10">
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 backdrop-blur-xl transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500 opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-10 blur-xl bg-[length:200%_100%] animate-gradient"></div>
          
          <h3 className="text-2xl font-bold text-white mb-6">Recent Activity</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-4 text-base font-semibold text-white/90">Action</th>
                  <th className="text-left py-4 px-4 text-base font-semibold text-white/90">User</th>
                  <th className="text-right py-4 px-4 text-base font-semibold text-white/90">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((activity) => (
                  <tr 
                    key={activity.id} 
                    className="border-b border-white/5 hover:bg-white/5 transition-colors duration-200"
                  >
                    <td className="py-4 px-4 text-base text-white/90">{activity.action}</td>
                    <td className="py-4 px-4 text-base text-white/70">{activity.user}</td>
                    <td className="py-4 px-4 text-right text-base text-white/70">{activity.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
