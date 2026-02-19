import React, { useState, useEffect } from 'react'
import {
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Shield,
  Code,
  Lock,
  CheckCircle,
  AlertTriangle,
  Book,
  Terminal,
  FileCode,
  ExternalLink,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import { logger } from '../utils/logger'

interface ApiKey {
  id: string
  company_id: string
  name: string
  key_prefix: string
  key_hash: string
  type: 'publishable' | 'secret'
  environment: 'test' | 'live'
  created_at: string
  last_used_at: string | null
  revoked: boolean
  revoked_at: string | null
}

const ApiKeysPage: React.FC = () => {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [_isLoading, setIsLoading] = useState(true)
  const [showSecretKey, setShowSecretKey] = useState<Record<string, boolean>>(
    {}
  )
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [showRegenerateModal, setShowRegenerateModal] = useState(false)
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null)
  const [activeEnvironment, setActiveEnvironment] = useState<'live' | 'test'>(
    'test'
  )
  const [_newlyCreatedKeySecret, setNewlyCreatedKeySecret] = useState<
    string | null
  >(null)

  // load api keys on mount
  useEffect(() => {
    loadApiKeys()
  }, [])

  const loadApiKeys = async () => {
    try {
      const keys = await apiClient.listApiKeys()
      setApiKeys(keys)
    } catch (error) {
      logger.error('failed to load api keys:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const currentKeys = apiKeys.filter(
    key => key.environment === activeEnvironment
  )
  const publishableKey = currentKeys.find(
    k => k.type === 'publishable' && !k.revoked
  )
  const secretKey = currentKeys.find(k => k.type === 'secret' && !k.revoked)

  const handleRegenerateKey = async () => {
    if (!selectedKey) return

    try {
      // revoke the old key
      await apiClient.revokeApiKey(selectedKey.id)

      // create a new key with the same name and type
      const newKey = await apiClient.createApiKey({
        name: selectedKey.name,
        type: selectedKey.type,
        environment: selectedKey.environment,
      })

      // Store the secret key material for user to copy
      setNewlyCreatedKeySecret(newKey.key)

      // reload keys
      await loadApiKeys()

      // Don't close modal yet - user needs to copy the secret
      setSelectedKey(null)
    } catch (error) {
      logger.error('failed to regenerate api key:', error)
      alert('failed to regenerate api key. please try again.')
    }
  }

  const toggleShowSecretKey = (keyId: string) => {
    setShowSecretKey(prev => ({
      ...prev,
      [keyId]: !prev[keyId],
    }))
  }

  const copyToClipboard = async (text: string, keyId: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(keyId)
      setTimeout(() => setCopiedKey(null), 2000)
    } catch (err) {
      logger.error('Could not copy text: ', err)
    }
  }

  const copyCode = async (code: string, type: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(type)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (err) {
      logger.error('Could not copy code: ', err)
    }
  }

  const maskSecretKey = (key: string, type: string) => {
    if (type !== 'secret') return key
    const prefix = key.substring(0, 15)
    const suffix = key.substring(key.length - 4)
    return `${prefix}${'•'.repeat(20)}${suffix}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Code snippets for integration
  const jsIntegrationCode = publishableKey
    ? `// Install via CDN
<script src="https://cdn.tracebase.io/v1/tracebase.min.js"></script>

// Initialize SDK
Tracebase.init({
  apiKey: '${publishableKey.key_prefix}',
  environment: '${activeEnvironment}'
});

// Record consent
Tracebase.recordConsent({
  userId: 'user_123',
  purposes: ['ml_training', 'analytics'],
  dataTypes: ['chat_messages', 'user_profile'],
  retentionPeriod: '2_years'
});`
    : ''

  const curlIntegrationCode = secretKey
    ? `# Verify dataset consent coverage
curl -X POST https://api.tracebase.io/api/v1/verify/dataset \\
  -H "Authorization: Bearer ${secretKey.key_prefix}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "user_ids": ["user_1", "user_2"],
    "required_purposes": ["ml_training"],
    "required_data_types": ["chat_messages"]
  }'`
    : ''

  return (
    <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Animated background blobs */}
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

      {/* Hero Section */}
      <div className="relative space-y-6 text-center w-full px-4 z-10">
        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.3em] uppercase">
            API Access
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
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent block">
            API Keys
          </span>
        </h1>
        <p className="text-white/70 text-lg max-w-4xl mx-auto leading-relaxed tracking-tight">
          Secure API credentials for programmatic access to consent management
          services.
        </p>
      </div>

      {/* Content */}
      <div className="space-y-6 w-full px-4 relative z-10">
        {/* Environment Switcher */}
        <div className="flex items-center justify-center gap-4">
          <div className="inline-flex rounded-2xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] p-1">
            <button
              onClick={() => setActiveEnvironment('test')}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeEnvironment === 'test'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Test Mode
            </button>
            <button
              onClick={() => setActiveEnvironment('live')}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeEnvironment === 'live'
                  ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Live Mode
            </button>
          </div>

          {activeEnvironment === 'test' && (
            <div className="flex items-center gap-2 text-sm text-amber-400 bg-amber-500/10 px-4 py-2 rounded-xl border border-amber-500/20">
              <AlertTriangle className="w-4 h-4" />
              <span>
                Test keys don't anchor to blockchain or charge your account
              </span>
            </div>
          )}
        </div>

        {/* API Keys Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Publishable Key */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-blue-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl border border-blue-500/30">
                    <Code className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium tracking-tight uppercase text-white/80">
                      Publishable Key
                    </h3>
                    <p className="text-sm text-white/50 mt-0.5 tracking-tight">
                      Safe for client-side SDK use
                    </p>
                  </div>
                </div>
              </div>

              {publishableKey ? (
                <>
                  <div className="mb-4">
                    <div className="flex items-center justify-between bg-black/40 rounded-xl p-4 border border-white/[0.05]">
                      <code className="text-sm font-mono text-violet-300 flex-1 overflow-x-auto">
                        {publishableKey.key_prefix}
                      </code>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            publishableKey.key_prefix,
                            publishableKey.id
                          )
                        }
                        className="ml-3 p-2 hover:bg-white/10 rounded-lg transition-colors"
                      >
                        {copiedKey === publishableKey.id ? (
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="text-white/60">
                      <div className="tracking-tight">
                        Created {formatDate(publishableKey.created_at)}
                      </div>
                      {publishableKey.last_used_at && (
                        <div className="text-xs mt-1 tracking-tight">
                          Last used {formatDate(publishableKey.last_used_at)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setSelectedKey(publishableKey)
                        setShowRegenerateModal(true)
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm font-medium tracking-tight uppercase"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Regenerate</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-white/40">
                  No publishable key available. Create one to get started.
                </div>
              )}
            </div>
          </div>

          {/* Secret Key */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-red-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-red-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 via-pink-500/20 to-red-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-xl border border-red-500/30">
                    <Lock className="w-5 h-5 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium tracking-tight uppercase text-white/80">
                      Secret Key
                    </h3>
                    <p className="text-sm text-white/50 mt-0.5 tracking-tight">
                      Server-side only - full API access
                    </p>
                  </div>
                </div>
              </div>

              {secretKey ? (
                <>
                  <div className="mb-4">
                    <div className="flex items-center justify-between bg-black/40 rounded-xl p-4 border border-white/[0.05]">
                      <code className="text-sm font-mono text-indigo-300 flex-1 overflow-x-auto">
                        {showSecretKey[secretKey.id]
                          ? secretKey.key_prefix
                          : maskSecretKey(secretKey.key_prefix, 'secret')}
                      </code>
                      <div className="flex items-center gap-2 ml-3">
                        <button
                          onClick={() => toggleShowSecretKey(secretKey.id)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          {showSecretKey[secretKey.id] ? (
                            <EyeOff className="w-4 h-4 text-gray-400" />
                          ) : (
                            <Eye className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                        <button
                          onClick={() =>
                            copyToClipboard(secretKey.key_prefix, secretKey.id)
                          }
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          {copiedKey === secretKey.id ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <div className="flex items-start gap-2 text-xs text-red-300">
                      <Shield className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>
                        Keep this key secret. Never expose it in client-side
                        code or commit to version control.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="text-white/60">
                      <div className="tracking-tight">
                        Created {formatDate(secretKey.created_at)}
                      </div>
                      {secretKey.last_used_at && (
                        <div className="text-xs mt-1 tracking-tight">
                          Last used {formatDate(secretKey.last_used_at)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setSelectedKey(secretKey)
                        setShowRegenerateModal(true)
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm font-medium tracking-tight uppercase"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Regenerate</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-white/40">
                  No secret key available. Create one for server-side API
                  access.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Start Guide */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* JavaScript SDK Integration */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-yellow-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-yellow-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 via-orange-500/20 to-yellow-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl border border-yellow-500/30">
                    <FileCode className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium tracking-tight uppercase text-white/80">
                      JavaScript SDK
                    </h3>
                    <p className="text-sm text-white/50 mt-0.5 tracking-tight">
                      Client-side integration
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => copyCode(jsIntegrationCode, 'js')}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm"
                >
                  {copiedCode === 'js' ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span className="text-green-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-white/60" />
                      <span className="text-white/80">Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-black/40 rounded-xl p-4 border border-white/[0.05] overflow-x-auto">
                <pre className="text-xs font-mono text-gray-300 leading-relaxed">
                  <code>
                    {jsIntegrationCode || '// Create a publishable key first'}
                  </code>
                </pre>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-blue-400">
                <Book className="w-4 h-4" />
                <Link
                  to="/dashboard/sdk-documentation"
                  className="hover:underline flex items-center gap-1"
                >
                  View full SDK documentation
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* API Integration */}
          <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-green-500/40 hover:bg-white/[0.05] hover:scale-[1.02] hover:shadow-2xl hover:shadow-green-500/20">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-green-500/20 bg-[length:200%_100%] animate-gradient rounded-3xl"></div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl border border-green-500/30">
                    <Terminal className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium tracking-tight uppercase text-white/80">
                      API Integration
                    </h3>
                    <p className="text-sm text-white/50 mt-0.5 tracking-tight">
                      Server-side verification
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => copyCode(curlIntegrationCode, 'curl')}
                  className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm"
                >
                  {copiedCode === 'curl' ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span className="text-green-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-white/60" />
                      <span className="text-white/80">Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-black/40 rounded-xl p-4 border border-white/[0.05] overflow-x-auto">
                <pre className="text-xs font-mono text-gray-300 leading-relaxed">
                  <code>
                    {curlIntegrationCode || '# Create a secret key first'}
                  </code>
                </pre>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-blue-400">
                <Book className="w-4 h-4" />
                <a href="#" className="hover:underline flex items-center gap-1">
                  View API reference
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Key Types Info */}
        <div className="rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500">
          <h3 className="text-lg font-medium tracking-tight uppercase text-white/80 mb-6">
            Understanding API Keys
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-blue-500/5 border border-blue-500/20 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <Code className="w-6 h-6 text-blue-400" />
                <h4 className="text-sm font-medium tracking-tight uppercase text-white/70">
                  Publishable Keys
                </h4>
              </div>
              <ul className="space-y-2 text-sm text-white/70">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <span className="tracking-tight">
                    Safe to use in client-side JavaScript, mobile apps, and web
                    browsers
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <span className="tracking-tight">
                    Can only record consent events - limited permissions
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <span className="tracking-tight">
                    Rate limited to 100 requests per minute
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <span className="tracking-tight">
                    Prefix:{' '}
                    <code className="text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded">
                      tb_live_pk_*
                    </code>{' '}
                    or{' '}
                    <code className="text-orange-300 bg-orange-500/10 px-2 py-0.5 rounded">
                      tb_test_pk_*
                    </code>
                  </span>
                </li>
              </ul>
            </div>

            <div className="p-6 bg-red-500/5 border border-red-500/20 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <Lock className="w-6 h-6 text-red-400" />
                <h4 className="text-sm font-medium tracking-tight uppercase text-white/70">
                  Secret Keys
                </h4>
              </div>
              <ul className="space-y-2 text-sm text-white/70">
                <li className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <span className="tracking-tight">
                    Must be kept secret - never expose in client-side code
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <span className="tracking-tight">
                    Full API access including verification, policies, and CCPA
                    endpoints
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <span className="tracking-tight">
                    Rate limited to 1000 requests per minute
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <span className="tracking-tight">
                    Prefix:{' '}
                    <code className="text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded">
                      tb_live_sk_*
                    </code>{' '}
                    or{' '}
                    <code className="text-orange-300 bg-orange-500/10 px-2 py-0.5 rounded">
                      tb_test_sk_*
                    </code>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Regenerate Key Modal */}
      <AnimatePresence>
        {showRegenerateModal && selectedKey && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowRegenerateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-br from-gray-900 to-black border border-red-500/30 rounded-3xl p-8 max-w-md w-full shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-red-500/20 rounded-xl">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-2xl font-bold">Regenerate API Key?</h3>
              </div>

              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                <p className="text-sm text-gray-300 mb-2">
                  This will immediately invalidate your current{' '}
                  <span className="font-semibold text-white">
                    {selectedKey.type}
                  </span>{' '}
                  key and create a new one.
                </p>
                <p className="text-sm text-red-300">
                  Any applications using the old key will stop working until you
                  update them with the new key.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowRegenerateModal(false)}
                  className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRegenerateKey}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 rounded-xl transition-all shadow-lg font-semibold"
                >
                  Regenerate Key
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ApiKeysPage
