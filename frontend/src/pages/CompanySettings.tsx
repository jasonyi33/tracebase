import { useState, useEffect } from 'react'
import {
  Building2,
  Upload,
  Mail,
  Save,
  Check,
  Globe,
  Phone,
  MapPin,
  Users,
} from 'lucide-react'
import apiClient from '../api/client'
import { logger } from '../utils/logger'

const CompanySettings = () => {
  const [companyName, setCompanyName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [website, setWebsite] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [zipCode, setZipCode] = useState('')
  const [country, setCountry] = useState('')
  const [teamSize, setTeamSize] = useState('')
  const [industry, setIndustry] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [logoPreview, setLogoPreview] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // load company settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await apiClient.getCompanySettings()
        setCompanyName(data.name || '')
        setContactEmail(data.email || '')
        setPhoneNumber(data.phone || '')
        setWebsite(data.website || '')
        setAddress(data.address || '')
        setCity(data.city || '')
        setState(data.state || '')
        setZipCode(data.zip_code || '')
        setCountry(data.country || '')
        setTeamSize(data.team_size || '')
        setIndustry(data.industry || '')
        const persistedLogo = data.logo_url || ''
        setLogoUrl(persistedLogo)
        setLogoPreview(persistedLogo)
      } catch (error) {
        logger.error('failed to load company settings:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSettings()
  }, [])

  useEffect(() => {
    return () => {
      if (logoPreview && logoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(logoPreview)
      }
    }
  }, [logoPreview])

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (logoPreview && logoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(logoPreview)
      }
      const previewUrl = URL.createObjectURL(file)
      setLogoPreview(previewUrl)
      setLogoFile(file)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      let finalLogoUrl = logoUrl

      // if user selected a new logo file, upload it first
      if (logoFile) {
        const formData = new FormData()
        formData.append('logo', logoFile)

        // upload the file and get the persisted URL
        const uploadResponse = await apiClient.updateCompanySettings({
          name: companyName,
          logo_file: logoFile,
        })

        finalLogoUrl = uploadResponse.logo_url || logoUrl
        setLogoUrl(finalLogoUrl)

        // revoke the preview blob URL since we now have persisted URL
        if (logoPreview && logoPreview.startsWith('blob:')) {
          URL.revokeObjectURL(logoPreview)
          setLogoPreview(finalLogoUrl)
        }
        setLogoFile(null)
      }

      await apiClient.updateCompanySettings({
        name: companyName,
        email: contactEmail,
        phone: phoneNumber,
        website,
        address,
        city,
        state,
        zip_code: zipCode,
        country,
        team_size: teamSize,
        industry,
        logo_url: finalLogoUrl,
      })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (error) {
      logger.error('failed to save company settings:', error)
      alert('failed to save settings. please try again.')
    } finally {
      setIsSaving(false)
    }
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
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute top-40 right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
      </div>

      {/* Hero Section */}
      <div className="relative text-center w-full px-8 z-10 space-y-6">
        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.3em] uppercase">
            Company Settings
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
            Company Profile
          </span>
        </h1>
        <p className="text-white/70 text-lg max-w-4xl mx-auto leading-relaxed tracking-tight">
          Manage your company information and branding for SDK integration
        </p>
      </div>

      {/* Main Content */}
      <div className="space-y-6 w-full px-8 relative z-10">
        {/* Two-column grid layout */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column - Logo and Basic Info */}
          <div className="xl:col-span-1 space-y-6">
            {/* Company Logo Card */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-violet-500/40">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/30">
                    <Upload className="h-5 w-5 text-violet-400" />
                  </div>
                  <h2
                    className="text-xl font-bold text-white tracking-tight"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Company Logo
                  </h2>
                </div>

                {/* Logo Preview */}
                <div className="flex items-center justify-center p-12 bg-white/[0.02] border border-white/[0.08] rounded-xl min-h-[240px]">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Company logo preview"
                      className="max-h-48 max-w-full object-contain rounded-lg"
                    />
                  ) : (
                    <div className="text-center">
                      <Building2 className="h-16 w-16 text-white/20 mx-auto mb-4" />
                      <p className="text-sm text-white/40 tracking-tight">
                        No logo uploaded
                      </p>
                    </div>
                  )}
                </div>

                {/* Upload Button */}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <label
                  htmlFor="logo-upload"
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600/20 to-indigo-600/20 border border-violet-500/30 rounded-xl text-violet-300 hover:from-violet-600/30 hover:to-indigo-600/30 hover:border-violet-500/50 transition-all duration-300 cursor-pointer tracking-tight uppercase text-sm font-medium"
                  style={{
                    fontFamily:
                      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                  }}
                >
                  <Upload className="h-4 w-4" />
                  {logoUrl ? 'Change Logo' : 'Upload Logo'}
                </label>
                <p className="text-xs text-white/50 tracking-tight text-center">
                  Square image, at least 200x200px
                </p>
              </div>
            </div>

            {/* Industry & Team Size Card */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-indigo-500/40">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500/20 to-blue-500/20 border border-indigo-500/30">
                    <Users className="h-5 w-5 text-indigo-400" />
                  </div>
                  <h2
                    className="text-xl font-bold text-white tracking-tight"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Organization
                  </h2>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                    Industry
                  </label>
                  <select
                    value={industry}
                    onChange={e => setIndustry(e.target.value)}
                    className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all tracking-tight appearance-none cursor-pointer"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    }}
                  >
                    <option value="">Select industry</option>
                    <option value="ai_ml">AI / Machine Learning</option>
                    <option value="saas">SaaS</option>
                    <option value="fintech">Fintech</option>
                    <option value="healthcare">Healthcare</option>
                    <option value="ecommerce">E-commerce</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                    Team Size
                  </label>
                  <select
                    value={teamSize}
                    onChange={e => setTeamSize(e.target.value)}
                    className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all tracking-tight appearance-none cursor-pointer"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    }}
                  >
                    <option value="">Select team size</option>
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-500">201-500 employees</option>
                    <option value="500+">500+ employees</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Company Details */}
          <div className="xl:col-span-2 space-y-6">
            {/* Basic Information Card */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-violet-500/40">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/30">
                    <Building2 className="h-5 w-5 text-violet-400" />
                  </div>
                  <h2
                    className="text-2xl font-bold text-white tracking-tight"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Basic Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Company Name */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={e => setCompanyName(e.target.value)}
                      placeholder="Enter your company name"
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      }}
                    />
                  </div>

                  {/* Contact Email */}
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      Contact Email *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-white/40" />
                      </div>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={e => setContactEmail(e.target.value)}
                        placeholder="contact@company.com"
                        className="w-full pl-12 pr-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all tracking-tight"
                        style={{
                          fontFamily:
                            '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                        }}
                      />
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      Phone Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-white/40" />
                      </div>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={e => setPhoneNumber(e.target.value)}
                        placeholder="+1 (555) 123-4567"
                        className="w-full pl-12 pr-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all tracking-tight"
                        style={{
                          fontFamily:
                            '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                        }}
                      />
                    </div>
                  </div>

                  {/* Website */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      Website
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Globe className="h-5 w-5 text-white/40" />
                      </div>
                      <input
                        type="url"
                        value={website}
                        onChange={e => setWebsite(e.target.value)}
                        placeholder="https://www.company.com"
                        className="w-full pl-12 pr-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all tracking-tight"
                        style={{
                          fontFamily:
                            '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Address Information Card */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-blue-500/40">
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30">
                    <MapPin className="h-5 w-5 text-blue-400" />
                  </div>
                  <h2
                    className="text-2xl font-bold text-white tracking-tight"
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Address Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Street Address */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      Street Address
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      placeholder="123 Main Street"
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      }}
                    />
                  </div>

                  {/* City */}
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={e => setCity(e.target.value)}
                      placeholder="San Francisco"
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      }}
                    />
                  </div>

                  {/* State */}
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      State / Province
                    </label>
                    <input
                      type="text"
                      value={state}
                      onChange={e => setState(e.target.value)}
                      placeholder="California"
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      }}
                    />
                  </div>

                  {/* Zip Code */}
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      Zip / Postal Code
                    </label>
                    <input
                      type="text"
                      value={zipCode}
                      onChange={e => setZipCode(e.target.value)}
                      placeholder="94102"
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      }}
                    />
                  </div>

                  {/* Country */}
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                      Country
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={e => setCountry(e.target.value)}
                      placeholder="United States"
                      className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all tracking-tight"
                      style={{
                        fontFamily:
                          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SDK Integration Info Card - Full Width */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600/10 to-cyan-600/10 border border-blue-500/20 backdrop-blur-xl p-6">
          <div className="relative z-10">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-blue-500/20 border border-blue-500/30 flex-shrink-0">
                <svg
                  className="h-5 w-5 text-blue-400"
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
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-white/90 mb-2 tracking-tight uppercase">
                  SDK Integration
                </h3>
                <p className="text-sm text-white/70 leading-relaxed tracking-tight">
                  Your company name and logo will be displayed in the consent
                  modal when users interact with the Tracebase SDK. Make sure
                  these accurately represent your brand. Changes will take
                  effect immediately for new SDK integrations.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button - Full Width */}
        <div className="flex items-center justify-end gap-4 pt-4">
          {saveSuccess && (
            <div className="flex items-center gap-2 text-emerald-400 animate-fade-in">
              <Check className="h-5 w-5" />
              <span className="text-sm tracking-tight">
                Settings saved successfully
              </span>
            </div>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="group relative overflow-hidden px-8 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl text-white font-medium tracking-tight uppercase text-sm border border-violet-500/30 hover:from-violet-500 hover:to-indigo-500 hover:shadow-lg hover:shadow-violet-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              fontFamily:
                '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            }}
          >
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            <div className="relative flex items-center gap-2">
              <Save className="h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

export default CompanySettings
