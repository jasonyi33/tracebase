import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'

// Define navigation items with modern icons
const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm0 8a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zm12 0a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
  },
  {
    name: 'API Keys',
    href: '/dashboard/api-keys',
    icon: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z',
  },
  {
    name: 'Policies',
    href: '/dashboard/policies',
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  },
  {
    name: 'Consents',
    href: '/dashboard/consents',
    icon: 'M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4',
  },
  {
    name: 'Analytics',
    href: '/dashboard/analytics',
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  },
  {
    name: 'Pipeline',
    href: '/dashboard/pipeline-demo',
    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
  },
]

// Settings navigation items
const settingsNavigation = [
  {
    name: 'Company',
    href: '/dashboard/settings/company',
    icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
  },
  {
    name: 'Account',
    href: '/dashboard/settings/account',
    icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  },
]

const Sidebar = () => {
  const location = useLocation()
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const [isLocked, setIsLocked] = useState(true) // Locked by default (always visible)
  const [isHovered, setIsHovered] = useState(false)

  // Determine if sidebar should be visible at full width
  const isExpanded = isLocked || isHovered

  return (
    <div
      className="hidden md:flex md:flex-shrink-0 relative z-10"
      onMouseEnter={() => !isLocked && setIsHovered(true)}
      onMouseLeave={() => !isLocked && setIsHovered(false)}
    >
      <div
        className={`flex flex-col transition-all duration-300 ease-in-out ${
          isExpanded ? 'w-48' : 'w-16'
        }`}
      >
        <div className="flex flex-col h-full glass bg-dark-300/20 border-r border-white/[0.05]">
          {/* Logo area with toggle button */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-dark-100/10">
            {isExpanded && (
              <Link
                to="/"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <img
                  src="/logo.png"
                  alt="Tracebase"
                  className="w-8 h-8 object-contain rounded-md"
                />
                <span
                  className="text-white font-bold text-lg tracking-tight"
                  style={{
                    fontFamily:
                      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Tracebase
                </span>
              </Link>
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
              {navigation.map(item => {
                const isActive =
                  location.pathname === item.href ||
                  (item.href !== '/dashboard' &&
                    location.pathname.startsWith(item.href))

                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onMouseEnter={() => setHoveredItem(item.name)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className={`
                      relative group flex items-center px-3 py-3 text-base font-medium rounded-xl uppercase
                      transition-all duration-300 ease-in-out border tracking-tight
                      ${
                        isActive
                          ? 'bg-gradient-to-r from-violet-600/20 to-blue-600/20 text-white/70 shadow-lg shadow-violet-600/10 border-white/10'
                          : 'text-white/60 hover:bg-gradient-to-r hover:from-violet-600/15 hover:to-blue-600/15 hover:text-white/70 border-transparent hover:border-white/10'
                      }
                    `}
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    }}
                    title={!isExpanded ? item.name : undefined}
                  >
                    {/* Active indicator */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-violet-400 to-blue-500 rounded-r-md" />
                    )}

                    {/* Hover glow effect */}
                    {(isActive || hoveredItem === item.name) && (
                      <span className="absolute inset-0 rounded-xl bg-violet-600/10 animate-glow -z-10"></span>
                    )}

                    <svg
                      className={`${isExpanded ? 'mr-3' : 'mx-auto'} flex-shrink-0 h-5 w-5 transition-all duration-200 ${
                        isActive
                          ? 'text-violet-400'
                          : 'text-gray-400 group-hover:text-violet-400'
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
                      <span className="font-medium tracking-tight whitespace-nowrap">
                        {item.name}
                      </span>
                    )}
                  </Link>
                )
              })}

              {/* Settings Section Divider */}
              {isExpanded && (
                <div className="pt-4 pb-2">
                  <div className="px-3 text-xs font-semibold text-white/40 uppercase tracking-wider">
                    Settings
                  </div>
                </div>
              )}

              {/* Settings Navigation */}
              {settingsNavigation.map(item => {
                const isActive = location.pathname === item.href

                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onMouseEnter={() => setHoveredItem(item.name)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className={`
                      relative group flex items-center px-3 py-3 text-base font-medium rounded-xl uppercase
                      transition-all duration-300 ease-in-out border tracking-tight
                      ${
                        isActive
                          ? 'bg-gradient-to-r from-violet-600/20 to-blue-600/20 text-white/70 shadow-lg shadow-violet-600/10 border-white/10'
                          : 'text-white/60 hover:bg-gradient-to-r hover:from-violet-600/15 hover:to-blue-600/15 hover:text-white/70 border-transparent hover:border-white/10'
                      }
                    `}
                    style={{
                      fontFamily:
                        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
                    }}
                    title={!isExpanded ? item.name : undefined}
                  >
                    {/* Active indicator */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-violet-400 to-blue-500 rounded-r-md" />
                    )}

                    {/* Hover glow effect */}
                    {(isActive || hoveredItem === item.name) && (
                      <span className="absolute inset-0 rounded-xl bg-violet-600/10 animate-glow -z-10"></span>
                    )}

                    <svg
                      className={`${isExpanded ? 'mr-3' : 'mx-auto'} flex-shrink-0 h-5 w-5 transition-all duration-200 ${
                        isActive
                          ? 'text-violet-400'
                          : 'text-gray-400 group-hover:text-violet-400'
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
                      <span className="font-medium tracking-tight whitespace-nowrap">
                        {item.name}
                      </span>
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
