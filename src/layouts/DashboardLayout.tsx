import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Bell,
  Box,
  ChevronDown,
  Command,
  FileBarChart2,
  FileSpreadsheet,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  Truck,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { NexusLogo } from '@/components/ui/NexusLogo';
import { useNexusStore } from '@/store/useNexusStore';
import { formatDateTime } from '@/utils/formatters';
import { useLenisScroll } from '@/hooks/useLenis';
import { usePrefersReducedMotion } from '@/hooks/useMedia';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/warehouse', label: '3D Warehouse', icon: Warehouse, badge: '3D' },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/categories', label: 'Categories', icon: Layers },
  { to: '/inventory', label: 'Inventory', icon: Box },
  { to: '/movements', label: 'Stock Movements', icon: Activity },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/purchase-orders', label: 'Purchase Orders', icon: FileSpreadsheet },
  { to: '/sales', label: 'Sales', icon: ShoppingCart },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const user = useNexusStore((s) => s.user);
  const logout = useNexusStore((s) => s.logout);
  const replayIntro = useNexusStore((s) => s.replayIntro);
  const notifications = useNexusStore((s) => s.notifications);
  const markNotificationRead = useNexusStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useNexusStore((s) => s.markAllNotificationsRead);
  const setCommandPaletteOpen = useNexusStore((s) => s.setCommandPaletteOpen);
  const theme = useNexusStore((s) => s.theme);
  const updateTheme = useNexusStore((s) => s.updateTheme);

  const sysReduced = usePrefersReducedMotion();
  useLenisScroll(!theme.reducedMotion && !sysReduced);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [clock, setClock] = useState(() => new Date());

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
      if (themeRef.current && !themeRef.current.contains(target)) setThemeOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const glowBlurClass =
    theme.glowIntensity === 'hyper'
      ? 'opacity-100'
      : theme.glowIntensity === 'subtle'
      ? 'opacity-30'
      : 'opacity-65';

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between py-5 px-3">
      <div>
        <div className="px-3 pb-6 border-b border-white/8 flex items-center justify-between">
          <NexusLogo size={32} />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-[#858B85] hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#B6FF00]/12 text-[#B6FF00] border border-[#B6FF00]/30 shadow-[0_0_20px_rgba(182,255,0,0.12)]'
                      : 'text-[#C0C0C0]/80 hover:bg-white/[0.04] hover:text-[#F5F5F5] border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          isActive ? 'text-[#B6FF00]' : 'text-[#858B85] group-hover:text-[#F5F5F5]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="rounded-md bg-[#B6FF00]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#B6FF00] border border-[#B6FF00]/30">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      <div className="mt-6 px-2">
        <div className="rounded-xl border border-[#B6FF00]/20 bg-[#101510]/80 p-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#B6FF00] animate-pulse" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B6FF00]">
              Demo Sandbox
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-[#858B85] leading-relaxed">
            Local demonstration dataset persisted in browser storage. API-ready for Spring Boot.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[#050505] text-[#F5F5F5] flex overflow-x-hidden">
      {/* Ambient background grid & lighting */}
      <div className={`pointer-events-none fixed inset-0 nexus-grid-bg ${glowBlurClass} transition-opacity duration-500`} />
      <div
        className={`pointer-events-none fixed -top-40 left-1/3 h-96 w-96 rounded-full bg-[#B6FF00]/10 blur-[140px] ${glowBlurClass}`}
      />

      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-40 border-r border-white/8 bg-[#070908]/95 backdrop-blur-xl">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="no-print fixed inset-0 z-[100] lg:hidden"
          >
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 h-full w-72 max-w-[85vw] bg-[#070908] border-r border-white/10 overflow-y-auto"
            >
              {SidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* TOP NAVIGATION */}
        <header className="no-print sticky top-0 z-30 border-b border-white/8 bg-[#050505]/85 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden rounded-xl border border-white/10 bg-[#101510] p-2 text-[#F5F5F5] hover:border-[#B6FF00]/40"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="lg:hidden">
                <NexusLogo size={28} withWordmark={false} />
              </div>

              {/* Global Search + Command Palette Trigger */}
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0A0D0B] px-3.5 py-2 text-left text-xs text-[#858B85] hover:border-[#B6FF00]/40 hover:text-[#F5F5F5] transition w-44 sm:w-72 md:w-80"
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="h-3.5 w-3.5 text-[#B6FF00] shrink-0" />
                  <span className="truncate">Search SKUs, vendors, orders...</span>
                </span>
                <kbd className="hidden sm:inline-flex items-center gap-1 rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] text-[#C0C0C0]">
                  <Command className="h-2.5 w-2.5" /> K
                </kbd>
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Live Date & Time */}
              <div className="hidden xl:flex flex-col items-end pr-2 border-r border-white/10 font-mono">
                <span className="text-[11px] font-semibold text-[#F5F5F5]">
                  {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                <span className="text-[10px] text-[#858B85]">
                  {clock.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>

              {/* Theme Settings Quick Popover */}
              <div ref={themeRef} className="relative">
                <button
                  type="button"
                  onClick={() => setThemeOpen((o) => !o)}
                  className="rounded-xl border border-white/10 bg-[#0A0D0B] p-2.5 text-[#C0C0C0] hover:border-[#B6FF00]/40 hover:text-[#B6FF00] transition"
                  aria-label="Theme preferences"
                  title="Theme settings"
                >
                  <Palette className="h-4 w-4" />
                </button>
                <AnimatePresence>
                  {themeOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      className="absolute right-0 mt-2 w-64 nexus-glass rounded-2xl p-4 border border-white/12 z-50 space-y-3"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B6FF00]">
                        Atmosphere Controls
                      </p>
                      <div>
                        <label className="text-xs text-[#C0C0C0] block mb-1.5">Neon Glow</label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(['subtle', 'balanced', 'hyper'] as const).map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => updateTheme({ glowIntensity: lvl })}
                              className={`rounded-lg py-1 text-[11px] capitalize border transition ${
                                theme.glowIntensity === lvl
                                  ? 'bg-[#B6FF00] text-[#050505] border-[#B6FF00] font-semibold'
                                  : 'border-white/10 text-[#C0C0C0] hover:border-white/30'
                              }`}
                            >
                              {lvl}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="flex items-center justify-between text-xs text-[#C0C0C0] cursor-pointer">
                        <span>Custom Green Cursor</span>
                        <input
                          type="checkbox"
                          checked={theme.customCursor}
                          onChange={(e) => updateTheme({ customCursor: e.target.checked })}
                          className="accent-[#B6FF00]"
                        />
                      </label>
                      <label className="flex items-center justify-between text-xs text-[#C0C0C0] cursor-pointer">
                        <span>Reduced Motion</span>
                        <input
                          type="checkbox"
                          checked={theme.reducedMotion}
                          onChange={(e) => updateTheme({ reducedMotion: e.target.checked })}
                          className="accent-[#B6FF00]"
                        />
                      </label>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notifications */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative rounded-xl border border-white/10 bg-[#0A0D0B] p-2.5 text-[#C0C0C0] hover:border-[#B6FF00]/40 hover:text-[#B6FF00] transition"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#B6FF00] font-mono text-[9px] font-bold text-[#050505]">
                      {unreadCount}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      className="absolute right-0 mt-2 w-80 sm:w-96 nexus-glass rounded-2xl border border-white/12 z-50 overflow-hidden"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F5F5F5]">
                          Alerts & Telemetry
                        </span>
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[11px] text-[#B6FF00] hover:underline"
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                        {notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              if (n.link) {
                                setNotifOpen(false);
                                navigate(n.link);
                              }
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-white/[0.04] transition ${
                              n.read ? 'opacity-65' : 'bg-[#B6FF00]/[0.03]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#F5F5F5]">{n.title}</span>
                              <span
                                className={`h-2 w-2 rounded-full shrink-0 ${
                                  n.severity === 'critical'
                                    ? 'bg-[#FF3B5C]'
                                    : n.severity === 'warning'
                                    ? 'bg-[#FFB800]'
                                    : n.severity === 'success'
                                    ? 'bg-[#B6FF00]'
                                    : 'bg-[#00A86B]'
                                }`}
                              />
                            </div>
                            <p className="mt-1 text-xs text-[#858B85]">{n.message}</p>
                            <p className="mt-1 font-mono text-[10px] text-[#858B85]/70">
                              {formatDateTime(n.timestamp)}
                            </p>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Dropdown */}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((o) => !o)}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0A0D0B] pl-2 pr-3 py-1.5 hover:border-[#B6FF00]/40 transition"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#B6FF00] to-[#00A86B] font-mono text-xs font-bold text-[#050505]">
                    {user?.avatarInitials ?? 'EV'}
                  </div>
                  <div className="hidden md:block text-left leading-tight">
                    <p className="text-xs font-semibold text-[#F5F5F5]">{user?.name ?? 'Elena Vance'}</p>
                    <p className="font-mono text-[9px] text-[#B6FF00]">{user?.role ?? 'OPERATIONS_DIRECTOR'}</p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[#858B85]" />
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      className="absolute right-0 mt-2 w-56 nexus-glass rounded-2xl border border-white/12 p-2 z-50"
                    >
                      <div className="px-3 py-2 border-b border-white/10 mb-1">
                        <p className="text-xs font-semibold text-[#F5F5F5] truncate">{user?.email}</p>
                        <p className="font-mono text-[10px] text-[#858B85] truncate">{user?.facility}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate('/settings');
                        }}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[#C0C0C0] hover:bg-white/5 hover:text-[#F5F5F5]"
                      >
                        <Settings className="h-3.5 w-3.5" /> System Settings
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          replayIntro();
                        }}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[#C0C0C0] hover:bg-white/5 hover:text-[#B6FF00]"
                      >
                        <Sparkles className="h-3.5 w-3.5" /> Replay Intro Sequence
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          logout();
                          navigate('/login');
                        }}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[#FF3B5C] hover:bg-[#FF3B5C]/10"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* Page Outlet */}
        <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1920px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
