import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';

// Define navigation items with modern icons
const navigation = [
  { 
    name: 'Dashboard', 
    href: '/dashboard', 
    icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm0 8a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zm12 0a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z' 
  },
  { 
    name: 'API Keys', 
    href: '/dashboard/api-keys', 
    icon: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z' 
  },
  { 
    name: 'Policies', 
    href: '/dashboard/policies', 
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' 
  },
  { 
    name: 'Consents', 
    href: '/dashboard/consents', 
    icon: 'M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4' 
  },
  { 
    name: 'Analytics', 
    href: '/dashboard/analytics', 
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' 
  },
];

const Sidebar = () => {
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(true); // Locked by default (always visible)
  const [isHovered, setIsHovered] = useState(false);
  
  // Determine if sidebar should be visible at full width
  const isExpanded = isLocked || isHovered;
  
  return (
    <div 
      className="hidden md:flex md:flex-shrink-0 relative z-10"
      onMouseEnter={() => !isLocked && setIsHovered(true)}
      onMouseLeave={() => !isLocked && setIsHovered(false)}
    >
      <div className={`flex flex-col transition-all duration-300 ease-in-out ${
        isExpanded ? 'w-64' : 'w-16'
      }`}>
        <div className="flex flex-col h-full glass bg-dark-300/20 border-r border-white/[0.05]">
          {/* Logo area with toggle button */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-dark-100/10">
            {isExpanded && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">TB</span>
                </div>
                <span className="text-white font-bold text-lg tracking-tight">TraceBase</span>
              </div>
            )}
            <button
              onClick={() => setIsLocked(!isLocked)}
              className={`p-2 rounded-lg hover:bg-white/[0.05] transition-all duration-200 ${
                isExpanded ? '' : 'mx-auto'
              }`}
              title={isLocked ? 'Collapse sidebar' : 'Lock sidebar open'}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5 text-gray-400 hover:text-white transition-colors"
              >
                {isLocked ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12"
                  />
                )}
              </svg>
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto overflow-x-hidden">
            <nav className="mt-5 flex-1 px-2 space-y-2">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href || 
                                 (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onMouseEnter={() => setHoveredItem(item.name)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className={`
                      relative group flex items-center px-3 py-3 text-sm font-medium rounded-xl
                      transition-all duration-300 ease-in-out
                      ${isActive
                        ? 'bg-gradient-to-r from-pink-600/20 to-purple-600/20 text-white shadow-lg shadow-pink-600/10 border border-pink-500/30'
                        : 'text-gray-300 hover:bg-pink-500/10 hover:text-white hover:border hover:border-pink-500/20'
                      }
                    `}
                    title={!isExpanded ? item.name : undefined}
                  >
                    {/* Active indicator */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-pink-500 rounded-r-md" />
                    )}
                    
                    {/* Hover glow effect */}
                    {(isActive || hoveredItem === item.name) && (
                      <span className="absolute inset-0 rounded-xl bg-pink-600/10 animate-glow -z-10"></span>
                    )}
                    
                    <svg
                      className={`${isExpanded ? 'mr-3' : 'mx-auto'} flex-shrink-0 h-5 w-5 transition-all duration-200 ${
                        isActive 
                          ? 'text-pink-400' 
                          : 'text-gray-400 group-hover:text-pink-400'
                      }`}
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d={item.icon}
                      />
                    </svg>
                    {isExpanded && (
                      <span className="font-medium tracking-wide whitespace-nowrap">{item.name}</span>
                    )}
                  </Link>
                );
              })}
            </nav>
            
            {/* Bottom section */}
            {isExpanded && (
              <div className="px-4 py-6">
                <div className="px-3 py-4 rounded-xl bg-dark-200/50 border border-pink-600/20">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        strokeWidth={1.5} 
                        stroke="currentColor" 
                        className="w-8 h-8 text-pink-400"
                      >
                        <path 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-xs font-medium text-gray-300">Verified with</p>
                      <p className="text-sm font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">Midnight Blockchain</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;