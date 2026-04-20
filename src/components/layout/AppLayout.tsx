import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, Users, BookOpen, UserPlus, Settings, LogOut, Menu, BookType, Trophy, FileBadge, Coins, Star } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth } from '@/src/features/auth/useAuth';

export function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, userData, logOut } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'My Org', href: '/b2b', icon: Users, orgAdminOnly: true },
    { name: 'Leads', href: '/leads', icon: UserPlus, adminOnly: true },
    { name: 'Cohorts', href: '/cohorts', icon: BookOpen, adminOnly: true },
    { name: 'Students', href: '/students', icon: Users, adminOnly: true },
    { name: 'Library', href: '/library', icon: BookType },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'Certificates', href: '/certificates', icon: FileBadge },
    { name: 'Settings', href: '/settings', icon: Settings, adminOnly: true },
  ];

  // For MVP: assume bootstrapped admin email is yours.
  const isAdmin = userData?.role === 'admin' || user?.email === 'dtrustarscientist@gmail.com';
  const isOrgAdmin = userData?.role === 'org_admin';
  
  const filteredNav = navigation.filter(item => {
    if (item.adminOnly) return isAdmin;
    if (item.orgAdminOnly) return isOrgAdmin;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-900/80 md:hidden" 
          onClick={() => setIsSidebarOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out md:relative md:translate-x-0 flex flex-col",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center h-16 px-6 border-b border-gray-200 bg-white shadow-sm z-10 shrink-0">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3 shadow-inner transform -rotate-6">
            <span className="text-white text-lg font-black rotate-6">T</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">Trustar OS</h1>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {filteredNav.map((item) => {
            const isActive = location.pathname === item.href || (location.pathname.startsWith(item.href) && item.href !== '/');
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive 
                    ? "bg-blue-50 text-blue-700" 
                    : "text-gray-700 hover:bg-gray-100"
                )}
                onClick={() => setIsSidebarOpen(false)}
              >
                <item.icon className={cn("flex-shrink-0 w-5 h-5 mr-3", isActive ? "text-blue-600" : "text-gray-400")} />
                {item.name}
              </Link>
            )
          })}
        </div>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center mb-4">
            <div className="w-8 h-8 rounded-full shadow-inner bg-gradient-to-tr from-blue-100 to-blue-200 flex items-center justify-center text-blue-600 font-bold border border-blue-300">
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium text-gray-900 truncate">{userData?.name || user?.displayName || 'Admin User'}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={() => logOut()}
            className="flex w-full items-center justify-center px-3 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50 transition"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-gray-50 h-screen overflow-hidden">
        {/* Top Header */}
        <header className="flex-shrink-0 flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8 border-b border-gray-200 bg-white">
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 mr-2 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 rounded-md"
            >
              <span className="sr-only">Open sidebar</span>
              <Menu className="w-6 h-6" />
            </button>
            <div className="text-lg font-bold text-gray-900 tracking-tight">Trustar OS</div>
          </div>

          <div className="hidden md:flex flex-1" />

          {/* Gamification Counters */}
          <div className="flex items-center space-x-3 bg-gray-50 p-1.5 rounded-lg border border-gray-200">
            <div className="flex items-center px-3 py-1.5 bg-white rounded shadow-sm border border-orange-100 cursor-default" title="Your Trustar Coins">
              <Coins className="w-4 h-4 text-orange-500 mr-2" />
              <span className="font-bold text-orange-700 tracking-tight">{userData?.coinBalance || 0}</span>
            </div>
            <div className="flex items-center px-3 py-1.5 bg-white rounded shadow-sm border border-purple-100 cursor-default" title="Your Points">
              <Star className="w-4 h-4 text-purple-500 mr-2" />
              <span className="font-bold text-purple-700 tracking-tight">{userData?.points || 0}</span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
