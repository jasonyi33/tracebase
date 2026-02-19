import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import mockDataService from '../services/mockDataService'
import { logger } from '../utils/logger'

const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalConsents: 0,
    activeConsents: 0,
    revocationRate: 0,
    pendingAnchors: 0,
    thisMonthNew: 0,
    growthPercentage: 0,
    activeRatePercentage: 0,
  })

  const [_isLoading, _setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiClient.getDashboardAnalytics()
        const payload = response?.data ?? response
        const analytics = payload?.data ?? payload
        setStats({
          totalConsents: analytics?.total_consents ?? 0,
          activeConsents: analytics?.active_consents ?? 0,
          revocationRate: analytics?.revocation_rate ?? 0,
          pendingAnchors: analytics?.pending_anchors ?? 0,
          thisMonthNew: analytics?.this_month_new ?? 0,
          growthPercentage: analytics?.growth_percentage ?? 0,
          activeRatePercentage: analytics?.active_rate_percentage ?? 0,
        })
      } catch (error) {
        logger.error('Failed to fetch analytics:', error)
        // Use calculated mock data instead of hardcoded values
        const mockStats = mockDataService.getStats()
        const activeRate =
          mockStats.totalConsents > 0
            ? (mockStats.activeConsents / mockStats.totalConsents) * 100
            : 0
        setStats({
          totalConsents: mockStats.totalConsents,
          activeConsents: mockStats.activeConsents,
          revocationRate: mockStats.revocationRate,
          pendingAnchors: mockStats.pendingAnchors,
          thisMonthNew: mockStats.thisMonthNew,
          growthPercentage: mockStats.growthPercentage,
          activeRatePercentage: activeRate,
        })
      } finally {
        _setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  return (
    <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Animated Background Elements - FULL PAGE */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute top-40 right-20 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
        <div
          className="absolute top-1/2 right-1/4 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1.5s' }}
        ></div>
      </div>

      {/* Hero Section with Sophisticated Typography */}
      <div className="relative space-y-6 text-center w-full px-4 z-10">
        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.3em] uppercase">
            Dashboard Overview
          </span>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
        </div>
        <h1
          className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.95]"
          style={{
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            fontWeight: 700,
            letterSpacing: '-0.04em',
          }}
        >
          <span className="bg-gradient-to-br from-white via-white to-gray-400 bg-clip-text text-transparent block">
            Consent Management Platform
          </span>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent block">
            Blockchain-Verified Compliance
          </span>
        </h1>
        <p className="text-white/70 text-lg max-w-4xl mx-auto leading-relaxed tracking-tight">
          Enterprise-grade consent infrastructure with cryptographic proof and
          immutable audit trails.
        </p>
      </div>

      {/* Main Grid - Data-Focused Layout */}
      <div className="grid grid-cols-12 gap-6 w-full px-4 relative z-10">
        {/* KPI Cards - 2 Large Cards */}
        <div className="col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Total Consents - LARGE */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-violet-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-violet-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500/20 via-indigo-500/20 to-violet-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-xs font-medium text-emerald-400 tracking-wider uppercase">
                    Live
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
                  <svg
                    className="w-6 h-6 text-violet-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
              </div>

              <div className="flex-1 flex flex-col">
                <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-2">
                  Total Consent Records
                </p>
                <p className="text-7xl font-bold text-white tracking-tight mb-6">
                  {stats.totalConsents.toLocaleString()}
                </p>

                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <div>
                    <p className="text-xs text-white/60 tracking-tight uppercase mb-1">
                      This Month
                    </p>
                    <p className="text-xl font-bold text-white tracking-tight">
                      +{stats.thisMonthNew.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/60 tracking-tight uppercase mb-1">
                      Growth
                    </p>
                    <p className="text-xl font-bold text-emerald-400 tracking-tight">
                      ↑ {stats.growthPercentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>

              <Link
                to="/dashboard/consents"
                className="inline-flex items-center justify-center text-sm font-medium text-violet-400 hover:text-violet-300 transition-colors group mt-4 py-2 px-4 rounded-lg bg-violet-500/5 hover:bg-violet-500/10 border border-violet-500/20"
              >
                View All Records
                <svg
                  className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Active Consents - LARGE */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-blue-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-xs font-medium text-emerald-400 tracking-wider uppercase">
                    Active Rate: {stats.activeRatePercentage.toFixed(1)}%
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <svg
                    className="w-6 h-6 text-emerald-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
              </div>

              <div className="flex-1 flex flex-col">
                <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-2">
                  Currently Active Consents
                </p>
                <p className="text-7xl font-bold text-white tracking-tight mb-6">
                  {stats.activeConsents.toLocaleString()}
                </p>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden relative mb-2">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-green-400 rounded-full transition-all duration-1000 ease-out"
                      style={{
                        width: `${stats.activeRatePercentage.toFixed(1)}%`,
                      }}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                  </div>
                  <p className="text-xs text-white/60 tracking-tight text-center uppercase">
                    Active consent rate
                  </p>
                </div>
              </div>

              <Link
                to="/dashboard/consents?status=active"
                className="inline-flex items-center justify-center text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors group mt-4 py-2 px-4 rounded-lg bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/20"
              >
                Filter Active
                <svg
                  className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* Secondary KPI Cards - 2 Across */}
        <div className="col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Revocation Rate */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-amber-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-amber-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <span className="text-emerald-400 font-semibold text-xs tracking-tight">
                    ↓ 0.3%
                  </span>
                  <span className="text-xs text-white/50">vs last month</span>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <svg
                    className="w-6 h-6 text-amber-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-center">
                <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-2">
                  Revocation Rate
                </p>
                <p className="text-6xl font-bold text-white tracking-tight mb-4">
                  {stats.revocationRate.toFixed(1)}%
                </p>

                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full"
                        style={{ width: `${stats.revocationRate * 10}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-emerald-400 font-medium tracking-tight">
                      Optimal
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Anchors */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-cyan-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-cyan-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-violet-500/20 to-cyan-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                  <div className="relative w-2 h-2">
                    <div className="absolute inset-0 w-2 h-2 rounded-full bg-cyan-400"></div>
                    <div className="absolute inset-0 w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
                  </div>
                  <span className="text-xs font-medium text-cyan-400 tracking-wider uppercase">
                    Processing
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                  <svg
                    className="w-6 h-6 text-cyan-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-center">
                <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-2">
                  Pending Blockchain Anchors
                </p>
                <p className="text-6xl font-bold text-white tracking-tight mb-4">
                  {stats.pendingAnchors}
                </p>
              </div>

              <Link
                to="/dashboard/consents?status=pending_anchor"
                className="inline-flex items-center justify-center text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors group py-2 px-4 rounded-lg bg-cyan-500/5 hover:bg-cyan-500/10 border border-cyan-500/20"
              >
                View Queue
                <svg
                  className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content Area - 8 columns */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Compliance Overview */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-blue-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex-1 flex flex-col">
                <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-2">
                  Compliance Overview
                </p>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                      <span className="text-xs text-white/60 tracking-tight uppercase">
                        CCPA Compliant
                      </span>
                    </div>
                    <div className="text-7xl font-bold text-white tracking-tight">
                      100%
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                      <span className="text-xs text-white/60 tracking-tight uppercase">
                        GDPR Ready
                      </span>
                    </div>
                    <div className="text-7xl font-bold text-white tracking-tight">
                      98.3%
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
                      <span className="text-xs text-white/60 tracking-tight uppercase">
                        Blockchain Verified
                      </span>
                    </div>
                    <div className="text-7xl font-bold text-white tracking-tight">
                      14,891
                    </div>
                  </div>
                </div>
              </div>

              <Link
                to="/dashboard/analytics"
                className="inline-flex items-center justify-center text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors group mt-4 py-2 px-4 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 border border-blue-500/20"
              >
                View Details
                <svg
                  className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-500 hover:border-indigo-500/40 hover:bg-white/[0.03] hover:scale-[1.01] font-sans">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-400/10 via-indigo-400/8 to-indigo-400/10 bg-[length:200%_100%] animate-gradient rounded-2xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/8 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-2">
                  Recent Activity
                </p>
                <p className="text-white/50 text-sm mt-1 tracking-tight">
                  Latest consent events and changes
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {[
                {
                  type: 'consent',
                  user: 'user_8x9j2k',
                  action: 'Consent granted',
                  time: '2 minutes ago',
                  status: 'success',
                },
                {
                  type: 'anchor',
                  user: 'batch #1247',
                  action: 'Blockchain anchored',
                  time: '5 minutes ago',
                  status: 'info',
                },
                {
                  type: 'consent',
                  user: 'user_5m3n7p',
                  action: 'Consent granted',
                  time: '12 minutes ago',
                  status: 'success',
                },
                {
                  type: 'revoke',
                  user: 'user_2k8w4q',
                  action: 'Consent revoked',
                  time: '28 minutes ago',
                  status: 'warning',
                },
                {
                  type: 'policy',
                  user: 'policy v2.1',
                  action: 'Policy updated',
                  time: '1 hour ago',
                  status: 'info',
                },
              ].map((activity, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.03] transition-colors"
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      activity.status === 'success'
                        ? 'bg-emerald-500/10'
                        : activity.status === 'warning'
                          ? 'bg-amber-500/10'
                          : 'bg-pink-400/8'
                    }`}
                  >
                    {activity.status === 'success' && (
                      <svg
                        className="w-5 h-5 text-emerald-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                    {activity.status === 'warning' && (
                      <svg
                        className="w-5 h-5 text-amber-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    )}
                    {activity.status === 'info' && (
                      <svg
                        className="w-5 h-5 text-pink-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-white/80 font-medium text-sm tracking-tight uppercase">
                        {activity.action}
                      </span>
                      <span className="text-white/40 text-xs">•</span>
                      <span className="text-white/50 text-xs tracking-tight lowercase">
                        {activity.user}
                      </span>
                    </div>
                    <div className="text-white/40 text-xs mt-1 tracking-tight">
                      {activity.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Bottom CTA - full width, styled like "View Documentation" */}
            <div className="mt-4">
              <Link
                to="/dashboard/consents"
                className="w-full inline-flex items-center justify-center gap-2 text-sm font-medium text-pink-400 tracking-tight py-2 px-4 rounded-lg bg-pink-500/5 border border-pink-500/20 hover:bg-pink-500/10 transition-colors"
              >
                View All
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4">
            <Link
              to="/dashboard/policies/create"
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-300 hover:border-indigo-500/40 hover:scale-[1.02] block"
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-cyan-500/10 to-indigo-500/10 bg-[length:200%_100%] animate-gradient"></div>
              </div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                  <svg
                    className="w-6 h-6 text-indigo-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-1">
                    Create Policy
                  </p>
                  <p className="text-white/50 text-sm tracking-tight">
                    Define new consent policy
                  </p>
                </div>
                <svg
                  className="w-5 h-5 text-white/40 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </Link>

            <Link
              to="/dashboard/api-keys"
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-300 hover:border-blue-500/40 hover:scale-[1.02] block"
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-blue-500/10 bg-[length:200%_100%] animate-gradient"></div>
              </div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <svg
                    className="w-6 h-6 text-blue-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-1">
                    API Keys
                  </p>
                  <p className="text-white/50 text-sm tracking-tight">
                    Manage integration keys
                  </p>
                </div>
                <svg
                  className="w-5 h-5 text-white/40 group-hover:text-blue-400 group-hover:translate-x-1 transition-all"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </Link>
          </div>
        </div>

        {/* Sidebar - 4 columns */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* System Status */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-emerald-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-green-500/20 to-emerald-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex-1 flex flex-col">
                <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-2">
                  System Status
                </p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                      <span className="text-sm text-white/70 tracking-tight uppercase">
                        API
                      </span>
                    </div>
                    <span className="text-base font-semibold text-white tracking-tight">
                      Operational
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                      <span className="text-sm text-white/70 tracking-tight uppercase">
                        Blockchain
                      </span>
                    </div>
                    <span className="text-base font-semibold text-white tracking-tight">
                      Syncing
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                      <span className="text-sm text-white/70 tracking-tight uppercase">
                        Database
                      </span>
                    </div>
                    <span className="text-base font-semibold text-white tracking-tight">
                      Healthy
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Integration Guide */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-500 hover:border-violet-400/40 hover:bg-white/[0.03] hover:scale-[1.01]">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-400/20 via-indigo-400/20 to-violet-400/20 bg-[length:200%_100%] animate-gradient rounded-2xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-violet-400/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-0">
                Quick Start
              </p>
              <span className="px-2 py-1 rounded text-xs font-medium bg-violet-400/10 text-violet-200 border border-violet-400/20">
                3/5
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-4 h-4 text-emerald-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <span className="text-sm text-white/70 tracking-tight uppercase">
                    Create a policy
                  </span>
                  <p className="text-xs text-white/50 mt-1">
                    Define consent requirements
                  </p>
                </div>
              </div>
              <div className="flex items-center p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-4 h-4 text-emerald-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <span className="text-sm text-white/70 tracking-tight uppercase">
                    Generate API keys
                  </span>
                  <p className="text-xs text-white/50 mt-1">
                    Get integration credentials
                  </p>
                </div>
              </div>
              <div className="flex items-center p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-4 h-4 text-emerald-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <span className="text-sm text-white/70 tracking-tight uppercase">
                    Integrate SDK
                  </span>
                  <p className="text-xs text-white/50 mt-1">
                    Add to your application
                  </p>
                </div>
              </div>
              <div className="flex items-center p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] gap-4">
                <div className="w-8 h-8 rounded-full bg-white/[0.05] border-2 border-white/[0.2] flex items-center justify-center flex-shrink-0">
                  <span className="text-xs text-white/40 font-bold">4</span>
                </div>
                <div className="flex-1">
                  <span className="text-sm text-white/60 tracking-tight uppercase">
                    Test consent flow
                  </span>
                  <p className="text-xs text-white/40 mt-1">
                    Verify integration works
                  </p>
                </div>
              </div>
              <div className="flex items-center p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] gap-4">
                <div className="w-8 h-8 rounded-full bg-white/[0.05] border-2 border-white/[0.2] flex items-center justify-center flex-shrink-0">
                  <span className="text-xs text-white/40 font-bold">5</span>
                </div>
                <div className="flex-1">
                  <span className="text-sm text-white/60 tracking-tight uppercase">
                    Go live
                  </span>
                  <p className="text-xs text-white/40 mt-1">
                    Deploy to production
                  </p>
                </div>
              </div>
            </div>
            <Link
              to="/docs"
              className="mt-8 w-full inline-flex items-center justify-center text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors group py-2 px-4 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 border border-blue-500/20"
            >
              View Documentation
              <svg
                className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </div>

          {/* Resources */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-500 hover:border-rose-500/40 hover:bg-white/[0.03] hover:scale-[1.01]">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-rose-500/20 via-amber-500/20 to-rose-500/20 bg-[length:200%_100%] animate-gradient rounded-2xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <p className="text-lg text-white/80 font-medium tracking-tight uppercase mb-2">
              Resources
            </p>
            <div className="space-y-3">
              <a
                href="/docs/api"
                className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-colors group"
              >
                <span className="text-sm text-white/70 tracking-tight uppercase">
                  API Reference
                </span>
                <svg
                  className="w-4 h-4 text-white/40 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </a>
              <a
                href="/docs/sdk"
                className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-colors group"
              >
                <span className="text-sm text-white/70 tracking-tight uppercase">
                  SDK Guide
                </span>
                <svg
                  className="w-4 h-4 text-white/40 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </a>
              <a
                href="/docs/compliance"
                className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-colors group"
              >
                <span className="text-sm text-white/70 tracking-tight uppercase">
                  Compliance Guide
                </span>
                <svg
                  className="w-4 h-4 text-white/40 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardHome
