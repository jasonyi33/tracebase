import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import useAuthStore from '../store/authStore';

const Dashboard = () => {
  const { checkAuth } = useAuthStore();
  
  // Check auth on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);
  
  return (
    <div className="h-screen flex overflow-hidden bg-[#0a0a0f] relative">
      {/* Sophisticated gradient mesh background */}
      <div className="absolute inset-0 z-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0f] via-[#0f0f1a] to-[#0a0a0f]"></div>
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: `linear-gradient(rgba(147, 51, 234, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(147, 51, 234, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}></div>
        
        {/* Sophisticated color accents - NOT circles */}
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-purple-500/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] bg-blue-500/5 blur-[100px] rounded-full"></div>
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-indigo-500/5 blur-[80px] rounded-full"></div>
      </div>
      
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main content */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden relative z-10">
        <Header />
        
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="animate-fade-in">
            <div className="w-full px-3 sm:px-4 lg:px-6">
              {/* Content goes here */}
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;