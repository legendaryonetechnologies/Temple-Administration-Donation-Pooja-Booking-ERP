import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Receipt, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { createPoojaBooking, calculateCounterExpectedCash } from '@/services/erp.service';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { ReceiptModal, type ReceiptData } from '@/components/printable/ReceiptModal';
import { GenericEntityPage } from '@/components/common/GenericEntityPage';
import { formatINR, formatDate, todayISO } from '@/utils/format';
import type { PoojaBooking, PaymentMethod } from '@/types/models';

export function PoojaBookingsPage({
  title = 'All Pooja Bookings',
  categoryFilter,
}: {
  title?: string;
  categoryFilter?: string[];
}) {
  const selectedTempleId = useAppStore((s) => s.selectedTempleId);
  const [modalOpen, setModalOpen] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const bookings = useLiveQuery(() => db.poojaBookings.orderBy('poojaDate').reverse().toArray(), []) ?? [];
  const services = useLiveQuery(() => db.religiousServices.filter((s) => !s.isArchived && s.status === 'Active').toArray(), []) ?? [];
  const devotees = useLiveQuery(() => db.devotees.filter((d) => !d.isArchived).limit(100).toArray(), []) ?? [];
  const priests = useLiveQuery(() => db.priests.filter((p) => !p.isArchived && p.status === 'Active').toArray(), []) ?? [];
  const temples = useLiveQuery(() => db.temples.toArray(), []) ?? [];

  const filtered = useMemo(
    () =>
      bookings.filter((b) => {
        if (b.isArchived) return false;
        if (selectedTempleId !== 'ALL' && b.templeId !== selectedTempleId) return false;
        if (categoryFilter && !categoryFilter.includes(b.serviceCategory)) return false;
        return true;
      }),
    [bookings, selectedTempleId, categoryFilter],
  );

  const [devoteeId, setDevoteeId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [poojaDate, setPoojaDate] = useState(todayISO());
  const [timeSlot, setTimeSlot] = useState('08:00');
  const [quantity, setQuantity] = useState(1);
  const [priestId, setPriestId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [nakshatra, setNakshatra] = useState('');
  const [rasi, setRasi] = useState('');
  const [gothram, setGothram] = useState('');

  const selectedService = services.find((s) => s.id === serviceId) ?? services[0];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const srv = selectedService;
    const dev = devotees.find((d) => d.id === devoteeId) ?? devotees[0];
    const pr = priests.find((p) => p.id === priestId) ?? priests[0];
    if (!srv || !dev) {
      toast.error('Please select a devotee and religious service.');
      return;
    }
    try {
      const total = srv.fee * Math.max(1, quantity);
      const bk = await createPoojaBooking({
        templeId: srv.templeId,
        shrineId: srv.shrineId,
        serviceId: srv.id,
        serviceCategory: srv.category,
        serviceName: srv.name,
        devoteeId: dev.id,
        devoteeName: dev.name,
        bookingDate: todayISO(),
        poojaDate,
        timeSlot,
        participants: quantity,
        participantNames: [dev.name],
        nakshatra: nakshatra || dev.nakshatra,
        rasi: rasi || dev.rasi,
        gothram: gothram || dev.gothram,
        quantity,
        unitFee: srv.fee,
        additionalCharges: 0,
        discount: 0,
        totalAmount: total,
        paidAmount: total,
        refundedAmount: 0,
        paymentMethod,
        paymentStatus: 'Paid',
        bookingStatus: 'Confirmed',
        assignedPriestId: pr?.id,
        assignedPriestName: pr?.name,
      });
      toast.success(`Booking confirmed: ${bk.refNo}`);
      setModalOpen(false);
      openReceipt(bk);
    } catch (err: any) {
      toast.error(err?.message ?? 'Booking failed.');
    }
  };

  const openReceipt = (b: PoojaBooking) => {
    const t = temples.find((x) => x.id === b.templeId);
    setReceipt({
      title: 'Pooja Booking Slip (Demo)',
      receiptNo: b.receiptNo ?? b.refNo,
      templeName: t?.name ?? 'LEO Temple (Demo)',
      partyName: b.devoteeName,
      date: b.poojaDate,
      purpose: `${b.serviceName} (${b.timeSlot})`,
      amount: b.totalAmount,
      paymentMethod: b.paymentMethod,
      signatory: t?.authorizedSignatory ?? 'Authorized Signatory',
      qrValue: b.qrToken,
      extraLines: [
        { label: 'Booking ID', value: b.refNo },
        { label: 'Assigned Priest', value: b.assignedPriestName ?? 'TBA' },
        ...(b.nakshatra ? [{ label: 'Nakshatra / Rasi', value: `${b.nakshatra} / ${b.rasi ?? '—'}` }] : []),
      ],
    });
  };

  const updateStatus = async (b: PoojaBooking, status: PoojaBooking['bookingStatus']) => {
    await db.poojaBookings.update(b.id, {
      bookingStatus: status,
      ...(status === 'Cancelled' ? { cancelledAt: new Date().toISOString(), paymentStatus: 'Refunded', refundedAmount: b.paidAmount } : {}),
      ...(status === 'Completed' ? { completedAt: new Date().toISOString() } : {}),
      updatedAt: new Date().toISOString(),
    });
    toast.success(`Booking ${b.refNo} marked as ${status}.`);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        subtitle="Slot-validated pooja booking register with priest assignment, QR slips, and controlled cancellation."
        breadcrumbs={[{ label: 'Pooja & Darshan' }, { label: title }]}
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory hover:bg-temple-maroon-dark dark:bg-temple-gold dark:text-[#1A1715]"
          >
            <Plus className="h-3.5 w-3.5" /> New Booking
          </button>
        }
      />

      <DataTable
        data={filtered}
        exportName="pooja-bookings"
        exportTitle={title}
        columns={[
          { accessorKey: 'refNo', header: 'Booking ID' },
          { accessorKey: 'devoteeName', header: 'Devotee' },
          { accessorKey: 'serviceName', header: 'Service' },
          { accessorKey: 'poojaDate', header: 'Pooja Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'timeSlot', header: 'Slot' },
          { accessorKey: 'assignedPriestName', header: 'Priest' },
          { accessorKey: 'totalAmount', header: 'Amount', cell: ({ getValue }) => <span className="tabular-nums font-medium">{formatINR(Number(getValue()))}</span> },
          { accessorKey: 'paymentStatus', header: 'Payment', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
          { accessorKey: 'bookingStatus', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
          {
            id: 'actions',
            header: 'Actions',
            enableSorting: false,
            cell: ({ row }) => {
              const b = row.original;
              return (
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => openReceipt(b)} className="rounded p-1 hover:bg-muted" title="View Receipt / QR"><Receipt className="h-3.5 w-3.5 text-temple-maroon dark:text-amber-300" /></button>
                  {b.bookingStatus !== 'Completed' && b.bookingStatus !== 'Cancelled' && (
                    <>
                      <button type="button" onClick={() => updateStatus(b, 'Completed')} className="rounded p-1 hover:bg-muted" title="Mark Completed"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /></button>
                      <button type="button" onClick={() => updateStatus(b, 'Cancelled')} className="rounded p-1 hover:bg-muted" title="Cancel & Release Slot"><XCircle className="h-3.5 w-3.5 text-rose-600" /></button>
                    </>
                  )}
                </div>
              );
            },
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Pooja Booking" subtitle="Validates slot capacity automatically before confirming." size="lg">
        <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Devotee *</label>
            <select value={devoteeId} onChange={(e) => setDevoteeId(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
              {devotees.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.mobile})</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Religious Service *</label>
            <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
              {services.map((s) => <option key={s.id} value={s.id}>{s.name} — {formatINR(s.fee)}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Pooja Date *</label>
            <input type="date" value={poojaDate} onChange={(e) => setPoojaDate(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Time Slot *</label>
            <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
              {(selectedService?.timeSlots ?? ['06:30', '08:00', '09:30', '17:00', '18:30']).map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Quantity</label>
            <input type="number" min={1} max={10} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="h-9 w-full rounded-md border bg-background px-2 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Assigned Priest</label>
            <select value={priestId} onChange={(e) => setPriestId(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
              {priests.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Nakshatra (Optional)</label>
            <input value={nakshatra} onChange={(e) => setNakshatra(e.target.value)} placeholder="e.g., Rohini" className="h-9 w-full rounded-md border bg-background px-2 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Payment Method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
              {['Cash', 'UPI', 'NEFT', 'Card', 'Bank Transfer', 'Cheque'].map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2 flex items-center justify-between border-t pt-3">
            <div className="text-xs">
              Total Fee: <strong className="text-base text-temple-maroon tabular-nums">{formatINR((selectedService?.fee ?? 0) * Math.max(1, quantity))}</strong>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="h-8 rounded-md border px-4 text-xs">Cancel</button>
              <button type="submit" className="h-8 rounded-md bg-temple-maroon px-4 text-xs font-medium text-temple-ivory">Confirm &amp; Print Slip</button>
            </div>
          </div>
        </form>
      </Modal>

      <ReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} receipt={receipt} />
    </div>
  );
}

export function ArchanaCounterPage() {
  const [devoteeName, setDevoteeName] = useState('');
  const [nakshatra, setNakshatra] = useState('Rohini');
  const [rasi, setRasi] = useState('Rishabam');
  const [gothram, setGothram] = useState('Bharadwajam');
  const [qty, setQty] = useState(1);
  const [fee, setFee] = useState(20);
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const todayArchana = useLiveQuery(
    () => db.poojaBookings.where('poojaDate').equals(todayISO()).filter((b) => b.serviceCategory === 'Archana' || b.serviceCategory === 'Special Archana').toArray(),
    [],
  ) ?? [];

  const handleQuickBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!devoteeName.trim()) {
      toast.error('Enter devotee name.');
      return;
    }
    const srv = await db.religiousServices.filter((s) => s.category === 'Archana').first();
    const total = fee * qty;
    try {
      const bk = await createPoojaBooking({
        templeId: srv?.templeId ?? 'tpl-1',
        shrineId: srv?.shrineId ?? 'shr-1',
        serviceId: srv?.id ?? 'srv-1',
        serviceCategory: 'Archana',
        serviceName: srv?.name ?? 'Archana',
        devoteeId: 'walk-in',
        devoteeName,
        bookingDate: todayISO(),
        poojaDate: todayISO(),
        timeSlot: '08:00',
        participants: qty,
        participantNames: [devoteeName],
        nakshatra,
        rasi,
        gothram,
        quantity: qty,
        unitFee: fee,
        additionalCharges: 0,
        discount: 0,
        totalAmount: total,
        paidAmount: total,
        refundedAmount: 0,
        paymentMethod: method,
        paymentStatus: 'Paid',
        bookingStatus: 'Confirmed',
        assignedPriestName: 'Sri. Senthil Bhattar',
      });
      toast.success(`Archana ticket issued: ${bk.refNo}`);
      setReceipt({
        title: 'Archana Express Ticket (Demo)',
        receiptNo: bk.refNo,
        templeName: 'Sri Arulmigu Karpagavinayagar Thirukkovil (Demo)',
        partyName: devoteeName,
        date: todayISO(),
        purpose: `Archana (${nakshatra} / ${rasi})`,
        amount: total,
        paymentMethod: method,
        signatory: 'Archana Counter (Demo)',
        qrValue: bk.qrToken,
      });
      setDevoteeName('');
    } catch (err: any) {
      toast.error(err?.message ?? 'Could not issue ticket.');
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Archana Express Counter" subtitle="High-speed walk-in Archana booking with Tamil Unicode support." breadcrumbs={[{ label: 'Pooja & Darshan' }, { label: 'Archana Booking' }]} />
      <div className="grid gap-4 lg:grid-cols-5">
        <form onSubmit={handleQuickBook} className="rounded-lg border bg-card p-4 space-y-3 lg:col-span-2">
          <h3 className="font-heading text-sm font-semibold inline-flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-temple-gold" /> Fast Archana Entry</h3>
          <div>
            <label className="mb-1 block text-xs font-medium">Devotee Name (EN / தமிழ்) *</label>
            <input value={devoteeName} onChange={(e) => setDevoteeName(e.target.value)} placeholder="e.g., முருகன் / Murugan" className="h-9 w-full rounded-md border bg-background px-2.5 text-xs font-tamil" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><label className="mb-1 block text-xs font-medium">Nakshatra</label><input value={nakshatra} onChange={(e) => setNakshatra(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs" /></div>
            <div><label className="mb-1 block text-xs font-medium">Rasi</label><input value={rasi} onChange={(e) => setRasi(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs" /></div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="mb-1 block text-xs font-medium">Gothram</label><input value={gothram} onChange={(e) => setGothram(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs" /></div>
            <div><label className="mb-1 block text-xs font-medium">Qty</label><input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="h-9 w-full rounded-md border bg-background px-2 text-xs" /></div>
            <div><label className="mb-1 block text-xs font-medium">Fee (₹)</label><input type="number" value={fee} onChange={(e) => setFee(Number(e.target.value))} className="h-9 w-full rounded-md border bg-background px-2 text-xs" /></div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Payment Method</label>
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
              <option>Cash</option><option>UPI</option><option>Card</option>
            </select>
          </div>
          <button type="submit" className="h-9 w-full rounded-md bg-temple-maroon text-xs font-semibold text-temple-ivory hover:bg-temple-maroon-dark">
            Issue Ticket — {formatINR(fee * qty)}
          </button>
        </form>

        <div className="lg:col-span-3">
          <DataTable
            data={todayArchana}
            exportName="today-archana"
            exportTitle="Today's Archana List"
            columns={[
              { accessorKey: 'refNo', header: 'Ticket' },
              { accessorKey: 'devoteeName', header: 'Devotee' },
              { accessorKey: 'nakshatra', header: 'Nakshatra' },
              { accessorKey: 'rasi', header: 'Rasi' },
              { accessorKey: 'totalAmount', header: 'Amount', cell: ({ getValue }) => formatINR(Number(getValue())) },
              { accessorKey: 'bookingStatus', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
            ]}
          />
        </div>
      </div>
      <ReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} receipt={receipt} />
    </div>
  );
}

export function DarshanReservationsPage() {
  return (
    <GenericEntityPage
      title="Darshan Reservations"
      subtitle="Time-slot darshan tokens and queue management (Demonstration tickets only)."
      breadcrumbGroup="Pooja & Darshan"
      table={db.darshanReservations}
      prefix="DR"
      columns={[
        { accessorKey: 'refNo', header: 'Booking ID' },
        { accessorKey: 'devoteeName', header: 'Devotee' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'reservationDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'timeSlot', header: 'Slot' },
        { accessorKey: 'visitorCount', header: 'Visitors' },
        { accessorKey: 'queueToken', header: 'Token' },
        { accessorKey: 'totalAmount', header: 'Fee', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'devoteeName', label: 'Devotee Name', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['General Darshan', 'Special Darshan', 'Group Darshan', 'Festival Darshan', 'Assisted Access'], required: true },
        { name: 'reservationDate', label: 'Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'timeSlot', label: 'Time Slot', type: 'select', options: ['06:00 - 07:00', '08:00 - 09:00', '10:00 - 11:00', '17:00 - 18:00', '19:00 - 20:00'], required: true },
        { name: 'visitorCount', label: 'Visitors', type: 'number', defaultValue: 1, required: true },
        { name: 'feePerVisitor', label: 'Fee / Visitor (₹)', type: 'number', defaultValue: 0 },
        { name: 'totalAmount', label: 'Total Amount (₹)', type: 'number', defaultValue: 0 },
        { name: 'queueToken', label: 'Queue Token', defaultValue: 'Q-50' },
        { name: 'status', label: 'Status', type: 'select', options: ['Confirmed', 'Checked In', 'Completed', 'Cancelled'], defaultValue: 'Confirmed' },
      ]}
    />
  );
}

export function BookingCounterPage() {
  const sessions = useLiveQuery(() => db.counterSessions.orderBy('openedAt').reverse().toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Booking Counter Sessions" subtitle="Expected cash = Opening cash + confirmed cash receipts - cash refunds - cash withdrawals." breadcrumbs={[{ label: 'Pooja & Darshan' }, { label: 'Booking Counter' }]} />
      <DataTable
        data={sessions}
        exportName="counter-sessions"
        exportTitle="Counter Sessions"
        columns={[
          { accessorKey: 'refNo', header: 'Session' },
          { accessorKey: 'counterName', header: 'Counter' },
          { accessorKey: 'employeeName', header: 'Staff' },
          { accessorKey: 'openingCash', header: 'Opening', cell: ({ getValue }) => formatINR(Number(getValue())) },
          { accessorKey: 'cashReceipts', header: 'Cash In', cell: ({ getValue }) => formatINR(Number(getValue())) },
          { accessorKey: 'nonCashReceipts', header: 'Non-Cash', cell: ({ getValue }) => formatINR(Number(getValue())) },
          {
            id: 'expected',
            header: 'Expected Cash',
            cell: ({ row }) => {
              const s = row.original;
              return <span className="font-semibold tabular-nums">{formatINR(calculateCounterExpectedCash(s.openingCash, s.cashReceipts, s.cashRefunds, s.cashWithdrawals))}</span>;
            },
          },
          { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        ]}
      />
    </div>
  );
}

export function BookingCalendarPage() {
  const bookings = useLiveQuery(() => db.poojaBookings.filter((b) => !b.isArchived).limit(60).toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Booking Calendar" subtitle="Chronological view of upcoming pooja and seva reservations." breadcrumbs={[{ label: 'Pooja & Darshan' }, { label: 'Calendar' }]} />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {bookings.slice(0, 24).map((b) => (
          <div key={b.id} className="rounded-lg border bg-card p-3 text-xs">
            <div className="flex justify-between items-start gap-2">
              <span className="font-semibold truncate">{b.serviceName}</span>
              <StatusBadge status={b.bookingStatus} />
            </div>
            <p className="mt-1 text-muted-foreground">{b.devoteeName}</p>
            <p className="mt-1 text-[11px] font-medium text-temple-maroon dark:text-amber-300">{formatDate(b.poojaDate)} • {b.timeSlot}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
