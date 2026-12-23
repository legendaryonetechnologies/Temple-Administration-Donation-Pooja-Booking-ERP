import JSZip from 'jszip';
import { db, DB_SCHEMA_VERSION } from './db';
import { downloadBlob } from '@/utils/export';

export interface BackupPayload {
  appName: string;
  schemaVersion: number;
  exportedAt: string;
  tables: Record<string, any[]>;
}

export async function exportJsonBackup(): Promise<void> {
  const tables: Record<string, any[]> = {};
  for (const table of db.tables) {
    const rows = await table.toArray();
    tables[table.name] = rows.map((r) => {
      if (r && 'blob' in r) {
        const { blob, ...rest } = r;
        return rest;
      }
      return r;
    });
  }
  const payload: BackupPayload = {
    appName: 'LEO Temple ERP',
    schemaVersion: DB_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    tables,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `leo-temple-erp-backup-${new Date().toISOString().slice(0, 10)}.json`);
}

export async function exportZipBackup(): Promise<void> {
  const zip = new JSZip();
  const tables: Record<string, any[]> = {};
  const docsFolder = zip.folder('documents');

  for (const table of db.tables) {
    const rows = await table.toArray();
    tables[table.name] = rows.map((r) => {
      if (table.name === 'documents' && r?.blob && docsFolder) {
        docsFolder.file(`${r.id}_${r.fileName}`, r.blob);
        const { blob, ...rest } = r;
        return rest;
      }
      return r;
    });
  }

  const payload: BackupPayload = {
    appName: 'LEO Temple ERP',
    schemaVersion: DB_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    tables,
  };
  zip.file('database.json', JSON.stringify(payload));
  const content = await zip.generateAsync({ type: 'blob' });
  downloadBlob(content, `leo-temple-erp-full-backup-${new Date().toISOString().slice(0, 10)}.zip`);
}

export function validateBackupPayload(data: unknown): { valid: boolean; error?: string; tableCount?: number; recordCount?: number } {
  if (!data || typeof data !== 'object') return { valid: false, error: 'Invalid backup file format.' };
  const payload = data as Partial<BackupPayload>;
  if (payload.appName !== 'LEO Temple ERP') return { valid: false, error: 'Unrecognized backup source (expected LEO Temple ERP).' };
  if (typeof payload.schemaVersion !== 'number' || payload.schemaVersion > DB_SCHEMA_VERSION) {
    return { valid: false, error: `Unsupported schema version: ${String(payload.schemaVersion)}.` };
  }
  if (!payload.tables || typeof payload.tables !== 'object') return { valid: false, error: 'Backup is missing table data.' };
  const keys = Object.keys(payload.tables);
  const recordCount = keys.reduce((s, k) => s + (Array.isArray(payload.tables![k]) ? payload.tables![k].length : 0), 0);
  return { valid: true, tableCount: keys.length, recordCount };
}

export async function restoreJsonBackup(payload: BackupPayload, mode: 'replace' | 'merge' = 'replace'): Promise<void> {
  const check = validateBackupPayload(payload);
  if (!check.valid) throw new Error(check.error);

  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      const incoming = payload.tables[table.name];
      if (!Array.isArray(incoming)) continue;
      if (mode === 'replace') {
        await table.clear();
      }
      if (incoming.length > 0) {
        await table.bulkPut(incoming);
      }
    }
  });
}

export async function estimateStorageUsage(): Promise<{ totalRecords: number; approxBytes: number }> {
  let totalRecords = 0;
  let approxBytes = 0;
  for (const table of db.tables) {
    const count = await table.count();
    totalRecords += count;
    approxBytes += count * 420;
  }
  return { totalRecords, approxBytes };
}
