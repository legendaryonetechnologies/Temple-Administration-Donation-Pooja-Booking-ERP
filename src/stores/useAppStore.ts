import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRole } from '@/types/models';
import type { Language } from '@/config/i18n';
import { getFinancialYear } from '@/utils/format';

export type ThemeMode = 'light' | 'dark' | 'system';
export type TableDensity = 'compact' | 'normal' | 'comfortable';

interface AppState {
  theme: ThemeMode;
  language: Language;
  role: UserRole;
  selectedTempleId: string; // 'ALL' or temple id
  financialYear: string;
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  tableDensity: TableDensity;
  globalSearchOpen: boolean;
  selectedDevoteeId: string;
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: Language) => void;
  setRole: (role: UserRole) => void;
  setSelectedTempleId: (id: string) => void;
  setFinancialYear: (fy: string) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setTableDensity: (density: TableDensity) => void;
  setGlobalSearchOpen: (open: boolean) => void;
  setSelectedDevoteeId: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      language: 'en',
      role: 'Super Administrator',
      selectedTempleId: 'ALL',
      financialYear: getFinancialYear(),
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      tableDensity: 'normal',
      globalSearchOpen: false,
      selectedDevoteeId: '',
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setRole: (role) => set({ role }),
      setSelectedTempleId: (selectedTempleId) => set({ selectedTempleId }),
      setFinancialYear: (financialYear) => set({ financialYear }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
      setTableDensity: (tableDensity) => set({ tableDensity }),
      setGlobalSearchOpen: (globalSearchOpen) => set({ globalSearchOpen }),
      setSelectedDevoteeId: (selectedDevoteeId) => set({ selectedDevoteeId }),
    }),
    {
      name: 'leo-temple-erp-prefs',
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        role: state.role,
        selectedTempleId: state.selectedTempleId,
        financialYear: state.financialYear,
        sidebarCollapsed: state.sidebarCollapsed,
        tableDensity: state.tableDensity,
      }),
    },
  ),
);
