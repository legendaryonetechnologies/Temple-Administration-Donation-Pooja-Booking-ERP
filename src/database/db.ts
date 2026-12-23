import Dexie, { type Table } from 'dexie';
import type {
  Temple,
  Shrine,
  Deity,
  TempleTiming,
  Devotee,
  Family,
  FamilyMember,
  ReligiousService,
  PoojaBooking,
  DarshanReservation,
  Counter,
  CounterSession,
  Donation,
  DonationReceipt,
  Hundial,
  HundialCollection,
  Ubayam,
  Sponsorship,
  InKindDonation,
  Festival,
  FestivalActivity,
  RitualSchedule,
  Procession,
  AnnadanamSchedule,
  Recipe,
  PrasadamItem,
  PrasadamBatch,
  PrasadamDistribution,
  ShopProduct,
  Sale,
  Store,
  InventoryItem,
  StockMovement,
  Vendor,
  PurchaseOrder,
  Asset,
  ValuableAsset,
  Property,
  LeaseAgreement,
  RentalPayment,
  Room,
  RoomReservation,
  Facility,
  FacilityBooking,
  MaintenanceRequest,
  Priest,
  Employee,
  AttendanceRecord,
  LeaveRecord,
  PayrollRecord,
  Volunteer,
  VolunteerAssignment,
  CommitteeMember,
  CommitteeMeeting,
  TaskItem,
  Fund,
  Budget,
  Expense,
  LedgerAccount,
  JournalEntry,
  BankTransaction,
  ComplianceRecord,
  DocumentRecord,
  CommunicationRecord,
  NotificationItem,
  ActivityLog,
} from '@/types/models';

export const DB_NAME = 'LEOTempleERPDatabase';
export const DB_SCHEMA_VERSION = 1;

export class LeoTempleDB extends Dexie {
  temples!: Table<Temple, string>;
  shrines!: Table<Shrine, string>;
  deities!: Table<Deity, string>;
  templeTimings!: Table<TempleTiming, string>;
  devotees!: Table<Devotee, string>;
  families!: Table<Family, string>;
  familyMembers!: Table<FamilyMember, string>;
  religiousServices!: Table<ReligiousService, string>;
  poojaBookings!: Table<PoojaBooking, string>;
  darshanReservations!: Table<DarshanReservation, string>;
  counters!: Table<Counter, string>;
  counterSessions!: Table<CounterSession, string>;
  donations!: Table<Donation, string>;
  donationReceipts!: Table<DonationReceipt, string>;
  hundials!: Table<Hundial, string>;
  hundialCollections!: Table<HundialCollection, string>;
  ubayams!: Table<Ubayam, string>;
  sponsorships!: Table<Sponsorship, string>;
  inKindDonations!: Table<InKindDonation, string>;
  festivals!: Table<Festival, string>;
  festivalActivities!: Table<FestivalActivity, string>;
  ritualSchedules!: Table<RitualSchedule, string>;
  processions!: Table<Procession, string>;
  annadanamSchedules!: Table<AnnadanamSchedule, string>;
  recipes!: Table<Recipe, string>;
  prasadamItems!: Table<PrasadamItem, string>;
  prasadamBatches!: Table<PrasadamBatch, string>;
  prasadamDistributions!: Table<PrasadamDistribution, string>;
  shopProducts!: Table<ShopProduct, string>;
  sales!: Table<Sale, string>;
  stores!: Table<Store, string>;
  inventoryItems!: Table<InventoryItem, string>;
  stockMovements!: Table<StockMovement, string>;
  vendors!: Table<Vendor, string>;
  purchaseOrders!: Table<PurchaseOrder, string>;
  assets!: Table<Asset, string>;
  valuableAssets!: Table<ValuableAsset, string>;
  properties!: Table<Property, string>;
  leaseAgreements!: Table<LeaseAgreement, string>;
  rentalPayments!: Table<RentalPayment, string>;
  rooms!: Table<Room, string>;
  roomReservations!: Table<RoomReservation, string>;
  facilities!: Table<Facility, string>;
  facilityBookings!: Table<FacilityBooking, string>;
  maintenanceRequests!: Table<MaintenanceRequest, string>;
  priests!: Table<Priest, string>;
  employees!: Table<Employee, string>;
  attendanceRecords!: Table<AttendanceRecord, string>;
  leaveRecords!: Table<LeaveRecord, string>;
  payrollRecords!: Table<PayrollRecord, string>;
  volunteers!: Table<Volunteer, string>;
  volunteerAssignments!: Table<VolunteerAssignment, string>;
  committeeMembers!: Table<CommitteeMember, string>;
  committeeMeetings!: Table<CommitteeMeeting, string>;
  tasks!: Table<TaskItem, string>;
  funds!: Table<Fund, string>;
  budgets!: Table<Budget, string>;
  expenses!: Table<Expense, string>;
  ledgerAccounts!: Table<LedgerAccount, string>;
  journalEntries!: Table<JournalEntry, string>;
  bankTransactions!: Table<BankTransaction, string>;
  complianceRecords!: Table<ComplianceRecord, string>;
  documents!: Table<DocumentRecord, string>;
  communications!: Table<CommunicationRecord, string>;
  notifications!: Table<NotificationItem, string>;
  activityLogs!: Table<ActivityLog, string>;

