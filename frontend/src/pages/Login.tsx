import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { loginSchema, getZodErrors } from '../utils/validation';

interface LocationState {
  from?: {
    pathname: string;
  };
}

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [shouldNavigate, setShouldNavigate] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginDemo, isAuthenticated } = useAuthStore();

  const locationState = location.state as LocationState;
  const from = locationState?.from?.pathname || '/dashboard';

  // Navigate after authentication is confirmed
  useEffect(() => {
    if (shouldNavigate && isAuthenticated) {
      navigate(from, { replace: true });
      setShouldNavigate(false);
    }
  }, [shouldNavigate, isAuthenticated, navigate, from]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setValidationErrors({});
    setShouldNavigate(false);

    // Validate form data
    const validationResult = loginSchema.safeParse({ email, password });
    if (!validationResult.success) {
      setValidationErrors(getZodErrors(validationResult.error));
      setIsLoading(false);
      return;
    }

    try {
      // For demo purposes: bypass auth if using demo credentials
      // Requires VITE_DEMO_PASSWORD to be explicitly set (no hardcoded fallback)
      const demoPassword = import.meta.env.VITE_DEMO_PASSWORD;
      if (demoPassword && email === 'demo@tracebase.io' && password === demoPassword) {
        loginDemo();
        setShouldNavigate(true);
        return;
      }

      // Otherwise try real auth
      await login(email, password);
      setShouldNavigate(true);
    } catch (error: any) {
      setErrorMessage(error.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      {/* Dashboard-style animated background */}
      <div className="absolute inset-0 z-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0f] via-[#0f0f1a] to-[#0a0a0f]"></div>

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: `linear-gradient(rgba(147, 51, 234, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(147, 51, 234, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}></div>

        {/* Sophisticated color accents */}
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-violet-500/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] bg-blue-500/5 blur-[100px] rounded-full"></div>
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-indigo-500/5 blur-[80px] rounded-full"></div>
      </div>

      <div className="relative z-10 min-h-screen flex">
        {/* Left side - Feature showcase */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 xl:p-16">
          {/* Logo and header */}
          <div>
            <div className="inline-flex items-center gap-3 mb-20">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-xl shadow-violet-500/30 backdrop-blur-sm">
                <span className="text-white font-bold text-2xl" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>T</span>
              </div>
              <h1 className="text-4xl font-bold text-white" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.02em' }}>
                Tracebase
              </h1>
            </div>

            {/* Hero section */}
            <div className="space-y-10 mb-16">
              <div className="space-y-6">
                <div className="inline-block">
                  <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm">
                    <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse"></div>
                    <span className="text-violet-300 text-sm font-medium tracking-tight uppercase" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                      Blockchain-Verified Consent
                    </span>
                  </div>
                </div>

                <h2 className="text-5xl xl:text-6xl font-bold text-white leading-[1.1]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.04em' }}>
                  The Future of
                  <br />
                  <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent">
                    AI Compliance
                  </span>
                </h2>

                <p className="text-xl text-white/70 leading-relaxed tracking-tight max-w-xl" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                  Build trust with your users. Collect, verify, and prove consent with immutable blockchain anchoring on Midnight.
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-8 pt-8 border-t border-white/[0.08]">
                <div>
                  <div className="text-3xl font-bold text-white mb-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.02em' }}>
                    {"<200ms"}
                  </div>
                  <div className="text-sm text-white/50 tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                    API Response
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white mb-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.02em' }}>
                    {"<50KB"}
                  </div>
                  <div className="text-sm text-white/50 tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                    SDK Bundle
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white mb-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.02em' }}>
                    100%
                  </div>
                  <div className="text-sm text-white/50 tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                    CCPA Ready
                  </div>
                </div>
              </div>
            </div>

            {/* Feature list */}
            <div className="space-y-6">
              {[
                {
                  icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  ),
                  title: 'Immutable Blockchain Proof',
                  description: 'Every consent anchored to Midnight with cryptographic verification'
                },
                {
                  icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  ),
                  title: 'Drop-in JavaScript SDK',
                  description: 'Integrate consent collection in under 10 minutes'
                },
                {
                  icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  ),
                  title: 'Real-Time Dashboard',
                  description: 'Monitor consent rates and compliance in one place'
                }
              ].map((feature, idx) => (
                <div key={idx} className="flex gap-4 items-start group">
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 group-hover:border-violet-500/40 group-hover:shadow-lg group-hover:shadow-violet-500/20 transition-all duration-300">
                    {feature.icon}
                  </div>
                  <div className="flex-1 pt-1">
                    <h3 className="text-white font-semibold mb-1.5 text-base tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                      {feature.title}
                    </h3>
                    <p className="text-white/60 text-sm leading-relaxed tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trust badges */}
          <div className="space-y-4 pt-8 border-t border-white/[0.08]">
            <div className="flex items-center gap-4 text-white/50 text-sm" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
              <div className="flex items-center gap-2 tracking-tight">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50"></div>
                <span>All systems operational</span>
              </div>
            </div>
            <div className="flex items-center gap-8 text-white/40 text-xs" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
              <span className="flex items-center gap-2 tracking-tight">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                256-bit AES
              </span>
              <span className="flex items-center gap-2 tracking-tight">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                SOC 2 Type II
              </span>
              <span className="flex items-center gap-2 tracking-tight">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                </svg>
                Midnight
              </span>
            </div>
          </div>
        </div>

        {/* Right side - Login form */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">
            {/* Mobile logo (hidden on desktop) */}
            <div className="lg:hidden text-center mb-12">
              <div className="inline-flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                  <span className="text-white font-bold text-2xl" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>T</span>
                </div>
                <h1 className="text-3xl font-bold text-white" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.02em' }}>
                  Tracebase
                </h1>
              </div>
              <p className="text-white/60 text-base tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                Blockchain-verified consent management
              </p>
            </div>

            {/* Login card */}
            <div className="group relative overflow-hidden bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] rounded-3xl p-10 backdrop-blur-xl shadow-2xl transition-all duration-500 hover:border-violet-500/40 hover:shadow-violet-500/10">
              {/* Animated shimmer effect */}
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>

              <div className="relative z-10">
                <div className="mb-10">
                  <h2 className="text-3xl font-bold text-white mb-3" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.03em' }}>
                    Welcome back
                  </h2>
                  <p className="text-white/60 text-base tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                    Sign in to access your dashboard
                  </p>
                </div>

                {/* Demo credentials notice */}
                <div className="mb-8 p-5 rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border border-violet-500/20">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center mt-0.5">
                      <svg className="w-5 h-5 text-violet-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-violet-300 text-base font-semibold mb-3 tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                        Demo Account Credentials
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-violet-400"></div>
                          <span className="text-white/70 text-sm tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                            demo@tracebase.io
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-violet-400"></div>
                          <span className="text-white/70 text-sm tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                            demo123
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {errorMessage && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-5 py-4 rounded-xl text-sm tracking-tight animate-fade-in" role="alert" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span>{errorMessage}</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-white/80 mb-3 uppercase tracking-wider" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (validationErrors.email) {
                          const newErrors = { ...validationErrors };
                          delete newErrors.email;
                          setValidationErrors(newErrors);
                        }
                      }}
                      className={`w-full px-5 py-4 bg-white/[0.02] border ${
                        validationErrors.email ? 'border-red-500' : 'border-white/[0.08]'
                      } rounded-xl text-white text-base placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all tracking-tight hover:bg-white/[0.04]`}
                      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}
                      placeholder="you@company.com"
                    />
                    {validationErrors.email && (
                      <p className="mt-2 text-sm text-red-400 tracking-tight flex items-center gap-2" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {validationErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-semibold text-white/80 mb-3 uppercase tracking-wider" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                      Password
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (validationErrors.password) {
                          const newErrors = { ...validationErrors };
                          delete newErrors.password;
                          setValidationErrors(newErrors);
                        }
                      }}
                      className={`w-full px-5 py-4 bg-white/[0.02] border ${
                        validationErrors.password ? 'border-red-500' : 'border-white/[0.08]'
                      } rounded-xl text-white text-base placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all tracking-tight hover:bg-white/[0.04]`}
                      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}
                      placeholder="••••••••"
                    />
                    {validationErrors.password && (
                      <p className="mt-2 text-sm text-red-400 tracking-tight flex items-center gap-2" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {validationErrors.password}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-sm" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                    <label className="flex items-center text-white/60 cursor-pointer tracking-tight hover:text-white/80 transition-colors">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-white/20 bg-white/[0.02] text-violet-500 focus:ring-violet-500 focus:ring-offset-0"
                      />
                      <span className="ml-2.5">Remember me</span>
                    </label>
                    <a href="#" className="text-violet-400 hover:text-violet-300 transition-colors tracking-tight font-medium">
                      Forgot password?
                    </a>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="group relative overflow-hidden w-full py-4 px-6 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold tracking-tight text-base border border-violet-500/30 hover:shadow-xl hover:shadow-violet-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}
                  >
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                    <div className="relative flex items-center justify-center gap-2">
                      {isLoading ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <>
                          <span>Sign in to Dashboard</span>
                          <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </>
                      )}
                    </div>
                  </button>
                </form>

                <div className="mt-10 pt-8 border-t border-white/[0.08]">
                  <p className="text-center text-white/60 text-sm tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                    Need access?{' '}
                    <a href="mailto:contact@tracebase.io" className="text-violet-400 hover:text-violet-300 font-semibold transition-colors">
                      Contact sales
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* Security note */}
            <div className="mt-8 text-center">
              <p className="text-white/40 text-xs flex items-center justify-center gap-2 tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                Secure authentication powered by Supabase
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
