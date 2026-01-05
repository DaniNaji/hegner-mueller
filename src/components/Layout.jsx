import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import {
  BookOpen,
  LayoutDashboard,
  PlusCircle,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Bell,
  Building2,
  CreditCard,
  Home,
  Briefcase,
  Users2,
  Headphones,
  Landmark,
  FolderOpen,
  FileText,
  UserPlus,
  Edit,
  Trash2,
  RefreshCw,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

// --- Statische Konfiguration (Frontend only) ---
const NAV_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, adminOnly: false },
  { name: 'Dokumente', path: '/dokumente', icon: FolderOpen, adminOnly: false },
  { name: 'Kalender', path: '/calendar', icon: Calendar, adminOnly: false },
  { name: 'Neuer Guide', path: '/guide-editor', icon: PlusCircle, adminOnly: true },
  { name: 'Mitarbeiter', path: '/users', icon: Users, adminOnly: true },
  { name: 'Einstellungen', path: '/settings', icon: Settings, adminOnly: true },
];

const DEPARTMENTS = [
  { 
    name: 'Privatkredit', 
    icon: CreditCard, 
    path: '/privatkredit',
    subItems: [
      { name: 'Schweizerbank (SIGMA)', icon: Landmark, path: '/privatkredit/sigma' }
    ]
  },
  { name: 'Immobilienfinanzierung', icon: Home, path: '/immobilien' },
  { name: 'Unternehmenskredit', icon: Briefcase, path: '/unternehmenskredit' },
  { name: 'P2P', icon: Users2, path: '/p2p' },
  { name: 'Assistenz', icon: Headphones, path: '/assistenz' },
];

