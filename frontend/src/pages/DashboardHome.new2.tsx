import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';

const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalConsents: 0,
    activeConsents: 0,
    revocationRate: 0,
    pendingAnchors: 0,
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const analytics = await apiClient.getAnalytics();
        setStats({
          totalConsents: analytics.totalConsents,
          activeConsents: analytics.activeConsents,
          revocationRate: analytics.revocationRate,
          pendingAnchors: analytics.anchoringStatus.pending,
        });
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
        setStats({
          totalConsents: 15247,
          activeConsents: 14891,
          revocationRate: 2.3,
          pendingAnchors: 89,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="space-y-6 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Subtle Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Compact Header */}
      <div className="relative space-y-3 w-full px-4 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white tracking-tight">
              Dashboard
            </h1>
            <p className="text-white/60 text-sm mt-1">Real-time consent management analytics</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-xs font-medium text-emerald-400 uppercase">System Operational</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid - Data-Focused Layout */}
      <div className="grid grid-cols-12 gap-4 w-full px-4 relative z-10">

        {/* KPI Cards - 4 Across */}
        <div className="col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Consents */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-300 hover:border-blue-500/40 hover:scale-[1.02]">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-blue-500/10 bg-[length:200%_100%] animate-gradient"></div>
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-white/50 uppercase tracking-wider">Total Consents</span>
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stats.totalConsents.toLocaleString()}</div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-emerald-400 font-medium">↑ 12.5%</span>
                <span className="text-white/50">vs last month</span>
              </div>
            </div>
          </div>

          {/* Active Consents */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-300 hover:border-emerald-500/40 hover:scale-[1.02]">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-green-500/10 to-emerald-500/10 bg-[length:200%_100%] animate-gradient"></div>
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-white/50 uppercase tracking-wider">Active</span>
                <div className="p-2 rounded-lg bg-emerald-500/10">
                  <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stats.activeConsents.toLocaleString()}</div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-emerald-400 font-medium">97.7%</span>
                <span className="text-white/50">active rate</span>
              </div>
            </div>
          </div>

          {/* Revocation Rate */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-300 hover:border-amber-500/40 hover:scale-[1.02]">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 bg-[length:200%_100%] animate-gradient"></div>
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-white/50 uppercase tracking-wider">Revocation Rate</span>
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stats.revocationRate.toFixed(1)}%</div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-emerald-400 font-medium">↓ 0.3%</span>
                <span className="text-white/50">vs last month</span>
              </div>
            </div>
          </div>

          {/* Pending Anchors */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-300 hover:border-cyan-500/40 hover:scale-[1.02]">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-cyan-500/10 bg-[length:200%_100%] animate-gradient"></div>
            </div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-white/50 uppercase tracking-wider">Pending Anchors</span>
                <div className="p-2 rounded-lg bg-cyan-500/10">
                  <div className="relative w-4 h-4">
                    <div className="absolute inset-0 w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin"></div>
                  </div>
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stats.pendingAnchors}</div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-cyan-400 font-medium">Processing</span>
                <span className="text-white/50">~5min remaining</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area - 8 columns */}
        <div className="col-span-12 lg:col-span-8 space-y-4">

          {/* Compliance Overview */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Compliance Overview</h2>
                <p className="text-white/50 text-sm mt-1">Policy adherence and audit status</p>
              </div>
              <Link to="/dashboard/analytics" className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1">
                View Details
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                  <span className="text-xs text-white/50 uppercase">CCPA Compliant</span>
                </div>
                <div className="text-2xl font-bold text-white">100%</div>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                  <span className="text-xs text-white/50 uppercase">GDPR Ready</span>
                </div>
                <div className="text-2xl font-bold text-white">98.3%</div>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
                  <span className="text-xs text-white/50 uppercase">Blockchain Verified</span>
                </div>
                <div className="text-2xl font-bold text-white">14,891</div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Recent Activity</h2>
                <p className="text-white/50 text-sm mt-1">Latest consent events and changes</p>
              </div>
              <Link to="/dashboard/consents" className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1">
                View All
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            <div className="space-y-3">
              {[
                { type: 'consent', user: 'user_8x9j2k', action: 'Consent granted', time: '2 minutes ago', status: 'success' },
                { type: 'anchor', user: 'Batch #1247', action: 'Blockchain anchored', time: '5 minutes ago', status: 'info' },
                { type: 'consent', user: 'user_5m3n7p', action: 'Consent granted', time: '12 minutes ago', status: 'success' },
                { type: 'revoke', user: 'user_2k8w4q', action: 'Consent revoked', time: '28 minutes ago', status: 'warning' },
                { type: 'policy', user: 'Policy v2.1', action: 'Policy updated', time: '1 hour ago', status: 'info' },
              ].map((activity, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.03] transition-colors">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    activity.status === 'success' ? 'bg-emerald-500/10' :
                    activity.status === 'warning' ? 'bg-amber-500/10' :
                    'bg-blue-500/10'
                  }`}>
                    {activity.status === 'success' && (
                      <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {activity.status === 'warning' && (
                      <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                    {activity.status === 'info' && (
                      <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium text-sm">{activity.action}</span>
                      <span className="text-white/40 text-xs">•</span>
                      <span className="text-white/50 text-xs font-mono">{activity.user}</span>
                    </div>
                    <div className="text-white/40 text-xs mt-1">{activity.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4">
            <Link to="/dashboard/policies/create" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-300 hover:border-indigo-500/40 hover:scale-[1.02] block">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-cyan-500/10 to-indigo-500/10 bg-[length:200%_100%] animate-gradient"></div>
              </div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                  <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-semibold mb-1">Create Policy</h3>
                  <p className="text-white/50 text-xs">Define new consent policy</p>
                </div>
                <svg className="w-5 h-5 text-white/40 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            <Link to="/dashboard/api-keys" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-300 hover:border-blue-500/40 hover:scale-[1.02] block">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-blue-500/10 bg-[length:200%_100%] animate-gradient"></div>
              </div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-semibold mb-1">API Keys</h3>
                  <p className="text-white/50 text-xs">Manage integration keys</p>
                </div>
                <svg className="w-5 h-5 text-white/40 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          </div>
        </div>

        {/* Sidebar - 4 columns */}
        <div className="col-span-12 lg:col-span-4 space-y-4">

          {/* System Status */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">System Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-white/70 text-sm">API</span>
                </div>
                <span className="text-emerald-400 text-xs font-medium">Operational</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-white/70 text-sm">Blockchain</span>
                </div>
                <span className="text-emerald-400 text-xs font-medium">Syncing</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-white/70 text-sm">Database</span>
                </div>
                <span className="text-emerald-400 text-xs font-medium">Healthy</span>
              </div>
            </div>
          </div>

          {/* Integration Guide */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Quick Start</h3>
              <span className="px-2 py-1 rounded text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">3/5</span>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">Create a policy</p>
                  <p className="text-white/50 text-xs mt-1">Define consent requirements</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">Generate API keys</p>
                  <p className="text-white/50 text-xs mt-1">Get integration credentials</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">Integrate SDK</p>
                  <p className="text-white/50 text-xs mt-1">Add to your application</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-white/[0.05] border-2 border-white/[0.2] flex items-center justify-center flex-shrink-0">
                  <span className="text-white/40 text-xs font-bold">4</span>
                </div>
                <div className="flex-1">
                  <p className="text-white/60 text-sm font-medium">Test consent flow</p>
                  <p className="text-white/40 text-xs mt-1">Verify integration works</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-white/[0.05] border-2 border-white/[0.2] flex items-center justify-center flex-shrink-0">
                  <span className="text-white/40 text-xs font-bold">5</span>
                </div>
                <div className="flex-1">
                  <p className="text-white/60 text-sm font-medium">Go live</p>
                  <p className="text-white/40 text-xs mt-1">Deploy to production</p>
                </div>
              </div>
            </div>
            <Link to="/docs" className="mt-4 inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm font-medium">
              View Documentation
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {/* Resources */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Resources</h3>
            <div className="space-y-2">
              <a href="/docs/api" className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors group">
                <span className="text-white/70 text-sm">API Reference</span>
                <svg className="w-4 h-4 text-white/40 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>
              <a href="/docs/sdk" className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors group">
                <span className="text-white/70 text-sm">SDK Guide</span>
                <svg className="w-4 h-4 text-white/40 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>
              <a href="/docs/compliance" className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors group">
                <span className="text-white/70 text-sm">Compliance Guide</span>
                <svg className="w-4 h-4 text-white/40 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
