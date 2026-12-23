import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Search,
  Inbox,
} from 'lucide-react';
import { exportToCSV, exportToExcel, exportToPDF, type ExportColumn } from '@/utils/export';
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/utils/cn';

interface DataTableProps<T extends Record<string, any>> {
  data: T[];
  columns: ColumnDef<T, any>[];
  exportName?: string;
  exportTitle?: string;
  exportColumns?: ExportColumn[];
  searchPlaceholder?: string;
  pageSize?: number;
  toolbarExtra?: React.ReactNode;
  onRowClick?: (row: T) => void;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  exportName = 'leo-temple-export',
  exportTitle = 'LEO Temple ERP Report',
  exportColumns,
  searchPlaceholder = 'Search records…',
  pageSize = 15,
  toolbarExtra,
  onRowClick,
}: DataTableProps<T>) {
  const density = useAppStore((s) => s.tableDensity);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const derivedExportCols: ExportColumn[] = useMemo(() => {
    if (exportColumns && exportColumns.length > 0) return exportColumns;
    return columns
      .map((c: any) => ({
        header: typeof c.header === 'string' ? c.header : String(c.accessorKey ?? ''),
        key: String(c.accessorKey ?? ''),
      }))
      .filter((c) => c.key && c.key !== 'actions');
  }, [columns, exportColumns]);

  const filteredRows = table.getFilteredRowModel().rows.map((r) => r.original);

  const cellPad =
    density === 'compact' ? 'px-2.5 py-1.5' : density === 'comfortable' ? 'px-4 py-3' : 'px-3 py-2';

  return (
    <div className="rounded-lg border bg-card">
      {/* Toolbar */}
      <div className="flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center sm:justify-between no-print">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-8 w-full rounded-md border bg-background pl-8 pr-3 text-xs outline-none focus:border-temple-maroon focus:ring-1 focus:ring-temple-maroon/30"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {toolbarExtra}
          {derivedExportCols.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportToCSV(exportName, derivedExportCols, filteredRows)}
                className="inline-flex h-8 items-center gap-1 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-muted"
                title="Export CSV"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
              <button
                type="button"
                onClick={() => exportToExcel(exportName, exportTitle, derivedExportCols, filteredRows)}
                className="inline-flex h-8 items-center gap-1 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-muted"
                title="Export Excel"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" /> Excel
              </button>
              <button
                type="button"
                onClick={() => exportToPDF(exportName, exportTitle, `${filteredRows.length} records`, derivedExportCols, filteredRows)}
                className="inline-flex h-8 items-center gap-1 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-muted"
                title="Export PDF"
              >
                <FileText className="h-3.5 w-3.5 text-rose-700" /> PDF
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-8 items-center gap-1 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-muted"
            title="Print"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
        </div>
      </div>

      {/* Table wrapper */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10 bg-muted/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b">
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className={cn(cellPad, 'whitespace-nowrap select-none', header.column.getCanSort() && 'cursor-pointer hover:text-foreground')}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="inline-flex items-center gap-1">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center text-muted-foreground">
                  <Inbox className="mx-auto mb-2 h-8 w-8 opacity-40" />
                  <p className="text-xs font-medium">No matching records found</p>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(row.original)}
                  className={cn(
                    'transition-colors hover:bg-accent/50',
                    onRowClick && 'cursor-pointer',
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className={cn(cellPad, 'whitespace-nowrap')}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-2 border-t px-3 py-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between no-print">
        <div className="flex items-center gap-2">
          <span>
            Showing <strong className="text-foreground">{table.getRowModel().rows.length}</strong> of{' '}
            <strong className="text-foreground">{filteredRows.length}</strong> records
          </span>
          <select
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            className="h-7 rounded border bg-background px-1.5 text-xs"
            aria-label="Rows per page"
          >
            {[10, 15, 25, 50, 100].map((s) => (
              <option key={s} value={s}>{s} / page</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="inline-flex h-7 items-center gap-1 rounded border bg-background px-2 text-xs disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <span className="px-2 tabular-nums">
            Page {table.getState().pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())}
          </span>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="inline-flex h-7 items-center gap-1 rounded border bg-background px-2 text-xs disabled:opacity-40"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
