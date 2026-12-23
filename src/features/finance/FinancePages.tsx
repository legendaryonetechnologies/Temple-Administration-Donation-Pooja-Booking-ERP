import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { db } from '@/database/db';
import { validateJournalLines } from '@/services/erp.service';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { Modal } from '@/components/common/Modal';
import { formatINR, formatDate, todayISO, generateId, getFinancialYear } from '@/utils/format';

export function IncomeRecordsPage() {
  const donations = useLiveQuery(() => db.donations.filter((d) => d.status === 'Confirmed').toArray(), []) ?? [];
  const bookings = useLiveQuery(() => db.poojaBookings.filter((b) => b.paymentStatus === 'Paid').toArray(), []) ?? [];
  const rows = useMemo(() => [
    ...donations.map((d) => ({ refNo: d.receiptNo ?? d.refNo, date: d.donationDate, source: 'Donation', category: d.category, amount: d.amount, method: d.paymentMethod })),
    ...bookings.slice(0, 200).map((b) => ({ refNo: b.receiptNo ?? b.refNo, date: b.poojaDate, source: 'Pooja Booking', category: b.serviceCategory, amount: b.paidAmount, method: b.paymentMethod })),
  ].sort((a, b) => b.date.localeCompare(a.date)), [donations, bookings]);

  return (
    <div className="space-y-4">
      <PageHeader title="Income Records" subtitle="Consolidated view of confirmed donations and paid pooja bookings." breadcrumbs={[{ label: 'Finance' }, { label: 'Income Records' }]} />
      <DataTable
        data={rows}
        exportName="income-records"
        exportTitle="Temple Income Register"
        columns={[
          { accessorKey: 'refNo', header: 'Ref / Receipt' },
          { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'source', header: 'Source' },
          { accessorKey: 'category', header: 'Category' },
          { accessorKey: 'method', header: 'Method' },
          { accessorKey: 'amount', header: 'Amount', cell: ({ getValue }) => <span className="font-semibold tabular-nums text-emerald-700">{formatINR(Number(getValue()))}</span> },
        ]}
      />
    </div>
  );
}

export function ExpensesPage() {
  return (
    <GenericEntityPage
      title="Expense Records"
      subtitle="Draft -> Submitted -> Under Review -> Approved -> Payment Recorded -> Completed."
      breadcrumbGroup="Finance"
      table={db.expenses}
      prefix="EXP"
      columns={[
        { accessorKey: 'refNo', header: 'Voucher' },
        { accessorKey: 'expenseDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'description', header: 'Description' },
        { accessorKey: 'vendorName', header: 'Vendor' },
        { accessorKey: 'fundName', header: 'Fund' },
        { accessorKey: 'amount', header: 'Amount', cell: ({ getValue }) => <span className="font-semibold tabular-nums">{formatINR(Number(getValue()))}</span> },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'expenseDate', label: 'Expense Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['Pooja Materials', 'Priest Remuneration', 'Employee Salaries', 'Annadanam', 'Kitchen Expenses', 'Festival Expenses', 'Maintenance', 'Electricity', 'Water', 'Administrative Expenses', 'Procurement'], required: true },
        { name: 'description', label: 'Description', required: true },
        { name: 'vendorName', label: 'Vendor' },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { name: 'paymentMethod', label: 'Payment Method', type: 'select', options: ['NEFT', 'UPI', 'Cash', 'Cheque', 'Bank Transfer'], defaultValue: 'NEFT' },
        { name: 'fundName', label: 'Fund Name', defaultValue: 'General Temple Fund' },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Under Review', 'Approved', 'Payment Recorded', 'Completed', 'Rejected'], defaultValue: 'Submitted' },
      ]}
    />
  );
}

export function FundsPage() {
  return (
    <GenericEntityPage
      title="Fund Management"
      subtitle="Distinguishes received, allocated, committed, spent, and available fund balances."
      breadcrumbGroup="Finance"
      table={db.funds}
      prefix="FND"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Fund Name' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'receivedAmount', header: 'Received', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'committedAmount', header: 'Committed', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'spentAmount', header: 'Spent', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'availableBalance', header: 'Available', cell: ({ getValue }) => <span className="font-bold tabular-nums text-emerald-700">{formatINR(Number(getValue()))}</span> },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Fund Name', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['General Temple Fund', 'Annadanam Fund', 'Festival Fund', 'Temple Development Fund', 'Renovation Fund', 'Restricted Donation Fund', 'Corpus Fund'], required: true },
        { name: 'openingBalance', label: 'Opening Balance (₹)', type: 'number', defaultValue: 0 },
        { name: 'availableBalance', label: 'Available Balance (₹)', type: 'number', defaultValue: 0 },
        { name: 'isRestricted', label: 'Restricted Fund', type: 'checkbox' },
        { name: 'purpose', label: 'Purpose', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Frozen'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function BudgetsPage() {
  return (
    <GenericEntityPage
      title="Budgets"
      subtitle="Annual temple, festival, Annadanam, and maintenance budget tracking."
      breadcrumbGroup="Finance"
      table={db.budgets}
      prefix="BDG"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'title', header: 'Budget Title' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'approvedAmount', header: 'Approved', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'actualAmount', header: 'Actual', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'remainingAmount', header: 'Remaining', cell: ({ getValue }) => <span className="font-semibold tabular-nums">{formatINR(Number(getValue()))}</span> },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'title', label: 'Budget Title', required: true },
        { name: 'category', label: 'Category', required: true },
        { name: 'financialYear', label: 'Financial Year', defaultValue: getFinancialYear() },
        { name: 'approvedAmount', label: 'Approved Amount (₹)', type: 'number', required: true },
        { name: 'actualAmount', label: 'Actual Spent (₹)', type: 'number', defaultValue: 0 },
        { name: 'remainingAmount', label: 'Remaining (₹)', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Approved', 'Revised', 'Closed'], defaultValue: 'Approved' },
      ]}
    />
  );
}