const getInitials = (name) => {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export default function Layout({ children }) {
  // Holen der Daten aus dem Auth-Context
  const { user, isAdmin, logout } = useAuth();
  const { notifications, unreadCount, isOpen, openNotifications, closeNotifications, markAsRead, markAllAsRead } = useNotifications();
  
  // Hole lastReadTime für unread-Erkennung
  const lastReadTime = typeof window !== 'undefined' ? (localStorage.getItem('notifications_last_read') || new Date(0).toISOString()) : new Date(0).toISOString();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedDepts, setExpandedDepts] = useState({ privatkredit: false });
  
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleDept = (deptName) => {
    setExpandedDepts(prev => ({ 
      ...prev, 
      [deptName.toLowerCase()]: !prev[deptName.toLowerCase()] 
    }));
  };

  // Filterung basierend auf der Mock-Rolle
  const filteredNavigation = useMemo(() => {
    return NAV_ITEMS.filter(item => !item.adminOnly || isAdmin);
  }, [isAdmin]);

  const isRouteActive = (path) => location.pathname.includes(path);

  // Fallback UI wenn ausgeloggt (nur zur Sicherheit)
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600">Bitte einloggen...</p>
        </div>
      </div>
    );
  } 

  // --- Wiederverwendbare Sidebar ---
  const SidebarContent = () => (
    <div className="flex flex-col flex-grow bg-[#0F172A] overflow-y-auto h-full">
      {/* Logo Area */}
      <div className="flex items-center h-16 px-6 border-b border-slate-700 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#3B82F6] to-[#1E40AF] rounded-xl flex items-center justify-center shadow-lg">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">SOP Manager</h1>
            <p className="text-xs text-slate-400">Kreditvermittlung</p>
          </div>
        </div>
      </div>

      {/* Main Nav Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {filteredNavigation.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-[#3B82F6] text-white shadow-lg shadow-blue-500/25'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}

        {/* Department Links */}
        <div className="pt-4 mt-4 border-t border-slate-700">
          <p className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Abteilung
          </p>
          <div className="space-y-1 mt-2">
            {DEPARTMENTS.map((dept) => {
              const Icon = dept.icon;
              const hasSubItems = dept.subItems && dept.subItems.length > 0;
              const isExpanded = expandedDepts[dept.name.toLowerCase()];
              const isActive = isRouteActive(dept.path);

              return (
                <div key={dept.name}>
                  <div className="flex items-center">
                    <Link
                      to={dept.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex-1 flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive ? 'text-white bg-slate-800' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {dept.name}
                    </Link>
                    {hasSubItems && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleDept(dept.name);
                        }}
                        className="p-2 text-slate-400 hover:text-white transition-colors"
                      >
                        <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                      </button>
                    )}
                  </div>
                  {/* Submenu Items */}
                  {hasSubItems && isExpanded && (
                    <div className="ml-4 pl-4 border-l border-slate-700 space-y-1 mt-1">
                      {dept.subItems.map((sub) => {
                        const SubIcon = sub.icon;
                        const subActive = isRouteActive(sub.path);
                        return (
                          <Link
                            key={sub.name}
                            to={sub.path}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center gap-3 px-4 py-2 rounded-xl text-sm transition-all ${
                                subActive ? 'text-white font-medium' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            <SubIcon className="w-4 h-4" />
                            {sub.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* User Footer (Sidebar) */}
      <div className="p-4 border-t border-slate-700 shrink-0">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-slate-800/50">
          <Avatar className="h-10 w-10 border-2 border-slate-600">
            <AvatarFallback className="bg-gradient-to-br from-[#3B82F6] to-[#1E40AF] text-white font-semibold">
              {getInitials(user?.full_name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
            <p className="text-xs text-slate-400 truncate">
              {isAdmin ? 'Administrator' : 'Mitarbeiter'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* --- Desktop Sidebar --- */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <SidebarContent />
      </aside>

      {/* --- Mobile Sidebar Overlay --- */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-[#0F172A] shadow-xl animate-in slide-in-from-left duration-200">
            <div className="relative h-full flex flex-col">
                <button 
                    onClick={() => setSidebarOpen(false)} 
                    className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
                >
                    <X className="w-6 h-6" />
                </button>
                <SidebarContent />
            </div>
          </div>
        </div>
      )}

      {/* --- Main Content Area --- */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Dynamic Title */}
            <div className="hidden lg:block">
              <h2 className="text-xl font-semibold text-[#0F172A]">
                 {isRouteActive('/dashboard') && 'Dashboard'}
                 {isRouteActive('/guide-editor') && 'Guide Editor'}
                 {isRouteActive('/settings') && 'Einstellungen'}
                 {isRouteActive('/users') && 'Mitarbeiterverwaltung'}
                 {/* Standard Title if no route matches */}
                 {!['/dashboard', '/guide-editor', '/settings', '/users'].some(p => isRouteActive(p)) && 'SOP Manager'}
              </h2>
            </div>

            {/* Header Right Side */}
            <div className="flex items-center gap-4">
              <div className="relative z-50">
                <DropdownMenu 
                  open={isOpen}
                  onOpenChange={(open) => {
                    if (open) {
                      openNotifications();
                    } else {
                      closeNotifications();
                    }
                  }}
                  onClose={closeNotifications}
                >
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="relative text-gray-500 hover:text-gray-700"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && !isOpen && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="end" 
                  className="w-80 max-h-96 overflow-y-auto"
                >
                  <div className="px-3 py-2 border-b flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">Benachrichtigungen</h3>
                    {unreadCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          markAllAsRead();
                        }}
                        className="text-xs text-blue-600 hover:text-blue-700"
                      >
                        Alle als gelesen markieren
                      </Button>
                    )}
                  </div>
                  {notifications.length > 0 ? (
                    <div className="py-1">
                      {notifications.map((notification) => {
                        // Bestimme Icon basierend auf Typ und Aktion
                        let Icon = Bell;
                        let iconColor = 'text-gray-500';
                        
                        if (notification.type === 'guide') {
                          Icon = BookOpen;
                          if (notification.action === 'created') iconColor = 'text-green-500';
                          else if (notification.action === 'updated') iconColor = 'text-blue-500';
                          else if (notification.action === 'deleted') iconColor = 'text-red-500';
                        } else if (notification.type === 'document') {
                          Icon = FileText;
                          if (notification.action === 'created') iconColor = 'text-green-500';
                          else if (notification.action === 'updated') iconColor = 'text-blue-500';
                          else if (notification.action === 'deleted') iconColor = 'text-red-500';
                        } else if (notification.type === 'user') {
                          Icon = UserPlus;
                          if (notification.action === 'created') iconColor = 'text-green-500';
                          else if (notification.action === 'updated') iconColor = 'text-blue-500';
                          else if (notification.action === 'deleted') iconColor = 'text-red-500';
                        } else if (notification.type === 'department') {
                          Icon = Building2;
                          iconColor = 'text-blue-500';
                        }
                        
                        const isUnread = !notification.read && new Date(notification.timestamp) > new Date(lastReadTime);
                        
                        return (
                          <DropdownMenuItem
                            key={notification.id}
                            onClick={() => {
                              markAsRead(notification.id);
                              if (notification.type === 'guide' && notification.guideId && notification.action !== 'deleted') {
                                navigate(`/guide/${notification.guideId}`);
                                closeNotifications();
                              } else if (notification.type === 'document' && notification.documentId && notification.action !== 'deleted') {
                                navigate('/dokumente');
                                closeNotifications();
                              } else if (notification.type === 'user' && notification.userId && notification.action !== 'deleted') {
                                navigate('/users');
                                closeNotifications();
                              } else if (notification.type === 'department' && notification.department) {
                                const deptPathMap = {
                                  'Privatkredit': '/privatkredit',
                                  'Immobilienfinanzierung': '/immobilien',
                                  'Unternehmenskredit': '/unternehmenskredit',
                                  'P2P': '/p2p',
                                  'Assistenz': '/assistenz'
                                };
                                const path = deptPathMap[notification.department] || '/dashboard';
                                navigate(path);
                                closeNotifications();
                              } else {
                                // Für gelöschte Items, navigiere zur Übersichtsseite
                                if (notification.type === 'guide') navigate('/dashboard');
                                else if (notification.type === 'document') navigate('/dokumente');
                                else if (notification.type === 'user') navigate('/users');
                                closeNotifications();
                              }
                            }}
                            className="flex items-start gap-3 px-3 py-3 cursor-pointer hover:bg-gray-50"
                          >
                            <div className={`flex-shrink-0 mt-0.5 ${iconColor}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                                  <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                                  <p className="text-xs text-gray-400 mt-1">
                                    {new Date(notification.timestamp).toLocaleDateString('de-DE', {
                                      day: '2-digit',
                                      month: '2-digit',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </p>
                                </div>
                                {isUnread && (
                                  <span className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-1"></span>
                                )}
                              </div>
                            </div>
                          </DropdownMenuItem>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="px-3 py-8 text-center text-sm text-gray-500">
                      <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p>Keine Benachrichtigungen</p>
                    </div>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 px-3 hover:bg-gray-100 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-[#3B82F6] text-white text-sm">
                        {getInitials(user?.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden sm:block text-left">
                       <span className="block text-sm font-medium text-gray-700">{user?.full_name}</span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2 border-b">
                    <p className="font-medium truncate">{user?.full_name}</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    <Badge variant="outline" className="mt-1">
                      {isAdmin ? 'Administrator' : 'Mitarbeiter'}
                    </Badge>
                  </div>
                  {isAdmin && (
                    <>
                      <DropdownMenuItem onClick={() => navigate('/settings')}>
                        <Settings className="w-4 h-4 mr-2" />
                        Einstellungen
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 focus:bg-red-50">
                    <LogOut className="w-4 h-4 mr-2" />
                    Abmelden
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content Injection */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-4 px-6 mt-auto">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-gray-400">
            <p>© {new Date().getFullYear()} SOP Manager - Kreditvermittlung</p>
            <p>Version 1.0.0 (Local Dev)</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

