import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Download, Upload, RotateCcw, Shield, Database } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { BrandLogo, CraftedByLegendaryOne } from '@/components/common/BrandLogo';
import { useAppStore } from '@/stores/useAppStore';
import { ALL_ROLES, ROLE_MODULES } from '@/app/permissions';
import { exportJsonBackup, exportZipBackup, restoreJsonBackup, validateBackupPayload, estimateStorageUsage } from '@/database/backup';
import { resetAndReseedDatabase } from '@/database/seed';
import { formatBytes } from '@/utils/format';

export function GeneralSettingsPage() {
  const { theme, language, tableDensity, setTheme, setLanguage, setTableDensity } = useAppStore();
  return (
    <div className="space-y-4">
      <PageHeader title="General Settings" subtitle="Configure appearance, language localization, and table density." breadcrumbs={[{ label: 'Settings' }, { label: 'General Settings' }]} />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-card p-4 space-y-2">
          <h3 className="font-heading text-sm font-semibold">Appearance Theme</h3>
          <select value={theme} onChange={(e) => setTheme(e.target.value as any)} className="h-9 w-full rounded border bg-background px-2 text-xs">
            <option value="light">Light Theme (Ivory &amp; Maroon)</option>
            <option value="dark">Dark Theme (Warm Obsidian)</option>
            <option value="system">System Default</option>
          </select>
        </div>
        <div className="rounded-lg border bg-card p-4 space-y-2">
          <h3 className="font-heading text-sm font-semibold">Interface Language</h3>
          <select value={language} onChange={(e) => setLanguage(e.target.value as any)} className="h-9 w-full rounded border bg-background px-2 text-xs">
            <option value="en">English (Default)</option>
            <option value="ta">தமிழ் (Tamil)</option>
          </select>
        </div>
        <div className="rounded-lg border bg-card p-4 space-y-2">
          <h3 className="font-heading text-sm font-semibold">Table Row Density</h3>
          <select value={tableDensity} onChange={(e) => setTableDensity(e.target.value as any)} className="h-9 w-full rounded border bg-background px-2 text-xs">
            <option value="compact">Compact</option>
            <option value="normal">Normal</option>
            <option value="comfortable">Comfortable</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export function RolesPermissionsPage() {
  const { role, setRole } = useAppStore();
  return (
    <div className="space-y-4">
      <PageHeader title="Roles & Permissions" subtitle="Frontend demonstration role switcher only — not production security authentication." breadcrumbs={[{ label: 'Settings' }, { label: 'Roles & Permissions' }]} />
      <div className="rounded-lg border bg-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/70 text-[11px] uppercase text-muted-foreground border-b">
            <tr>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Accessible Modules</th>
              <th className="px-3 py-2 text-right">Switch</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ALL_ROLES.map((r) => (
              <tr key={r} className={role === r ? 'bg-accent/50' : ''}>
                <td className="px-3 py-2 font-medium inline-flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-temple-gold" /> {r}</td>
                <td className="px-3 py-2 text-muted-foreground">{ROLE_MODULES[r].join(', ')}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => { setRole(r); toast.success(`Switched demo role to ${r}`); }}
                    className={`rounded border px-2.5 py-1 text-[11px] font-medium ${role === r ? 'bg-temple-maroon text-white' : 'hover:bg-muted'}`}
                  >
                    {role === r ? 'Active' : 'Use Role'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DataManagementPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [usage, setUsage] = useState<{ totalRecords: number; approxBytes: number } | null>(null);

  useEffect(() => {
    estimateStorageUsage().then(setUsage).catch(() => {});
  }, []);

  const handleRestoreFile = async (file?: File) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const check = validateBackupPayload(parsed);
      if (!check.valid) {
        toast.error(check.error);
        return;
      }
      if (!window.confirm(`Restore ${check.recordCount} records across ${check.tableCount} tables? This will replace existing browser data.`)) return;
      await restoreJsonBackup(parsed, 'replace');
      toast.success('Backup restored successfully.');
      setUsage(await estimateStorageUsage());
    } catch (err: any) {
      toast.error(err?.message ?? 'Invalid JSON backup file.');
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset ALL data back to default fictional Tamil Nadu demo records?')) return;
    await resetAndReseedDatabase();
    toast.success('Demo database reset and reseeded.');
    setUsage(await estimateStorageUsage());
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Data Management & Backup" subtitle="All data resides in your browser IndexedDB and can be lost if site data is cleared." breadcrumbs={[{ label: 'Settings' }, { label: 'Data Management' }]} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-5 space-y-3">
          <h3 className="font-heading text-sm font-semibold inline-flex items-center gap-2"><Database className="h-4 w-4 text-temple-gold" /> Storage Usage</h3>
          <p className="text-xs text-muted-foreground">
            Total IndexedDB Records: <strong className="text-foreground tabular-nums">{usage?.totalRecords ?? '…'}</strong>
          </p>
          <p className="text-xs text-muted-foreground">
            Estimated Local Footprint: <strong className="text-foreground tabular-nums">{usage ? formatBytes(usage.approxBytes) : '…'}</strong>
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <button type="button" onClick={exportJsonBackup} className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium hover:bg-muted">
              <Download className="h-3.5 w-3.5" /> JSON Backup
            </button>
            <button type="button" onClick={exportZipBackup} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory">
              <Download className="h-3.5 w-3.5" /> Full ZIP Backup
            </button>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-5 space-y-3">
          <h3 className="font-heading text-sm font-semibold">Restore &amp; Reset</h3>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={(e) => handleRestoreFile(e.target.files?.[0])} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium hover:bg-muted">
              <Upload className="h-3.5 w-3.5" /> Restore JSON Backup
            </button>
            <button type="button" onClick={handleReset} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-rose-300 bg-rose-50 px-3 text-xs font-medium text-rose-700 hover:bg-rose-100">
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground">Always export a backup before performing a restore or reset operation.</p>
        </div>
      </div>
    </div>
  );
}

export function HelpAboutPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Help & About" subtitle="Product identity, architecture, and demonstration disclaimers." breadcrumbs={[{ label: 'Settings' }, { label: 'Help & About' }]} />
      <div className="rounded-xl border bg-card p-6 space-y-4 max-w-2xl">
        <div className="flex items-center gap-4">
          <BrandLogo size={54} />
          <div>
            <h2 className="font-heading text-lg font-bold text-temple-maroon dark:text-amber-300">
              LEO Temple Administration, Donation &amp; Pooja Booking ERP
            </h2>
            <p className="text-xs text-muted-foreground">Version 1.0.0 • Where Innovation Meets Excellence</p>
          </div>
        </div>
        <div className="space-y-2 text-xs text-muted-foreground">
          <p>A comprehensive, frontend-only enterprise temple administration ERP demonstration engineered with React, TypeScript, Vite, Tailwind CSS, Dexie.js IndexedDB, Zustand, TanStack Table, Recharts, jsPDF, SheetJS, JSZip, and QRCode.</p>
          <p><strong>Important Disclaimers:</strong> This application uses fictional Tamil Nadu temple identities and synthetic data only. It does not connect to any backend server, real payment gateway, bank account, or government/HR&amp;CE portal. Frontend role switching is strictly for demonstration.</p>
        </div>
        <div className="flex items-center justify-between border-t pt-4">
          <a href="https://www.legendaryone.in/" target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-temple-maroon hover:underline dark:text-amber-300">
            https://www.legendaryone.in/
          </a>
          <CraftedByLegendaryOne />
        </div>
      </div>
    </div>
  );
}
