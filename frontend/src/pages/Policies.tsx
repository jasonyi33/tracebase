import React, { useState } from 'react';
import { FileText, Plus, Search, Filter, CheckCircle, Clock, AlertCircle, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePolicies } from '../hooks/usePolicies';
import type { ConsentPolicy } from '../types';
import { policySchema, getZodErrors } from '../utils/validation';
import RegulationWizard from '../components/RegulationWizard';
import type { RegulationFormData } from '../components/RegulationWizard';

// regulation metadata for badges and colors
const REGULATION_METADATA: Record<string, { name: string; color: string; emoji: string; jurisdictionName: string }> = {
  GDPR: {
    name: 'General Data Protection Regulation',
    color: '#3b82f6',
    emoji: '🇪🇺',
    jurisdictionName: 'European Union & EEA'
  },
  CCPA: {
    name: 'California Consumer Privacy Act',
    color: '#10b981',
    emoji: '🇺🇸',
    jurisdictionName: 'California, USA'
  },
  CPRA: {
    name: 'California Privacy Rights Act',
    color: '#059669',
    emoji: '🇺🇸',
    jurisdictionName: 'California, USA'
  },
  LGPD: {
    name: 'Lei Geral de Proteção de Dados',
    color: '#eab308',
    emoji: '🇧🇷',
    jurisdictionName: 'Brazil'
  },
  PIPEDA: {
    name: 'Personal Information Protection and Electronic Documents Act',
    color: '#a855f7',
    emoji: '🇨🇦',
    jurisdictionName: 'Canada'
  },
  UNSPECIFIED: {
    name: 'No Specific Regulation',
    color: '#6b7280',
    emoji: '🌐',
    jurisdictionName: 'Global'
  }
};

