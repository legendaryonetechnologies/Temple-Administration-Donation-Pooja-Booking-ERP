import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { FileSpreadsheet, FileText, Download } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/common/PageHeader';
import { KpiCard } from '@/components/common/KpiCard';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';
import { formatINR } from '@/utils/format';
import { HandCoins, Flame, Users, Package, PartyPopper, TrendingUp } from 'lucide-react';

const COLORS = ['#70232C', '#B88A35', '#28765A', '#D97706', '#533C30', '#8C4F56'];

export function ReportsCentrePage() {
  const donations = useLiveQuery(() => db.donations.filter((d) => !d.isArchived && d.status === 'Confirmed').toArray(), []) ?? [];
  const bookings = useLiveQuery(() => db.poojaBookings.filter((b) => !b.isArchived).toArray(), []) ?? [];
  const devotees = useLiveQuery(() => db.devotees.filter((d) => !d.isArchived).toArray(), []) ?? [];
  const inventory = useLiveQuery(() => db.inventoryItems.filter((i) => !i.isArchived).toArray(), []) ?? [];
  const festivals = useLiveQuery(() => db.festivals.filter((f) => !f.isArchived).toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.expenses.filter((e) => !e.isArchived).toArray(), []) ?? [];

  const reports = [
    {
      title: 'Confirmed Donations Report',
      count: donations.length,
      cols: [
        { header: 'Receipt No', key: 'receiptNo' },
        { header: 'Donor', key: 'donorName' },
        { header: 'Date', key: 'donationDate' },
        { header: 'Category', key: 'category' },
        { header: 'Amount', key: 'amount' },
        { header: 'Method', key: 'paymentMethod' },
      ],
      rows: donations,
    },
    {
      title: 'Pooja Bookings Report',
      count: bookings.length,
      cols: [
        { header: 'Booking ID', key: 'refNo' },
        { header: 'Devotee', key: 'devoteeName' },
        { header: 'Service', key: 'serviceName' },
        { header: 'Date', key: 'poojaDate' },
        { header: 'Amount', key: 'totalAmount' },
        { header: 'Status', key: 'bookingStatus' },
      ],
      rows: bookings,
    },
    {
      title: 'Devotee Directory Report',
      count: devotees.length,
      cols: [
        { header: 'ID', key: 'refNo' },
        { header: 'Name', key: 'name' },
        { header: 'Mobile', key: 'mobile' },
        { header: 'City', key: 'city' },
        { header: 'Group', key: 'groupName' },
      ],
      rows: devotees,
    },
    {
      title: 'Inventory Stock Valuation',
      count: inventory.length,
      cols: [
        { header: 'Code', key: 'itemCode' },
        { header: 'Item', key: 'name' },
        { header: 'Category', key: 'category' },
        { header: 'Stock', key: 'currentStock' },
        { header: 'Min Stock', key: 'minStock' },
        { header: 'Unit Cost', key: 'unitCost' },
      ],
      rows: inventory,
    },
    {
      title: 'Festival Budget vs Actual',
      count: festivals.length,
      cols: [
        { header: 'ID', key: 'refNo' },
        { header: 'Festival', key: 'name' },
        { header: 'Start', key: 'startDate' },
        { header: 'Budget', key: 'approvedBudget' },
        { header: 'Actual', key: 'actualExpense' },
        { header: 'Status', key: 'status' },
      ],
      rows: festivals,
    },
    {
      title: 'Expenses Register Report',
      count: expenses.length,
      cols: [
        { header: 'Voucher', key: 'refNo' },
        { header: 'Date', key: 'expenseDate' },
        { header: 'Category', key: 'category' },
        { header: 'Amount', key: 'amount' },
        { header: 'Fund', key: 'fundName' },
        { header: 'Status', key: 'status' },
      ],
      rows: expenses,
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Reports Centre" subtitle="Export live IndexedDB reports as CSV, Excel, or PDF with demonstration headers." breadcrumbs={[{ label: 'Analytics' }, { label: 'Reports' }]} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((r) => (
          <div key={r.title} className="rounded-lg border bg-card p-4 flex flex-col justify-between">
            <div>
              <h3 className="font-heading text-sm font-semibold">{r.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground tabular-nums">{r.count} stored records</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <button type="button" onClick={() => exportToCSV(r.title, r.cols, r.rows)} className="inline-flex h-8 items-center gap-1 rounded border px-2.5 text-xs hover:bg-muted">
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
              <button type="button" onClick={() => exportToExcel(r.title, r.title, r.cols, r.rows)} className="inline-flex h-8 items-center gap-1 rounded border px-2.5 text-xs hover:bg-muted">
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" /> Excel
              </button>
              <button type="button" onClick={() => exportToPDF(r.title, r.title, `${r.count} records`, r.cols, r.rows)} className="inline-flex h-8 items-center gap-1 rounded border px-2.5 text-xs hover:bg-muted">
                <FileText className="h-3.5 w-3.5 text-rose-700" /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsPage({ focus = 'donations' }: { focus?: string }) {
  const donations = useLiveQuery(() => db.donations.filter((d) => d.status === 'Confirmed').toArray(), []) ?? [];
  const bookings = useLiveQuery(() => db.poojaBookings.filter((b) => !b.isArchived).toArray(), []) ?? [];
  const devotees = useLiveQuery(() => db.devotees.filter((d) => !d.isArchived).toArray(), []) ?? [];
  const festivals = useLiveQuery(() => db.festivals.filter((f) => !f.isArchived).toArray(), []) ?? [];
  const inventory = useLiveQuery(() => db.inventoryItems.filter((i) => !i.isArchived).toArray(), []) ?? [];

  const totalDon = donations.reduce((s, d) => s + d.amount, 0);
  const totalBookAmt = bookings.filter((b) => b.paymentStatus === 'Paid').reduce((s, b) => s + b.paidAmount, 0);
  const lowStockCount = inventory.filter((i) => i.currentStock < i.minStock).length;

  const chartData = useMemo(() => {
    const map: Record<string, number> = {};
    if (focus === 'bookings') {
      bookings.forEach((b) => { map[b.serviceCategory] = (map[b.serviceCategory] ?? 0) + 1; });
    } else if (focus === 'devotees') {
      devotees.forEach((d) => { map[d.city] = (map[d.city] ?? 0) + 1; });
    } else if (focus === 'inventory') {
      inventory.forEach((i) => { map[i.category] = (map[i.category] ?? 0) + i.currentStock; });
    } else if (focus === 'festivals') {
      festivals.slice(0, 8).forEach((f) => { map[f.name] = f.approvedBudget; });
    } else {
      donations.forEach((d) => { map[d.category] = (map[d.category] ?? 0) + d.amount; });
    }
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 8);
  }, [focus, donations, bookings, devotees, festivals, inventory]);

  return (
    <div className="space-y-4">
      <PageHeader title={`${focus.charAt(0).toUpperCase() + focus.slice(1)} Analytics`} subtitle="Interactive visualization calculated dynamically from IndexedDB." breadcrumbs={[{ label: 'Analytics' }, { label: focus }]} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Confirmed Donations" value={formatINR(totalDon)} icon={HandCoins} tone="emerald" />
        <KpiCard title="Paid Booking Income" value={formatINR(totalBookAmt)} icon={Flame} tone="maroon" />
        <KpiCard title="Registered Devotees" value={devotees.length} icon={Users} tone="gold" />
        <KpiCard title="Low Stock Alerts" value={lowStockCount} icon={Package} tone="saffron" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-heading text-sm font-semibold mb-3">Category Breakdown (Bar)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7DFD2" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#70232C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-heading text-sm font-semibold mb-3">Distribution Share (Pie)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={95} label>
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
