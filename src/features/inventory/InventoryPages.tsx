import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { ArrowLeftRight } from 'lucide-react';
import { db } from '@/database/db';
import { recordInventoryMovement } from '@/services/erp.service';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Modal } from '@/components/common/Modal';
import { formatINR, formatDate, todayISO } from '@/utils/format';

export function InventoryItemsPage({ title = 'Inventory Items', categoryFilter }: { title?: string; categoryFilter?: string[] }) {
  const [moveOpen, setMoveOpen] = useState(false);
  const [itemId, setItemId] = useState('');
  const [delta, setDelta] = useState(10);
  const [movementType, setMovementType] = useState<'Purchase Receipt' | 'Pooja Consumption' | 'Kitchen Consumption' | 'Approved Adjustment'>('Purchase Receipt');
  const items = useLiveQuery(() => db.inventoryItems.filter((i) => !i.isArchived).toArray(), []) ?? [];

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = itemId || items[0]?.id;
    if (!targetId) return;
    try {
      const signed = movementType === 'Purchase Receipt' ? Math.abs(delta) : -Math.abs(delta);
      const next = await recordInventoryMovement(targetId, signed, movementType, 'Manual adjustment via ERP');
      toast.success(`Stock updated. New balance: ${next}`);
      setMoveOpen(false);
    } catch (err: any) {
      toast.error(err?.message ?? 'Stock update rejected.');
    }
  };

  return (
    <>
      <GenericEntityPage
        title={title}
        subtitle="Negative stock prevention enforced across all receipts, consumptions, and adjustments."
        breadcrumbGroup="Inventory & Procurement"
        table={db.inventoryItems}
        prefix="INV"
        filterFn={categoryFilter ? (i) => categoryFilter.includes(i.category) : undefined}
        extraHeaderActions={
          <button
            type="button"
            onClick={() => setMoveOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-card px-3 text-xs font-medium hover:bg-muted"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-temple-gold" /> Record Stock Move
          </button>
        }
        columns={[
          { accessorKey: 'itemCode', header: 'Code' },
          { accessorKey: 'name', header: 'Item' },
          { accessorKey: 'category', header: 'Category' },
          { accessorKey: 'storeName', header: 'Store' },
          {
            accessorKey: 'currentStock',
            header: 'Stock',
            cell: ({ row }) => {
              const i = row.original;
              const low = i.currentStock < i.minStock;
              return (
                <span className={`font-semibold tabular-nums ${low ? 'text-rose-600' : ''}`}>
                  {i.currentStock} {i.unit} {low ? '⚠' : ''}
                </span>
              );
            },
          },
          { accessorKey: 'minStock', header: 'Min' },
          { accessorKey: 'unitCost', header: 'Unit Cost', cell: ({ getValue }) => formatINR(Number(getValue())) },
          { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        ]}
        fields={[
          { name: 'itemCode', label: 'Item Code', required: true },
          { name: 'name', label: 'Item Name', required: true },
          { name: 'category', label: 'Category', type: 'select', options: ['Pooja Materials', 'Flowers', 'Milk', 'Oil', 'Ghee', 'Camphor', 'Incense', 'Rice', 'Pulses', 'Kitchen Ingredients', 'Cleaning Supplies'], required: true },
          { name: 'unit', label: 'Unit', defaultValue: 'kg' },
          { name: 'storeName', label: 'Store Name', defaultValue: 'Main Central Store' },
          { name: 'currentStock', label: 'Current Stock', type: 'number', defaultValue: 0 },
          { name: 'minStock', label: 'Minimum Stock', type: 'number', defaultValue: 10 },
          { name: 'unitCost', label: 'Unit Cost (₹)', type: 'number', defaultValue: 0 },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
        ]}
      />
      <Modal open={moveOpen} onClose={() => setMoveOpen(false)} title="Record Stock Movement" size="sm">
        <form onSubmit={handleAdjust} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Inventory Item</label>
            <select value={itemId} onChange={(e) => setItemId(e.target.value)} className="h-9 w-full rounded border bg-background px-2 text-xs">
              {items.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.currentStock} {i.unit})</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Movement Type</label>
            <select value={movementType} onChange={(e) => setMovementType(e.target.value as any)} className="h-9 w-full rounded border bg-background px-2 text-xs">
              <option value="Purchase Receipt">Purchase Receipt (+)</option>
              <option value="Pooja Consumption">Pooja Consumption (-)</option>
              <option value="Kitchen Consumption">Kitchen Consumption (-)</option>
              <option value="Approved Adjustment">Approved Adjustment (-)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Quantity</label>
            <input type="number" min={1} value={delta} onChange={(e) => setDelta(Number(e.target.value))} className="h-9 w-full rounded border bg-background px-2 text-xs" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMoveOpen(false)} className="h-8 rounded border px-3 text-xs">Cancel</button>
            <button type="submit" className="h-8 rounded bg-temple-maroon px-4 text-xs font-medium text-white">Apply Move</button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export function StoresPage() {
  return (
    <GenericEntityPage
      title="Store Management"
      subtitle="Central, pooja, kitchen, prasadam, and festival stores."
      breadcrumbGroup="Inventory & Procurement"
      table={db.stores}
      prefix="STR"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Store Name' },
        { accessorKey: 'type', header: 'Type' },
        { accessorKey: 'location', header: 'Location' },
        { accessorKey: 'manager', header: 'Manager' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Store Name', required: true },
        { name: 'type', label: 'Store Type', type: 'select', options: ['Main Store', 'Pooja Store', 'Kitchen Store', 'Prasadam Store', 'Festival Store', 'Maintenance Store'], defaultValue: 'Main Store' },
        { name: 'location', label: 'Location' },
        { name: 'manager', label: 'Manager' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function StockMovementsPage() {
  const movements = useLiveQuery(() => db.stockMovements.orderBy('date').reverse().limit(300).toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Stock Movements" subtitle="Immutable history of all inward and outward stock movements." breadcrumbs={[{ label: 'Inventory & Procurement' }, { label: 'Stock Movements' }]} />
      <DataTable
        data={movements}
        exportName="stock-movements"
        exportTitle="Stock Movements Log"
        columns={[
          { accessorKey: 'refNo', header: 'Ref' },
          { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'itemName', header: 'Item' },
          { accessorKey: 'movementType', header: 'Type' },
          {
            accessorKey: 'quantity',
            header: 'Qty',
            cell: ({ getValue }) => {
              const v = Number(getValue());
              return <span className={`font-semibold tabular-nums ${v >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>{v >= 0 ? `+${v}` : v}</span>;
            },
          },
          { accessorKey: 'balanceAfter', header: 'Balance After' },
        ]}
      />
    </div>
  );
}

export function PurchaseOrdersPage({ onlyRequests = false }: { onlyRequests?: boolean }) {
  return (
    <GenericEntityPage
      title={onlyRequests ? 'Purchase Requests' : 'Purchase Orders'}
      subtitle="Procurement workflow from request to approval, order, and goods receipt."
      breadcrumbGroup="Inventory & Procurement"
      table={db.purchaseOrders}
      prefix="PO"
      filterFn={onlyRequests ? (p) => p.status === 'Request' || p.status === 'Approved' : undefined}
      columns={[
        { accessorKey: 'refNo', header: 'PO Ref' },
        { accessorKey: 'vendorName', header: 'Vendor' },
        { accessorKey: 'department', header: 'Department' },
        { accessorKey: 'orderDate', header: 'Order Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'expectedDate', header: 'Expected', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'totalAmount', header: 'Amount', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'vendorName', label: 'Vendor Name', required: true },
        { name: 'department', label: 'Department', required: true },
        { name: 'orderDate', label: 'Order Date', type: 'date', defaultValue: todayISO() },
        { name: 'expectedDate', label: 'Expected Delivery', type: 'date', defaultValue: todayISO() },
        { name: 'totalAmount', label: 'Total Amount (₹)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Request', 'Approved', 'Ordered', 'Partially Received', 'Received', 'Cancelled'], defaultValue: 'Request' },
      ]}
    />
  );
}

export function VendorsPage() {
  return (
    <GenericEntityPage
      title="Vendors"
      subtitle="Approved suppliers, categories, payment terms, and outstanding balances."
      breadcrumbGroup="Inventory & Procurement"
      table={db.vendors}
      prefix="VND"
      hasTempleId={false}
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Vendor Name' },
        { accessorKey: 'contactPerson', header: 'Contact' },
        { accessorKey: 'mobile', header: 'Mobile' },
        { accessorKey: 'categories', header: 'Categories' },
        { accessorKey: 'paymentTerms', header: 'Terms' },
        { accessorKey: 'outstandingAmount', header: 'Outstanding', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Vendor Name', required: true },
        { name: 'contactPerson', label: 'Contact Person' },
        { name: 'mobile', label: 'Mobile' },
        { name: 'email', label: 'Email' },
        { name: 'categories', label: 'Supplied Categories' },
        { name: 'paymentTerms', label: 'Payment Terms', defaultValue: 'Net 30' },
        { name: 'outstandingAmount', label: 'Outstanding (₹)', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}
