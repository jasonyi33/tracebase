import { useEffect, useState } from 'react';
// Commented out unused imports for development
// import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
// import { useAuthStore } from '../../store/authStore';

// interface ProtectedRouteProps {
//   redirectPath?: string;
// }

// For development, we're bypassing authentication, so we don't need props
const ProtectedRoute = () => {
  // Commented out unused variables for development
  // const { isAuthenticated, checkAuth, isLoading } = useAuthStore();
  const [, setIsChecking] = useState(true);
  // const location = useLocation();

  useEffect(() => {
    // For development, skip authentication check
    setIsChecking(false);
    
    // Original auth check code:
    // const verifyAuth = async () => {
    //   await checkAuth();
    //   setIsChecking(false);
    // };
    // verifyAuth();
  }, []);

  // Skip loading state for development
  // Original loading state code:
  // if (isLoading || isChecking) {
  //   return (
  //     <div className="flex items-center justify-center min-h-screen">
  //       <div className="text-center">
  //         <div className="w-12 h-12 border-4 border-t-primary rounded-full animate-spin mx-auto"></div>
  //         <p className="mt-4 text-gray-700">Loading...</p>
  //       </div>
  //     </div>
  //   );
  // }

  // TEMPORARY MODIFICATION: Always render child routes to view UI without login
  // Original code:
  // if (!isAuthenticated) {
  //   return <Navigate to={redirectPath} state={{ from: location }} replace />;
  // }

  // Always allow access for demonstration purposes
  return <Outlet />;
};

export default ProtectedRoute;