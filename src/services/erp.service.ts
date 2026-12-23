import { db } from '@/database/db';
import { generateId, getFinancialYear, numberToWordsINR, roundMoney } from '@/utils/format';
import type {
  PoojaBooking,
  Donation,
  DonationReceipt,
  DenominationCount,
  JournalLine,
  HundialCollection,
} from '@/types/models';

export async function logActivity(module: string, action: string, description: string, actor = 'Super Administrator', role = 'Super Administrator') {
  const now = new Date().toISOString();
  await db.activityLogs.add({
    id: generateId(),
    refNo: `ACT-${Date.now().toString().slice(-6)}`,
    module,
    action,
    description,
    actor,
    role,
    timestamp: now,
    createdAt: now,
    updatedAt: now,
    createdBy: actor,
    updatedBy: actor,
    isArchived: false,
  });
}

export function calculateDenominationTotal(denominations: { denomination: number; label: string; quantity: number }[]): {
  rows: DenominationCount[];
  noteTotal: number;
} {
  const rows = denominations.map((d) => ({
    ...d,
    quantity: Math.max(0, Math.floor(Number(d.quantity) || 0)),
    total: Math.max(0, Math.floor(Number(d.quantity) || 0)) * d.denomination,
  }));
  const noteTotal = rows.reduce((s, r) => s + r.total, 0);
  return { rows, noteTotal };
}

export function calculateCounterExpectedCash(
  openingCash: number,
  cashReceipts: number,
  cashRefunds: number,
  cashWithdrawals: number,
): number {
  return roundMoney(openingCash + cashReceipts - cashRefunds - cashWithdrawals);
}

export function validateJournalLines(lines: JournalLine[]): { valid: boolean; error?: string; totalDebit: number; totalCredit: number } {
  if (!Array.isArray(lines) || lines.length < 2) {
    return { valid: false, error: 'At least two journal lines are required.', totalDebit: 0, totalCredit: 0 };
  }
  let totalDebit = 0;
  let totalCredit = 0;
  for (const line of lines) {
    if (line.debit < 0 || line.credit < 0) {
      return { valid: false, error: 'Negative debit or credit amounts are not allowed.', totalDebit: 0, totalCredit: 0 };
    }
    if (!line.accountId) {
      return { valid: false, error: 'All lines must reference a valid ledger account.', totalDebit: 0, totalCredit: 0 };
    }
    totalDebit = roundMoney(totalDebit + (Number(line.debit) || 0));
    totalCredit = roundMoney(totalCredit + (Number(line.credit) || 0));
  }
  if (totalDebit <= 0) {
    return { valid: false, error: 'Total journal amount must be greater than zero.', totalDebit, totalCredit };
  }
  if (Math.abs(totalDebit - totalCredit) > 0.001) {
    return { valid: false, error: `Unbalanced journal: Debits (${totalDebit}) must equal Credits (${totalCredit}).`, totalDebit, totalCredit };
  }
  return { valid: true, totalDebit, totalCredit };
}

export async function checkSlotAvailability(serviceId: string, date: string, timeSlot: string, requestedQty: number): Promise<{ available: boolean; remaining: number; capacity: number }> {
  const service = await db.religiousServices.get(serviceId);
  if (!service) return { available: false, remaining: 0, capacity: 0 };
  const existing = await db.poojaBookings
    .where('poojaDate')
    .equals(date)
    .filter((b) => !b.isArchived && b.serviceId === serviceId && b.timeSlot === timeSlot && b.bookingStatus !== 'Cancelled')
    .toArray();
  const used = existing.reduce((sum, b) => sum + (b.quantity || 1), 0);
  const remaining = Math.max(0, service.slotCapacity - used);
  return { available: requestedQty <= remaining, remaining, capacity: service.slotCapacity };
}

export async function createPoojaBooking(input: Omit<PoojaBooking, 'id' | 'refNo' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy' | 'isArchived' | 'qrToken'>): Promise<PoojaBooking> {
  const avail = await checkSlotAvailability(input.serviceId, input.poojaDate, input.timeSlot, input.quantity);
  if (!avail.available) {
    throw new Error(`Insufficient slot capacity. Only ${avail.remaining} of ${avail.capacity} slots remain.`);
  }
  const now = new Date().toISOString();
  const id = generateId();
  const seq = Math.floor(10000 + Math.random() * 89999);
  const refNo = `PB-${seq}`;
  const booking: PoojaBooking = {
    ...input,
    id,
    refNo,
    receiptNo: input.paidAmount > 0 ? `REC-${refNo}` : undefined,
    qrToken: `DEMO-${refNo}`,
    createdAt: now,
    updatedAt: now,
    createdBy: 'Admin Demo',
    updatedBy: 'Admin Demo',
    isArchived: false,
  };
  await db.poojaBookings.add(booking);
  await logActivity('Pooja Booking', 'Created', `Created booking ${refNo} for ${booking.devoteeName} (${booking.serviceName}).`);
  return booking;
}

