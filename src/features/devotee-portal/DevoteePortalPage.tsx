import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Flame, HandCoins, CalendarDays, Receipt } from 'lucide-react';
import { db } from '@/database/db';
import { createPoojaBooking, recordDonationWithReceipt } from '@/services/erp.service';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ReceiptModal, type ReceiptData } from '@/components/printable/ReceiptModal';
import { formatINR, formatDate, todayISO } from '@/utils/format';

export function DevoteePortalPage() {
  const devotees = useLiveQuery(() => db.devotees.limit(20).toArray(), []) ?? [];
  const services = useLiveQuery(() => db.religiousServices.filter((s) => s.status === 'Active').limit(12).toArray(), []) ?? [];
  const festivals = useLiveQuery(() => db.festivals.filter((f) => !f.isArchived).limit(6).toArray(), []) ?? [];
  const funds = useLiveQuery(() => db.funds.limit(5).toArray(), []) ?? [];

  const [devoteeId, setDevoteeId] = useState('');
  const [tab, setTab] = useState<'services' | 'bookings' | 'donate' | 'festivals'>('services');
  const [donAmount, setDonAmount] = useState(500);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const activeDevotee = devotees.find((d) => d.id === devoteeId) ?? devotees[0];
  const myBookings = useLiveQuery(
    async () => (activeDevotee ? db.poojaBookings.where('devoteeId').equals(activeDevotee.id).toArray() : []),
    [activeDevotee?.id],
  ) ?? [];

  const handleBookService = async (serviceId: string) => {
    const srv = services.find((s) => s.id === serviceId);
    if (!srv || !activeDevotee) return;
    try {
      const bk = await createPoojaBooking({
        templeId: srv.templeId,
        shrineId: srv.shrineId,
        serviceId: srv.id,
        serviceCategory: srv.category,
        serviceName: srv.name,
        devoteeId: activeDevotee.id,
        devoteeName: activeDevotee.name,
        bookingDate: todayISO(),
        poojaDate: todayISO(),
        timeSlot: srv.timeSlots[0] ?? '08:00',
        participants: 1,
        participantNames: [activeDevotee.name],
        quantity: 1,
        unitFee: srv.fee,
        additionalCharges: 0,
        discount: 0,
        totalAmount: srv.fee,
        paidAmount: srv.fee,
        refundedAmount: 0,
        paymentMethod: 'UPI',
        paymentStatus: 'Paid',
        bookingStatus: 'Confirmed',
      });
      toast.success(`Demo booking confirmed: ${bk.refNo}`);
      setReceipt({
        title: 'Devotee Portal Booking Slip (Demo)',
        receiptNo: bk.refNo,
        templeName: 'LEO Temple ERP (Demo)',
        partyName: activeDevotee.name,
        date: bk.poojaDate,
        purpose: bk.serviceName,
        amount: bk.totalAmount,
        paymentMethod: 'UPI (Simulated)',
        signatory: 'Online Portal (Demo)',
        qrValue: bk.qrToken,
      });
    } catch (err: any) {
      toast.error(err?.message ?? 'Booking failed.');
    }
  };

  const handleDonate = async () => {
    if (!activeDevotee || !funds[0]) return;
    const { receipt: rec } = await recordDonationWithReceipt({
      templeId: funds[0].templeId,
      devoteeId: activeDevotee.id,
      donorName: activeDevotee.name,
      isAnonymous: false,
      donationDate: todayISO(),
      category: 'General Donation',
      fundId: funds[0].id,
      fundName: funds[0].name,
      amount: donAmount,
      paymentMethod: 'UPI',
      purpose: 'Devotee Portal Simulated Donation',
      status: 'Confirmed',
      isRestricted: false,
    });
    toast.success(`Simulated donation recorded (${rec.receiptNo}).`);
    setReceipt({
      title: 'Donation Receipt (Demo Mode)',
      receiptNo: rec.receiptNo,
      templeName: rec.templeName,
      partyName: rec.donorName,
      date: rec.donationDate,
      purpose: rec.purpose,
      amount: rec.amount,
      paymentMethod: 'UPI (Simulated)',
      signatory: rec.authorizedSignatory,
      qrValue: `DEMO-PORTAL-${rec.receiptNo}`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800">
        Devotee Portal — Demo Mode. Simulated reservations only; no real temple booking or payment occurs.
      </div>
      <PageHeader
        title="Devotee Portal"
        subtitle="Self-service experience sharing the same centralized IndexedDB database."
        actions={
          <select value={devoteeId} onChange={(e) => setDevoteeId(e.target.value)} className="h-8 rounded-md border bg-card px-2 text-xs font-medium">
            {devotees.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.city})</option>)}
          </select>
        }
      />

      <div className="flex flex-wrap gap-2 border-b pb-2">
        {[
          { key: 'services', label: 'Available Poojas', icon: Flame },
          { key: 'bookings', label: `My Bookings (${myBookings.length})`, icon: Receipt },
          { key: 'donate', label: 'Simulated Donation', icon: HandCoins },
          { key: 'festivals', label: 'Festival Calendar', icon: CalendarDays },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as any)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium ${tab === t.key ? 'bg-temple-maroon text-temple-ivory' : 'border bg-card hover:bg-muted'}`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'services' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <div key={s.id} className="rounded-lg border bg-card p-4 flex flex-col justify-between text-xs">
              <div>
                <span className="text-[10px] font-semibold uppercase text-temple-gold">{s.category}</span>
                <h3 className="font-heading text-sm font-semibold mt-0.5">{s.name}</h3>
                <p className="font-tamil text-[11px] text-muted-foreground">{s.nameTa}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-heading text-base font-bold tabular-nums text-temple-maroon dark:text-amber-300">{formatINR(s.fee)}</span>
                <button type="button" onClick={() => handleBookService(s.id)} className="h-8 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory hover:bg-temple-maroon-dark">
                  Book (Demo)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-2">
          {myBookings.length === 0 ? (
            <p className="rounded-lg border bg-card p-8 text-center text-xs text-muted-foreground">No bookings yet for {activeDevotee?.name}.</p>
          ) : (
            myBookings.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-3 text-xs">
                <div>
                  <p className="font-semibold">{b.serviceName} ({b.refNo})</p>
                  <p className="text-[11px] text-muted-foreground">{formatDate(b.poojaDate)} • {b.timeSlot}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold tabular-nums">{formatINR(b.totalAmount)}</span>
                  <StatusBadge status={b.bookingStatus} />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'donate' && (
        <div className="max-w-md rounded-lg border bg-card p-5 space-y-3 text-xs">
          <h3 className="font-heading text-sm font-semibold">Record Simulated Offering</h3>
          <div className="flex flex-wrap gap-2">
            {[251, 501, 1001, 2501, 5001].map((amt) => (
              <button key={amt} type="button" onClick={() => setDonAmount(amt)} className={`rounded border px-3 py-1.5 font-semibold tabular-nums ${donAmount === amt ? 'bg-temple-maroon text-white' : ''}`}>
                {formatINR(amt)}
              </button>
            ))}
          </div>
          <input type="number" min={1} value={donAmount} onChange={(e) => setDonAmount(Number(e.target.value))} className="h-9 w-full rounded border bg-background px-2.5 text-xs tabular-nums" />
          <button type="button" onClick={handleDonate} className="h-9 w-full rounded-md bg-temple-maroon text-xs font-semibold text-temple-ivory">
            Submit Simulated Donation ({formatINR(donAmount)})
          </button>
        </div>
      )}

      {tab === 'festivals' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {festivals.map((f) => (
            <div key={f.id} className="rounded-lg border bg-card p-4 text-xs">
              <div className="flex justify-between items-start">
                <h3 className="font-heading text-sm font-semibold">{f.name}</h3>
                <StatusBadge status={f.status} />
              </div>
              <p className="font-tamil text-muted-foreground mt-0.5">{f.nameTa}</p>
              <p className="mt-2 font-medium text-temple-maroon dark:text-amber-300">{formatDate(f.startDate)} – {formatDate(f.endDate)}</p>
            </div>
          ))}
        </div>
      )}

      <ReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} receipt={receipt} />
    </div>
  );
}
