import { describe, it, expect, beforeAll } from 'vitest';
import {
  calculateDenominationTotal,
  calculateCounterExpectedCash,
  validateJournalLines,
  checkDateOverlap,
  recordInventoryMovement,
  recordDonationWithReceipt,
  checkSlotAvailability,
} from '@/services/erp.service';
import { validateBackupPayload } from '@/database/backup';
import { canAccessModule, canPerformAction } from '@/app/permissions';
import { numberToWordsINR, sanitizeCsvCell, roundMoney } from '@/utils/format';
import { db, DB_SCHEMA_VERSION } from '@/database/db';
import { seedDatabase } from '@/database/seed';

describe('LEO Temple ERP — Core Business Logic', () => {
  beforeAll(async () => {
    await db.open();
    await seedDatabase();
  });

  it('calculates Hundial currency denominations accurately', () => {
    const result = calculateDenominationTotal([
      { denomination: 500, label: '₹500', quantity: 10 },
      { denomination: 200, label: '₹200', quantity: 5 },
      { denomination: 100, label: '₹100', quantity: 3 },
      { denomination: 50, label: '₹50', quantity: -2 }, // clamped to 0
    ]);
    expect(result.noteTotal).toBe(5000 + 1000 + 300);
    expect(result.rows[3].total).toBe(0);
  });

  it('calculates counter expected cash excluding non-cash receipts', () => {
    expect(calculateCounterExpectedCash(2000, 5000, 300, 1000)).toBe(5700);
  });

  it('enforces balanced double-entry journal validation', () => {
    const balanced = validateJournalLines([
      { accountId: 'acc-1', accountCode: '1001', accountName: 'Cash', debit: 1500, credit: 0 },
      { accountId: 'acc-7', accountCode: '4001', accountName: 'Donation', debit: 0, credit: 1500 },
    ]);
    expect(balanced.valid).toBe(true);
    expect(balanced.totalDebit).toBe(1500);

    const unbalanced = validateJournalLines([
      { accountId: 'acc-1', accountCode: '1001', accountName: 'Cash', debit: 1500, credit: 0 },
      { accountId: 'acc-7', accountCode: '4001', accountName: 'Donation', debit: 0, credit: 1200 },
    ]);
    expect(unbalanced.valid).toBe(false);

    const negative = validateJournalLines([
      { accountId: 'acc-1', accountCode: '1001', accountName: 'Cash', debit: -100, credit: 0 },
      { accountId: 'acc-7', accountCode: '4001', accountName: 'Donation', debit: 0, credit: -100 },
    ]);
    expect(negative.valid).toBe(false);
  });

  it('detects date overlaps for room & hall reservations', () => {
    expect(checkDateOverlap('2026-12-01', '2026-12-05', '2026-12-03', '2026-12-06')).toBe(true);
    expect(checkDateOverlap('2026-12-01', '2026-12-03', '2026-12-03', '2026-12-06')).toBe(false);
  });

  it('converts INR amounts to words and guards CSV formula injection', () => {
    expect(numberToWordsINR(1250)).toBe('One Thousand Two Hundred and Fifty Rupees Only');
    expect(sanitizeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(roundMoney(10.126)).toBe(10.13);
  });

  it('validates role permissions properly', () => {
    expect(canAccessModule('Super Administrator', 'finance')).toBe(true);
    expect(canAccessModule('Devotee Demo User', 'finance')).toBe(false);
    expect(canAccessModule('Devotee Demo User', 'portal')).toBe(true);
    expect(canPerformAction('Cashier', 'manage_settings')).toBe(false);
    expect(canPerformAction('Temple Administrator', 'manage_settings')).toBe(true);
  });

  it('validates backup payloads and rejects malformed schemas', () => {
    expect(validateBackupPayload({ appName: 'Wrong' }).valid).toBe(false);
    expect(
      validateBackupPayload({
        appName: 'LEO Temple ERP',
        schemaVersion: DB_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        tables: { temples: [{ id: '1' }] },
      }).valid,
    ).toBe(true);
  });

  it('seeds deterministic temple records into IndexedDB', async () => {
    expect(await db.temples.count()).toBe(3);
    expect(await db.shrines.count()).toBe(12);
    expect(await db.devotees.count()).toBe(300);
    expect(await db.poojaBookings.count()).toBe(600);
    expect(await db.donations.count()).toBe(500);
    expect(await db.donationReceipts.count()).toBe(500);
    expect(await db.hundialCollections.count()).toBe(50);
    expect(await db.festivals.count()).toBe(15);
    expect(await db.inventoryItems.count()).toBe(150);
  });

  it('prevents negative stock on inventory movements', async () => {
    const item = await db.inventoryItems.toCollection().first();
    expect(item).toBeDefined();
    await expect(recordInventoryMovement(item!.id, -(item!.currentStock + 999), 'Pooja Consumption')).rejects.toThrow(/Insufficient stock/);
  });

  it('credits fund balance when confirmed donation is recorded with receipt', async () => {
    const fund = await db.funds.toCollection().first();
    expect(fund).toBeDefined();
    const beforeBal = fund!.availableBalance;
    const { donation, receipt } = await recordDonationWithReceipt({
      templeId: fund!.templeId,
      donorName: 'Test Donor',
      isAnonymous: false,
      donationDate: '2026-12-23',
      category: 'General Donation',
      fundId: fund!.id,
      fundName: fund!.name,
      amount: 2500,
      paymentMethod: 'UPI',
      purpose: 'Unit Test Offering',
      status: 'Confirmed',
      isRestricted: fund!.isRestricted,
    });
    expect(receipt.receiptNo).toBe(donation.receiptNo);
    const afterFund = await db.funds.get(fund!.id);
    expect(afterFund!.availableBalance).toBe(beforeBal + 2500);
  });

  it('checks service slot availability accurately', async () => {
    const srv = await db.religiousServices.toCollection().first();
    expect(srv).toBeDefined();
    const res = await checkSlotAvailability(srv!.id, '2027-06-15', '08:00', 1);
    expect(res.available).toBe(true);
    expect(res.capacity).toBe(srv!.slotCapacity);
  });
});
