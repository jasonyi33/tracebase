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
        // Set default values on error
        setStats({
          totalConsents: 0,
          activeConsents: 0,
          revocationRate: 0,
          pendingAnchors: 0,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const StatCard = ({ title, value, description, linkTo }: { 
    title: string; 
    value: string | number;
    description?: string;
    linkTo?: string;
  }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
        <dd className="mt-1 text-3xl font-semibold text-gray-900">{value}</dd>
        {description && <p className="mt-2 text-sm text-gray-500">{description}</p>}
      </div>
      {linkTo && (
        <div className="bg-gray-50 px-4 py-4 sm:px-6">
          <div className="text-sm">
            <Link to={linkTo} className="font-medium text-indigo-600 hover:text-indigo-500">
              View all<span aria-hidden="true"> &rarr;</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
      
      {isLoading ? (
        <div className="mt-6 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard 
              title="Total Consents" 
              value={stats.totalConsents.toLocaleString()} 
              description="All-time consent records"
              linkTo="/consents"
            />
            <StatCard 
              title="Active Consents" 
              value={stats.activeConsents.toLocaleString()}
              description="Non-revoked consents"
              linkTo="/consents?status=active"
            />
            <StatCard 
              title="Revocation Rate" 
              value={`${stats.revocationRate.toFixed(1)}%`}
              description="Percentage of consents revoked"
            />
            <StatCard 
              title="Pending Anchors" 
              value={stats.pendingAnchors.toLocaleString()}
              description="Consent records awaiting blockchain anchoring"
              linkTo="/consents?status=pending_anchor"
            />
          </div>

          {/* Quick Actions */}
          <div className="mt-8">
            <h2 className="text-lg font-medium text-gray-900">Quick Actions</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Link
                to="/policies/create"
                className="block p-6 bg-white shadow rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Create New Policy</h3>
                    <p className="text-sm text-gray-500">Define purposes, data types, and retention periods</p>
                  </div>
                </div>
              </Link>

              <Link
                to="/api-keys"
                className="block p-6 bg-white shadow rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Manage API Keys</h3>
                    <p className="text-sm text-gray-500">Create or revoke API keys for SDK integration</p>
                  </div>
                </div>
              </Link>

              <Link
                to="/analytics"
                className="block p-6 bg-white shadow rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">View Analytics</h3>
                    <p className="text-sm text-gray-500">Detailed consent data analytics and insights</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Getting Started */}
          <div className="mt-8 bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6">
              <h2 className="text-lg font-medium text-gray-900">Getting Started with Tracebase</h2>
              <p className="mt-1 text-sm text-gray-500">Follow these steps to integrate consent management into your app</p>
            </div>
            <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
              <dl className="sm:divide-y sm:divide-gray-200">
                <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">1. Create a Policy</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    Define purposes, data types, and retention periods for user consent
                  </dd>
                </div>
                <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">2. Generate API Keys</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    Create publishable and secret API keys for SDK integration
                  </dd>
                </div>
                <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">3. Integrate SDK</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    <code className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">
                      &lt;script src="https://cdn.tracebase.io/v1/tracebase.min.js"&gt;&lt;/script&gt;
                    </code>
                  </dd>
                </div>
                <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">4. Show Consent Modal</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    <code className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">
                      {"Tracebase.showModal({ policyId: 'your-policy-id' })"}
                    </code>
                  </dd>
                </div>
                <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">5. Monitor Analytics</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    Track consent records and analyze user consent patterns
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardHome;