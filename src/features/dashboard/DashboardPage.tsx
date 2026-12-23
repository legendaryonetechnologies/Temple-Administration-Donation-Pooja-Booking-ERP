import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Flame,
  Ticket,
  Sparkles,
  HandCoins,
  TrendingUp,
  Cookie,
  PartyPopper,
  Award,
  UtensilsCrossed,
  BedDouble,
  AlertTriangle,
  Package,
  Plus,
  Clock,
  Users,
  Wallet,
} from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader } from '@/components/common/PageHeader';
import { KpiCard } from '@/components/common/KpiCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatINR, formatNumber, todayISO, formatDate } from '@/utils/format';

const CHART_COLORS = ['#70232C', '#B88A35', '#28765A', '#D97706', '#533C30', '#8C4F56'];

export function DashboardPage() {
  const navigate = useNavigate();
  const selectedTempleId = useAppStore((s) => s.selectedTempleId);
  const today = todayISO();
  const monthPrefix = today.slice(0, 7);

  const filterT = (item: { templeId?: string; isArchived?: boolean }) =>
    !item.isArchived && (selectedTempleId === 'ALL' || item.templeId === selectedTempleId);

  const bookings = useLiveQuery(() => db.poojaBookings.toArray(), []) ?? [];
  const darshans = useLiveQuery(() => db.darshanReservations.toArray(), []) ?? [];
  const donations = useLiveQuery(() => db.donations.toArray(), []) ?? [];
  const festivals = useLiveQuery(() => db.festivals.toArray(), []) ?? [];
  const ubayams = useLiveQuery(() => db.ubayams.toArray(), []) ?? [];
  const annadanam = useLiveQuery(() => db.annadanamSchedules.toArray(), []) ?? [];
  const rooms = useLiveQuery(() => db.rooms.toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  const inventory = useLiveQuery(() => db.inventoryItems.toArray(), []) ?? [];
  const sales = useLiveQuery(() => db.sales.toArray(), []) ?? [];
  const rituals = useLiveQuery(() => db.ritualSchedules.toArray(), []) ?? [];
  const funds = useLiveQuery(() => db.funds.toArray(), []) ?? [];
  const priests = useLiveQuery(() => db.priests.toArray(), []) ?? [];
  const activities = useLiveQuery(() => db.activityLogs.orderBy('timestamp').reverse().limit(8).toArray(), []) ?? [];

  const stats = useMemo(() => {
    const fBookings = bookings.filter(filterT);
    const fDarshans = darshans.filter(filterT);
    const fDonations = donations.filter(filterT);
    const fFestivals = festivals.filter(filterT);
    const fUbayams = ubayams.filter(filterT);
    const fAnn = annadanam.filter(filterT);
    const fRooms = rooms.filter(filterT);
    const fExpenses = expenses.filter(filterT);
    const fInv = inventory.filter(filterT);
    const fSales = sales.filter(filterT);
    const fFunds = funds.filter(filterT);

    const todayBookings = fBookings.filter((b) => b.poojaDate === today && b.bookingStatus !== 'Cancelled');
    const todayArchana = todayBookings.filter((b) => b.serviceCategory === 'Archana' || b.serviceCategory === 'Special Archana');
    const todayDarshan = fDarshans.filter((d) => d.reservationDate === today && d.status !== 'Cancelled');
    const confirmedDonations = fDonations.filter((d) => d.status === 'Confirmed');
    const todayDonAmt = confirmedDonations.filter((d) => d.donationDate === today).reduce((s, d) => s + d.amount, 0);
    const monthDonAmt = confirmedDonations.filter((d) => d.donationDate.startsWith(monthPrefix)).reduce((s, d) => s + d.amount, 0);
    const todaySalesAmt = fSales.filter((x) => x.saleDate === today && x.status === 'Completed').reduce((s, x) => s + x.totalAmount, 0);
    const upcomingFestivals = fFestivals.filter((f) => f.endDate >= today && f.status !== 'Cancelled');
    const pendingUbayam = fUbayams.filter((u) => u.status === 'Pending Payment' || u.status === 'Reserved' || u.status === 'Enquiry');
    const todayAnn = fAnn.filter((a) => a.date === today);
    const annParticipants = todayAnn.reduce((s, a) => s + (a.plannedMeals || 0), 0);
    const availRooms = fRooms.filter((r) => r.availability === 'Available');
    const pendingExpenses = fExpenses.filter((e) => e.status === 'Submitted' || e.status === 'Under Review');
    const lowStock = fInv.filter((i) => i.currentStock < i.minStock);

    // Booking status breakdown
    const bookingOverview = [
      { name: 'Confirmed', value: fBookings.filter((b) => b.bookingStatus === 'Confirmed').length },
      { name: 'Completed', value: fBookings.filter((b) => b.bookingStatus === 'Completed').length },
      { name: 'Checked In', value: fBookings.filter((b) => b.bookingStatus === 'Checked In').length },
      { name: 'Pending', value: fBookings.filter((b) => b.bookingStatus === 'Pending Confirmation').length },
      { name: 'Cancelled', value: fBookings.filter((b) => b.bookingStatus === 'Cancelled').length },
    ];

    // Donation category pie
    const catMap: Record<string, number> = {};
    confirmedDonations.forEach((d) => {
      catMap[d.category] = (catMap[d.category] ?? 0) + d.amount;
    });
    const donationByCategory = Object.entries(catMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    // Monthly donation trend (last 6 months)
    const monthMap: Record<string, number> = {};
    confirmedDonations.forEach((d) => {
      const m = d.donationDate.slice(0, 7);
      monthMap[m] = (monthMap[m] ?? 0) + d.amount;
    });
    const donationTrend = Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, amount]) => ({ month, amount }));

    const totalFundBal = fFunds.reduce((s, f) => s + f.availableBalance, 0);
    const totalConfirmedExp = fExpenses.filter((e) => e.status === 'Completed' || e.status === 'Payment Recorded').reduce((s, e) => s + e.amount, 0);
    const totalDonAll = confirmedDonations.reduce((s, d) => s + d.amount, 0);

    return {
      todayBookingsCount: todayBookings.length,
      todayArchanaCount: todayArchana.length,
      todayDarshanCount: todayDarshan.length,
      todayDonAmt,
      monthDonAmt,
      todaySalesAmt,
      upcomingFestivalsCount: upcomingFestivals.length,
      upcomingFestivals: upcomingFestivals.slice(0, 4),
      pendingUbayamCount: pendingUbayam.length,
      annParticipants,
      todayAnn,
      availRoomsCount: availRooms.length,
      pendingExpensesCount: pendingExpenses.length,
      lowStockCount: lowStock.length,
      lowStockItems: lowStock.slice(0, 5),
      bookingOverview,
      donationByCategory,
      donationTrend,
      totalFundBal,
      totalConfirmedExp,
      totalDonAll,
    };
  }, [bookings, darshans, donations, festivals, ubayams, annadanam, rooms, expenses, inventory, sales, funds, selectedTempleId, today, monthPrefix]);

  const todayRituals = useMemo(
    () => rituals.filter((r) => filterT(r) && r.scheduledDate === today).slice(0, 6),
    [rituals, selectedTempleId, today],
  );

  const activePriests = useMemo(
    () => priests.filter((p) => filterT(p) && p.status === 'Active').slice(0, 5),
    [priests, selectedTempleId],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Temple Operations Command Centre"
        subtitle="Real-time demonstration metrics computed directly from persistent local IndexedDB records."
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/bookings/pooja')}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory hover:bg-temple-maroon-dark dark:bg-temple-gold dark:text-[#1A1715]"
            >
              <Plus className="h-3.5 w-3.5" /> Pooja Booking
            </button>
            <button
              type="button"
              onClick={() => navigate('/donations')}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-card px-3 text-xs font-medium hover:bg-muted"
            >
              <HandCoins className="h-3.5 w-3.5 text-temple-gold" /> Record Donation
            </button>
            <button
              type="button"
              onClick={() => navigate('/donations/hundial')}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-card px-3 text-xs font-medium hover:bg-muted"
            >
              Hundial Count
            </button>
          </>
        }
      />

      {/* 12 Primary KPI Cards */}
      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <KpiCard title="Today's Pooja Bookings" value={formatNumber(stats.todayBookingsCount)} icon={Flame} tone="maroon" onClick={() => navigate('/bookings/pooja')} />
        <KpiCard title="Today's Darshan" value={formatNumber(stats.todayDarshanCount)} icon={Ticket} tone="gold" onClick={() => navigate('/bookings/darshan')} />
        <KpiCard title="Today's Archana" value={formatNumber(stats.todayArchanaCount)} icon={Sparkles} tone="saffron" onClick={() => navigate('/bookings/archana')} />
        <KpiCard title="Today's Donations" value={formatINR(stats.todayDonAmt)} icon={HandCoins} tone="emerald" onClick={() => navigate('/donations')} />
        <KpiCard title="Monthly Donations" value={formatINR(stats.monthDonAmt)} icon={TrendingUp} tone="emerald" onClick={() => navigate('/analytics/donations')} />
        <KpiCard title="Today's Shop Sales" value={formatINR(stats.todaySalesAmt)} icon={Cookie} tone="gold" onClick={() => navigate('/shop/sales')} />
        <KpiCard title="Upcoming Festivals" value={formatNumber(stats.upcomingFestivalsCount)} icon={PartyPopper} tone="maroon" onClick={() => navigate('/festivals')} />
        <KpiCard title="Pending Ubayam" value={formatNumber(stats.pendingUbayamCount)} icon={Award} tone="saffron" onClick={() => navigate('/donations/ubayam')} />
        <KpiCard title="Today's Annadanam" value={formatNumber(stats.annParticipants)} subtitle="planned meals" icon={UtensilsCrossed} tone="emerald" onClick={() => navigate('/annadanam')} />
        <KpiCard title="Available Rooms" value={formatNumber(stats.availRoomsCount)} icon={BedDouble} tone="neutral" onClick={() => navigate('/facilities/accommodation')} />
        <KpiCard title="Pending Expenses" value={formatNumber(stats.pendingExpensesCount)} icon={AlertTriangle} tone="saffron" onClick={() => navigate('/finance/expenses')} />
        <KpiCard title="Low Stock Items" value={formatNumber(stats.lowStockCount)} icon={Package} tone="maroon" onClick={() => navigate('/inventory/items')} />
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-heading text-sm font-semibold">Monthly Donation Trend (Confirmed)</h2>
            <span className="text-[11px] text-muted-foreground tabular-nums">Total: {formatINR(stats.totalDonAll)}</span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.donationTrend}>
                <defs>
                  <linearGradient id="donGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#70232C" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#70232C" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7DFD2" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val: any) => formatINR(Number(val))} />
                <Area type="monotone" dataKey="amount" stroke="#70232C" strokeWidth={2} fill="url(#donGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold">Donation by Category</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.donationByCategory} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={2}>
                  {stats.donationByCategory.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => formatINR(Number(val))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Operations Grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Daily Ritual Schedule */}
        <div className="rounded-lg border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-heading text-sm font-semibold inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-temple-gold" /> Daily Ritual Schedule
            </h2>
            <button type="button" onClick={() => navigate('/temples/rituals')} className="text-[11px] font-medium text-temple-maroon hover:underline dark:text-amber-300">
              View All
            </button>
          </div>
          <div className="space-y-2">
            {todayRituals.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">No rituals scheduled today.</p>
            ) : (
              todayRituals.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{r.ritualName}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{r.startTime} – {r.endTime} • {r.assignedPriestName}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Booking Overview Bar Chart */}
        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold">Booking Status Overview</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.bookingOverview} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7DFD2" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={75} />
                <Tooltip />
                <Bar dataKey="value" fill="#B88A35" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Financial Snapshot & Quick Actions */}
        <div className="rounded-lg border bg-card p-4 flex flex-col justify-between">
          <div>
            <h2 className="mb-3 font-heading text-sm font-semibold inline-flex items-center gap-1.5">
              <Wallet className="h-4 w-4 text-emerald-700" /> Financial Summary
            </h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between rounded-md bg-muted/50 px-3 py-2">
                <span className="text-muted-foreground">Total Available Fund Balances</span>
                <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-300">{formatINR(stats.totalFundBal)}</span>
              </div>
              <div className="flex justify-between rounded-md bg-muted/50 px-3 py-2">
                <span className="text-muted-foreground">Confirmed Donations (All)</span>
                <span className="font-bold tabular-nums">{formatINR(stats.totalDonAll)}</span>
              </div>
              <div className="flex justify-between rounded-md bg-muted/50 px-3 py-2">
                <span className="text-muted-foreground">Confirmed Expenses (All)</span>
                <span className="font-bold tabular-nums text-rose-700 dark:text-rose-300">{formatINR(stats.totalConfirmedExp)}</span>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Quick Actions</p>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <button type="button" onClick={() => navigate('/devotees')} className="rounded border px-2 py-1.5 font-medium hover:bg-accent text-left">+ Register Devotee</button>
              <button type="button" onClick={() => navigate('/bookings/archana')} className="rounded border px-2 py-1.5 font-medium hover:bg-accent text-left">+ Archana Counter</button>
              <button type="button" onClick={() => navigate('/annadanam')} className="rounded border px-2 py-1.5 font-medium hover:bg-accent text-left">+ Annadanam Plan</button>
              <button type="button" onClick={() => navigate('/finance/expenses')} className="rounded border px-2 py-1.5 font-medium hover:bg-accent text-left">+ Record Expense</button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Festivals, Low Stock Alerts, Duty Roster & Activity */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold">Upcoming Festivals</h2>
          <div className="space-y-2">
            {stats.upcomingFestivals.map((f) => (
              <div key={f.id} className="rounded-md border px-3 py-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold truncate">{f.name}</span>
                  <StatusBadge status={f.status} />
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground font-tamil">{f.nameTa}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{formatDate(f.startDate)} – {formatDate(f.endDate)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold">Inventory Alerts & Duty Roster</h2>
          <div className="space-y-1.5 mb-3">
            {stats.lowStockItems.map((i) => (
              <div key={i.id} className="flex items-center justify-between rounded-md border border-amber-200/70 bg-amber-50/40 dark:bg-amber-950/20 px-2.5 py-1.5 text-xs">
                <span className="truncate font-medium">{i.name}</span>
                <span className="shrink-0 font-semibold tabular-nums text-rose-700 dark:text-rose-300">
                  {i.currentStock} / {i.minStock} {i.unit}
                </span>
              </div>
            ))}
          </div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">
            <Users className="h-3 w-3" /> Active Priests
          </p>
          <div className="space-y-1">
            {activePriests.map((p) => (
              <div key={p.id} className="flex justify-between text-xs border-b border-dashed pb-1 last:border-0">
                <span className="truncate">{p.name}</span>
                <span className="text-[11px] text-muted-foreground shrink-0">{p.shiftTime}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold">Recent Activity Timeline</h2>
          <div className="space-y-2.5">
            {activities.map((a) => (
              <div key={a.id} className="flex gap-2.5 text-xs">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-temple-gold" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{a.module} — {a.action}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{a.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
