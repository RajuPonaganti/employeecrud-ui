import React, { useState } from 'react';

const icons = {
  grid: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7" rx="1" strokeWidth="2"/>
      <rect x="14" y="3" width="7" height="7" rx="1" strokeWidth="2"/>
      <rect x="3" y="14" width="7" height="7" rx="1" strokeWidth="2"/>
      <rect x="14" y="14" width="7" height="7" rx="1" strokeWidth="2"/>
    </svg>
  ),
  users: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4" strokeWidth="2"/>
      <path strokeWidth="2" strokeLinecap="round" d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  building: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M3 7l9-4 9 4M4 7v14M20 7v14M9 21V9h6v12"/>
    </svg>
  ),
  badge: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round" d="M12 2l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z"/>
      <rect x="4" y="14" width="16" height="8" rx="2" strokeWidth="2"/>
    </svg>
  ),
  shield: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
    </svg>
  ),
  'bar-chart': (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M18 20V10M12 20V4M6 20v-6"/>
    </svg>
  ),
  clipboard: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round"
        d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/>
    </svg>
  ),
  help: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" strokeWidth="2"/>
      <path strokeWidth="2" strokeLinecap="round" d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>
    </svg>
  ),
  logout: (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
    </svg>
  ),
  chevronDown: (
    <svg className="w-4 h-4 flex-shrink-0 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
    </svg>
  ),
};

const topNavItems = [
  { label: 'Dashboard', icon: 'grid'      },
  { label: 'Employees', icon: 'users'     },
];

const mastersItems = [
  { label: 'Departments',  icon: 'building'  },
  { label: 'Designations', icon: 'badge'     },
  { label: 'Roles',        icon: 'shield'    },
  { label: 'Features',     icon: 'clipboard' },
];

const bottomNavItems = [
  { label: 'Reports', icon: 'bar-chart' },
];

export default function Sidebar({ activeNav, setActiveNav, isOpen, setIsOpen, collapsed, setCollapsed, onLogout }) {
  const mastersActive = mastersItems.some(i => i.label === activeNav);
  const [mastersOpen, setMastersOpen] = useState(mastersActive);

  // Auto-expand Masters when a child is active and sidebar expands
  const handleNavClick = (label) => {
    setActiveNav(label);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setIsOpen(false)} />
      )}

      <aside className={`
          fixed top-0 left-0 h-full bg-[#1e2a3a] text-white flex flex-col z-30
          transition-all duration-300 ease-in-out
          ${collapsed ? 'w-16' : 'w-56'}
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:relative lg:z-auto
        `}>

        {/* Logo */}
        <div className={`flex items-center border-b border-white/10 h-14 flex-shrink-0 ${collapsed ? 'justify-center px-0' : 'gap-3 px-5'}`}>
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
            </svg>
          </div>
          {!collapsed && (
            <span className="font-bold text-lg tracking-wide overflow-hidden whitespace-nowrap">Company</span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 overflow-y-auto overflow-x-hidden">
          <ul className="space-y-1">

            {/* Top items: Dashboard, Employees */}
            {topNavItems.map(item => (
              <li key={item.label}>
                <button
                  onClick={() => handleNavClick(item.label)}
                  title={collapsed ? item.label : ''}
                  className={`
                    w-full flex items-center rounded-lg text-sm font-medium transition-all
                    ${collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'}
                    ${activeNav === item.label
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'}
                  `}
                >
                  {icons[item.icon]}
                  {!collapsed && <span className="overflow-hidden whitespace-nowrap">{item.label}</span>}
                </button>
              </li>
            ))}

            {/* Masters group */}
            <li>
              {/* Masters header button */}
              <button
                onClick={() => !collapsed && setMastersOpen(o => !o)}
                title={collapsed ? 'Masters' : ''}
                className={`
                  w-full flex items-center rounded-lg text-sm font-medium transition-all
                  ${collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'}
                  ${mastersActive
                    ? 'text-blue-400'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'}
                `}
              >
                {/* Masters icon — a folder/layers icon */}
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>
                </svg>
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left overflow-hidden whitespace-nowrap">Masters</span>
                    <span className={`transition-transform duration-200 ${mastersOpen ? 'rotate-180' : ''}`}>
                      {icons.chevronDown}
                    </span>
                  </>
                )}
              </button>

              {/* Masters children */}
              {!collapsed && mastersOpen && (
                <ul className="mt-1 space-y-1 pl-3">
                  {mastersItems.map(item => (
                    <li key={item.label}>
                      <button
                        onClick={() => handleNavClick(item.label)}
                        className={`
                          w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all
                          ${activeNav === item.label
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-300 hover:bg-white/10 hover:text-white'}
                        `}
                      >
                        {icons[item.icon]}
                        <span className="overflow-hidden whitespace-nowrap">{item.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {/* Collapsed: show Masters children as individual icon buttons */}
              {collapsed && (
                <ul className="mt-1 space-y-1">
                  {mastersItems.map(item => (
                    <li key={item.label}>
                      <button
                        onClick={() => handleNavClick(item.label)}
                        title={item.label}
                        className={`
                          w-full flex justify-center items-center px-0 py-2.5 rounded-lg text-sm font-medium transition-all
                          ${activeNav === item.label
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-300 hover:bg-white/10 hover:text-white'}
                        `}
                      >
                        {icons[item.icon]}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>

            {/* Bottom nav items: Reports */}
            {bottomNavItems.map(item => (
              <li key={item.label}>
                <button
                  onClick={() => handleNavClick(item.label)}
                  title={collapsed ? item.label : ''}
                  className={`
                    w-full flex items-center rounded-lg text-sm font-medium transition-all
                    ${collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'}
                    ${activeNav === item.label
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'}
                  `}
                >
                  {icons[item.icon]}
                  {!collapsed && <span className="overflow-hidden whitespace-nowrap">{item.label}</span>}
                </button>
              </li>
            ))}

          </ul>
        </nav>

        {/* Bottom */}
        <div className="px-2 py-4 border-t border-white/10 space-y-1">
          <button
            title={collapsed ? 'Help & Support' : ''}
            className={`w-full flex items-center rounded-lg text-sm font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-all
              ${collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'}`}
          >
            {icons.help}
            {!collapsed && <span className="overflow-hidden whitespace-nowrap">Help & Support</span>}
          </button>
          <button
            title={collapsed ? 'Logout' : ''}
            onClick={onLogout}
            className={`w-full flex items-center rounded-lg text-sm font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-all
              ${collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'}`}
          >
            {icons.logout}
            {!collapsed && <span className="overflow-hidden whitespace-nowrap">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
