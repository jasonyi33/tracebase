import { Navigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

const RootRedirect = () => {
  const { isAuthenticated, _hasHydrated } = useAuthStore();

  // Wait for hydration to complete before redirecting
  if (!_hasHydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dark-500">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-t-violet-500 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-300">loading...</p>
        </div>
      </div>
    );
  }

  // After hydration, redirect based on auth status
  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
};

export default RootRedirect;
