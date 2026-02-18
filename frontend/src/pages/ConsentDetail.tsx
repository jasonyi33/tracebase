import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Shield,
  ArrowLeft,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  ExternalLink,
  Trash2,
  FileJson,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useConsentDetail, useRevokeConsent } from '../hooks/useConsents'
import { ConsentStatus } from '../types'
import { logger } from '../utils/logger'

const ConsentDetail: React.FC = () => {
  const { consentId } = useParams<{ consentId: string }>()
  const navigate = useNavigate()
  const [showRevokeModal, setShowRevokeModal] = useState(false)
  const [revokeReason, setRevokeReason] = useState('')
  const [isRevoking, setIsRevoking] = useState(false)
  const [showFullJson, setShowFullJson] = useState(false)

  const { data: consent, isLoading, error } = useConsentDetail(consentId || '')
  const revokeConsent = useRevokeConsent()

  const handleRevoke = async () => {
    if (!consentId) return

    setIsRevoking(true)
    try {
      await revokeConsent.mutateAsync({
        consentId,
        data: { reason: revokeReason || undefined },
      })
      setShowRevokeModal(false)
      setRevokeReason('')
    } catch (error) {
      logger.error('Error revoking consent:', error)
    } finally {
      setIsRevoking(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case ConsentStatus.ANCHORED:
        return {
          icon: CheckCircle,
          gradient: 'from-emerald-500/20 to-green-500/20',
          border: 'border-emerald-500/30',
          text: 'text-emerald-400',
          label: 'Anchored',
        }
      case ConsentStatus.PENDING_ANCHOR:
        return {
          icon: Clock,
          gradient: 'from-amber-500/20 to-yellow-500/20',
          border: 'border-amber-500/30',
          text: 'text-amber-400',
          label: 'Pending',
        }
      case ConsentStatus.REVOKED:
        return {
          icon: XCircle,
          gradient: 'from-red-500/20 to-rose-500/20',
          border: 'border-red-500/30',
          text: 'text-red-400',
          label: 'Revoked',
        }
      case ConsentStatus.EXPIRED:
        return {
          icon: AlertCircle,
          gradient: 'from-gray-500/20 to-slate-500/20',
          border: 'border-gray-500/30',
          text: 'text-gray-400',
          label: 'Expired',
        }
      default:
        return {
          icon: AlertCircle,
          gradient: 'from-gray-500/20 to-slate-500/20',
          border: 'border-gray-500/30',
          text: 'text-gray-400',
          label: status,
        }
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  if (isLoading) {
    return (
      <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/70 text-lg tracking-tight">
            Loading consent details...
          </p>
        </div>
      </div>
    )
  }

  if (error || !consent) {
    return (
      <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <p className="text-white/70 text-lg tracking-tight mb-2">
            Consent record not found
          </p>
          <p className="text-white/50 text-sm tracking-tight mb-6">
            {error?.toString() ||
              'The requested consent record could not be found'}
          </p>
          <button
            onClick={() => navigate('/dashboard/consents')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 hover:from-cyan-500/30 hover:to-blue-500/30 transition-all tracking-tight"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Consents
          </button>
        </div>
      </div>
    )
  }

  const statusBadge = getStatusBadge(consent.status)
  const StatusIcon = statusBadge.icon

  return (
    <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute top-40 right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
        <div
          className="absolute top-1/2 right-1/4 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1.5s' }}
        ></div>
      </div>

      {/* Content */}
      <div className="space-y-6 w-full px-4 relative z-10">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard/consents')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/[0.05] border border-white/[0.08] hover:border-white/[0.15] transition-all tracking-tight"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Consents
        </button>

        {/* Header */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8">
          <div className="flex items-start justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-cyan-400" />
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Consent Details
                </h1>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border bg-gradient-to-br ${statusBadge.gradient} ${statusBadge.border} ${statusBadge.text} backdrop-blur-sm tracking-tight`}
                >
                  <StatusIcon className="h-4 w-4" />
                  {statusBadge.label}
                </span>
                <code className="px-3 py-1 rounded-lg text-xs font-mono text-white/60 bg-white/[0.02] border border-white/[0.08] tracking-tight">
                  {consent.consent_id}
                </code>
              </div>
            </div>
            {!consent.revoked && (
              <button
                onClick={() => setShowRevokeModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 border border-red-500/20 hover:border-red-500/40 transition-all tracking-tight"
              >
                <Trash2 className="h-4 w-4" />
                Revoke Consent
              </button>
            )}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User & Policy Info */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8">
            <h2 className="text-xl font-bold text-white mb-6 tracking-tight">
              User & Policy Information
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                  User ID
                </p>
                <code className="text-sm font-mono text-white/90 tracking-tight break-all">
                  {consent.user_id}
                </code>
              </div>
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                  User ID Hash
                </p>
                <code className="text-sm font-mono text-white/90 tracking-tight break-all">
                  {consent.user_id_hash}
                </code>
              </div>
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                  Policy ID
                </p>
                <code className="text-sm font-mono text-white/90 tracking-tight break-all">
                  {consent.policy_id}
                </code>
              </div>
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                  Policy Version
                </p>
                <p className="text-sm text-white/90 tracking-tight">
                  v{consent.policy_version}
                </p>
              </div>
            </div>
          </div>

          {/* Purposes & Data Types */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8">
            <h2 className="text-xl font-bold text-white mb-6 tracking-tight">
              Purposes & Data Types
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-2">
                  Purposes
                </p>
                <div className="flex flex-wrap gap-2">
                  {consent.purposes.map(purpose => (
                    <span
                      key={purpose}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-purple-400 bg-gradient-to-br from-purple-500/20 to-violet-500/20 border border-purple-500/30 tracking-tight"
                    >
                      {purpose.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-2">
                  Data Types
                </p>
                <div className="flex flex-wrap gap-2">
                  {consent.data_types.map(dataType => (
                    <span
                      key={dataType}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-cyan-400 bg-gradient-to-br from-cyan-500/20 to-teal-500/20 border border-cyan-500/30 tracking-tight"
                    >
                      {dataType.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                  Retention Period
                </p>
                <p className="text-sm text-white/90 tracking-tight">
                  {consent.retention_period?.replace(/_/g, ' ')}
                </p>
              </div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8">
            <h2 className="text-xl font-bold text-white mb-6 tracking-tight">
              Timestamps
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                  Created At
                </p>
                <p className="text-sm text-white/90 tracking-tight">
                  {formatDate(consent.created_at)}
                </p>
              </div>
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                  Anchored At
                </p>
                <p className="text-sm text-white/90 tracking-tight">
                  {formatDate(consent.anchored_at)}
                </p>
              </div>
              {consent.expires_at && (
                <div>
                  <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                    Expires At
                  </p>
                  <p className="text-sm text-white/90 tracking-tight">
                    {formatDate(consent.expires_at)}
                  </p>
                </div>
              )}
              {consent.revoked && (
                <>
                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                      Revoked At
                    </p>
                    <p className="text-sm text-white/90 tracking-tight">
                      {formatDate(consent.revoked_at)}
                    </p>
                  </div>
                  {consent.revocation_reason && (
                    <div>
                      <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                        Revocation Reason
                      </p>
                      <p className="text-sm text-white/90 tracking-tight">
                        {consent.revocation_reason}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Blockchain Proof */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8">
            <h2 className="text-xl font-bold text-white mb-6 tracking-tight">
              Blockchain Proof
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                  Proof Hash
                </p>
                <code className="text-xs font-mono text-white/90 tracking-tight break-all">
                  {consent.proof_hash}
                </code>
              </div>
              {consent.blockchain_tx_id ? (
                <>
                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                      Transaction ID
                    </p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-mono text-blue-400 tracking-tight break-all">
                        {consent.blockchain_tx_id}
                      </code>
                      <a
                        href={`https://midnight.network/tx/${consent.blockchain_tx_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                  {consent.merkle_path && consent.merkle_path.length > 0 && (
                    <div>
                      <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
                        Merkle Proof
                      </p>
                      <div className="text-xs font-mono text-white/70 tracking-tight space-y-1">
                        {consent.merkle_path.map((hash, index) => (
                          <div key={index} className="truncate">
                            {hash}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-sm text-white/50 tracking-tight">
                  Not yet anchored to blockchain
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full JSON View */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white tracking-tight">
              Full Consent Record
            </h2>
            <button
              onClick={() => setShowFullJson(!showFullJson)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/[0.05] border border-white/[0.08] hover:border-white/[0.15] transition-all tracking-tight"
            >
              <FileJson className="h-4 w-4" />
              {showFullJson ? 'Hide' : 'Show'} JSON
            </button>
          </div>
          {showFullJson && (
            <pre className="text-xs font-mono text-white/80 tracking-tight bg-black/20 rounded-xl p-6 overflow-x-auto border border-white/[0.05]">
              {JSON.stringify(consent, null, 2)}
            </pre>
          )}
        </div>
      </div>

      {/* Revoke Modal */}
      {showRevokeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative max-w-md w-full rounded-3xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.12] backdrop-blur-xl p-8"
          >
            <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">
              Revoke Consent
            </h3>
            <p className="text-white/70 text-sm mb-6 tracking-tight">
              Are you sure you want to revoke this consent? This action cannot
              be undone and will be recorded on the blockchain.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs text-white/60 uppercase tracking-wider mb-2">
                  Reason (Optional)
                </label>
                <textarea
                  value={revokeReason}
                  onChange={e => setRevokeReason(e.target.value)}
                  placeholder="Enter a reason for revocation..."
                  rows={3}
                  className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/50 transition-all tracking-tight resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRevokeModal(false)
                  setRevokeReason('')
                }}
                disabled={isRevoking}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/[0.05] border border-white/[0.08] hover:border-white/[0.15] transition-all tracking-tight disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleRevoke}
                disabled={isRevoking}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-br from-red-500/80 to-rose-500/80 hover:from-red-500 hover:to-rose-500 border border-red-500/30 transition-all tracking-tight disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isRevoking ? 'Revoking...' : 'Revoke Consent'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default ConsentDetail
