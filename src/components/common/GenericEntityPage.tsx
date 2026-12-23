import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Archive, RotateCcw, Edit2 } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';
import type { Table } from 'dexie';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Modal } from '@/components/common/Modal';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useAppStore } from '@/stores/useAppStore';
import { generateId } from '@/utils/format';

export interface FieldDef {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'time' | 'select' | 'textarea' | 'checkbox';
  options?: { label: string; value: string }[] | string[];
  required?: boolean;
  defaultValue?: any;
}

interface GenericEntityPageProps<T extends Record<string, any>> {
  title: string;
  subtitle?: string;
  breadcrumbGroup?: string;
  table: Table<T, string>;
  prefix: string;
  columns: ColumnDef<T, any>[];
  fields: FieldDef[];
  filterFn?: (item: T) => boolean;
  hasTempleId?: boolean;
  exportName?: string;
  extraHeaderActions?: React.ReactNode;
}

export function GenericEntityPage<T extends Record<string, any>>({
  title,
  subtitle,
  breadcrumbGroup,
  table,
  prefix,
  columns,
  fields,
  filterFn,
  hasTempleId = true,
  exportName,
  extraHeaderActions,
}: GenericEntityPageProps<T>) {
  const selectedTempleId = useAppStore((s) => s.selectedTempleId);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [showArchived, setShowArchived] = useState(false);

  const rawData = useLiveQuery(() => table.toArray(), [table]) ?? [];
  const data = useMemo(() => {
    return rawData.filter((item: any) => {
      if (showArchived ? !item.isArchived : item.isArchived) return false;
      if (hasTempleId && selectedTempleId !== 'ALL' && item.templeId && item.templeId !== selectedTempleId) return false;
      if (filterFn && !filterFn(item)) return false;
      return true;
    });
  }, [rawData, showArchived, hasTempleId, selectedTempleId, filterFn]);

  const openCreate = () => {
    setEditing(null);
    const initial: Record<string, any> = {};
    fields.forEach((f) => {
      initial[f.name] = f.defaultValue ?? (f.type === 'number' ? 0 : f.type === 'checkbox' ? false : '');
    });
    setFormData(initial);
    setModalOpen(true);
  };

  const openEdit = (row: T) => {
    setEditing(row);
    const initial: Record<string, any> = {};
    fields.forEach((f) => {
      initial[f.name] = row[f.name] ?? '';
    });
    setFormData(initial);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const f of fields) {
      if (f.required && !String(formData[f.name] ?? '').trim()) {
        toast.error(`${f.label} is required.`);
        return;
      }
    }
    const now = new Date().toISOString();
    const cleaned: Record<string, any> = { ...formData };
    fields.forEach((f) => {
      if (f.type === 'number') cleaned[f.name] = Number(cleaned[f.name]) || 0;
    });
    try {
      if (editing) {
        await table.update(editing.id, { ...cleaned, updatedAt: now, updatedBy: 'Admin Demo' } as any);
        toast.success(`${title} record updated.`);
      } else {
        const id = generateId();
        const refNo = `${prefix}-${String(rawData.length + 1).padStart(4, '0')}`;
        const record: any = {
          ...cleaned,
          id,
          refNo,
          ...(hasTempleId ? { templeId: selectedTempleId === 'ALL' ? 'tpl-1' : selectedTempleId } : {}),
          createdAt: now,
          updatedAt: now,
          createdBy: 'Admin Demo',
          updatedBy: 'Admin Demo',
          isArchived: false,
        };
        await table.add(record);
        toast.success(`${title} record created (${refNo}).`);
      }
      setModalOpen(false);
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to save record.');
    }
  };

  const toggleArchive = async (row: T) => {
    await table.update(row.id, { isArchived: !row.isArchived, updatedAt: new Date().toISOString() } as any);
    toast.success(row.isArchived ? 'Record restored.' : 'Record archived.');
  };

  const allColumns: ColumnDef<T, any>[] = useMemo(
    () => [
      ...columns,
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => openEdit(row.original)}
              className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              title="Edit"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toggleArchive(row.original)}
              className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-rose-600"
              title={row.original.isArchived ? 'Restore' : 'Archive'}
            >
              {row.original.isArchived ? <RotateCcw className="h-3.5 w-3.5 text-emerald-600" /> : <Archive className="h-3.5 w-3.5" />}
            </button>
          </div>
        ),
      },
    ],
    [columns],
  );

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        breadcrumbs={breadcrumbGroup ? [{ label: breadcrumbGroup }, { label: title }] : [{ label: title }]}
        actions={
          <>
            {extraHeaderActions}
            <button
              type="button"
              onClick={() => setShowArchived((s) => !s)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-card px-3 text-xs font-medium hover:bg-muted"
            >
              {showArchived ? 'Show Active' : 'Show Archived'}
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory hover:bg-temple-maroon-dark dark:bg-temple-gold dark:text-[#1A1715]"
            >
              <Plus className="h-3.5 w-3.5" /> Add New
            </button>
          </>
        }
      />

      <DataTable
        data={data}
        columns={allColumns}
        exportName={exportName ?? prefix.toLowerCase()}
        exportTitle={title}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${title}` : `New ${title}`} size="lg">
        <form onSubmit={handleSave} className="grid gap-3 sm:grid-cols-2">
          {fields.map((f) => {
            const val = formData[f.name] ?? '';
            const fullWidth = f.type === 'textarea';
            return (
              <div key={f.name} className={fullWidth ? 'sm:col-span-2' : ''}>
                {f.type === 'checkbox' ? (
                  <label className="flex items-center gap-2 text-xs font-medium pt-5">
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => setFormData((p) => ({ ...p, [f.name]: e.target.checked }))}
                      className="h-4 w-4 rounded border"
                    />
                    {f.label}
                  </label>
                ) : (
                  <>
                    <label className="mb-1 block text-xs font-medium text-foreground">
                      {f.label} {f.required && <span className="text-rose-600">*</span>}
                    </label>
                    {f.type === 'select' ? (
                      <select
                        value={String(val)}
                        onChange={(e) => setFormData((p) => ({ ...p, [f.name]: e.target.value }))}
                        className="h-9 w-full rounded-md border bg-background px-2.5 text-xs outline-none focus:border-temple-maroon"
                      >
                        <option value="">Select…</option>
                        {(f.options ?? []).map((opt) => {
                          const o = typeof opt === 'string' ? { label: opt, value: opt } : opt;
                          return (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          );
                        })}
                      </select>
                    ) : f.type === 'textarea' ? (
                      <textarea
                        rows={3}
                        value={String(val)}
                        onChange={(e) => setFormData((p) => ({ ...p, [f.name]: e.target.value }))}
                        className="w-full rounded-md border bg-background p-2.5 text-xs outline-none focus:border-temple-maroon"
                      />
                    ) : (
                      <input
                        type={f.type ?? 'text'}
                        value={String(val)}
                        onChange={(e) => setFormData((p) => ({ ...p, [f.name]: e.target.value }))}
                        className="h-9 w-full rounded-md border bg-background px-2.5 text-xs outline-none focus:border-temple-maroon"
                      />
                    )}
                  </>
                )}
              </div>
            );
          })}
          <div className="sm:col-span-2 flex justify-end gap-2 border-t pt-3 mt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-8 rounded-md border px-4 text-xs font-medium hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-8 rounded-md bg-temple-maroon px-4 text-xs font-medium text-temple-ivory hover:bg-temple-maroon-dark"
            >
              {editing ? 'Update Record' : 'Save Record'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export { StatusBadge };
