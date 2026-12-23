import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Upload, Eye, Download, RotateCcw } from 'lucide-react';
import { db } from '@/database/db';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Modal } from '@/components/common/Modal';
import { formatDate, formatBytes, generateId, getFinancialYear, todayISO } from '@/utils/format';
import { downloadBlob } from '@/utils/export';
import type { DocumentRecord } from '@/types/models';

export function DocumentsPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewDoc, setPreviewDoc] = useState<{ name: string; content: string } | null>(null);
  const docs = useLiveQuery(() => db.documents.filter((d) => !d.isArchived).toArray(), []) ?? [];

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const now = new Date().toISOString();
    for (const file of Array.from(files)) {
      await db.documents.add({
        id: generateId(),
        refNo: `DOC-${Date.now().toString().slice(-5)}`,
        templeId: 'tpl-1',
        fileName: file.name,
        category: 'General Records',
        financialYear: getFinancialYear(),
        description: 'Uploaded locally into IndexedDB',
        fileType: file.type || 'application/octet-stream',
        fileSize: file.size,
        uploadedBy: 'Admin Demo',
        uploadDate: todayISO(),
        status: 'Active',
        tags: 'uploaded',
        blob: file,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Admin Demo',
        updatedBy: 'Admin Demo',
        isArchived: false,
      });
    }
    toast.success(`${files.length} document(s) stored in IndexedDB.`);
  };

  const handlePreview = async (doc: DocumentRecord) => {
    if (!doc.blob) {
      toast.info('Metadata-only synthetic document record (no binary blob attached).');
      return;
    }
    if (doc.fileType.startsWith('text/')) {
      const text = await doc.blob.text();
      setPreviewDoc({ name: doc.fileName, content: text });
    } else {
      downloadBlob(doc.blob, doc.fileName);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Documents"
        subtitle="Browser-local document repository stored inside IndexedDB (never LocalStorage)."
        breadcrumbs={[{ label: 'Administration' }, { label: 'Documents' }]}
        actions={
          <>
            <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} />
            <button type="button" onClick={() => inputRef.current?.click()} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory">
              <Upload className="h-3.5 w-3.5" /> Upload Files
            </button>
          </>
        }
      />
      <DataTable
        data={docs}
        exportName="documents-index"
        exportTitle="Document Index"
        columns={[
          { accessorKey: 'refNo', header: 'ID' },
          { accessorKey: 'fileName', header: 'File Name' },
          { accessorKey: 'category', header: 'Category' },
          { accessorKey: 'financialYear', header: 'FY' },
          { accessorKey: 'fileSize', header: 'Size', cell: ({ getValue }) => formatBytes(Number(getValue())) },
          { accessorKey: 'uploadDate', header: 'Uploaded', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
          {
            id: 'actions',
            header: 'Actions',
            enableSorting: false,
            cell: ({ row }) => (
              <div className="flex gap-1">
                <button type="button" onClick={() => handlePreview(row.original)} className="rounded p-1 hover:bg-muted" title="Preview">
                  <Eye className="h-3.5 w-3.5" />
                </button>
                {row.original.blob && (
                  <button type="button" onClick={() => downloadBlob(row.original.blob!, row.original.fileName)} className="rounded p-1 hover:bg-muted" title="Download">
                    <Download className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />
      <Modal open={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} title={previewDoc?.name ?? 'Preview'} size="lg">
        <pre className="whitespace-pre-wrap rounded-md bg-muted p-4 text-xs font-mono">{previewDoc?.content}</pre>
      </Modal>
    </div>
  );
}

export function CompliancePage() {
  return (
    <GenericEntityPage
      title="Compliance Tracking"
      subtitle="Configurable demonstration deadlines. Does not claim official HR&CE or statutory certification."
      breadcrumbGroup="Administration"
      table={db.complianceRecords}
      prefix="CMP"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'title', header: 'Item' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'authority', header: 'Authority (Demo)' },
        { accessorKey: 'dueDate', header: 'Due Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'responsibleOfficer', header: 'Officer' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'title', label: 'Compliance Title', required: true },
        { name: 'category', label: 'Category', required: true },
        { name: 'authority', label: 'Applicable Authority (Demo)' },
        { name: 'dueDate', label: 'Due Date', type: 'date', defaultValue: todayISO() },
        { name: 'expiryDate', label: 'Expiry Date', type: 'date', defaultValue: todayISO() },
        { name: 'responsibleOfficer', label: 'Responsible Officer' },
        { name: 'status', label: 'Status', type: 'select', options: ['Compliant', 'Due Soon', 'Overdue', 'Under Review'], defaultValue: 'Due Soon' },
      ]}
    />
  );
}

export function CommitteeMeetingsPage() {
  return (
    <GenericEntityPage
      title="Committee Meetings"
      subtitle="Agendas, attendance, minutes, and demonstration resolutions."
      breadcrumbGroup="Administration"
      table={db.committeeMeetings}
      prefix="MTG"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'title', header: 'Meeting Title' },
        { accessorKey: 'meetingDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'chairperson', header: 'Chairperson' },
        { accessorKey: 'attendeeCount', header: 'Attendees' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'title', label: 'Meeting Title', required: true },
        { name: 'meetingDate', label: 'Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'location', label: 'Location', defaultValue: 'Conference Room' },
        { name: 'chairperson', label: 'Chairperson' },
        { name: 'agenda', label: 'Agenda', type: 'textarea' },
        { name: 'minutes', label: 'Minutes / Notes', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'Completed', 'Cancelled'], defaultValue: 'Scheduled' },
      ]}
    />
  );
}

export function ActivityHistoryPage() {
  const logs = useLiveQuery(() => db.activityLogs.orderBy('timestamp').reverse().limit(200).toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Activity History" subtitle="Local demonstration activity log (not a tamper-proof security audit trail)." breadcrumbs={[{ label: 'Administration' }, { label: 'Activity History' }]} />
      <DataTable
        data={logs}
        exportName="activity-history"
        exportTitle="Local Activity Log"
        columns={[
          { accessorKey: 'refNo', header: 'Ref' },
          { accessorKey: 'module', header: 'Module' },
          { accessorKey: 'action', header: 'Action' },
          { accessorKey: 'description', header: 'Description' },
          { accessorKey: 'actor', header: 'Actor' },
          { accessorKey: 'timestamp', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        ]}
      />
    </div>
  );
}

export function RecycleBinPage() {
  const archivedDevotees = useLiveQuery(() => db.devotees.filter((x) => x.isArchived).toArray(), []) ?? [];
  const archivedBookings = useLiveQuery(() => db.poojaBookings.filter((x) => x.isArchived).toArray(), []) ?? [];
  const items = [
    ...archivedDevotees.map((d) => ({ table: 'devotees', id: d.id, refNo: d.refNo, label: d.name, type: 'Devotee' })),
    ...archivedBookings.map((b) => ({ table: 'poojaBookings', id: b.id, refNo: b.refNo, label: b.serviceName, type: 'Pooja Booking' })),
  ];

  const restore = async (table: string, id: string) => {
    if (table === 'devotees') await db.devotees.update(id, { isArchived: false });
    if (table === 'poojaBookings') await db.poojaBookings.update(id, { isArchived: false });
    toast.success('Record restored.');
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Recycle Bin" subtitle="Restore archived records across modules." breadcrumbs={[{ label: 'Administration' }, { label: 'Recycle Bin' }]} />
      <DataTable
        data={items}
        columns={[
          { accessorKey: 'type', header: 'Type' },
          { accessorKey: 'refNo', header: 'Ref' },
          { accessorKey: 'label', header: 'Name / Description' },
          {
            id: 'actions',
            header: 'Restore',
            cell: ({ row }) => (
              <button
                type="button"
                onClick={() => restore(row.original.table, row.original.id)}
                className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] text-emerald-700 hover:bg-emerald-50"
              >
                <RotateCcw className="h-3 w-3" /> Restore
              </button>
            ),
          },
        ]}
      />
    </div>
  );
}
