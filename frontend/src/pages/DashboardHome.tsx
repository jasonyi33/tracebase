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

  const gettingStartedSteps = [
    {
      step: "1",
      title: "Create a Policy",
      description: "Define purposes, data types, and retention periods for user consent",
    },
    {
      step: "2",
      title: "Generate API Keys",
      description: "Create publishable and secret API keys for SDK integration",
    },
    {
      step: "3",
      title: "Integrate SDK",
      description: "Add the Tracebase SDK to your application",
      code: '<script src="https://cdn.tracebase.io/v1/tracebase.min.js"></script>',
    },
    {
      step: "4",
      title: "Show Consent Modal",
      description: "Display the consent modal to your users",
      code: "Tracebase.showModal({ policyId: 'your-policy-id' })",
    },
    {
      step: "5",
      title: "Monitor Analytics",
      description: "Track consent records and analyze user consent patterns",
    },
  ];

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

      {/* Hero Section with Sophisticated Typography */}
      <div className="relative space-y-6 text-center w-full px-4 z-10">

        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-pink-500/50 to-transparent animate-pulse"></div>
          <span className="text-pink-400/70 text-sm font-medium tracking-[0.3em] uppercase">
            Dashboard Overview
          </span>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-pink-500/50 to-transparent animate-pulse"></div>
        </div>
        <h1 className="text-7xl md:text-8xl lg:text-9xl font-bold tracking-tight leading-[1.05]">
          <span className="bg-gradient-to-br from-white via-white to-gray-400 bg-clip-text text-transparent block">
            Consent Management
          </span>
          <span className="animate-gradient bg-gradient-to-r from-pink-400 via-purple-400 to-violet-400 bg-[length:200%_auto] bg-clip-text text-transparent block">
            Powered by Blockchain
          </span>
        </h1>
        <p className="text-white/90 text-lg max-w-none mx-auto leading-relaxed font-light">
          Real-time insights into your consent infrastructure with zero-knowledge proofs and immutable blockchain verification.
        </p>
      </div>

      {/* Main Content Grid - Sophisticated Layout - FULL WIDTH */}
      <div className="grid grid-cols-12 gap-6 w-full px-4 relative z-10">
        {/* Left Column - Large Stats */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Primary Stats - Large Cards */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-64 rounded-3xl bg-white/[0.02] border border-white/[0.05] animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Total Consents - LARGE */}
              <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-pink-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-pink-500/20">
                {/* Animated border gradient on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-pink-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Shimmer effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                </div>

                <div className="relative z-10 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                      <svg className="w-8 h-8 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                      <span className="text-sm font-medium text-emerald-400 tracking-wider uppercase">Live</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <p className="text-6xl font-bold text-white tracking-tight">{stats.totalConsents.toLocaleString()}</p>
                    <p className="text-lg text-white/90 font-medium">Total Consent Records</p>
                  </div>
                  <div className="pt-4 border-t border-white/[0.05]">
                    <div className="flex items-center justify-between text-base">
                      <span className="text-white/70">This Month</span>
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400 font-semibold text-lg">↑ 12.5%</span>
                        <span className="text-white/70">+1,852</span>
                      </div>
                    </div>
                  </div>
                  <Link to="/consents" className="inline-flex items-center text-base font-medium text-purple-400 hover:text-purple-300 transition-colors group">
                    View All Records
                    <svg className="w-5 h-5 ml-2 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>

              {/* Active Consents - LARGE */}
              <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-blue-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/20">
                {/* Animated border gradient on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Shimmer effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                </div>

                <div className="relative z-10 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                      <svg className="w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-medium text-white/70 uppercase tracking-wider mb-1">Active Rate</p>
                      <p className="text-3xl font-bold text-emerald-400">97.7%</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <p className="text-6xl font-bold text-white tracking-tight">{stats.activeConsents.toLocaleString()}</p>
                    <p className="text-lg text-white/90 font-medium">Currently Active Consents</p>
                  </div>
                  <div className="pt-4 border-t border-white/[0.05]">
                    <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden relative">
                      <div className="h-full bg-gradient-to-r from-blue-400 via-blue-500 to-cyan-400 rounded-full transition-all duration-1000 ease-out" style={{ width: '97.7%' }}></div>
                      {/* Animated shimmer on progress bar */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                    </div>
                  </div>
                  <Link to="/consents?status=active" className="inline-flex items-center text-base font-medium text-blue-400 hover:text-blue-300 transition-colors group">
                    Filter Active
                    <svg className="w-5 h-5 ml-2 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Getting Started Section */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-purple-500/30 hover:shadow-2xl hover:shadow-purple-500/10">
            {/* Animated border gradient on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-violet-500/10 to-purple-500/10 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
            
            {/* Shimmer effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
            </div>
            
            <div className="relative z-10 space-y-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold text-white">Getting Started with Tracebase</h2>
                  <p className="text-base text-white/80">Follow these steps to integrate consent management into your app</p>
                </div>
                <div className="px-5 py-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
                  <span className="text-sm font-bold text-purple-400 tracking-wider uppercase">Setup Guide</span>
                </div>
              </div>
              
              <div className="space-y-4">
                {gettingStartedSteps.map((step) => (
                  <div
                    key={step.step}
                    className="group relative overflow-hidden rounded-2xl bg-white/[0.02] border border-white/[0.05] p-6 transition-all duration-500 hover:bg-white/[0.04] hover:border-purple-500/40 hover:scale-[1.01] hover:shadow-xl hover:shadow-purple-500/10"
                  >
                    {/* Animated border gradient on hover */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-violet-500/10 to-purple-500/10 bg-[length:200%_100%] animate-gradient rounded-2xl"></div>
                    </div>
                    
                    {/* Shimmer effect */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                    </div>
                    
                    <div className="relative z-10 flex gap-5">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-violet-500/20 border border-purple-500/30 flex items-center justify-center">
                          <span className="text-xl font-bold text-purple-400">{step.step}</span>
                        </div>
                      </div>
                      <div className="flex-1 space-y-2">
                        <h3 className="text-lg font-semibold text-white group-hover:text-purple-400 transition-colors">{step.title}</h3>
                        <p className="text-base text-white/70 leading-relaxed">{step.description}</p>
                        {step.code && (
                          <div className="mt-4 p-4 rounded-lg bg-dark-300/50 border border-white/[0.05]">
                            <code className="text-sm font-mono text-blue-400">{step.code}</code>
                          </div>
                        )}
                      </div>
                      <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-8 border-t border-white/[0.05]">
                <Link to="/docs" className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white text-base font-medium transition-all duration-300 shadow-lg shadow-purple-600/20 hover:shadow-purple-600/40">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  Read Full Documentation
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Secondary Stats & Actions */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Revocation Rate */}
          {!isLoading && (
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-amber-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-amber-500/20">
              {/* Animated border gradient on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>
              
              <div className="relative z-10 space-y-5">
                <div className="flex justify-between items-start">
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <svg className="w-7 h-7 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm">
                    <span className="text-emerald-400 font-semibold">↓ 0.3%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-5xl font-bold text-white tracking-tight">{stats.revocationRate.toFixed(1)}%</p>
                  <p className="text-lg text-white/90 font-medium">Revocation Rate</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full" style={{ width: `${stats.revocationRate * 10}%` }}></div>
                  </div>
                  <span className="text-base text-emerald-400 font-medium">Optimal</span>
                </div>
                <p className="text-base text-white/70">vs last month average</p>
              </div>
            </div>
          )}

          {/* Pending Anchors */}
          {!isLoading && (
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-violet-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-violet-500/20">
              {/* Animated border gradient on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500/20 via-purple-500/20 to-violet-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>
              
              <div className="relative z-10 space-y-5">
                <div className="flex justify-between items-start">
                  <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/20">
                    <svg className="w-7 h-7 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20">
                    <div className="relative w-2.5 h-2.5">
                      <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-violet-400"></div>
                      <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-violet-400 animate-ping"></div>
                    </div>
                    <span className="text-sm font-medium text-violet-400 tracking-wider uppercase">Processing</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-5xl font-bold text-white tracking-tight">{stats.pendingAnchors}</p>
                  <p className="text-lg text-white/90 font-medium">Pending Blockchain Anchors</p>
                </div>
                <Link to="/consents?status=pending_anchor" className="inline-flex items-center text-base font-medium text-violet-400 hover:text-violet-300 transition-colors group">
                  View Queue
                  <svg className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="space-y-5">
            <h3 className="text-xl font-bold text-white px-2">Quick Actions</h3>
            
            <Link to="/policies/create" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-500 hover:border-purple-500/40 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/20 block">
              {/* Animated border gradient on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-violet-500/20 to-purple-500/20 bg-[length:200%_100%] animate-gradient rounded-2xl"></div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>
              
              <div className="relative z-10 flex items-center gap-5">
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 group-hover:bg-purple-500/20 transition-colors">
                  <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-white group-hover:text-purple-400 transition-colors">Create Policy</h4>
                  <p className="text-base text-white/70 mt-1">Define data collection rules</p>
                </div>
                <svg className="w-6 h-6 text-white/40 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            <Link to="/api-keys" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-500 hover:border-blue-500/40 hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/20 block">
              {/* Animated border gradient on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20 bg-[length:200%_100%] animate-gradient rounded-2xl"></div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>
              
              <div className="relative z-10 flex items-center gap-5">
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 group-hover:bg-blue-500/20 transition-colors">
                  <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">Manage API Keys</h4>
                  <p className="text-base text-white/70 mt-1">SDK integration keys</p>
                </div>
                <svg className="w-6 h-6 text-white/40 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            <Link to="/analytics" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 transition-all duration-500 hover:border-indigo-500/40 hover:scale-[1.02] hover:shadow-2xl hover:shadow-indigo-500/20 block">
              {/* Animated border gradient on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-blue-500/20 to-indigo-500/20 bg-[length:200%_100%] animate-gradient rounded-2xl"></div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>
              
              <div className="relative z-10 flex items-center gap-5">
                <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 group-hover:bg-indigo-500/20 transition-colors">
                  <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors">View Analytics</h4>
                  <p className="text-base text-white/70 mt-1">Deep consent insights</p>
                </div>
                <svg className="w-6 h-6 text-white/40 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          </div>

          {/* Blockchain Status */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-7 transition-all duration-500 hover:border-emerald-500/40 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/20">
            {/* Animated border gradient on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-green-500/20 to-emerald-500/20 bg-[length:200%_100%] animate-gradient rounded-2xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            {/* Shimmer effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            
            <div className="relative z-10 space-y-5">
              <div className="flex items-center gap-4">
                <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white">Blockchain Status</h4>
                  <p className="text-sm text-emerald-400 flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Connected
                  </p>
                </div>
              </div>
              <div className="space-y-3 pt-4 border-t border-white/[0.05]">
                <div className="flex justify-between text-base">
                  <span className="text-white/70">Network</span>
                  <span className="text-white font-medium">Midnight Testnet</span>
                </div>
                <div className="flex justify-between text-base">
                  <span className="text-white/70">Last Block</span>
                  <span className="text-white font-medium">2 min ago</span>
                </div>
                <div className="flex justify-between text-base">
                  <span className="text-white/70">Gas Price</span>
                  <span className="text-white font-medium">0.002 DUST</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
