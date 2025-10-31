import { useState } from 'react';
import { Building2, Upload, Mail, Save, Check } from 'lucide-react';

const CompanySettings = () => {
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In production, this would upload to a storage service
      // For now, we'll create a local URL
      const url = URL.createObjectURL(file);
      setLogoUrl(url);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    // TODO: Connect to backend API
    // await updateCompanySettings({ name: companyName, contactEmail, logoUrl });

    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1000);
  };

  return (
    <div className="space-y-8 py-6 min-h-screen w-full relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Hero Section */}
      <div className="relative text-center w-full px-4 z-10 space-y-6">
        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.3em] uppercase">
            Company Settings
          </span>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse"></div>
        </div>
        <h1 className="text-7xl md:text-8xl lg:text-9xl font-bold tracking-tight leading-[0.95]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', fontWeight: 700, letterSpacing: '-0.04em' }}>
          <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent">
            Company Profile
          </span>
        </h1>
        <p className="text-white/70 text-lg max-w-4xl mx-auto leading-relaxed tracking-tight">
          Manage your company information and branding for SDK integration
        </p>
      </div>

      {/* Main Content */}
      <div className="space-y-6 w-full px-4 relative z-10 max-w-4xl mx-auto">

        {/* Company Information Card */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 transition-all duration-500 hover:border-violet-500/40">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          </div>

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/30">
                <Building2 className="h-5 w-5 text-violet-400" />
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.02em' }}>
                Company Information
              </h2>
            </div>

            {/* Company Name */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                Company Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter your company name"
                className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all tracking-tight"
                style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}
              />
            </div>

            {/* Contact Email */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                Contact Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-white/40" />
                </div>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="contact@company.com"
                  className="w-full pl-12 pr-4 py-3 bg-white/[0.02] border border-white/[0.08] rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all tracking-tight"
                  style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}
                />
              </div>
            </div>

            {/* Logo Upload */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2 uppercase tracking-wider">
                Company Logo
              </label>
              <div className="space-y-4">
                {/* Logo Preview */}
                {logoUrl && (
                  <div className="flex items-center justify-center p-8 bg-white/[0.02] border border-white/[0.08] rounded-xl">
                    <img
                      src={logoUrl}
                      alt="Company logo preview"
                      className="max-h-32 max-w-full object-contain rounded-lg"
                    />
                  </div>
                )}

                {/* Upload Button */}
                <div className="relative">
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
                    style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}
                  >
                    <Upload className="h-4 w-4" />
                    {logoUrl ? 'Change Logo' : 'Upload Logo'}
                  </label>
                </div>
                <p className="text-xs text-white/50 tracking-tight">
                  Recommended: Square image, at least 200x200px. Will be displayed in SDK consent modal.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-4">
          {saveSuccess && (
            <div className="flex items-center gap-2 text-emerald-400 animate-fade-in">
              <Check className="h-5 w-5" />
              <span className="text-sm tracking-tight">Settings saved successfully</span>
            </div>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="group relative overflow-hidden px-8 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl text-white font-medium tracking-tight uppercase text-sm border border-violet-500/30 hover:from-violet-500 hover:to-indigo-500 hover:shadow-lg hover:shadow-violet-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}
          >
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            <div className="relative flex items-center gap-2">
              <Save className="h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </div>
          </button>
        </div>

        {/* Info Card */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600/10 to-cyan-600/10 border border-blue-500/20 backdrop-blur-xl p-6">
          <div className="relative z-10">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-blue-500/20 border border-blue-500/30 flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-white/90 mb-2 tracking-tight uppercase">SDK Integration</h3>
                <p className="text-sm text-white/70 leading-relaxed tracking-tight">
                  Your company name and logo will be displayed in the consent modal when users interact with the Tracebase SDK.
                  Make sure these accurately represent your brand.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanySettings;
