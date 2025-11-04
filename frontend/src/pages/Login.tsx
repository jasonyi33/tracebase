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
    <div className="min-h-screen bg-dark-500 relative overflow-hidden flex items-center justify-center">
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-hero-pattern opacity-5 z-0"></div>
      <div className="absolute inset-0 bg-gradient-radial from-dark-400 to-dark-600 opacity-90 z-0"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-violet-600 opacity-10 blur-3xl animate-pulse-slow z-0"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-600 opacity-10 blur-3xl animate-pulse-slow z-0" style={{ animationDelay: '2s' }}></div>

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Logo and header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/50">
              <span className="text-white font-bold text-2xl" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif' }}>T</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.02em' }}>
              Tracebase
            </h1>
          </div>
          <p className="text-white/60 text-lg tracking-tight">
            Blockchain-verified consent management
          </p>
        </div>

        {/* Login card */}
        <div className="glass bg-dark-300/30 border border-white/[0.08] rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-2 tracking-tight" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.02em' }}>
            Sign in
          </h2>
          <p className="text-white/60 text-sm mb-6">Enter your credentials to access your dashboard</p>

          {/* Demo credentials notice */}
          <div className="mb-6 p-4 rounded-xl bg-violet-500/10 border border-violet-500/20">
            <p className="text-violet-300 text-sm font-medium mb-1">Demo Credentials</p>
            <p className="text-white/60 text-xs">Email: demo@tracebase.io</p>
            <p className="text-white/60 text-xs">Password: See DEMO_CREDENTIALS.md</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMessage && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 rounded-xl text-sm" role="alert">
                {errorMessage}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white/80 mb-2">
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
                className={`w-full px-4 py-3 bg-dark-400/50 border ${
                  validationErrors.email ? 'border-red-500' : 'border-white/[0.08]'
                } rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all`}
                placeholder="you@company.com"
              />
              {validationErrors.email && (
                <p className="mt-1 text-sm text-red-400">{validationErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white/80 mb-2">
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
                className={`w-full px-4 py-3 bg-dark-400/50 border ${
                  validationErrors.password ? 'border-red-500' : 'border-white/[0.08]'
                } rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all`}
                placeholder="••••••••"
              />
              {validationErrors.password && (
                <p className="mt-1 text-sm text-red-400">{validationErrors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-white/60 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-white/20 bg-dark-400/50 text-violet-500 focus:ring-violet-500 focus:ring-offset-0"
                />
                <span className="ml-2">Remember me</span>
              </label>
              <a href="#" className="text-violet-400 hover:text-violet-300 transition-colors">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white font-medium transition-all duration-300 shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </span>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/[0.08]">
            <p className="text-center text-white/60 text-sm">
              Don't have an account?{' '}
              <a href="mailto:contact@tracebase.io" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
                Contact us
              </a>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white/40 text-xs mt-6">
          © 2025 Tracebase. Blockchain-verified compliance for AI companies.
        </p>
      </div>
    </div>
  );
};

export default Login;