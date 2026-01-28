import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Search, Filter, CheckCircle, Clock, AlertCircle, XCircle, ChevronLeft, ChevronRight, Eye, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useConsentsList } from '../hooks/useConsents';
import { ConsentStatus } from '../types';
import { CreateConsentModal } from '../components/consent/CreateConsentModal';

const ConsentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    page: 1,
    limit: 50,
    search: '',
  });

  const { data, isLoading, error } = useConsentsList(filters);
  const consents = data?.data || [];
  const totalPages = data?.total ? Math.ceil(data.total / filters.limit) : 0;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({
      ...prev,
      search: e.target.value,
      page: 1, // Reset to first page on new search
    }));
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters(prev => ({
      ...prev,
      status: e.target.value,
      page: 1, // Reset to first page on new filter
    }));
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === filters.page) {
      return;
    }

    setFilters(prev => ({
      ...prev,
      page: newPage,
    }));
  };

  const handleRowClick = (consentId: string) => {
    navigate(`/dashboard/consents/${consentId}`);
  };

  // Format the user ID to show partial value
  const formatUserId = (userId: string) => {
    if (userId.length <= 12) {
      return userId;
    }

    return `${userId.substring(0, 6)}...${userId.substring(userId.length - 6)}`;
  };

  // Get status badge styling
  const getStatusBadge = (status: string) => {
    switch (status) {
      case ConsentStatus.ANCHORED:
        return {
          icon: CheckCircle,
          gradient: 'from-emerald-500/20 to-green-500/20',
          border: 'border-emerald-500/30',
          text: 'text-emerald-400',
          label: 'Anchored'
        };
      case ConsentStatus.PENDING_ANCHOR:
        return {
          icon: Clock,
          gradient: 'from-amber-500/20 to-yellow-500/20',
          border: 'border-amber-500/30',
          text: 'text-amber-400',
          label: 'Pending'
        };
      case ConsentStatus.REVOKED:
        return {
          icon: XCircle,
          gradient: 'from-red-500/20 to-rose-500/20',
          border: 'border-red-500/30',
          text: 'text-red-400',
          label: 'Revoked'
        };
      case ConsentStatus.EXPIRED:
        return {
          icon: AlertCircle,
          gradient: 'from-gray-500/20 to-slate-500/20',
          border: 'border-gray-500/30',
          text: 'text-gray-400',
          label: 'Expired'
        };
      default:
        return {
          icon: AlertCircle,
          gradient: 'from-gray-500/20 to-slate-500/20',
          border: 'border-gray-500/30',
          text: 'text-gray-400',
          label: status
        };
    }
  };

  const getPurposeColor = (purpose: string) => {
    const colors: Record<string, string> = {
            'ml_training': 'from-indigo-500/20 to-violet-500/20 border-indigo-500/30 text-indigo-400',
      'analytics': 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-400',
      'product_improvement': 'from-violet-500/20 to-purple-500/20 border-violet-500/30 text-violet-400',
      'marketing': 'from-cyan-500/20 to-sky-500/20 border-cyan-500/30 text-cyan-400',
      'research': 'from-indigo-500/20 to-blue-500/20 border-indigo-500/30 text-indigo-400'
    };
    return colors[purpose] || 'from-gray-500/20 to-gray-500/20 border-gray-500/30 text-gray-400';
  };

  const getDataTypeColor = (dataType: string) => {
    const colors: Record<string, string> = {
      'chat_messages': 'from-indigo-500/20 to-blue-500/20 border-indigo-500/30 text-indigo-400',
      'user_profile': 'from-cyan-500/20 to-teal-500/20 border-cyan-500/30 text-cyan-400',
      'usage_data': 'from-emerald-500/20 to-green-500/20 border-emerald-500/30 text-emerald-400',
      'behavioral_data': 'from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-400',
      'generated_content': 'from-violet-500/20 to-indigo-500/20 border-violet-500/30 text-violet-400',
      'voice_recordings': 'from-rose-500/20 to-red-500/20 border-rose-500/30 text-rose-400',
      'location_data': 'from-lime-500/20 to-green-500/20 border-lime-500/30 text-lime-400'
    };
    return colors[dataType] || 'from-gray-500/20 to-gray-500/20 border-gray-500/30 text-gray-400';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/70 text-lg tracking-tight">Loading consent records...</p>
        </div>
      </div>
    );
  }

  if (error) {
    const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
    return (
      <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <p className="text-white/70 text-lg tracking-tight mb-2">Error loading consent records</p>
          <p className="text-white/50 text-sm tracking-tight">{errorMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      </div>

      {/* Hero Section */}
      <div className="relative space-y-6 text-center w-full px-4 z-10">
        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.3em] uppercase">
            Consent Management
          </span>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
        </div>
        <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.95]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', fontWeight: 700, letterSpacing: '-0.04em' }}>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent block">
            Consent Records
          </span>
        </h1>
        <p className="text-white/70 text-lg max-w-4xl mx-auto leading-relaxed tracking-tight">
          View and manage all consent records with blockchain verification and audit trails.
        </p>
      </div>

      {/* Content */}
      <div className="space-y-6 w-full px-4 relative z-10">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Total Consents */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-cyan-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-cyan-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-cyan-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2 font-medium tracking-tight">Total Consents</p>
              <p className="text-5xl font-bold text-white tracking-tight">{data?.total || 0}</p>
            </div>
          </div>

          {/* Anchored */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-emerald-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-green-500/20 to-emerald-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2 font-medium tracking-tight">Anchored</p>
              <p className="text-5xl font-bold text-white tracking-tight">{consents.filter(c => c.status === ConsentStatus.ANCHORED).length}</p>
            </div>
          </div>

          {/* Pending */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-amber-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-amber-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2 font-medium tracking-tight">Pending</p>
              <p className="text-5xl font-bold text-white tracking-tight">{consents.filter(c => c.status === ConsentStatus.PENDING_ANCHOR).length}</p>
            </div>
          </div>

          {/* Revoked */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-red-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-red-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 via-rose-500/20 to-red-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2 font-medium tracking-tight">Revoked</p>
              <p className="text-5xl font-bold text-white tracking-tight">{consents.filter(c => c.status === ConsentStatus.REVOKED).length}</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-white/40" />
              </div>
              <input
                type="text"
                placeholder="Search by user ID..."
                value={filters.search}
                onChange={handleSearchChange}
                className="w-full pl-12 pr-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all tracking-tight"
              />
            </div>

            {/* Status Filter */}
            <div className="relative w-full md:w-64">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Filter className="h-5 w-5 text-white/40" />
              </div>
              <select
                value={filters.status}
                onChange={handleStatusChange}
                className="w-full pl-12 pr-10 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white appearance-none focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all tracking-tight cursor-pointer"
              >
                <option value="">All Statuses</option>
                <option value={ConsentStatus.PENDING_ANCHOR}>Pending Anchor</option>
                <option value={ConsentStatus.ANCHORED}>Anchored</option>
                <option value={ConsentStatus.REVOKED}>Revoked</option>
                <option value={ConsentStatus.EXPIRED}>Expired</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Create Consent Button */}
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-blue-700 transition-all whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              Record Consent
            </button>
          </div>
        </div>

        {/* Create Consent Modal */}
        <CreateConsentModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={() => {
            // Refresh the consent list
            setFilters(prev => ({ ...prev, page: 1 }));
          }}
        />

        {/* Consents Table */}
        {consents.length === 0 ? (
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-16">
            <div className="text-center">
              <Shield className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <p className="text-white/70 text-lg tracking-tight mb-2">No consent records found</p>
              <p className="text-white/50 text-sm tracking-tight">
                {filters.search || filters.status ? 'Try adjusting your filters' : 'Consent records will appear here once created'}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/[0.08]">
                      <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">User ID</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Policy</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Purposes</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Data Types</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Created</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">Blockchain</th>
                      <th className="px-6 py-4 text-right text-xs font-medium text-white/60 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.08]">
                    {consents.map((consent) => {
                      const statusBadge = getStatusBadge(consent.status);
                      const StatusIcon = statusBadge.icon;

                      return (
                        <motion.tr
                          key={consent.consent_id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="group hover:bg-white/[0.02] transition-all duration-300 cursor-pointer"
                          onClick={() => handleRowClick(consent.consent_id)}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <code className="text-sm font-mono text-white/80 tracking-tight">{formatUserId(consent.user_id)}</code>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-white/70 tracking-tight">v{consent.policy_version}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              {consent.purposes.slice(0, 2).map((purpose: string) => (
                                <span
                                  key={purpose}
                                  className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border bg-gradient-to-br ${getPurposeColor(purpose)} backdrop-blur-sm tracking-tight`}
                                >
                                  {purpose.replace(/_/g, ' ')}
                                </span>
                              ))}
                              {consent.purposes.length > 2 && (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium text-white/50 tracking-tight">
                                  +{consent.purposes.length - 2}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              {consent.data_types.slice(0, 2).map((dataType: string) => (
                                <span
                                  key={dataType}
                                  className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border bg-gradient-to-br ${getDataTypeColor(dataType)} backdrop-blur-sm tracking-tight`}
                                >
                                  {dataType.replace(/_/g, ' ')}
                                </span>
                              ))}
                              {consent.data_types.length > 2 && (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium text-white/50 tracking-tight">
                                  +{consent.data_types.length - 2}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-white/70 tracking-tight">{formatDate(consent.created_at)}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border bg-gradient-to-br ${statusBadge.gradient} ${statusBadge.border} ${statusBadge.text} backdrop-blur-sm tracking-tight`}>
                              <StatusIcon className="h-3.5 w-3.5" />
                              {statusBadge.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {consent.blockchain_tx_id ? (
                              <code className="text-xs font-mono text-blue-400 tracking-tight">
                                {consent.blockchain_tx_id.substring(0, 12)}...
                              </code>
                            ) : (
                              <span className="text-xs text-white/40 tracking-tight">Not anchored</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRowClick(consent.consent_id);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-cyan-400 hover:bg-cyan-500/10 border border-cyan-500/20 hover:border-cyan-500/40 transition-all tracking-tight"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </button>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white/70 tracking-tight">
                      Showing <span className="font-medium text-white">{((filters.page - 1) * filters.limit) + 1}</span> to{' '}
                      <span className="font-medium text-white">
                        {Math.min(filters.page * filters.limit, data?.total || 0)}
                      </span>{' '}
                      of <span className="font-medium text-white">{data?.total || 0}</span> results
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePageChange(filters.page - 1)}
                      disabled={filters.page === 1}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all tracking-tight ${
                        filters.page === 1
                          ? 'text-white/30 cursor-not-allowed'
                          : 'text-white/70 hover:text-white hover:bg-white/[0.05] border border-white/[0.08] hover:border-white/[0.15]'
                      }`}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNum = i + 1;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all tracking-tight ${
                              pageNum === filters.page
                                ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30'
                                : 'text-white/70 hover:text-white hover:bg-white/[0.05] border border-white/[0.08] hover:border-white/[0.15]'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}

                      {totalPages > 5 && (
                        <>
                          <span className="px-2 text-white/50">...</span>
                          <button
                            onClick={() => handlePageChange(totalPages)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all tracking-tight ${
                              totalPages === filters.page
                                ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30'
                                : 'text-white/70 hover:text-white hover:bg-white/[0.05] border border-white/[0.08] hover:border-white/[0.15]'
                            }`}
                          >
                            {totalPages}
                          </button>
                        </>
                      )}
                    </div>

                    <button
                      onClick={() => handlePageChange(filters.page + 1)}
                      disabled={filters.page === totalPages}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all tracking-tight ${
                        filters.page === totalPages
                          ? 'text-white/30 cursor-not-allowed'
                          : 'text-white/70 hover:text-white hover:bg-white/[0.05] border border-white/[0.08] hover:border-white/[0.15]'
                      }`}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ConsentsPage;
