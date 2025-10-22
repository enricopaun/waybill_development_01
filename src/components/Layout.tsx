import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, LogOut, Menu, PlusSquare, User, ChevronDown, ChevronRight,
  Settings, Users, FileText, Building2, Briefcase, ClipboardList, Landmark
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabase';

const Layout = () => {
  const { user, userRole, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [isOnrcExpanded, setIsOnrcExpanded] = useState(false);
  
  // Set sidebar expanded by default on desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) { // lg breakpoint
        setIsSidebarCollapsed(false);
      }
    };
    
    // Set initial state
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Close sidebar when route changes (for mobile)
  useEffect(() => {
    setIsSidebarOpen(false);
    setProfileDropdownOpen(false);
  }, [location.pathname]);
  

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };


  // Get user's first name for display
  const getUserFirstName = () => {
    if (!user?.user_metadata?.full_name) return 'User';
    return user.user_metadata.full_name.split(' ')[0];
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  // Check if any ONRC service is active
  const isOnrcActive = () => {
    return isActive('/infiinteaza') || isActive('/cereri');
  };

  // Auto-expand ONRC section if user is on those pages
  useEffect(() => {
    if (isOnrcActive()) {
      setIsOnrcExpanded(true);
    }
  }, [location.pathname]);

  // Add a useEffect to handle address bar visibility changes
  useEffect(() => {
    const handleResize = () => {
      // Force a small repaint to ensure the container adapts to address bar changes
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    };
    
    // Initial calculation
    handleResize();
    
    // Add listeners for both resize and scroll events (address bar can appear/disappear on scroll)
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#171717] flex">
      {/* Sidebar - Fixed but collapsible on mobile */}
      <aside 
        className={`flex flex-col fixed top-0 left-0 bottom-0 bg-[#171717] z-30 transition-all duration-300 ${
          isSidebarCollapsed ? 'w-0 opacity-0' : 'w-16 opacity-100'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center justify-center">
            <Link to="/" className="flex items-center justify-center">
              <img src="/logo.svg" alt="Logo" className="h-8 w-8" />
            </Link>
          </div>
          
          {/* Navigation Icons */}
          <nav className="flex-1 py-6 flex flex-col items-center overflow-y-auto">
            <div className="w-full space-y-6">
              <Link
                to="/dashboard"
                className={`group relative flex items-center justify-center h-10 w-full ${
                  isActive('/dashboard')
                    ? 'text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Home className="h-5 w-5" />
                <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                  transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                  Acasă
                </span>
                {isActive('/dashboard') && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
                )}
              </Link>

              {/* ONRC Services - Expandable Section */}
              <div className="w-full">
                <button
                  onClick={() => setIsOnrcExpanded(!isOnrcExpanded)}
                  className={`group relative flex items-center justify-center h-10 w-full transition-colors ${
                    isOnrcActive()
                      ? 'text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Landmark className="h-5 w-5" />
                  <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                    transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                    Servicii ONRC
                  </span>
                  {isOnrcActive() && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
                  )}
                  <ChevronRight className={`h-3 w-3 absolute -right-1 top-1/2 -translate-y-1/2 transition-transform duration-300 ease-in-out ${
                    isOnrcExpanded ? 'rotate-90' : ''
                  }`} />
                </button>

                {/* Subcategories */}
                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isOnrcExpanded ? 'max-h-48 opacity-100 mt-2' : 'max-h-0 opacity-0'
                }`}>
                  <div className="space-y-2 pl-2 relative before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-gray-700">
                    <Link
                      to="/infiinteaza"
                      className={`group relative flex items-center justify-center h-11 w-full rounded-lg transition-all ${
                        isActive('/infiinteaza')
                          ? 'text-white bg-gray-800/50'
                          : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                      }`}
                    >
                      <PlusSquare className="h-4 w-4" />
                      <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                        transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                        Înființează Firmă
                      </span>
                      {isActive('/infiinteaza') && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r"></div>
                      )}
                    </Link>

                    <Link
                      to="/cereri"
                      className={`group relative flex items-center justify-center h-11 w-full rounded-lg transition-all ${
                        isActive('/cereri')
                          ? 'text-white bg-gray-800/50'
                          : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                      }`}
                    >
                      <ClipboardList className="h-4 w-4" />
                      <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                        transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                        Cererile Mele
                      </span>
                      {isActive('/cereri') && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r"></div>
                      )}
                    </Link>
                  </div>
                </div>
              </div>

              <Link
                to="/firme"
                className={`group relative flex items-center justify-center h-10 w-full ${
                  isActive('/firme')
                    ? 'text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Building2 className="h-5 w-5" />
                <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                  transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                  Firmele Mele
                </span>
                {isActive('/firme') && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
                )}
              </Link>

              <Link
                to="/contabil"
                className={`group relative flex items-center justify-center h-10 w-full ${
                  isActive('/contabil')
                    ? 'text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Briefcase className="h-5 w-5" />
                <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                  transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                  Contabilul Meu
                </span>
                {isActive('/contabil') && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
                )}
              </Link>

              <Link
                to="/documente"
                className={`group relative flex items-center justify-center h-10 w-full ${
                  isActive('/documente')
                    ? 'text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <FileText className="h-5 w-5" />
                <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                  transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                  Documente
                </span>
                {isActive('/documente') && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
                )}
              </Link>

              <Link
                to="/profil"
                className={`group relative flex items-center justify-center h-10 w-full ${
                  isActive('/profil')
                    ? 'text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <User className="h-5 w-5" />
                <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                  transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                  Profil
                </span>
                {isActive('/profil') && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
                )}
              </Link>
            </div>

            {(userRole === 'admin' || userRole === 'staff') && (
              <div className="w-full mt-6 pt-6 space-y-6 border-t border-gray-800">
                <Link
                  to="/admin/documente-clienti"
                  className={`group relative flex items-center justify-center h-10 w-full ${
                    isActive('/admin/documente-clienti')
                      ? 'text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <FileText className="h-5 w-5" />
                  <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                    transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                    Documente Clienți
                  </span>
                  {isActive('/admin/documente-clienti') && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
                  )}
                </Link>

                {userRole === 'admin' && (
                  <>
                    <Link
                      to="/admin/users"
                      className={`group relative flex items-center justify-center h-10 w-full ${
                        isActive('/admin/users')
                          ? 'text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Users className="h-5 w-5" />
                      <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                        transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                        Utilizatori
                      </span>
                      {isActive('/admin/users') && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
                      )}
                    </Link>

                    <Link
                      to="/admin/settings"
                      className={`group relative flex items-center justify-center h-10 w-full ${
                        isActive('/admin/settings')
                          ? 'text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Settings className="h-5 w-5" />
                      <span className="absolute left-full ml-2 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-900 text-xs font-medium
                        transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-40">
                        Setări
                      </span>
                      {isActive('/admin/settings') && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-white"></div>
                      )}
                    </Link>
                  </>
                )}
              </div>
            )}
          </nav>
          
          {/* Bottom buttons */}
          <div className="py-6 flex flex-col items-center gap-4">
            {/* Toggle button - moved to bottom */}
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="lg:hidden text-gray-400 hover:text-white p-2 rounded-full"
              aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isSidebarCollapsed ? (
                <ChevronDown className="h-5 w-5 rotate-90" />
              ) : (
                <ChevronDown className="h-5 w-5 -rotate-90" />
              )}
            </button>
            
            {/* Sign out button */}
            <button 
              onClick={handleSignOut}
              className="text-gray-400 hover:text-white p-2 rounded-full"
              title="Sign Out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Floating button to expand sidebar - only visible when collapsed */}
      {isSidebarCollapsed && (
        <button 
          onClick={() => setIsSidebarCollapsed(false)}
          className="lg:hidden fixed bottom-6 left-6 z-50 bg-[#171717] text-gray-300 p-3 rounded-full shadow-lg hover:text-white border border-gray-800 transition-all"
          aria-label="Expand sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
      )}

      {/* Main Content Area - Using dynamic height approach */}
      <div
        className={`flex-1 flex flex-col max-w-full transition-all duration-300 layout-container ${
          isSidebarCollapsed ? 'pl-2' : 'pl-16'
        } p-2 pb-2`}
        style={{ height: 'calc(var(--vh, 1vh) * 100)' }}
      >
        <main className="flex-1 bg-black rounded-[24px] overflow-hidden shadow-xl flex flex-col border border-gray-800">
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-8 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
            <div className="w-full max-w-full">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;