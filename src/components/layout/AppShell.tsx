import { useState, useEffect, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Menu,
  Moon,
  Search,
  Sun,
  UserCog,
  X,
} from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { translate } from '@/config/i18n';
import { ALL_ROLES } from '@/app/permissions';
import { NAV_GROUPS } from './navigation';
import { BrandLogo, CraftedByLegendaryOne } from '@/components/common/BrandLogo';
import { GlobalSearchModal } from './GlobalSearchModal';
import { cn } from '@/utils/cn';
import type { UserRole } from '@/types/models';

export function AppShell({ children }: { children: ReactNode }) {
  const {
    theme,
    language,
    role,
    selectedTempleId,
    financialYear,
    sidebarCollapsed,
    mobileSidebarOpen,
    setTheme,
    setLanguage,
    setRole,
    setSelectedTempleId,
    setFinancialYear,
    toggleSidebar,
    setMobileSidebarOpen,
    setGlobalSearchOpen,
  } = useAppStore();

  const navigate = useNavigate();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    grpWorkspace: true,
    grpTempleAdmin: true,
    grpDevotees: true,
    grpPoojaDarshan: true,
    grpDonations: true,
    grpFestivals: false,
    grpAnnadanam: false,
    grpShop: false,
    grpFacilities: false,
    grpInventory: false,
    grpAssets: false,
    grpHR: false,
    grpFinance: true,
    grpAdmin: false,
    grpAnalytics: false,
    grpPortals: true,
    grpSettings: false,
  });

  const temples = useLiveQuery(() => db.temples.filter((t) => !t.isArchived).toArray(), []) ?? [];
  const unreadNotifications =
    useLiveQuery(() => db.notifications.filter((n) => !n.isRead && !n.isArchived).count(), []) ?? 0;

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark =
        theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', dark);
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-card border-r">
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b px-3">
        <button
          type="button"
          onClick={() => {
            navigate('/');
            if (isMobile) setMobileSidebarOpen(false);
          }}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <BrandLogo size={28} />
          {(!sidebarCollapsed || isMobile) && (
            <div className="min-w-0 leading-tight">
              <div className="truncate font-heading text-sm font-bold text-temple-maroon dark:text-amber-300">
                {translate(language, 'appName')}
              </div>
              <div className="truncate text-[10px] text-muted-foreground">
                {translate(language, 'demoMode')}
              </div>
            </div>
          )}
        </button>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="rounded p-1 hover:bg-muted"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleSidebar}
            className="hidden lg:inline-flex rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Navigation scroll area */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1.5" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => {
          const isOpen = openGroups[group.key] ?? false;
          return (
            <div key={group.key}>
              {!sidebarCollapsed || isMobile ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.key)}
                  className="flex w-full items-center justify-between px-2 py-1 text-[10px] font-bold tracking-wider text-muted-foreground hover:text-foreground"
                >
                  <span className="truncate">{translate(language, group.key)}</span>
                  <ChevronDown className={cn('h-3 w-3 shrink-0 transition-transform', !isOpen && '-rotate-90')} />
                </button>
              ) : (
                <div className="my-1 border-t border-border/60" />
              )}

              {(isOpen || (sidebarCollapsed && !isMobile)) && (
                <div className="mt-0.5 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/'}
                        onClick={() => isMobile && setMobileSidebarOpen(false)}
                        title={sidebarCollapsed && !isMobile ? translate(language, item.key) : undefined}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                            isActive
                              ? 'bg-temple-maroon text-temple-ivory dark:bg-temple-gold dark:text-[#1A1715]'
                              : 'text-foreground/80 hover:bg-accent hover:text-foreground',
                            sidebarCollapsed && !isMobile && 'justify-center px-1.5',
                          )
                        }
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        {(!sidebarCollapsed || isMobile) && (
                          <span className="truncate">{translate(language, item.key)}</span>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Sidebar footer branding */}
      {(!sidebarCollapsed || isMobile) && (
        <div className="border-t px-3 py-2.5 text-center">
          <CraftedByLegendaryOne />
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-[width] duration-200 no-print',
          sidebarCollapsed ? 'w-14' : 'w-60',
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/50 no-print"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileSidebarOpen(false);
          }}
        >
          <div className="h-full w-72 max-w-[85vw]">{sidebarContent(true)}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Sticky Top Header */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-card px-3 sm:px-4 no-print">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border hover:bg-muted lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden sm:flex items-center gap-2">
              <select
                value={selectedTempleId}
                onChange={(e) => setSelectedTempleId(e.target.value)}
                className="h-8 max-w-[210px] rounded-md border bg-background px-2 text-xs font-medium outline-none"
                aria-label="Select Temple"
              >
                <option value="ALL">{translate(language, 'allTemples')}</option>
                {temples.map((t) => (
                  <option key={t.id} value={t.id}>
                    {language === 'ta' ? t.nameTa.slice(0, 30) : t.name.replace(' (Demo)', '').slice(0, 30)}
                  </option>
                ))}
              </select>

              <select
                value={financialYear}
                onChange={(e) => setFinancialYear(e.target.value)}
                className="h-8 rounded-md border bg-background px-2 text-xs font-medium tabular-nums outline-none"
                aria-label="Financial Year"
              >
                <option value="2026-27">FY 2026-27</option>
                <option value="2025-26">FY 2025-26</option>
                <option value="2024-25">FY 2024-25</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setGlobalSearchOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-md border bg-background px-2.5 text-xs text-muted-foreground hover:bg-muted"
              title="Global Search (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline max-w-[160px] truncate">{translate(language, 'searchPlaceholder').split('…')[0]}</span>
              <kbd className="hidden md:inline rounded bg-muted px-1 py-0.5 text-[10px]">Ctrl+K</kbd>
            </button>

            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
              className="inline-flex h-8 items-center gap-1 rounded-md border bg-background px-2 text-xs font-semibold hover:bg-muted"
              title="Switch Language (English / Tamil)"
            >
              <Globe className="h-3.5 w-3.5 text-temple-gold" />
              {language === 'en' ? 'தமிழ்' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border bg-background hover:bg-muted"
              title="Toggle Light / Dark Theme"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="relative inline-flex h-8 w-8 items-center justify-center rounded-md border bg-background hover:bg-muted"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-temple-maroon px-1 text-[9px] font-bold text-temple-ivory">
                  {unreadNotifications}
                </span>
              )}
            </button>

            <div className="hidden md:flex items-center gap-1.5 rounded-md border bg-background pl-2 pr-1 py-0.5">
              <UserCog className="h-3.5 w-3.5 text-temple-maroon dark:text-amber-300" />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="h-6 max-w-[140px] bg-transparent text-xs font-medium outline-none"
                aria-label="Switch Demo Role"
              >
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-5">
          <div className="mx-auto max-w-[1600px]">{children}</div>
          <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t pt-4 text-[11px] text-muted-foreground sm:flex-row no-print">
            <div>
              LEO Temple ERP • Frontend-Only Demonstration • Synthetic Data Only
            </div>
            <CraftedByLegendaryOne />
          </footer>
        </main>
      </div>

      <GlobalSearchModal />
    </div>
  );
}