  constructor() {
    super(DB_NAME);
    this.version(DB_SCHEMA_VERSION).stores({
      temples: 'id, refNo, name, city, district, status, isArchived',
      shrines: 'id, refNo, templeId, name, deityName, status, isArchived',
      deities: 'id, refNo, templeId, shrineId, name, status, isArchived',
      templeTimings: 'id, refNo, templeId, sessionName, isArchived',
      devotees: 'id, refNo, name, mobile, city, preferredTempleId, groupName, status, isArchived',
      families: 'id, refNo, primaryDevoteeId, preferredTempleId, isArchived',
      familyMembers: 'id, refNo, familyId, devoteeId, name, isArchived',
      religiousServices: 'id, refNo, templeId, shrineId, category, status, isArchived',
      poojaBookings: 'id, refNo, templeId, shrineId, serviceId, serviceCategory, devoteeId, poojaDate, bookingStatus, paymentStatus, assignedPriestId, isArchived',
      darshanReservations: 'id, refNo, templeId, shrineId, devoteeId, category, reservationDate, status, isArchived',
      counters: 'id, refNo, templeId, type, status, isArchived',
      counterSessions: 'id, refNo, counterId, templeId, status, openedAt, isArchived',
      donations: 'id, refNo, templeId, devoteeId, donationDate, category, fundId, status, receiptNo, isArchived',
      donationReceipts: 'id, refNo, receiptNo, donationId, templeId, donationDate, financialYear, status, isArchived',
      hundials: 'id, refNo, templeId, shrineId, status, isArchived',
      hundialCollections: 'id, refNo, hundialId, templeId, countingDate, reviewStatus, isArchived',
      ubayams: 'id, refNo, templeId, sponsorId, category, sponsoredDate, festivalId, status, isArchived',
      sponsorships: 'id, refNo, templeId, festivalId, eventDate, status, isArchived',
      inKindDonations: 'id, refNo, templeId, donationDate, storeId, isArchived',
      festivals: 'id, refNo, templeId, startDate, endDate, status, isArchived',
      festivalActivities: 'id, refNo, festivalId, templeId, activityDate, status, isArchived',
      ritualSchedules: 'id, refNo, templeId, shrineId, scheduledDate, assignedPriestId, status, isArchived',
      processions: 'id, refNo, templeId, festivalId, scheduledDate, status, isArchived',
      annadanamSchedules: 'id, refNo, templeId, date, session, status, isArchived',
      recipes: 'id, refNo, name, category, status, isArchived',
      prasadamItems: 'id, refNo, templeId, name, category, status, isArchived',
      prasadamBatches: 'id, refNo, prasadamItemId, templeId, productionDate, expiryDate, status, isArchived',
      prasadamDistributions: 'id, refNo, batchId, prasadamItemId, templeId, distributionType, date, isArchived',
      shopProducts: 'id, refNo, templeId, sku, name, category, status, isArchived',
      sales: 'id, refNo, templeId, saleDate, paymentMethod, status, isArchived',
      stores: 'id, refNo, templeId, type, status, isArchived',
      inventoryItems: 'id, refNo, templeId, storeId, itemCode, name, category, status, isArchived',
      stockMovements: 'id, refNo, templeId, itemId, storeId, movementType, date, isArchived',
      vendors: 'id, refNo, name, status, isArchived',
      purchaseOrders: 'id, refNo, templeId, vendorId, orderDate, status, isArchived',
      assets: 'id, refNo, templeId, category, condition, status, isArchived',
      valuableAssets: 'id, refNo, templeId, category, reviewStatus, isArchived',
      properties: 'id, refNo, templeId, category, occupancyStatus, isArchived',
      leaseAgreements: 'id, refNo, templeId, propertyId, status, endDate, isArchived',
      rentalPayments: 'id, refNo, templeId, leaseId, paymentDate, status, isArchived',
      rooms: 'id, refNo, templeId, roomNumber, category, availability, isArchived',
      roomReservations: 'id, refNo, templeId, roomId, devoteeId, checkIn, checkOut, status, isArchived',
      facilities: 'id, refNo, templeId, category, status, isArchived',
      facilityBookings: 'id, refNo, templeId, facilityId, bookingDate, status, isArchived',
      maintenanceRequests: 'id, refNo, templeId, category, priority, status, reportedDate, isArchived',
      priests: 'id, refNo, templeId, name, status, isArchived',
      employees: 'id, refNo, templeId, department, status, isArchived',
      attendanceRecords: 'id, refNo, templeId, employeeId, date, status, isArchived',
      leaveRecords: 'id, refNo, templeId, employeeId, status, isArchived',
      payrollRecords: 'id, refNo, templeId, employeeId, month, status, isArchived',
      volunteers: 'id, refNo, templeId, name, status, isArchived',
      volunteerAssignments: 'id, refNo, templeId, volunteerId, date, status, isArchived',
      committeeMembers: 'id, refNo, templeId, designation, status, isArchived',
      committeeMeetings: 'id, refNo, templeId, meetingDate, status, isArchived',
      tasks: 'id, refNo, templeId, status, priority, dueDate, isArchived',
      funds: 'id, refNo, templeId, category, isRestricted, status, isArchived',
      budgets: 'id, refNo, templeId, financialYear, category, status, isArchived',
      expenses: 'id, refNo, templeId, expenseDate, category, fundId, status, isArchived',
      ledgerAccounts: 'id, refNo, code, name, type, isArchived',
      journalEntries: 'id, refNo, templeId, date, financialYear, status, isArchived',
      bankTransactions: 'id, refNo, templeId, txnDate, type, status, isArchived',
      complianceRecords: 'id, refNo, templeId, category, dueDate, status, isArchived',
      documents: 'id, refNo, templeId, category, financialYear, status, isArchived',
      communications: 'id, refNo, templeId, devoteeId, channel, date, status, isArchived',
      notifications: 'id, eventKey, category, priority, isRead, isArchived',
      activityLogs: 'id, refNo, module, action, timestamp, isArchived',
    });
  }
}

export const db = new LeoTempleDB();
