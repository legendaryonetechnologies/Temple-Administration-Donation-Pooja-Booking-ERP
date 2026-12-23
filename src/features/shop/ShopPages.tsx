import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Minus, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react';
import { db } from '@/database/db';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ReceiptModal, type ReceiptData } from '@/components/printable/ReceiptModal';
import { formatINR, formatDate, generateId, todayISO } from '@/utils/format';
import type { PaymentMethod, ShopProduct } from '@/types/models';

export function ShopProductsPage() {
  return (
    <GenericEntityPage
      title="Temple Shop Products"
      subtitle="Pooja materials, devotional items, books, oils, lamps, and souvenirs."
      breadcrumbGroup="Temple Shop"
      table={db.shopProducts}
      prefix="SKU"
      columns={[
        { accessorKey: 'sku', header: 'SKU' },
        { accessorKey: 'name', header: 'Product' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'sellingPrice', header: 'Price', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'costPrice', header: 'Cost', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'currentStock', header: 'Stock' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'sku', label: 'SKU', required: true },
        { name: 'name', label: 'Product Name', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['Pooja Materials', 'Religious Books', 'Devotional Items', 'Prasadam', 'Flowers', 'Oil and Lamps', 'Spiritual Accessories', 'Temple Souvenirs'], defaultValue: 'Pooja Materials' },
        { name: 'unit', label: 'Unit', defaultValue: 'Pcs' },
        { name: 'sellingPrice', label: 'Selling Price (₹)', type: 'number', required: true },
        { name: 'costPrice', label: 'Cost Price (₹)', type: 'number', defaultValue: 0 },
        { name: 'currentStock', label: 'Current Stock', type: 'number', defaultValue: 10 },
        { name: 'minStock', label: 'Minimum Stock', type: 'number', defaultValue: 5 },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function TempleShopPOSPage() {
  const products = useLiveQuery(() => db.shopProducts.filter((p) => !p.isArchived && p.status === 'Active').toArray(), []) ?? [];
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<{ product: ShopProduct; qty: number }[]>([]);
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [cashTendered, setCashTendered] = useState<number>(0);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const visible = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())),
    [products, search],
  );

  const addToCart = (product: ShopProduct) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        if (existing.qty >= product.currentStock) {
          toast.error('Cannot exceed available stock.');
          return prev;
        }
        return prev.map((c) => (c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c));
      }
      if (product.currentStock <= 0) {
        toast.error('Out of stock.');
        return prev;
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const subtotal = cart.reduce((s, c) => s + c.product.sellingPrice * c.qty, 0);
  const change = method === 'Cash' && cashTendered > subtotal ? cashTendered - subtotal : 0;

  const checkout = async () => {
    if (cart.length === 0) return;
    const now = new Date().toISOString();
    const refNo = `POS-${Date.now().toString().slice(-6)}`;
    await db.transaction('rw', [db.sales, db.shopProducts], async () => {
      await db.sales.add({
        id: generateId(),
        refNo,
        templeId: cart[0].product.templeId,
        saleDate: todayISO(),
        customerName: 'Walk-in Devotee',
        lines: cart.map((c) => ({
          productId: c.product.id,
          name: c.product.name,
          qty: c.qty,
          unitPrice: c.product.sellingPrice,
          taxPercent: 0,
          lineTotal: c.product.sellingPrice * c.qty,
        })),
        subtotal,
        discount: 0,
        taxTotal: 0,
        totalAmount: subtotal,
        paymentMethod: method,
        cashTendered: method === 'Cash' ? cashTendered : undefined,
        changeReturned: change,
        status: 'Completed',
        createdAt: now,
        updatedAt: now,
        createdBy: 'POS Operator',
        updatedBy: 'POS Operator',
        isArchived: false,
      });
      for (const c of cart) {
        await db.shopProducts.update(c.product.id, {
          currentStock: Math.max(0, c.product.currentStock - c.qty),
        });
      }
    });
    setReceipt({
      title: 'Temple Shop Bill (Demo)',
      receiptNo: refNo,
      templeName: 'LEO Temple Shop (Demo)',
      partyName: 'Walk-in Devotee',
      date: todayISO(),
      purpose: cart.map((c) => `${c.product.name} x${c.qty}`).join(', '),
      amount: subtotal,
      paymentMethod: method,
      signatory: 'Counter Operator',
      qrValue: `DEMO-POS-${refNo}`,
    });
    setCart([]);
    setCashTendered(0);
    toast.success(`Sale completed (${refNo}) & stock updated.`);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Temple Shop — Point of Sale" subtitle="Fast keyboard-friendly billing with real-time stock deduction (No real payments)." breadcrumbs={[{ label: 'Temple Shop' }, { label: 'Point of Sale' }]} />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name or SKU…"
              className="h-9 w-full rounded-md border bg-card pl-9 pr-3 text-xs"
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 max-h-[540px] overflow-y-auto pr-1">
            {visible.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => addToCart(p)}
                className="flex flex-col justify-between rounded-lg border bg-card p-3 text-left transition hover:border-temple-gold"
              >
                <div>
                  <span className="text-[10px] font-medium text-muted-foreground">{p.sku}</span>
                  <p className="text-xs font-semibold line-clamp-2 mt-0.5">{p.name}</p>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-heading text-sm font-bold text-temple-maroon dark:text-amber-300 tabular-nums">{formatINR(p.sellingPrice)}</span>
                  <span className="text-[10px] text-muted-foreground">Stock: {p.currentStock}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 flex flex-col justify-between">
          <div>
            <h3 className="font-heading text-sm font-semibold inline-flex items-center gap-1.5 mb-3">
              <ShoppingCart className="h-4 w-4 text-temple-gold" /> Current Cart ({cart.length})
            </h3>
            {cart.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">Click products on the left to add them to cart.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {cart.map((c) => (
                  <div key={c.product.id} className="flex items-center justify-between gap-2 rounded border p-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{c.product.name}</p>
                      <p className="text-[11px] text-muted-foreground">{formatINR(c.product.sellingPrice)} each</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => setCart((prev) => prev.map((x) => x.product.id === c.product.id ? { ...x, qty: Math.max(1, x.qty - 1) } : x))} className="rounded border p-1"><Minus className="h-3 w-3" /></button>
                      <span className="w-6 text-center tabular-nums font-medium">{c.qty}</span>
                      <button type="button" onClick={() => addToCart(c.product)} className="rounded border p-1"><Plus className="h-3 w-3" /></button>
                      <button type="button" onClick={() => setCart((prev) => prev.filter((x) => x.product.id !== c.product.id))} className="rounded p-1 text-rose-600"><Trash2 className="h-3 w-3" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t pt-3 mt-3 space-y-2 text-xs">
            <div className="flex justify-between font-heading text-base font-bold">
              <span>Total</span>
              <span className="text-temple-maroon dark:text-amber-300 tabular-nums">{formatINR(subtotal)}</span>
            </div>
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
              <option>Cash</option><option>UPI</option><option>Card</option>
            </select>
            {method === 'Cash' && (
              <div className="flex items-center justify-between gap-2">
                <input
                  type="number"
                  placeholder="Cash tendered"
                  value={cashTendered || ''}
                  onChange={(e) => setCashTendered(Number(e.target.value) || 0)}
                  className="h-8 w-full rounded border bg-background px-2 text-xs tabular-nums"
                />
                <span className="shrink-0 font-semibold text-emerald-700">Chg: {formatINR(change)}</span>
              </div>
            )}
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={checkout}
              className="h-9 w-full rounded-md bg-temple-maroon text-xs font-semibold text-temple-ivory hover:bg-temple-maroon-dark disabled:opacity-40"
            >
              Complete Sale &amp; Print Bill
            </button>
          </div>
        </div>
      </div>
      <ReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} receipt={receipt} />
    </div>
  );
}

export function SalesHistoryPage({ onlyReturns = false }: { onlyReturns?: boolean }) {
  const sales = useLiveQuery(() => db.sales.orderBy('saleDate').reverse().toArray(), []) ?? [];
  const data = onlyReturns ? sales.filter((s) => s.status === 'Returned' || s.status === 'Partially Returned') : sales;
  return (
    <div className="space-y-4">
      <PageHeader title={onlyReturns ? 'Sales Returns' : 'Sales History'} subtitle="Temple shop POS transactions." breadcrumbs={[{ label: 'Temple Shop' }, { label: onlyReturns ? 'Returns' : 'Sales History' }]} />
      <DataTable
        data={data}
        exportName="shop-sales"
        exportTitle="Temple Shop Sales"
        columns={[
          { accessorKey: 'refNo', header: 'Bill No' },
          { accessorKey: 'saleDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'customerName', header: 'Customer' },
          { accessorKey: 'totalAmount', header: 'Total', cell: ({ getValue }) => <span className="font-semibold tabular-nums">{formatINR(Number(getValue()))}</span> },
          { accessorKey: 'paymentMethod', header: 'Method' },
          { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        ]}
      />
    </div>
  );
}