const PoliciesPage: React.FC = () => {
  const { policies, isLoading, error, createPolicy } = usePolicies();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [filterRegulation, setFilterRegulation] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRegulationWizard, setShowRegulationWizard] = useState(false);
  const [regulationData, setRegulationData] = useState<RegulationFormData | null>(null);
  const [selectedPolicy, setSelectedPolicy] = useState<ConsentPolicy | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Form state for creating policy
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    purposes: [] as string[],
    data_types: [] as string[],
    retention_period: '1_year' as string,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availablePurposes = ['ml_training', 'analytics', 'product_improvement', 'marketing', 'data_sharing'];
  const availableDataTypes = ['chat_messages', 'voice_recordings', 'user_profile', 'usage_data', 'location_data'];
  const retentionPeriods = ['1_year', '2_years', '5_years', 'indefinite'];

  // Filter policies
  const filteredPolicies = policies.filter(policy => {
    const matchesSearch =
      policy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      policy.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      filterStatus === 'all' ? true :
      filterStatus === 'active' ? policy.is_active :
      !policy.is_active;

    const matchesRegulation = 
      filterRegulation === 'all' ? true :
      filterRegulation === 'unspecified' ? (!policy.regulation_type || policy.regulation_type === 'UNSPECIFIED') :
      policy.regulation_type === filterRegulation;

    return matchesSearch && matchesStatus && matchesRegulation;
  });

  const handlePolicyClick = (policy: ConsentPolicy) => {
    setSelectedPolicy(policy);
    setShowDetailsModal(true);
  };

  const handleRegulationComplete = (data: RegulationFormData) => {
    setRegulationData(data);
    setShowRegulationWizard(false);
    setShowCreateModal(true); // now show the standard policy form
  };

  const handleRegulationCancel = () => {
    setShowRegulationWizard(false);
    setRegulationData(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate with Zod
    const validationResult = policySchema.safeParse({
      name: formData.name.trim(),
      description: formData.description.trim(),
      version: '1.0', // Default version for new policies
      available_purposes: formData.purposes,
      available_data_types: formData.data_types,
      retention_periods: [formData.retention_period],
    });

    if (!validationResult.success) {
      setFormErrors(getZodErrors(validationResult.error));
      return;
    }

    setIsSubmitting(true);

    try {
      const policyPayload: any = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        available_purposes: formData.purposes,
        available_data_types: formData.data_types,
        retention_periods: [formData.retention_period],
      };

      // add regulation data if wizard was completed
      if (regulationData) {
        policyPayload.regulation_type = regulationData.regulation_type;
        policyPayload.jurisdictions = regulationData.jurisdictions;
        policyPayload.legal_basis = regulationData.legal_basis;
        policyPayload.privacy_contact = regulationData.privacy_contact;
        
        if (regulationData.gdpr_metadata) {
          policyPayload.gdpr_metadata = regulationData.gdpr_metadata;
        }
        if (regulationData.ccpa_metadata) {
          policyPayload.ccpa_metadata = regulationData.ccpa_metadata;
        }
        if (regulationData.lgpd_metadata) {
          policyPayload.lgpd_metadata = regulationData.lgpd_metadata;
        }
        if (regulationData.pipeda_metadata) {
          policyPayload.pipeda_metadata = regulationData.pipeda_metadata;
        }
      }

      await createPolicy.mutateAsync(policyPayload);

      // Reset form and close modal
      setFormData({
        name: '',
        description: '',
        purposes: [],
        data_types: [],
        retention_period: '1_year',
      });
      setFormErrors({});
      setRegulationData(null);
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating policy:', error);
      setFormErrors({ submit: 'Failed to create policy. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePurpose = (purpose: string) => {
    setFormData(prev => ({
      ...prev,
      purposes: prev.purposes.includes(purpose)
        ? prev.purposes.filter(p => p !== purpose)
        : [...prev.purposes, purpose]
    }));
    if (formErrors.available_purposes) {
      setFormErrors(prev => ({ ...prev, available_purposes: '' }));
    }
  };

  const toggleDataType = (dataType: string) => {
    setFormData(prev => ({
      ...prev,
      data_types: prev.data_types.includes(dataType)
        ? prev.data_types.filter(d => d !== dataType)
        : [...prev.data_types, dataType]
    }));
    if (formErrors.available_data_types) {
      setFormErrors(prev => ({ ...prev, available_data_types: '' }));
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      purposes: [],
      data_types: [],
      retention_period: '1_year',
    });
    setFormErrors({});
    setShowCreateModal(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getPurposeColor = (purpose: string) => {
    const colors: Record<string, string> = {
      'ml_training': 'from-purple-500/20 to-violet-500/20 border-purple-500/30 text-purple-400',
      'analytics': 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-400',
      'product_improvement': 'from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-400',
      'marketing': 'from-orange-500/20 to-yellow-500/20 border-orange-500/30 text-orange-400',
      'data_sharing': 'from-pink-500/20 to-rose-500/20 border-pink-500/30 text-pink-400'
    };
    return colors[purpose] || 'from-gray-500/20 to-gray-500/20 border-gray-500/30 text-gray-400';
  };

  if (isLoading) {
    return (
      <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/70 text-lg tracking-tight">Loading policies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <p className="text-white/70 text-lg tracking-tight mb-2">Error loading policies</p>
          <p className="text-white/50 text-sm tracking-tight">{error.toString()}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      </div>

      {/* Hero Section */}
      <div className="relative space-y-6 text-center w-full px-4 z-10">
        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.3em] uppercase">
            Policy Configuration
          </span>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
        </div>
        <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.95]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', fontWeight: 700, letterSpacing: '-0.04em' }}>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent block">
            Policy Management
          </span>
        </h1>
        <p className="text-white/70 text-lg max-w-4xl mx-auto leading-relaxed tracking-tight">
          Define and manage consent policies with granular permissions and compliance rules.
        </p>
      </div>

      {/* Content */}
      <div className="space-y-6 w-full px-4 relative z-10">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Policies */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-purple-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-violet-500/20 to-purple-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2 font-medium tracking-tight">Total Policies</p>
              <p className="text-5xl font-bold text-white tracking-tight">{policies.length}</p>
            </div>
          </div>

          {/* Active Policies */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-emerald-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-green-500/20 to-emerald-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2 font-medium tracking-tight">Active Policies</p>
              <p className="text-5xl font-bold text-white tracking-tight">{policies.filter(p => p.is_active).length}</p>
            </div>
          </div>

          {/* Latest Version */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-blue-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <p className="text-sm text-white/60 uppercase tracking-wider mb-2 font-medium tracking-tight">Latest Version</p>
              <p className="text-5xl font-bold text-white tracking-tight">
                v{policies.length > 0 
                  ? policies.reduce((latest, p) => 
                      (p.version > latest ? p.version : latest), '1.0')
                  : '1.0'}
              </p>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          {/* Search */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="text"
              placeholder="Search policies by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all tracking-tight"
            />
          </div>

          {/* Filter */}
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-white/60" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all tracking-tight"
            >
              <option value="all">All Policies</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>

            {/* regulation filter */}
            <select
              value={filterRegulation}
              onChange={(e) => setFilterRegulation(e.target.value)}
              className="px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all tracking-tight"
            >
              <option value="all">All Regulations</option>
              <option value="GDPR">🇪🇺 GDPR</option>
              <option value="CCPA">🇺🇸 CCPA</option>
              <option value="CPRA">🇺🇸 CPRA</option>
              <option value="LGPD">🇧🇷 LGPD</option>
              <option value="PIPEDA">🇨🇦 PIPEDA</option>
              <option value="unspecified">🌐 No Regulation</option>
            </select>
          </div>

          {/* Create Button */}
          <button
            onClick={() => setShowRegulationWizard(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 rounded-xl transition-all text-white font-medium tracking-tight uppercase shadow-lg shadow-violet-500/20"
          >
            <Plus className="w-5 h-5" />
            <span>Create Policy</span>
          </button>
        </div>

        {/* Policies List */}
        {filteredPolicies.length === 0 ? (
          <div className="rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-12 text-center">
            <FileText className="w-16 h-16 text-white/20 mx-auto mb-4" />
            <p className="text-white/60 text-lg mb-6 tracking-tight">
              {searchQuery || filterStatus !== 'all' || filterRegulation !== 'all'
                ? 'No policies match your search criteria'
                : 'No policies created yet'}
            </p>
            {!searchQuery && filterStatus === 'all' && filterRegulation === 'all' && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 rounded-xl transition-all text-white font-medium tracking-tight uppercase shadow-lg shadow-violet-500/20"
              >
                <Plus className="w-5 h-5" />
                <span>Create Your First Policy</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPolicies.map((policy) => (
              <motion.div
                key={policy.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl transition-all duration-500 hover:border-violet-500/40 hover:bg-white/[0.05] hover:scale-[1.01] cursor-pointer"
                onClick={() => handlePolicyClick(policy)}
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-indigo-500/10 to-violet-500/10 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
                </div>

                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                </div>

                <div className="relative z-10 p-6">
                  {/* regulation badge in top-right corner */}
                  {policy.regulation_type && policy.regulation_type !== 'UNSPECIFIED' && (
                    <div className="absolute top-4 right-4 group/badge">
                      <div 
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border backdrop-blur-sm transition-all duration-300"
                        style={{ 
                          backgroundColor: `${REGULATION_METADATA[policy.regulation_type]?.color}15`,
                          borderColor: `${REGULATION_METADATA[policy.regulation_type]?.color}40`
                        }}
                      >
                        <span className="text-lg">{REGULATION_METADATA[policy.regulation_type]?.emoji}</span>
                        <span 
                          className="text-xs font-semibold tracking-wider uppercase"
                          style={{ color: REGULATION_METADATA[policy.regulation_type]?.color }}
                        >
                          {policy.regulation_type}
                        </span>
                      </div>
                      
                      {/* tooltip on hover */}
                      <div className="absolute top-full right-0 mt-2 w-64 p-3 bg-gray-900 border border-gray-700 rounded-lg shadow-xl opacity-0 invisible group-hover/badge:opacity-100 group-hover/badge:visible transition-all duration-200 z-50">
                        <p className="text-xs font-semibold text-white mb-1">
                          {REGULATION_METADATA[policy.regulation_type]?.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {REGULATION_METADATA[policy.regulation_type]?.jurisdictionName}
                        </p>
                        {policy.jurisdictions && policy.jurisdictions.length > 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            Jurisdictions: {policy.jurisdictions.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-medium tracking-tight text-white uppercase">{policy.name}</h3>
                        <span className="text-sm text-white/50 tracking-tight">v{policy.version}</span>
                        {policy.is_active ? (
                          <span className="flex items-center gap-1 px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full text-xs font-medium tracking-tight uppercase text-emerald-400">
                            <CheckCircle className="w-3 h-3" />
                            Active
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-full text-xs font-medium tracking-tight uppercase text-red-400">
                            <Clock className="w-3 h-3" />
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-white/60 tracking-tight mb-4">{policy.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/40 group-hover:text-white/60 group-hover:translate-x-1 transition-all" />
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-[200px]">
                      <p className="text-xs text-white/50 uppercase tracking-wider mb-2 font-medium tracking-tight">Purposes</p>
                      <div className="flex flex-wrap gap-2">
                        {policy.available_purposes.map((purpose) => (
                          <span
                            key={purpose}
                            className={`px-3 py-1 text-xs rounded-full font-medium tracking-tight uppercase bg-gradient-to-br border ${getPurposeColor(purpose)}`}
                          >
                            {purpose.replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex-1 min-w-[200px]">
                      <p className="text-xs text-white/50 uppercase tracking-wider mb-2 font-medium tracking-tight">Data Types</p>
                      <div className="flex flex-wrap gap-2">
                        {policy.available_data_types.map((dataType) => (
                          <span
                            key={dataType}
                            className="px-3 py-1 text-xs rounded-full font-medium tracking-tight uppercase bg-gradient-to-br from-gray-500/20 to-gray-500/20 border border-gray-500/30 text-gray-300"
                          >
                            {dataType.replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-white/50 uppercase tracking-wider mb-2 font-medium tracking-tight">Created</p>
                      <p className="text-sm text-white/70 tracking-tight">{formatDate(policy.created_at)}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Policy Details Modal - Placeholder */}
      <AnimatePresence>
        {showDetailsModal && selectedPolicy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowDetailsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-br from-gray-900 to-black border border-violet-500/30 rounded-3xl p-8 max-w-3xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white tracking-tight">Policy Details</h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-white/40 hover:text-white/70 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Policy Name */}
                <div>
                  <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-1">Name</label>
                  <p className="text-white text-lg font-semibold tracking-tight">{selectedPolicy.name}</p>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-1">Description</label>
                  <p className="text-white/80 tracking-tight">{selectedPolicy.description}</p>
                </div>

                {/* Version & Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-1">Version</label>
                    <p className="text-white tracking-tight">{selectedPolicy.version}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-1">Status</label>
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                      selectedPolicy.is_active
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                    }`}>
                      {selectedPolicy.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                {/* Regulation Info */}
                {selectedPolicy.regulation_type && selectedPolicy.regulation_type !== 'UNSPECIFIED' && (
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-3">Regulation Compliance</label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${
                          REGULATION_METADATA[selectedPolicy.regulation_type]?.color || 'bg-gray-600'
                        }`}>
                          {REGULATION_METADATA[selectedPolicy.regulation_type]?.emoji} {selectedPolicy.regulation_type}
                        </span>
                        <span className="text-white/70 text-sm tracking-tight">
                          {REGULATION_METADATA[selectedPolicy.regulation_type]?.name}
                        </span>
                      </div>
                      
                      {selectedPolicy.legal_basis && (
                        <div>
                          <span className="text-white/50 text-sm">Legal Basis:</span>
                          <span className="text-white ml-2 text-sm tracking-tight">{selectedPolicy.legal_basis}</span>
                        </div>
                      )}
                      
                      {selectedPolicy.jurisdictions && selectedPolicy.jurisdictions.length > 0 && (
                        <div>
                          <span className="text-white/50 text-sm">Jurisdictions:</span>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {selectedPolicy.jurisdictions.map((j) => (
                              <span key={j} className="px-2 py-1 bg-white/10 rounded text-xs text-white/80 tracking-tight">
                                {j}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {selectedPolicy.privacy_contact && (
                        <div>
                          <span className="text-white/50 text-sm">Privacy Contact:</span>
                          <span className="text-white ml-2 text-sm tracking-tight">{selectedPolicy.privacy_contact}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Purposes */}
                <div>
                  <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-2">Purposes</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedPolicy.available_purposes.map((purpose) => (
                      <span key={purpose} className="px-3 py-1.5 bg-violet-500/20 text-violet-300 rounded-lg text-sm tracking-tight border border-violet-500/30">
                        {purpose}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Data Types */}
                <div>
                  <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-2">Data Types</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedPolicy.available_data_types.map((dataType) => (
                      <span key={dataType} className="px-3 py-1.5 bg-blue-500/20 text-blue-300 rounded-lg text-sm tracking-tight border border-blue-500/30">
                        {dataType}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Retention Periods */}
                <div>
                  <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-2">Retention Periods</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedPolicy.retention_periods.map((period) => (
                      <span key={period} className="px-3 py-1.5 bg-amber-500/20 text-amber-300 rounded-lg text-sm tracking-tight border border-amber-500/30">
                        {period}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Timestamps */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                  <div>
                    <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-1">Created</label>
                    <p className="text-white/70 text-sm tracking-tight">{new Date(selectedPolicy.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/50 uppercase tracking-wider mb-1">Updated</label>
                    <p className="text-white/70 text-sm tracking-tight">{new Date(selectedPolicy.updated_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowDetailsModal(false)}
                className="mt-8 w-full px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white font-medium tracking-tight uppercase"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Policy Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={resetForm}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-br from-gray-900 to-black border border-violet-500/30 rounded-3xl p-8 max-w-3xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white tracking-tight">Create New Policy</h2>
                <button
                  onClick={resetForm}
                  className="text-white/40 hover:text-white/70 transition-colors"
                  disabled={isSubmitting}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Policy Name */}
                <div>
                  <label className="block text-sm font-medium text-white/70 uppercase tracking-wider mb-2 tracking-tight">
                    Policy Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, name: e.target.value }));
                      if (formErrors.name) setFormErrors(prev => ({ ...prev, name: '' }));
                    }}
                    placeholder="Enter policy name"
                    className={`w-full px-4 py-3 bg-white/[0.02] border ${
                      formErrors.name ? 'border-red-500/40' : 'border-white/[0.08]'
                    } rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all tracking-tight`}
                    disabled={isSubmitting}
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-xs text-red-400 tracking-tight">{formErrors.name}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-white/70 uppercase tracking-wider mb-2 tracking-tight">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, description: e.target.value }));
                      if (formErrors.description) setFormErrors(prev => ({ ...prev, description: '' }));
                    }}
                    placeholder="Enter policy description"
                    rows={4}
                    className={`w-full px-4 py-3 bg-white/[0.02] border ${
                      formErrors.description ? 'border-red-500/40' : 'border-white/[0.08]'
                    } rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all tracking-tight resize-none`}
                    disabled={isSubmitting}
                  />
                  {formErrors.description && (
                    <p className="mt-1 text-xs text-red-400 tracking-tight">{formErrors.description}</p>
                  )}
                </div>

                {/* Purposes */}
                <div>
                  <label className="block text-sm font-medium text-white/70 uppercase tracking-wider mb-3 tracking-tight">
                    Purposes * <span className="text-white/50 text-xs normal-case">(Select at least one)</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {availablePurposes.map((purpose) => (
                      <button
                        key={purpose}
                        type="button"
                        onClick={() => togglePurpose(purpose)}
                        disabled={isSubmitting}
                        className={`px-4 py-3 rounded-xl border transition-all text-sm font-medium tracking-tight uppercase ${
                          formData.purposes.includes(purpose)
                            ? `bg-gradient-to-br border ${getPurposeColor(purpose)}`
                            : 'bg-white/[0.02] border-white/[0.08] text-white/60 hover:border-white/[0.15] hover:bg-white/[0.04]'
                        }`}
                      >
                        {purpose.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                  {formErrors.available_purposes && (
                    <p className="mt-2 text-xs text-red-400 tracking-tight">{formErrors.available_purposes}</p>
                  )}
                </div>

                {/* Data Types */}
                <div>
                  <label className="block text-sm font-medium text-white/70 uppercase tracking-wider mb-3 tracking-tight">
                    Data Types * <span className="text-white/50 text-xs normal-case">(Select at least one)</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {availableDataTypes.map((dataType) => (
                      <button
                        key={dataType}
                        type="button"
                        onClick={() => toggleDataType(dataType)}
                        disabled={isSubmitting}
                        className={`px-4 py-3 rounded-xl border transition-all text-sm font-medium tracking-tight uppercase ${
                          formData.data_types.includes(dataType)
                            ? 'bg-gradient-to-br from-gray-500/20 to-gray-500/20 border-gray-500/30 text-gray-300'
                            : 'bg-white/[0.02] border-white/[0.08] text-white/60 hover:border-white/[0.15] hover:bg-white/[0.04]'
                        }`}
                      >
                        {dataType.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                  {formErrors.available_data_types && (
                    <p className="mt-2 text-xs text-red-400 tracking-tight">{formErrors.available_data_types}</p>
                  )}
                </div>

                {/* Retention Period */}
                <div>
                  <label className="block text-sm font-medium text-white/70 uppercase tracking-wider mb-2 tracking-tight">
                    Retention Period *
                  </label>
                  <select
                    value={formData.retention_period}
                    onChange={(e) => setFormData(prev => ({ ...prev, retention_period: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.04] transition-all tracking-tight"
                    disabled={isSubmitting}
                  >
                    {retentionPeriods.map((period) => (
                      <option key={period} value={period} className="bg-gray-900">
                        {period.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Submit Error */}
                {formErrors.submit && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <p className="text-sm text-red-400 tracking-tight">{formErrors.submit}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white font-medium tracking-tight uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 rounded-xl transition-all text-white font-medium tracking-tight uppercase shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        Create Policy
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Regulation Wizard */}
      {showRegulationWizard && (
        <RegulationWizard 
          onComplete={handleRegulationComplete}
          onCancel={handleRegulationCancel}
        />
      )}
    </div>
  );
};

export default PoliciesPage;
