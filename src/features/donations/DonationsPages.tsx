import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Receipt, CheckCircle2, Calculator } from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { recordDonationWithReceipt, calculateDenominationTotal, approveHundialCollection } from '@/services/erp.service';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { ReceiptModal, type ReceiptData } from '@/components/printable/ReceiptModal';
import { GenericEntityPage } from '@/components/common/GenericEntityPage';
import { formatINR, formatDate, todayISO, generateId } from '@/utils/format';
import type { Donation, DonationCategory, PaymentMethod } from '@/types/models';

export function DonationsPage() {
  const selectedTempleId = useAppStore((s) => s.selectedTempleId);
  const [modalOpen, setModalOpen] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const donations = useLiveQuery(() => db.donations.orderBy('donationDate').reverse().toArray(), []) ?? [];
  const funds = useLiveQuery(() => db.funds.filter((f) => !f.isArchived).toArray(), []) ?? [];
  const temples = useLiveQuery(() => db.temples.toArray(), []) ?? [];

  const filtered = useMemo(
    () => donations.filter((d) => !d.isArchived && (selectedTempleId === 'ALL' || d.templeId === selectedTempleId)),
    [donations, selectedTempleId],
  );

  const [donorName, setDonorName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [category, setCategory] = useState<DonationCategory>('General Donation');
  const [fundId, setFundId] = useState('');
  const [amount, setAmount] = useState(1000);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [status, setStatus] = useState<Donation['status']>('Confirmed');
  const [transactionRef, setTransactionRef] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const fund = funds.find((f) => f.id === fundId) ?? funds[0];
    if (!fund) {
      toast.error('Please select a target fund.');
      return;
    }
    if (amount <= 0) {
      toast.error('Donation amount must be greater than zero.');
      return;
    }
    const { donation, receipt: rec } = await recordDonationWithReceipt({
      templeId: fund.templeId,
      donorName: isAnonymous ? 'Anonymous Devotee' : donorName || 'Walk-in Donor',
      isAnonymous,
      donationDate: todayISO(),
      category,
      fundId: fund.id,
      fundName: fund.name,
      amount: Number(amount),
      paymentMethod,
      transactionRef: transactionRef || undefined,
      purpose: category,
      status,
      isRestricted: fund.isRestricted,
    });
    toast.success(`Donation recorded (${rec.receiptNo}). Fund updated.`);
    setModalOpen(false);
    setReceipt({
      title: 'Donation Receipt (Demonstration)',
      receiptNo: rec.receiptNo,
      templeName: rec.templeName,
      partyName: rec.donorName,
      date: rec.donationDate,
      purpose: rec.purpose,
      amount: rec.amount,
      paymentMethod: rec.paymentMethod,
      reference: rec.transactionRef,
      signatory: rec.authorizedSignatory,
      qrValue: `DEMO-REC-${donation.refNo}`,
    });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="All Donations"
        subtitle="Only confirmed donations credit available fund balances. No real payment gateway is connected."
        breadcrumbs={[{ label: 'Donations' }, { label: 'All Donations' }]}
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory hover:bg-temple-maroon-dark dark:bg-temple-gold dark:text-[#1A1715]"
          >
            <Plus className="h-3.5 w-3.5" /> Record Donation
          </button>
        }
      />

      <DataTable
        data={filtered}
        exportName="donations"
        exportTitle="Temple Donations Register"
        columns={[
          { accessorKey: 'receiptNo', header: 'Receipt No' },
          { accessorKey: 'donorName', header: 'Donor' },
          { accessorKey: 'donationDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'category', header: 'Category' },
          { accessorKey: 'fundName', header: 'Fund' },
          { accessorKey: 'amount', header: 'Amount', cell: ({ getValue }) => <span className="font-semibold tabular-nums">{formatINR(Number(getValue()))}</span> },
          { accessorKey: 'paymentMethod', header: 'Method' },
          { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
          {
            id: 'actions',
            header: 'Receipt',
            enableSorting: false,
            cell: ({ row }) => {
              const d = row.original;
              const t = temples.find((x) => x.id === d.templeId);
              return (
                <button
                  type="button"
                  onClick={() =>
                    setReceipt({
                      title: 'Donation Receipt (Demonstration)',
                      receiptNo: d.receiptNo ?? d.refNo,
                      templeName: t?.name ?? 'LEO Temple (Demo)',
                      partyName: d.donorName,
                      date: d.donationDate,
                      purpose: d.purpose,
                      amount: d.amount,
                      paymentMethod: d.paymentMethod,
                      reference: d.transactionRef,
                      signatory: t?.authorizedSignatory ?? 'Authorized Signatory',
                      qrValue: `DEMO-REC-${d.refNo}`,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] hover:bg-muted"
                >
                  <Receipt className="h-3 w-3" /> View
                </button>
              );
            },
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Temple Donation" size="md">
        <form onSubmit={handleSave} className="space-y-3">
          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
            Anonymous Donation
          </label>
          {!isAnonymous && (
            <div>
              <label className="mb-1 block text-xs font-medium">Donor Name *</label>
              <input value={donorName} onChange={(e) => setDonorName(e.target.value)} required className="h-9 w-full rounded-md border bg-background px-2.5 text-xs" />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as DonationCategory)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
                {['General Donation', 'Annadanam Donation', 'Temple Development', 'Festival Donation', 'Renovation Fund', 'Goshala Support', 'Corpus Fund', 'Anonymous Donation'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Target Fund</label>
              <select value={fundId} onChange={(e) => setFundId(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
                {funds.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Amount (₹) *</label>
              <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="h-9 w-full rounded-md border bg-background px-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Payment Method</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
                {['Cash', 'UPI', 'NEFT', 'RTGS', 'Bank Transfer', 'Cheque'].map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Reference / UTR</label>
              <input value={transactionRef} onChange={(e) => setTransactionRef(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Confirmation Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as Donation['status'])} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
                <option value="Confirmed">Confirmed</option>
                <option value="Pending Confirmation">Pending Confirmation</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-8 rounded-md border px-4 text-xs">Cancel</button>
            <button type="submit" className="h-8 rounded-md bg-temple-maroon px-4 text-xs font-medium text-temple-ivory">Save &amp; Generate Receipt</button>
          </div>
        </form>
      </Modal>

      <ReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} receipt={receipt} />
    </div>
  );
}

export function DonationReceiptsPage() {
  const receipts = useLiveQuery(() => db.donationReceipts.orderBy('donationDate').reverse().toArray(), []) ?? [];
  const [selected, setSelected] = useState<ReceiptData | null>(null);
  return (
    <div className="space-y-4">
      <PageHeader title="Donation Receipts" subtitle="Historical snapshot of issued demonstration donation receipts with QR verification." breadcrumbs={[{ label: 'Donations' }, { label: 'Receipts' }]} />
      <DataTable
        data={receipts}
        exportName="donation-receipts"
        exportTitle="Donation Receipts"
        columns={[
          { accessorKey: 'receiptNo', header: 'Receipt No' },
          { accessorKey: 'donorName', header: 'Donor' },
          { accessorKey: 'donationDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'category', header: 'Category' },
          { accessorKey: 'amount', header: 'Amount', cell: ({ getValue }) => <span className="tabular-nums font-medium">{formatINR(Number(getValue()))}</span> },
          { accessorKey: 'paymentMethod', header: 'Method' },
          { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
          {
            id: 'view',
            header: 'Print',
            enableSorting: false,
            cell: ({ row }) => {
              const r = row.original;
              return (
                <button
                  type="button"
                  onClick={() =>
                    setSelected({
                      title: 'Donation Receipt (Demonstration)',
                      receiptNo: r.receiptNo,
                      templeName: r.templeName,
                      partyName: r.donorName,
                      date: r.donationDate,
                      purpose: r.purpose,
                      amount: r.amount,
                      paymentMethod: r.paymentMethod,
                      reference: r.transactionRef,
                      signatory: r.authorizedSignatory,
                      qrValue: `DEMO-REC-${r.receiptNo}`,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] hover:bg-muted"
                >
                  <Receipt className="h-3 w-3" /> Print
                </button>
              );
            },
          },
        ]}
      />
      <ReceiptModal open={Boolean(selected)} onClose={() => setSelected(null)} receipt={selected} />
    </div>
  );
}

export function HundialCollectionsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [coinTotal, setCoinTotal] = useState(0);
  const [denoms, setDenoms] = useState([
    { denomination: 500, label: '₹500', quantity: 0 },
    { denomination: 200, label: '₹200', quantity: 0 },
    { denomination: 100, label: '₹100', quantity: 0 },
    { denomination: 50, label: '₹50', quantity: 0 },
    { denomination: 20, label: '₹20', quantity: 0 },
    { denomination: 10, label: '₹10', quantity: 0 },
  ]);
  const collections = useLiveQuery(() => db.hundialCollections.orderBy('countingDate').reverse().toArray(), []) ?? [];
  const hundials = useLiveQuery(() => db.hundials.toArray(), []) ?? [];

  const calc = calculateDenominationTotal(denoms);
  const grandTotal = calc.noteTotal + (Number(coinTotal) || 0);

  const handleSave = async () => {
    const h = hundials[0];
    const now = new Date().toISOString();
    await db.hundialCollections.add({
      id: generateId(),
      refNo: `HC-${Date.now().toString().slice(-5)}`,
      hundialId: h?.id ?? 'hun-1',
      hundialName: h?.name ?? 'Main Hundial',
      templeId: h?.templeId ?? 'tpl-1',
      countingDate: todayISO(),
      authorizedStaff: ['Cashier Staff', 'Clerk'],
      witnesses: ['Trustee Representative'],
      denominations: calc.rows,
      noteTotal: calc.noteTotal,
      coinTotal: Number(coinTotal) || 0,
      totalAmount: grandTotal,
      expectedDeposit: grandTotal,
      variance: 0,
      reviewStatus: 'Under Review',
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      isArchived: false,
    });
    toast.success(`Hundial count recorded: ${formatINR(grandTotal)}`);
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Hundial Collections"
        subtitle="Controlled denomination counting register with witness review and deposit tracking."
        breadcrumbs={[{ label: 'Donations' }, { label: 'Hundial Collections' }]}
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory hover:bg-temple-maroon-dark"
          >
            <Calculator className="h-3.5 w-3.5" /> New Denomination Count
          </button>
        }
      />

      <DataTable
        data={collections}
        exportName="hundial-collections"
        exportTitle="Hundial Collections"
        columns={[
          { accessorKey: 'refNo', header: 'Ref' },
          { accessorKey: 'hundialName', header: 'Hundial' },
          { accessorKey: 'countingDate', header: 'Counting Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'noteTotal', header: 'Notes', cell: ({ getValue }) => formatINR(Number(getValue())) },
          { accessorKey: 'coinTotal', header: 'Coins', cell: ({ getValue }) => formatINR(Number(getValue())) },
          { accessorKey: 'totalAmount', header: 'Total', cell: ({ getValue }) => <span className="font-bold tabular-nums">{formatINR(Number(getValue()))}</span> },
          { accessorKey: 'reviewStatus', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
          {
            id: 'actions',
            header: 'Approve',
            enableSorting: false,
            cell: ({ row }) =>
              row.original.reviewStatus === 'Under Review' || row.original.reviewStatus === 'Counting' ? (
                <button
                  type="button"
                  onClick={async () => {
                    await approveHundialCollection(row.original.id);
                    toast.success('Hundial collection approved.');
                  }}
                  className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] text-emerald-700 hover:bg-emerald-50"
                >
                  <CheckCircle2 className="h-3 w-3" /> Approve
                </button>
              ) : (
                <span className="text-[11px] text-muted-foreground">—</span>
              ),
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Hundial Denomination Calculator" size="md">
        <div className="space-y-2">
          {denoms.map((d, idx) => (
            <div key={d.denomination} className="grid grid-cols-3 items-center gap-3 text-xs">
              <span className="font-semibold">{d.label} Note</span>
              <input
                type="number"
                min={0}
                value={d.quantity}
                onChange={(e) => {
                  const v = Number(e.target.value) || 0;
                  setDenoms((prev) => prev.map((x, i) => (i === idx ? { ...x, quantity: v } : x)));
                }}
                className="h-8 rounded border bg-background px-2 text-right tabular-nums"
              />
              <span className="text-right font-medium tabular-nums">{formatINR(d.denomination * d.quantity)}</span>
            </div>
          ))}
          <div className="grid grid-cols-3 items-center gap-3 border-t pt-2 text-xs">
            <span className="font-semibold">Coins Total (₹)</span>
            <input
              type="number"
              min={0}
              value={coinTotal}
              onChange={(e) => setCoinTotal(Number(e.target.value) || 0)}
              className="h-8 rounded border bg-background px-2 text-right tabular-nums"
            />
            <span className="text-right font-medium tabular-nums">{formatINR(coinTotal)}</span>
          </div>
          <div className="flex justify-between rounded-md bg-muted/60 px-3 py-2 font-heading text-sm font-bold">
            <span>Grand Total</span>
            <span className="text-temple-maroon tabular-nums">{formatINR(grandTotal)}</span>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-8 rounded-md border px-4 text-xs">Cancel</button>
            <button type="button" onClick={handleSave} className="h-8 rounded-md bg-temple-maroon px-4 text-xs font-medium text-temple-ivory">Save Count</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function UbayamPage() {
  return (
    <GenericEntityPage
      title="Ubayam Management"
      subtitle="Pooja, Abhishekam, Annadanam & Festival Ubayam sponsorship reservations."
      breadcrumbGroup="Donations"
      table={db.ubayams}
      prefix="UBY"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'sponsorName', header: 'Sponsor' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'sponsoredDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'amount', header: 'Committed', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'receivedAmount', header: 'Received', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'outstandingAmount', header: 'Balance', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'sponsorName', label: 'Sponsor Name', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['Daily Pooja Ubayam', 'Abhishekam Ubayam', 'Annadanam Ubayam', 'Festival Ubayam', 'Alangaram Ubayam', 'Procession Sponsorship'], required: true },
        { name: 'sponsoredDate', label: 'Sponsored Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { name: 'receivedAmount', label: 'Received (₹)', type: 'number', defaultValue: 0 },
        { name: 'coordinator', label: 'Coordinator' },
        { name: 'status', label: 'Status', type: 'select', options: ['Enquiry', 'Reserved', 'Pending Payment', 'Confirmed', 'Completed', 'Cancelled'], defaultValue: 'Reserved' },
      ]}
    />
  );
}

export function SponsorshipsPage() {
  return (
    <GenericEntityPage
      title="Sponsorships"
      subtitle="Festival, floral alangaram, procession, and Annadanam sponsorships."
      breadcrumbGroup="Donations"
      table={db.sponsorships}
      prefix="SPN"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'sponsorName', header: 'Sponsor' },
        { accessorKey: 'sponsorshipType', header: 'Type' },
        { accessorKey: 'eventDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'committedAmount', header: 'Committed', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'paidAmount', header: 'Paid', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'sponsorName', label: 'Sponsor Name', required: true },
        { name: 'sponsorshipType', label: 'Type', required: true },
        { name: 'eventDate', label: 'Event Date', type: 'date', defaultValue: todayISO() },
        { name: 'committedAmount', label: 'Committed (₹)', type: 'number', required: true },
        { name: 'paidAmount', label: 'Paid (₹)', type: 'number', defaultValue: 0 },
        { name: 'purpose', label: 'Purpose' },
        { name: 'status', label: 'Status', type: 'select', options: ['Committed', 'Partially Paid', 'Confirmed', 'Completed', 'Cancelled'], defaultValue: 'Committed' },
      ]}
    />
  );
}

export function InKindDonationsPage() {
  return (
    <GenericEntityPage
      title="In-Kind Donations"
      subtitle="Rice, groceries, flowers, ghee, and material donations. Estimated valuation never inflates cash balances."
      breadcrumbGroup="Donations"
      table={db.inKindDonations}
      prefix="IKD"
      columns={[
        { accessorKey: 'refNo', header: 'Ref' },
        { accessorKey: 'donorName', header: 'Donor' },
        { accessorKey: 'itemName', header: 'Item' },
        { accessorKey: 'quantity', header: 'Qty' },
        { accessorKey: 'unit', header: 'Unit' },
        { accessorKey: 'condition', header: 'Condition' },
        { accessorKey: 'estimatedValuation', header: 'Est. Value (Non-Cash)', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'donationDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
      ]}
      fields={[
        { name: 'donorName', label: 'Donor Name', required: true },
        { name: 'itemName', label: 'Item Name', required: true },
        { name: 'quantity', label: 'Quantity', type: 'number', required: true },
        { name: 'unit', label: 'Unit', required: true },
        { name: 'condition', label: 'Condition', type: 'select', options: ['Fresh', 'Good', 'Sealed', 'Usable'], defaultValue: 'Good' },
        { name: 'estimatedValuation', label: 'Estimated Valuation (₹)', type: 'number' },
        { name: 'intendedUse', label: 'Intended Use' },
        { name: 'donationDate', label: 'Date', type: 'date', defaultValue: todayISO() },
      ]}
    />
  );
}
