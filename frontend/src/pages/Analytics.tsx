import { useState, useEffect } from 'react';
import { useConsentsList } from '../hooks/useConsents';
import { usePolicies } from '../hooks/usePolicies';
import { useApiKeys } from '../hooks/useApiKeys';
import mockDataService from '../services/mockDataService';
import apiClient from '../api/client';
import { logger } from '../utils/logger';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        backgroundColor: 'rgba(17, 24, 39, 0.98)',
        border: '1px solid rgba(139, 92, 246, 0.3)',
        borderRadius: '12px',
        padding: '12px',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
      }}>
        <p style={{ color: '#e0e7ff', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: '#fff', fontSize: '13px', margin: '4px 0' }}>
            <span style={{ color: entry.color }}>{entry.name}: </span>
            {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Analytics = () => {
  // Fetch data from hooks
  const { data: consentsData, isLoading: isLoadingConsents } = useConsentsList();
  const { policies, isLoading: isLoadingPolicies } = usePolicies();
  const { apiKeys, isLoading: isLoadingApiKeys } = useApiKeys();

  // Date range state for filtering
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  // State for analytics data from backend
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  
  // Loading and mock data states for analytics fetch
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(true);
  const [isUsingMockData, setIsUsingMockData] = useState(false);

  // Fetch analytics data from backend
  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsAnalyticsLoading(true);
      try {
        const response = await apiClient.getAnalytics(dateRange);
        // Backend returns {success: true, data: {...}, timestamp: ...}
        const data = response.data || response;
        setAnalyticsData(data);
        setIsAnalyticsLoading(false);
        setIsUsingMockData(false);
      } catch (error) {
        logger.error('Failed to fetch analytics from backend:', error, { dateRange });
        setIsAnalyticsLoading(false);
        setIsUsingMockData(true);
        // Fallback to mock data
        setAnalyticsData(mockDataService.getAnalyticsData());
      }
    };

    fetchAnalytics();
  }, [dateRange]);

  // Get calculated mock data as fallback
  const mockStats = mockDataService.getStats();
  const mockAnalytics = mockDataService.getAnalyticsData();

  // Use backend data if available, otherwise use mock data
  const backendSummary = analyticsData?.summary;

  // Calculate metrics (use backend data if available, otherwise use calculated mock data)
  const totalConsents =
    backendSummary?.total_consents ?? consentsData?.total ?? mockStats.totalConsents;
  const activeConsents = backendSummary?.active_consents ?? mockStats.activeConsents;
  const revocationRate = backendSummary?.revocation_rate ?? mockStats.revocationRate;
  const anchoringRate = backendSummary?.anchoring_success_rate ?? mockStats.anchoringSuccessRate;
  const growthRate = backendSummary?.growth_percentage ?? mockStats.growthPercentage;

  // Map dateRange to number of days for dynamic data generation
  const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : dateRange === '90d' ? 90 : 365;

  // Enhanced time-series data (dynamic based on selected date range)
  const consentsByDay = mockDataService.getConsentsByDay(days);

  // Revocation trend
  const revocationTrend = mockDataService.getRevocationTrend(consentsByDay);

  // Use backend status breakdown if available, otherwise use mock
  const statusBreakdown = analyticsData?.status_breakdown
    ? (() => {
        const mappedData = analyticsData.status_breakdown.map((item: any) => ({
          name: item.status,
          value: item.count,
          color: item.status === 'Active' ? '#34d399' : '#fbbf24',
        }));
        
        // Only add Pending slice if backend didn't include it
        const hasPending = analyticsData.status_breakdown.some((item: any) => item.status === 'Pending');
        
        return hasPending
          ? mappedData
          : mappedData.concat([{
              name: 'Pending',
              value: backendSummary?.pending_anchors || mockStats.pendingAnchors,
              color: '#60a5fa',
            }]);
      })()
    : [
        { name: 'Anchored', value: mockStats.anchoredConsents, color: '#34d399' },
        { name: 'Pending', value: mockStats.pendingAnchors, color: '#60a5fa' },
        { name: 'Revoked', value: mockStats.revokedConsents, color: '#fbbf24' },
      ];

  // Use backend breakdowns if available, otherwise use mock data
  const purposesBreakdown = analyticsData?.purpose_breakdown || mockAnalytics.purposeBreakdown;
  const dataTypeBreakdown = analyticsData?.data_type_breakdown || mockAnalytics.dataTypeBreakdown;

  // Purpose + Data Type cross-analysis
  const crossAnalysisData = mockDataService.getCrossAnalysisData();

  // Consent retention analysis
  const retentionData = mockDataService.getRetentionData();

  // User engagement (use calculated data from mockDataService)
  const engagementData = mockAnalytics.userSegments.map(segment => ({
    segment: segment.segment,
    consents: segment.consents,
    avgConsents: segment.avgPerUser,
    revocationRate: segment.revocationRate,
  }));

  // CCPA opt-out tracking
  const ccpaData = mockDataService.getCcpaData();

  // Policy versions
  const policyVersions = mockDataService.getPolicyVersions();

  // Data deletion metrics
  const deletionMetrics = mockDataService.getDeletionMetrics();

  const isLoading = isLoadingConsents || isLoadingPolicies || isLoadingApiKeys;

  // Export handlers with proper user feedback
  const handleExportCSV = () => {
    alert('CSV export feature coming soon');
  };
  const handleExportPDF = () => {
    alert('PDF export feature coming soon');
  };
  const handleScheduleReport = () => {
    alert('Report scheduling feature coming soon');
  };

  // Shared tooltip style
  const tooltipStyle = {
    contentStyle: {
      backgroundColor: 'rgba(17, 24, 39, 0.98)',
      border: '1px solid rgba(139, 92, 246, 0.3)',
      borderRadius: '12px',
      color: '#fff',
      backdropFilter: 'blur(16px)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
    },
    itemStyle: { color: '#fff' },
    labelStyle: { color: '#e0e7ff' },
    cursor: false,
    wrapperStyle: { outline: 'none' }
  };

  return (
    <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Hero Section */}
      <div className="relative text-center w-full px-4 z-10 space-y-6">
        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.3em] uppercase">
            Analytics & Insights
          </span>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
        </div>
        <h1 className="text-7xl md:text-8xl lg:text-9xl font-bold tracking-tight leading-[0.95]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', fontWeight: 700, letterSpacing: '-0.04em' }}>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent">
            Analytics Dashboard
          </span>
        </h1>
        <p className="text-white/70 text-lg max-w-4xl mx-auto leading-relaxed tracking-tight">
          Real-time metrics and insights for consent operations, compliance, and user engagement.
        </p>

        {/* Date Range Filter */}
        <div className="flex items-center justify-center gap-3 pt-4">
          {(['7d', '30d', '90d', 'all'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-6 py-2.5 rounded-xl text-sm font-medium tracking-tight uppercase transition-all duration-300 ${
                dateRange === range
                  ? 'bg-gradient-to-r from-violet-500/20 to-indigo-500/20 border-2 border-violet-400/50 text-violet-300 shadow-lg shadow-violet-500/20'
                  : 'bg-white/[0.02] border border-white/[0.08] text-white/60 hover:bg-white/[0.04] hover:border-white/[0.15] hover:text-white/80'
              }`}
            >
              {range === 'all' ? 'All Time' : `Last ${range.slice(0, -1)} Days`}
            </button>
          ))}
        </div>

        {/* Mock Data Banner */}
        {isUsingMockData && (
          <div className="mt-6 mx-auto max-w-4xl">
            <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-400/30 rounded-xl p-4 backdrop-blur-sm">
              <div className="flex items-center justify-center gap-3">
                <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-amber-200 text-sm font-medium">
                  Unable to fetch analytics from backend. Displaying mock data for demonstration purposes.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="space-y-6 w-full px-4 relative z-10">

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {/* Total Consents */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-purple-500/40 hover:scale-[1.02]">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2">Total Consents</p>
              <p className="text-5xl font-bold text-white">{totalConsents.toLocaleString()}</p>
            </div>
          </div>

          {/* Active Consents */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-emerald-500/40 hover:scale-[1.02]">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2">Active Consents</p>
              <p className="text-5xl font-bold text-white">{activeConsents.toLocaleString()}</p>
            </div>
          </div>

          {/* Revocation Rate */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-amber-500/40 hover:scale-[1.02]">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2">Revocation Rate</p>
              <p className="text-5xl font-bold text-white">{revocationRate.toFixed(1)}%</p>
            </div>
          </div>

          {/* Anchoring Success */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-cyan-500/40 hover:scale-[1.02]">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2">Anchoring Success</p>
              <p className="text-5xl font-bold text-white">{anchoringRate.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        {/* Consent Activity - Full Width */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-pink-500/40">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          </div>
          <div className="relative z-10">
            <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">Consent Activity Over Time</p>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={consentsByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="date" stroke="#ffffff60" style={{ fontSize: '12px' }} />
                <YAxis stroke="#ffffff60" style={{ fontSize: '12px' }} />
                <Tooltip content={<CustomTooltip />} cursor={false} />
                <Legend />
                <Line type="monotone" dataKey="consents" stroke="#a78bfa" strokeWidth={3} name="Consents" />
                <Line type="monotone" dataKey="revocations" stroke="#fbbf24" strokeWidth={3} name="Revocations" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Growth Rate & Revocation Trend - 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Growth Rate */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-emerald-500/40">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">Growth Rate Trend</p>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={consentsByDay}>
                  <defs>
                    <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="date" stroke="#ffffff60" style={{ fontSize: '10px' }} interval={4} />
                  <YAxis stroke="#ffffff60" style={{ fontSize: '12px' }} />
                  <Tooltip content={<CustomTooltip />} cursor={false} />
                  <Area type="monotone" dataKey="growth" stroke="#34d399" fill="url(#growthGradient)" name="Growth %" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Revocation Trend */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-amber-500/40">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">Revocation Rate Trend</p>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revocationTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="date" stroke="#ffffff60" style={{ fontSize: '10px' }} interval={4} />
                  <YAxis stroke="#ffffff60" style={{ fontSize: '12px' }} />
                  <Tooltip content={<CustomTooltip />} cursor={false} />
                  <Line type="monotone" dataKey="revocationRate" stroke="#fbbf24" strokeWidth={3} name="Rate %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Purpose & Data Type - 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Purpose Breakdown */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-violet-500/40">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">Consent Purposes</p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={purposesBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="purpose" stroke="#ffffff60" style={{ fontSize: '11px' }} />
                  <YAxis stroke="#ffffff60" style={{ fontSize: '12px' }} />
                  <Tooltip content={<CustomTooltip />} cursor={false} />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Data Type Distribution */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-blue-500/40">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">Data Type Distribution</p>
              <div className="space-y-4">
                {dataTypeBreakdown.map((item, index) => {
                  // Guard against division by zero for new tenants
                  const rawPercentage = totalConsents === 0 ? 0 : (item.count / totalConsents) * 100;
                  const percentage = Number.isFinite(rawPercentage) ? rawPercentage.toFixed(1) : '0.0';
                  return (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-white/70 uppercase font-medium">{item.type}</span>
                        <span className="text-sm text-white/90 font-bold">{item.count.toLocaleString()}</span>
                      </div>
                      <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full transition-all duration-1000"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Retention & Engagement - 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Consent Retention */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-rose-500/40">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">Consent Retention (Time-to-Revoke)</p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={retentionData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis type="number" stroke="#ffffff60" style={{ fontSize: '12px' }} />
                  <YAxis type="category" dataKey="timeframe" stroke="#ffffff60" style={{ fontSize: '12px' }} />
                  <Tooltip content={<CustomTooltip />} cursor={false} />
                  <Bar dataKey="count" fill="#f43f5e" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* User Engagement */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-indigo-500/40">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">User Engagement Segments</p>
              <div className="space-y-4">
                {engagementData.map((segment, index) => (
                  <div key={index} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <p className="text-sm font-medium text-white/80 uppercase mb-3">{segment.segment}</p>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-white/50 uppercase mb-1">Consents</p>
                        <p className="text-xl font-bold text-white">{segment.consents.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-white/50 uppercase mb-1">Avg/User</p>
                        <p className="text-xl font-bold text-indigo-400">{segment.avgConsents}</p>
                      </div>
                      <div>
                        <p className="text-xs text-white/50 uppercase mb-1">Rev. Rate</p>
                        <p className="text-xl font-bold text-amber-400">{segment.revocationRate}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Compliance Metrics - 3 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* CCPA Tracking */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-orange-500/40">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">CCPA Opt-Out Rate</p>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={ccpaData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="month" stroke="#ffffff60" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#ffffff60" style={{ fontSize: '12px' }} />
                  <Tooltip content={<CustomTooltip />} cursor={false} />
                  <Line type="monotone" dataKey="rate" stroke="#fb923c" strokeWidth={2} name="Rate %" />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <p className="text-xs text-white/60 uppercase mb-1">Current Rate</p>
                <p className="text-3xl font-bold text-orange-400">1.32%</p>
              </div>
            </div>
          </div>

          {/* Policy Versions */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-purple-500/40">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">Policy Version Adoption</p>
              <div className="space-y-4">
                {policyVersions.map((version, index) => (
                  <div key={index} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-white/80">{version.version}</span>
                      <span className="text-lg font-bold text-violet-400">{version.percentage}%</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-400 to-indigo-400 rounded-full"
                        style={{ width: `${version.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Data Deletion SLA */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-red-500/40">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="relative z-10">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">Data Deletion SLA</p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <p className="text-xs text-white/60 uppercase mb-1">Total Requests</p>
                  <p className="text-3xl font-bold text-white">{deletionMetrics.totalRequests}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <p className="text-xs text-white/60 uppercase mb-1">SLA Compliance</p>
                  <p className="text-3xl font-bold text-emerald-400">{deletionMetrics.slaCompliance}%</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <p className="text-xs text-white/60 uppercase mb-1">Avg Completion Time</p>
                <p className="text-xl font-bold text-cyan-400">{deletionMetrics.avgTime}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Export Section - Full Width */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-pink-400/40">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          </div>
          <div className="relative z-10">
            <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-6">Export & Reporting</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={handleExportPDF}
                className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-gradient-to-r hover:from-indigo-500/10 hover:to-violet-500/10 hover:border-indigo-400/30 transition-all duration-300 group/btn"
              >
                <span className="text-gray-300">Export Detailed Report</span>
                <svg className="w-5 h-5 text-white/40 group-hover/btn:text-indigo-400 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
              </button>
              <button
                onClick={handleScheduleReport}
                className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-gradient-to-r hover:from-indigo-500/10 hover:to-violet-500/10 hover:border-indigo-400/30 transition-all duration-300 group/btn"
              >
                <span className="text-gray-300">Schedule Analysis</span>
                <svg className="w-5 h-5 text-white/40 group-hover/btn:text-indigo-400 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </button>
              <button
                onClick={handleExportCSV}
                className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-gradient-to-r hover:from-indigo-500/10 hover:to-violet-500/10 hover:border-indigo-400/30 transition-all duration-300 group/btn"
              >
                <span className="text-gray-300">Export CSV</span>
                <svg className="w-5 h-5 text-white/40 group-hover/btn:text-indigo-400 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Analytics;
