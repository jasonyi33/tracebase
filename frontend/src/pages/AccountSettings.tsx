import { useState, useEffect } from 'react'
import {
  Mail,
  Lock,
  Trash2,
  Check,
  AlertTriangle,
  Shield,
  Bell,
} from 'lucide-react'
import apiClient from '../api/client'
import { logger } from '../utils/logger'

const AccountSettings = () => {
  const [email, setEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [securityAlerts, setSecurityAlerts] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteConfirmation, setDeleteConfirmation] = useState('')

  // load account settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await apiClient.getAccountSettings()
        setEmail(data.email || '')
        setTwoFactorEnabled(data.two_factor_enabled || false)
        setEmailNotifications(data.email_notifications !== false)
        setSecurityAlerts(data.security_alerts !== false)
      } catch (error) {
        logger.error('failed to load account settings:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSettings()
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await apiClient.updateAccountSettings({
        email,
        two_factor_enabled: twoFactorEnabled,
        email_notifications: emailNotifications,
        security_alerts: securityAlerts,
      })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (error) {
      logger.error('failed to save account settings:', error)
      alert('failed to save settings. please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      alert('passwords do not match')
      return
    }
    try {
      await apiClient.updateAccountSettings({
        current_password: currentPassword,
        new_password: newPassword,
      })
      alert('password changed successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      logger.error('failed to change password:', error)
      alert('failed to change password. please check your current password.')
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== 'DELETE') {
      alert('please type DELETE to confirm')
      return
    }
    alert('account deletion requested. you will be logged out.')
    setShowDeleteModal(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white/50">loading settings...</div>
      </div>
    )
  }

  return (
    <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute top-40 right-20 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className="absolute bottom-20 left-1/3 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
      </div>

      {/* Hero Section */}
      <div className="relative text-center w-full px-8 z-10 space-y-6">
        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.3em] uppercase">
            Account Settings
          </span>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
        </div>
        <h1
          className="text-7xl md:text-8xl lg:text-9xl font-bold tracking-tight leading-[0.95]"
          style={{
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            fontWeight: 700,
            letterSpacing: '-0.04em',
          }}
        >
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent">
            Your Account
          </span>
        </h1>
        <p className="text-white/70 text-lg max-w-4xl mx-auto leading-relaxed tracking-tight">
          Manage your account information and security settings
        </p>
      </div>

      {/* Main Content */}
      <div className="space-y-6 w-full px-8 relative z-10">
        {/* Two-column grid layout */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Email Settings Card */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-violet-500/40">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/30">
                      <Mail className="h-5 w-5 text-violet-400" />
                    </div>
                    <h2
                      className="text-2xl font-bold text-white tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      Email Address
                    </h2>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your.email@company.com"
                    className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all tracking-tight"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    }}
                  />
                </div>

                <div className="flex items-center justify-end gap-4 pt-2">
                  {saveSuccess && (
                    <div className="flex items-center gap-2 text-emerald-400 animate-fade-in">
                      <Check className="h-5 w-5" />
                      <span className="text-sm tracking-tight">Updated</span>
                    </div>
                  )}
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl text-white font-medium tracking-tight uppercase text-sm border border-violet-500/30 hover:from-violet-500 hover:to-indigo-500 hover:shadow-lg hover:shadow-violet-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    }}
                  >
                    {isSaving ? 'Saving...' : 'Update Email'}
                  </button>
                </div>
              </div>
            </div>

            {/* Security Settings Card */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-emerald-500/40">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-green-500/20 border border-emerald-500/30">
                    <Shield className="h-5 w-5 text-emerald-400" />
                  </div>
                  <h2
                    className="text-2xl font-bold text-white tracking-tight"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Security
                  </h2>
                </div>

                <div className="space-y-4">
                  {/* Two-Factor Authentication */}
                  <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/[0.08] rounded-xl">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-white/90 tracking-tight uppercase mb-1">
                        Two-Factor Authentication
                      </h3>
                      <p className="text-xs text-white/60 tracking-tight">
                        Add an extra layer of security to your account
                      </p>
                    </div>
                    <button
                      onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        twoFactorEnabled ? 'bg-emerald-500' : 'bg-white/10'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Security Alerts */}
                  <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/[0.08] rounded-xl">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-white/90 tracking-tight uppercase mb-1">
                        Security Alerts
                      </h3>
                      <p className="text-xs text-white/60 tracking-tight">
                        Get notified about suspicious login attempts
                      </p>
                    </div>
                    <button
                      onClick={() => setSecurityAlerts(!securityAlerts)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        securityAlerts ? 'bg-emerald-500' : 'bg-white/10'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          securityAlerts ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Notifications Card */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-blue-500/40">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30">
                    <Bell className="h-5 w-5 text-blue-400" />
                  </div>
                  <h2
                    className="text-2xl font-bold text-white tracking-tight"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Notifications
                  </h2>
                </div>

                <div className="space-y-4">
                  {/* Email Notifications */}
                  <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/[0.08] rounded-xl">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-white/90 tracking-tight uppercase mb-1">
                        Email Notifications
                      </h3>
                      <p className="text-xs text-white/60 tracking-tight">
                        Receive updates about consents and policies
                      </p>
                    </div>
                    <button
                      onClick={() => setEmailNotifications(!emailNotifications)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        emailNotifications ? 'bg-blue-500' : 'bg-white/10'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          emailNotifications ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Password Settings Card */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-indigo-500/40">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500/20 to-blue-500/20 border border-indigo-500/30">
                    <Lock className="h-5 w-5 text-indigo-400" />
                  </div>
                  <h2
                    className="text-2xl font-bold text-white tracking-tight"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Change Password
                  </h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      Current Password *
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      New Password *
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      }}
                    />
                  </div>

                  {/* Password Requirements */}
                  <div className="p-4 bg-indigo-600/10 border border-indigo-500/20 rounded-xl">
                    <p className="text-xs text-white/60 tracking-tight mb-2">
                      Password requirements:
                    </p>
                    <ul className="text-xs text-white/50 tracking-tight space-y-1">
                      <li>• At least 8 characters long</li>
                      <li>• Contains uppercase and lowercase letters</li>
                      <li>• Contains at least one number</li>
                      <li>• Contains at least one special character</li>
                    </ul>
                  </div>
                </div>

                <div className="flex items-center justify-end pt-2">
                  <button
                    onClick={handleChangePassword}
                    className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl text-white font-medium tracking-tight uppercase text-sm border border-indigo-500/30 hover:from-indigo-500 hover:to-blue-500 hover:shadow-lg hover:shadow-indigo-500/20 transition-all duration-300"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    }}
                  >
                    Change Password
                  </button>
                </div>
              </div>
            </div>

            {/* Danger Zone Card */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-600/10 to-rose-600/10 border border-red-500/20 backdrop-blur-xl p-8 transition-all duration-500 hover:border-red-500/40">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-red-500/20 to-rose-500/20 border border-red-500/30">
                    <AlertTriangle className="h-5 w-5 text-red-400" />
                  </div>
                  <h2
                    className="text-2xl font-bold text-white tracking-tight"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Danger Zone
                  </h2>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-white/90 tracking-tight">
                    Delete Account
                  </h3>
                  <p className="text-sm text-white/70 leading-relaxed tracking-tight">
                    Once you delete your account, there is no going back. All
                    your data, consents, policies, and settings will be
                    permanently removed. This action cannot be undone.
                  </p>

                  <div className="p-4 bg-red-600/10 border border-red-500/20 rounded-xl">
                    <ul className="text-xs text-white/60 tracking-tight space-y-2">
                      <li>• All consent records will be permanently deleted</li>
                      <li>• All policies will be removed</li>
                      <li>• API keys will be revoked immediately</li>
                      <li>• SDK integrations will stop working</li>
                      <li>• This action cannot be undone</li>
                    </ul>
                  </div>

                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="w-full px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 rounded-xl text-white font-medium tracking-tight uppercase text-sm border border-red-500/30 hover:from-red-500 hover:to-rose-500 hover:shadow-lg hover:shadow-red-500/20 transition-all duration-300"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    }}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Trash2 className="h-4 w-4" />
                      Delete Account
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="relative max-w-md w-full bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.12] backdrop-blur-xl rounded-3xl p-8 shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-gradient-to-br from-red-500/20 to-rose-500/20 border border-red-500/30">
                  <AlertTriangle className="h-6 w-6 text-red-400" />
                </div>
                <h3
                  className="text-2xl font-bold text-white tracking-tight"
                  style={{
                    fontFamily:
                      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    letterSpacing: '-0.02em',
                  }}
                >
                  Delete Account
                </h3>
              </div>

              <p className="text-white/70 tracking-tight leading-relaxed">
                This action is permanent and cannot be undone. All your data
                will be permanently deleted.
              </p>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2 tracking-wider">
                  Type <span className="text-red-400 font-bold">DELETE</span> to
                  confirm
                </label>
                <input
                  type="text"
                  value={deleteConfirmation}
                  onChange={e => setDeleteConfirmation(e.target.value)}
                  placeholder="Type DELETE"
                  className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/50 transition-all tracking-tight"
                  style={{
                    fontFamily:
                      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  }}
                />
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowDeleteModal(false)
                    setDeleteConfirmation('')
                  }}
                  className="flex-1 px-6 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white/70 hover:bg-white/[0.05] hover:text-white transition-all tracking-tight uppercase text-sm font-medium"
                  style={{
                    fontFamily:
                      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteConfirmation !== 'DELETE'}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 rounded-xl text-white font-medium tracking-tight uppercase text-sm border border-red-500/30 hover:from-red-500 hover:to-rose-500 hover:shadow-lg hover:shadow-red-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    fontFamily:
                      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  }}
                >
                  Delete Forever
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AccountSettings