export async function recordDonationWithReceipt(
  input: Omit<Donation, 'id' | 'refNo' | 'receiptNo' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy' | 'isArchived'>,
): Promise<{ donation: Donation; receipt: DonationReceipt }> {
  const now = new Date().toISOString();
  const fy = getFinancialYear(new Date(input.donationDate || now));
  const id = generateId();
  const seq = (await db.donations.count()) + 1;
  const refNo = `DON-${String(30000 + seq)}`;
  const receiptNo = `DON/${fy}/${String(seq).padStart(5, '0')}`;

  const temple = await db.temples.get(input.templeId);
  const donation: Donation = {
    ...input,
    id,
    refNo,
    receiptNo,
    createdAt: now,
    updatedAt: now,
    createdBy: 'Admin Demo',
    updatedBy: 'Admin Demo',
    isArchived: false,
  };

  const receipt: DonationReceipt = {
    id: generateId(),
    refNo: receiptNo,
    receiptNo,
    donationId: id,
    templeId: input.templeId,
    templeName: temple?.name ?? 'LEO Temple (Demo)',
    donorName: input.isAnonymous ? 'Anonymous Devotee' : input.donorName,
    donationDate: input.donationDate,
    purpose: input.purpose || input.category,
    category: input.category,
    amount: input.amount,
    amountInWords: numberToWordsINR(input.amount),
    paymentMethod: input.paymentMethod,
    transactionRef: input.transactionRef,
    authorizedSignatory: temple?.authorizedSignatory ?? 'Authorized Signatory (Demo)',
    financialYear: fy,
    status: input.status === 'Cancelled' ? 'Cancelled' : 'Issued',
    snapshotJson: JSON.stringify({
      donorName: input.isAnonymous ? 'Anonymous Devotee' : input.donorName,
      amount: input.amount,
      purpose: input.purpose || input.category,
      date: input.donationDate,
    }),
    createdAt: now,
    updatedAt: now,
    createdBy: 'Admin Demo',
    updatedBy: 'Admin Demo',
    isArchived: false,
  };

  await db.transaction('rw', [db.donations, db.donationReceipts, db.funds], async () => {
    await db.donations.add(donation);
    await db.donationReceipts.add(receipt);
    if (input.status === 'Confirmed') {
      const fund = await db.funds.get(input.fundId);
      if (fund) {
        await db.funds.update(fund.id, {
          receivedAmount: roundMoney(fund.receivedAmount + input.amount),
          availableBalance: roundMoney(fund.availableBalance + input.amount),
          updatedAt: now,
        });
      }
    }
  });

  await logActivity('Donations', 'Created', `Recorded ${input.status} donation ${receiptNo} of ₹${input.amount}.`);
  return { donation, receipt };
}

export async function recordInventoryMovement(
  itemId: string,
  delta: number,
  movementType:
    | 'Purchase Receipt'
    | 'Donation Receipt'
    | 'Pooja Consumption'
    | 'Kitchen Consumption'
    | 'Prasadam Production'
    | 'Counter Sale'
    | 'Return'
    | 'Approved Adjustment'
    | 'Damage'
    | 'Expiry Write-off',
  notes?: string,
): Promise<number> {
  const item = await db.inventoryItems.get(itemId);
  if (!item) throw new Error('Inventory item not found.');
  const nextBalance = roundMoney(item.currentStock + delta);
  if (nextBalance < 0) {
    throw new Error(`Insufficient stock for ${item.name}. Available: ${item.currentStock} ${item.unit}.`);
  }
  const now = new Date().toISOString();
  await db.transaction('rw', [db.inventoryItems, db.stockMovements], async () => {
    await db.inventoryItems.update(itemId, { currentStock: nextBalance, updatedAt: now });
    await db.stockMovements.add({
      id: generateId(),
      refNo: `SM-${Date.now().toString().slice(-6)}`,
      templeId: item.templeId,
      itemId: item.id,
      itemName: item.name,
      storeId: item.storeId,
      movementType,
      quantity: delta,
      balanceAfter: nextBalance,
      unitCost: item.unitCost,
      date: now.slice(0, 10),
      notes,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      isArchived: false,
    });
  });
  return nextBalance;
}

export async function approveHundialCollection(collectionId: string): Promise<HundialCollection> {
  const col = await db.hundialCollections.get(collectionId);
  if (!col) throw new Error('Hundial collection not found.');
  const now = new Date().toISOString();
  const updated: HundialCollection = {
    ...col,
    reviewStatus: 'Approved',
    journalPosted: true,
    updatedAt: now,
  };
  await db.hundialCollections.put(updated);
  await logActivity('Hundial', 'Approved', `Approved Hundial collection ${col.refNo} (₹${col.totalAmount}).`);
  return updated;
}

export function checkDateOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  return startA < endB && endA > startB;
}