export function JournalEntriesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [narration, setNarration] = useState('');
  const [amount, setAmount] = useState(5000);
  const [drAccId, setDrAccId] = useState('');
  const [crAccId, setCrAccId] = useState('');

  const journals = useLiveQuery(() => db.journalEntries.orderBy('date').reverse().toArray(), []) ?? [];
  const accounts = useLiveQuery(() => db.ledgerAccounts.toArray(), []) ?? [];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const dr = accounts.find((a) => a.id === drAccId) ?? accounts[0];
    const cr = accounts.find((a) => a.id === crAccId) ?? accounts[6];
    if (!dr || !cr) return;
    const lines = [
      { accountId: dr.id, accountCode: dr.code, accountName: dr.name, debit: Number(amount), credit: 0 },
      { accountId: cr.id, accountCode: cr.code, accountName: cr.name, debit: 0, credit: Number(amount) },
    ];
    const check = validateJournalLines(lines);
    if (!check.valid) {
      toast.error(check.error);
      return;
    }
    const now = new Date().toISOString();
    const fy = getFinancialYear();
    await db.journalEntries.add({
      id: generateId(),
      refNo: `JV-${fy}-${Date.now().toString().slice(-4)}`,
      templeId: 'tpl-1',
      date: todayISO(),
      financialYear: fy,
      narration: narration || 'Manual balanced journal entry',
      lines,
      totalDebit: check.totalDebit,
      totalCredit: check.totalCredit,
      status: 'Posted',
      createdAt: now,
      updatedAt: now,
      createdBy: 'Accountant Demo',
      updatedBy: 'Accountant Demo',
      isArchived: false,
    });
    toast.success('Balanced journal entry posted.');
    setModalOpen(false);
    setNarration('');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Journal Entries"
        subtitle="Double-entry validation enforces Total Debits = Total Credits on every voucher."
        breadcrumbs={[{ label: 'Finance' }, { label: 'Journal Entries' }]}
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory">
            <Plus className="h-3.5 w-3.5" /> New Journal Entry
          </button>
        }
      />
      <DataTable
        data={journals}
        exportName="journal-entries"
        exportTitle="Journal Entries"
        columns={[
          { accessorKey: 'refNo', header: 'Voucher' },
          { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'narration', header: 'Narration' },
          { accessorKey: 'totalDebit', header: 'Debit', cell: ({ getValue }) => <span className="tabular-nums font-medium">{formatINR(Number(getValue()))}</span> },
          { accessorKey: 'totalCredit', header: 'Credit', cell: ({ getValue }) => <span className="tabular-nums font-medium">{formatINR(Number(getValue()))}</span> },
          { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        ]}
      />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Post Balanced Journal Entry" size="md">
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Debit Account</label>
            <select value={drAccId} onChange={(e) => setDrAccId(e.target.value)} className="h-9 w-full rounded border bg-background px-2 text-xs">
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.code} — {a.name} ({a.type})</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Credit Account</label>
            <select value={crAccId} onChange={(e) => setCrAccId(e.target.value)} className="h-9 w-full rounded border bg-background px-2 text-xs">
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.code} — {a.name} ({a.type})</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Amount (₹)</label>
            <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="h-9 w-full rounded border bg-background px-2 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Narration</label>
            <input value={narration} onChange={(e) => setNarration(e.target.value)} required placeholder="Describe transaction…" className="h-9 w-full rounded border bg-background px-2 text-xs" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-8 rounded border px-3 text-xs">Cancel</button>
            <button type="submit" className="h-8 rounded bg-temple-maroon px-4 text-xs font-medium text-white">Post Voucher</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function BankReconciliationPage() {
  const txns = useLiveQuery(() => db.bankTransactions.orderBy('txnDate').reverse().toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Bank Reconciliation" subtitle="Synthetic local bank statement matching. No real bank connection." breadcrumbs={[{ label: 'Finance' }, { label: 'Bank Reconciliation' }]} />
      <DataTable
        data={txns}
        exportName="bank-reconciliation"
        exportTitle="Bank Reconciliation"
        columns={[
          { accessorKey: 'refNo', header: 'Ref' },
          { accessorKey: 'txnDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'description', header: 'Description' },
          { accessorKey: 'reference', header: 'UTR / Ref' },
          { accessorKey: 'type', header: 'Type' },
          { accessorKey: 'amount', header: 'Amount', cell: ({ getValue }) => formatINR(Number(getValue())) },
          { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        ]}
      />
    </div>
  );
}

export function FinancialStatementsPage() {
  const accounts = useLiveQuery(() => db.ledgerAccounts.toArray(), []) ?? [];
  const income = accounts.filter((a) => a.type === 'Income');
  const expense = accounts.filter((a) => a.type === 'Expense');
  const assets = accounts.filter((a) => a.type === 'Asset');
  const liabilities = accounts.filter((a) => a.type === 'Liability' || a.type === 'Equity');

  const totalInc = income.reduce((s, a) => s + a.currentBalance, 0);
  const totalExp = expense.reduce((s, a) => s + a.currentBalance, 0);
  const totalAssets = assets.reduce((s, a) => s + a.currentBalance, 0);
  const totalLiabEq = liabilities.reduce((s, a) => s + a.currentBalance, 0);

  return (
    <div className="space-y-4">
      <PageHeader title="Financial Statements & Trial Balance" subtitle="Derived directly from ledger accounts (Demonstration data — not audited)." breadcrumbs={[{ label: 'Finance' }, { label: 'Financial Statements' }]} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-heading text-sm font-semibold mb-3">Income &amp; Expenditure Statement</h3>
          <div className="space-y-1.5 text-xs">
            <p className="font-bold text-emerald-700">Income</p>
            {income.map((a) => <div key={a.id} className="flex justify-between"><span>{a.name}</span><span className="tabular-nums">{formatINR(a.currentBalance)}</span></div>)}
            <div className="flex justify-between border-t pt-1 font-bold"><span>Total Income</span><span className="tabular-nums">{formatINR(totalInc)}</span></div>
            <p className="font-bold text-rose-700 pt-2">Expenditure</p>
            {expense.map((a) => <div key={a.id} className="flex justify-between"><span>{a.name}</span><span className="tabular-nums">{formatINR(a.currentBalance)}</span></div>)}
            <div className="flex justify-between border-t pt-1 font-bold"><span>Total Expenditure</span><span className="tabular-nums">{formatINR(totalExp)}</span></div>
            <div className="flex justify-between rounded bg-accent px-2 py-1.5 font-heading font-bold">
              <span>Net Surplus</span>
              <span className="tabular-nums text-temple-maroon dark:text-amber-300">{formatINR(totalInc - totalExp)}</span>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-heading text-sm font-semibold mb-3">Balance Sheet Summary</h3>
          <div className="space-y-1.5 text-xs">
            <p className="font-bold text-temple-maroon dark:text-amber-300">Assets</p>
            {assets.map((a) => <div key={a.id} className="flex justify-between"><span>{a.name}</span><span className="tabular-nums">{formatINR(a.currentBalance)}</span></div>)}
            <div className="flex justify-between border-t pt-1 font-bold"><span>Total Assets</span><span className="tabular-nums">{formatINR(totalAssets)}</span></div>
            <p className="font-bold text-temple-gold pt-2">Liabilities &amp; Corpus</p>
            {liabilities.map((a) => <div key={a.id} className="flex justify-between"><span>{a.name}</span><span className="tabular-nums">{formatINR(a.currentBalance)}</span></div>)}
            <div className="flex justify-between border-t pt-1 font-bold"><span>Total Liabilities &amp; Corpus</span><span className="tabular-nums">{formatINR(totalLiabEq)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
