export interface BaseEntity {
  id: string;
  refNo: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  isArchived: boolean;
  version?: number;
}

export type TempleCategory =
  | 'Shiva Temple'
  | 'Vishnu Temple'
  | 'Murugan Temple'
  | 'Amman Temple'
  | 'Vinayagar Temple'
  | 'Ayyappan Temple'
  | 'Hanuman Temple'
  | 'Multi-Deity Temple'
  | 'Other Temple';

export interface Temple extends BaseEntity {
  name: string;
  nameTa: string;
  mainDeity: string;
  category: TempleCategory;
  managementOrg: string;
  establishedYear?: string;
  address: string;
  village?: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  phone: string;
  email: string;
  website?: string;
  logoUrl?: string;
  imageUrl?: string;
  adminOfficer: string;
  openingTime: string;
  closingTime: string;
  weeklySchedule: string;
  accessInstructions?: string;
  authorizedSignatory: string;
  status: 'Active' | 'Inactive' | 'Maintenance';
}

export interface Shrine extends BaseEntity {
  templeId: string;
  name: string;
  nameTa: string;
  deityName: string;
  deityNameTa?: string;
  location: string;
  timings: string;
  assignedPriestIds: string[];
  specialInstructions?: string;
  status: 'Active' | 'Closed for Maintenance' | 'Inactive';
}

export interface Deity extends BaseEntity {
  templeId: string;
  shrineId?: string;
  name: string;
  nameTa: string;
  consort?: string;
  vehicle?: string;
  description: string;
  status: 'Active' | 'Inactive';
}

export interface TempleTiming extends BaseEntity {
  templeId: string;
  sessionName: string;
  startTime: string;
  endTime: string;
  days: string;
  notes?: string;
}

export interface Devotee extends BaseEntity {
  name: string;
  nameTa?: string;
  mobile: string;
  altMobile?: string;
  email?: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  preferredLanguage: 'en' | 'ta';
  preferredTempleId: string;
  preferredDeity?: string;
  dateOfBirth?: string;
  nakshatra?: string;
  rasi?: string;
  gothram?: string;
  groupName?: string;
  communicationConsent: boolean;
  notes?: string;
  lastVisitDate?: string;
  status: 'Active' | 'Inactive';
}

export interface Family extends BaseEntity {
  primaryDevoteeId: string;
  familyName: string;
  address: string;
  preferredTempleId: string;
  contactPreference: 'Mobile' | 'WhatsApp' | 'Email' | 'SMS';
  notes?: string;
}

export interface FamilyMember extends BaseEntity {
  familyId: string;
  devoteeId: string;
  name: string;
  relationship: string;
  ageGroup: 'Child' | 'Adult' | 'Senior';
  nakshatra?: string;
  rasi?: string;
  gothram?: string;
  preferredService?: string;
}

export type ServiceCategory =
  | 'Archana'
  | 'Special Archana'
  | 'Abhishekam'
  | 'Homam'
  | 'Alangaram'
  | 'Deepa Aradhanai'
  | 'Special Pooja'
  | 'Special Seva'
  | 'Annual Pooja'
  | 'Other';

export interface ReligiousService extends BaseEntity {
  templeId: string;
  shrineId: string;
  name: string;
  nameTa: string;
  category: ServiceCategory;
  description: string;
  fee: number;
  durationMinutes: number;
  maxParticipants: number;
  slotCapacity: number;
  requiredPriests: number;
  availableDays: string[];
  timeSlots: string[];
  advanceBookingDays: number;
  cutoffMinutes: number;
  cancellationPolicy: string;
  requiredMaterials: { itemId?: string; name: string; qty: number; unit: string }[];
  specialInstructions?: string;
  status: 'Active' | 'Temporarily Disabled' | 'Inactive';
}

export type BookingStatus =
  | 'Draft'
  | 'Pending Confirmation'
  | 'Confirmed'
  | 'Checked In'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'No Show';

export type PaymentStatus = 'Unpaid' | 'Partially Paid' | 'Paid' | 'Partially Refunded' | 'Refunded';
export type PaymentMethod = 'Cash' | 'UPI' | 'NEFT' | 'RTGS' | 'IMPS' | 'Bank Transfer' | 'Cheque' | 'Demand Draft' | 'Card' | 'Other';

export interface PoojaBooking extends BaseEntity {
  templeId: string;
  shrineId: string;
  serviceId: string;
  serviceCategory: ServiceCategory | 'Darshan';
  serviceName: string;
  devoteeId: string;
  devoteeName: string;
  bookingDate: string;
  poojaDate: string;
  timeSlot: string;
  participants: number;
  participantNames: string[];
  nakshatra?: string;
  rasi?: string;
  gothram?: string;
  quantity: number;
  unitFee: number;
  additionalCharges: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  refundedAmount: number;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  assignedPriestId?: string;
  assignedPriestName?: string;
  counterSessionId?: string;
  receiptNo?: string;
  materialsSource?: 'Temple' | 'Devotee' | 'Mixed';
  materialsConsumed?: boolean;
  specialInstructions?: string;
  internalNotes?: string;
  qrToken: string;
  checkedInAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
}

export interface DarshanReservation extends BaseEntity {
  templeId: string;
  shrineId: string;
  devoteeId: string;
  devoteeName: string;
  category: 'General Darshan' | 'Special Darshan' | 'Group Darshan' | 'Festival Darshan' | 'Assisted Access';
  reservationDate: string;
  timeSlot: string;
  visitorCount: number;
  feePerVisitor: number;
  totalAmount: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  queueToken: string;
  qrToken: string;
  checkedInAt?: string;
}

export interface Counter extends BaseEntity {
  templeId: string;
  name: string;
  type: 'Pooja Counter' | 'Archana Counter' | 'Darshan Counter' | 'Donation Counter' | 'Prasadam Counter' | 'Accommodation Counter';
  status: 'Active' | 'Inactive';
}

export interface CounterSession extends BaseEntity {
  counterId: string;
  counterName: string;
  templeId: string;
  employeeName: string;
  openedAt: string;
  closedAt?: string;
  openingCash: number;
  cashReceipts: number;
  nonCashReceipts: number;
  cashRefunds: number;
  cashWithdrawals: number;
  expectedCash: number;
  actualCash?: number;
  variance?: number;
  status: 'Open' | 'Closed';
  notes?: string;
}

export type DonationCategory =
  | 'General Donation'
  | 'Temple Development'
  | 'Annadanam Donation'
  | 'Festival Donation'
  | 'Pooja Donation'
  | 'Renovation Fund'
  | 'Temple Construction'
  | 'Goshala Support'
  | 'Education and Charity'
  | 'Corpus Fund'
  | 'Anonymous Donation'
  | 'In-Kind Donation';

export interface Donation extends BaseEntity {
  templeId: string;
  devoteeId?: string;
  donorName: string;
  isAnonymous: boolean;
  donationDate: string;
  category: DonationCategory;
  fundId: string;
  fundName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  transactionRef?: string;
  purpose: string;
  receiptNo?: string;
  status: 'Pending Confirmation' | 'Confirmed' | 'Cancelled' | 'Refunded';
  isRestricted: boolean;
  campaignName?: string;
  notes?: string;
}

export interface DonationReceipt extends BaseEntity {
  receiptNo: string;
  donationId: string;
  templeId: string;
  templeName: string;
  donorName: string;
  donationDate: string;
  purpose: string;
  category: string;
  amount: number;
  amountInWords: string;
  paymentMethod: PaymentMethod;
  transactionRef?: string;
  authorizedSignatory: string;
  financialYear: string;
  status: 'Issued' | 'Reissued' | 'Cancelled';
  snapshotJson: string;
}

export interface Hundial extends BaseEntity {
  templeId: string;
  shrineId?: string;
  name: string;
  location: string;
  custodian: string;
  status: 'Active' | 'Sealed' | 'Under Maintenance';
}

export interface DenominationCount {
  denomination: number;
  label: string;
  quantity: number;
  total: number;
}

export interface HundialCollection extends BaseEntity {
  hundialId: string;
  hundialName: string;
  templeId: string;
  countingDate: string;
  authorizedStaff: string[];
  witnesses: string[];
  denominations: DenominationCount[];
  noteTotal: number;
  coinTotal: number;
  foreignCurrencyNotes?: string;
  inKindNotes?: string;
  totalAmount: number;
  expectedDeposit: number;
  actualDepositRef?: string;
  depositedAt?: string;
  variance: number;
  reviewStatus: 'Counting' | 'Under Review' | 'Approved' | 'Deposited' | 'Rejected';
  journalPosted?: boolean;
  notes?: string;
}

export interface Ubayam extends BaseEntity {
  templeId: string;
  shrineId?: string;
  sponsorId: string;
  sponsorName: string;
  category:
    | 'Daily Pooja Ubayam'
    | 'Abhishekam Ubayam'
    | 'Annadanam Ubayam'
    | 'Festival Ubayam'
    | 'Alangaram Ubayam'
    | 'Procession Sponsorship'
    | 'Flower Decoration Sponsorship'
    | 'Special Seva Sponsorship';
  sponsoredDate: string;
  festivalId?: string;
  amount: number;
  receivedAmount: number;
  outstandingAmount: number;
  familyDetails?: string;
  coordinator: string;
  specialInstructions?: string;
  isRecurringAnnual?: boolean;
  status: 'Enquiry' | 'Reserved' | 'Pending Payment' | 'Confirmed' | 'Completed' | 'Cancelled';
}

export interface Sponsorship extends BaseEntity {
  templeId: string;
  festivalId?: string;
  sponsorName: string;
  devoteeId?: string;
  sponsorshipType: string;
  committedAmount: number;
  paidAmount: number;
  eventDate: string;
  purpose: string;
  status: 'Committed' | 'Partially Paid' | 'Confirmed' | 'Completed' | 'Cancelled';
}

export interface InKindDonation extends BaseEntity {
  templeId: string;
  donorName: string;
  devoteeId?: string;
  donationDate: string;
  itemName: string;
  inventoryItemId?: string;
  quantity: number;
  unit: string;
  condition: 'Fresh' | 'Good' | 'Sealed' | 'Usable';
  batchNo?: string;
  expiryDate?: string;
  estimatedValuation: number;
  valuationBasis: string;
  intendedUse: string;
  receivedBy: string;
  storeId: string;
  notes?: string;
}

export interface Festival extends BaseEntity {
  templeId: string;
  name: string;
  nameTa: string;
  startDate: string;
  endDate: string;
  description: string;
  coordinator: string;
  estimatedDevotees: number;
  approvedBudget: number;
  actualExpense: number;
  sponsorshipTarget: number;
  sponsorshipReceived: number;
  volunteerRequirement: number;
  checklist: { id: string; task: string; done: boolean }[];
  status: 'Planning' | 'Approved' | 'Scheduled' | 'Preparation In Progress' | 'Active' | 'Completed' | 'Cancelled';
}

export interface FestivalActivity extends BaseEntity {
  festivalId: string;
  templeId: string;
  dayNumber: number;
  activityDate: string;
  startTime: string;
  endTime: string;
  title: string;
  shrineId?: string;
  assignedPriestId?: string;
  notes?: string;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
}

export interface RitualSchedule extends BaseEntity {
  templeId: string;
  shrineId: string;
  ritualName: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  assignedPriestId?: string;
  assignedPriestName?: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Annual' | 'Festival-specific' | 'Custom';
  materialsNote?: string;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Skipped';
}

export interface Procession extends BaseEntity {
  templeId: string;
  festivalId: string;
  name: string;
  scheduledDate: string;
  location: string;
  coordinator: string;
  assignedPriests: string[];
  volunteerTeam: string;
  equipment: string;
  estimatedAttendance: number;
  permissionRef?: string;
  status: 'Planning' | 'Approved' | 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface AnnadanamSchedule extends BaseEntity {
  templeId: string;
  date: string;
  session: 'Breakfast' | 'Lunch' | 'Dinner' | 'Special Session';
  type: 'Daily Annadanam' | 'Festival Annadanam' | 'Sponsored Annadanam' | 'Special Event Annadanam' | 'Community Meal Distribution';
  plannedMeals: number;
  preparedMeals: number;
  servedMeals: number;
  remainingMeals: number;
  wastedMeals: number;
  sponsorName?: string;
  approvedBudget: number;
  actualCost: number;
  menu: string;
  kitchenManager: string;
  volunteerCount: number;
  status: 'Planned' | 'In Preparation' | 'Serving' | 'Completed' | 'Cancelled';
}

export interface Recipe extends BaseEntity {
  name: string;
  category: string;
  baseServings: number;
  ingredients: { name: string; qty: number; unit: string }[];
  notes?: string;
  status: 'Active' | 'Inactive';
}

export interface PrasadamItem extends BaseEntity {
  templeId: string;
  name: string;
  nameTa: string;
  category: string;
  unit: string;
  sellingPrice: number;
  productionCostPerUnit: number;
  shelfLifeDays: number;
  availableStock: number;
  status: 'Active' | 'Inactive';
}

export interface PrasadamBatch extends BaseEntity {
  prasadamItemId: string;
  itemName: string;
  templeId: string;
  productionDate: string;
  expiryDate: string;
  preparedQty: number;
  rejectedQty: number;
  remainingQty: number;
  estimatedCost: number;
  supervisor: string;
  status: 'Available' | 'Low' | 'Exhausted' | 'Expired';
}

export interface PrasadamDistribution extends BaseEntity {
  batchId: string;
  prasadamItemId: string;
  itemName: string;
  templeId: string;
  distributionType: 'Free Distribution' | 'Pooja-Linked Distribution' | 'Paid Counter Sale' | 'Sponsored Distribution' | 'Festival Distribution';
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  date: string;
  counterName?: string;
  responsibleEmployee: string;
}

export interface ShopProduct extends BaseEntity {
  templeId: string;
  sku: string;
  name: string;
  category: 'Pooja Materials' | 'Religious Books' | 'Devotional Items' | 'Prasadam' | 'Flowers' | 'Oil and Lamps' | 'Spiritual Accessories' | 'Temple Souvenirs';
  unit: string;
  sellingPrice: number;
  costPrice: number;
  currentStock: number;
  minStock: number;
  taxPercent: number;
  status: 'Active' | 'Inactive';
}

export interface SaleLine {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
  taxPercent: number;
  lineTotal: number;
}

export interface Sale extends BaseEntity {
  templeId: string;
  counterSessionId?: string;
  saleDate: string;
  customerName: string;
  lines: SaleLine[];
  subtotal: number;
  discount: number;
  taxTotal: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  cashTendered?: number;
  changeReturned?: number;
  status: 'Completed' | 'Partially Returned' | 'Returned' | 'Cancelled';
}

export interface Store extends BaseEntity {
  templeId: string;
  name: string;
  location: string;
  manager: string;
  type: 'Main Store' | 'Pooja Store' | 'Kitchen Store' | 'Prasadam Store' | 'Festival Store' | 'Maintenance Store';
  status: 'Active' | 'Inactive';
}

export interface InventoryItem extends BaseEntity {
  templeId: string;
  storeId: string;
  storeName: string;
  itemCode: string;
  name: string;
  category: string;
  unit: string;
  openingStock: number;
  currentStock: number;
  reservedStock: number;
  minStock: number;
  unitCost: number;
  batchTracked: boolean;
  expiryTracked: boolean;
  nearestExpiryDate?: string;
  status: 'Active' | 'Inactive';
}

export interface StockMovement extends BaseEntity {
  templeId: string;
  itemId: string;
  itemName: string;
  storeId: string;
  movementType:
    | 'Purchase Receipt'
    | 'Donation Receipt'
    | 'Pooja Consumption'
    | 'Kitchen Consumption'
    | 'Prasadam Production'
    | 'Counter Sale'
    | 'Store Transfer'
    | 'Return'
    | 'Approved Adjustment'
    | 'Damage'
    | 'Expiry Write-off';
  quantity: number; // positive for inward, negative for outward
  balanceAfter: number;
  unitCost: number;
  referenceDoc?: string;
  date: string;
  notes?: string;
}

export interface Vendor extends BaseEntity {
  name: string;
  contactPerson: string;
  mobile: string;
  email: string;
  address: string;
  categories: string;
  paymentTerms: string;
  outstandingAmount: number;
  status: 'Active' | 'Inactive';
}

export interface PurchaseOrder extends BaseEntity {
  templeId: string;
  vendorId: string;
  vendorName: string;
  orderDate: string;
  expectedDate: string;
  department: string;
  lines: { itemId?: string; name: string; qty: number; receivedQty: number; unitPrice: number; total: number }[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  status: 'Request' | 'Approved' | 'Ordered' | 'Partially Received' | 'Received' | 'Cancelled';
  notes?: string;
}

export interface Asset extends BaseEntity {
  templeId: string;
  name: string;
  category: string;
  acquisitionDate: string;
  acquisitionValue: number;
  fundingSource: string;
  location: string;
  custodian: string;
  condition: 'Excellent' | 'Good' | 'Fair' | 'Needs Repair';
  lastVerificationDate?: string;
  nextVerificationDate?: string;
  status: 'Active' | 'Under Maintenance' | 'Disposed';
}

export interface ValuableAsset extends BaseEntity {
  templeId: string;
  category: 'Gold Jewellery' | 'Silver Articles' | 'Religious Ornaments' | 'Crowns' | 'Donation Valuables' | 'Antique Articles' | 'Other';
  description: string;
  material: string;
  recordedWeightGrams: number;
  acquisitionDate: string;
  source: string;
  associatedDeity?: string;
  valuationRef: number;
  condition: 'Excellent' | 'Good' | 'Needs Cleaning';
  custodialRole: string;
  lastVerificationDate: string;
  reviewStatus: 'Verified' | 'Pending Review' | 'Discrepancy Reported';
}

export interface Property extends BaseEntity {
  templeId: string;
  name: string;
  category: 'Land' | 'Agricultural Land' | 'Commercial Building' | 'Residential Property' | 'Shops' | 'Marriage Hall' | 'Community Hall' | 'Other';
  address: string;
  district: string;
  area: number;
  areaUnit: 'Sq.Ft' | 'Cents' | 'Acres' | 'Grounds';
  ownershipRef: string;
  usage: string;
  occupancyStatus: 'Occupied' | 'Vacant' | 'Leased' | 'Self Use';
  manager: string;
  notes?: string;
}

export interface LeaseAgreement extends BaseEntity {
  templeId: string;
  propertyId: string;
  propertyName: string;
  tenantName: string;
  tenantMobile: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  dueDay: number;
  outstandingRent: number;
  status: 'Active' | 'Expiring Soon' | 'Expired' | 'Terminated';
}

export interface RentalPayment extends BaseEntity {
  templeId: string;
  leaseId: string;
  propertyName: string;
  tenantName: string;
  paymentDate: string;
  forMonth: string;
  amount: number;
  paymentMethod: PaymentMethod;
  reference?: string;
  status: 'Confirmed' | 'Pending' | 'Reversed';
}

export interface Room extends BaseEntity {
  templeId: string;
  roomNumber: string;
  building: string;
  category: 'Standard Room' | 'Family Room' | 'Dormitory' | 'AC Room' | 'Non-AC Room' | 'Temple Guest Room';
  capacity: number;
  tariffPerNight: number;
  availability: 'Available' | 'Occupied' | 'Reserved' | 'Maintenance';
  cleaningStatus: 'Clean' | 'Dirty' | 'In Progress';
}

export interface RoomReservation extends BaseEntity {
  templeId: string;
  roomId: string;
  roomNumber: string;
  devoteeId: string;
  devoteeName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  tariffPerNight: number;
  deposit: number;
  totalAmount: number;
  paidAmount: number;
  status: 'Reserved' | 'Confirmed' | 'Checked In' | 'Checked Out' | 'Cancelled' | 'No Show';
}

export interface Facility extends BaseEntity {
  templeId: string;
  name: string;
  category: 'Marriage Hall' | 'Mandapam' | 'Community Hall' | 'Religious Function Hall' | 'Dining Hall';
  capacity: number;
  amenities: string;
  bookingFee: number;
  depositRequired: number;
  cleaningBufferHours: number;
  status: 'Active' | 'Under Maintenance';
}

export interface FacilityBooking extends BaseEntity {
  templeId: string;
  facilityId: string;
  facilityName: string;
  customerName: string;
  devoteeId?: string;
  eventType: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  expectedParticipants: number;
  baseFee: number;
  additionalCharges: number;
  deposit: number;
  totalAmount: number;
  paidAmount: number;
  status: 'Enquiry' | 'Confirmed' | 'Completed' | 'Cancelled';
}

export interface MaintenanceRequest extends BaseEntity {
  templeId: string;
  targetName: string;
  category: string;
  issueDescription: string;
  reportedDate: string;
  targetDate: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  assignedTo: string;
  estimatedCost: number;
  actualCost: number;
  status: 'Reported' | 'Assigned' | 'In Progress' | 'Waiting for Materials' | 'Under Review' | 'Completed' | 'Cancelled';
}

export interface Priest extends BaseEntity {
  templeId: string;
  name: string;
  assignedShrineIds: string[];
  supportedServices: string[];
  languages: string;
  joiningDate: string;
  mobile: string;
  availableDays: string;
  shiftTime: string;
  remuneration: number;
  status: 'Active' | 'On Leave' | 'Inactive';
}

export interface Employee extends BaseEntity {
  templeId: string;
  name: string;
  designation: string;
  department: string;
  mobile: string;
  email: string;
  joiningDate: string;
  shift: 'Morning' | 'Evening' | 'General' | 'Rotating';
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract';
  salary: number;
  status: 'Active' | 'On Leave' | 'Inactive';
}

export interface AttendanceRecord extends BaseEntity {
  templeId: string;
  employeeId: string;
  employeeName: string;
  date: string;
  shift: string;
  checkIn?: string;
  checkOut?: string;
  workingHours: number;
  status: 'Present' | 'Absent' | 'Late' | 'Half Day' | 'Approved Leave' | 'Holiday';
}

export interface LeaveRecord extends BaseEntity {
  templeId: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'Casual' | 'Sick' | 'Festival' | 'Earned' | 'Unpaid';
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface PayrollRecord extends BaseEntity {
  templeId: string;
  employeeId: string;
  employeeName: string;
  month: string;
  baseSalary: number;
  allowances: number;
  deductions: number;
  grossPay: number;
  netPay: number;
  paymentDate?: string;
  status: 'Draft' | 'Reviewed' | 'Paid';
}

export interface Volunteer extends BaseEntity {
  templeId: string;
  name: string;
  mobile: string;
  skills: string;
  languages: string;
  availableDays: string;
  preferredActivity: string;
  coordinator: string;
  totalHours: number;
  status: 'Active' | 'Inactive';
}

export interface VolunteerAssignment extends BaseEntity {
  templeId: string;
  volunteerId: string;
  volunteerName: string;
  activity: string;
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
  status: 'Assigned' | 'Completed' | 'Absent';
}

export interface CommitteeMember extends BaseEntity {
  templeId: string;
  name: string;
  designation: string;
  role: string;
  appointmentDate: string;
  termEndDate: string;
  mobile: string;
  status: 'Active' | 'Term Ending' | 'Expired';
}

export interface CommitteeMeeting extends BaseEntity {
  templeId: string;
  title: string;
  meetingDate: string;
  location: string;
  chairperson: string;
  agenda: string;
  minutes?: string;
  decisions?: string;
  attendeeCount: number;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface TaskItem extends BaseEntity {
  templeId: string;
  title: string;
  department: string;
  assignedTo: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Todo' | 'In Progress' | 'Done';
}

export interface Fund extends BaseEntity {
  templeId: string;
  name: string;
  category:
    | 'General Temple Fund'
    | 'Annadanam Fund'
    | 'Festival Fund'
    | 'Temple Development Fund'
    | 'Renovation Fund'
    | 'Restricted Donation Fund'
    | 'Charitable Activity Fund'
    | 'Corpus Fund'
    | 'Endowment Fund';
  openingBalance: number;
  receivedAmount: number;
  allocatedAmount: number;
  committedAmount: number;
  spentAmount: number;
  availableBalance: number;
  isRestricted: boolean;
  purpose: string;
  administrator: string;
  status: 'Active' | 'Frozen';
}

export interface Budget extends BaseEntity {
  templeId: string;
  financialYear: string;
  category: string;
  title: string;
  approvedAmount: number;
  committedAmount: number;
  actualAmount: number;
  remainingAmount: number;
  approver: string;
  status: 'Draft' | 'Approved' | 'Revised' | 'Closed';
}

export interface Expense extends BaseEntity {
  templeId: string;
  expenseDate: string;
  category: string;
  description: string;
  vendorName?: string;
  amount: number;
  paymentMethod: PaymentMethod;
  fundId: string;
  fundName: string;
  budgetId?: string;
  submittedBy: string;
  status: 'Draft' | 'Submitted' | 'Under Review' | 'Approved' | 'Payment Recorded' | 'Completed' | 'Rejected';
}

export interface LedgerAccount extends BaseEntity {
  code: string;
  name: string;
  type: 'Asset' | 'Liability' | 'Income' | 'Expense' | 'Equity';
  openingBalance: number;
  currentBalance: number;
}

export interface JournalLine {
  accountId: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
}

export interface JournalEntry extends BaseEntity {
  templeId: string;
  date: string;
  financialYear: string;
  fundId?: string;
  narration: string;
  sourceType?: string;
  sourceId?: string;
  lines: JournalLine[];
  totalDebit: number;
  totalCredit: number;
  status: 'Draft' | 'Posted' | 'Reversed';
}

export interface BankTransaction extends BaseEntity {
  templeId: string;
  bankAccountRef: string;
  txnDate: string;
  description: string;
  reference: string;
  type: 'Credit' | 'Debit';
  amount: number;
  matchedEntityRef?: string;
  status: 'Unmatched' | 'Matched' | 'Discrepancy';
}

export interface ComplianceRecord extends BaseEntity {
  templeId: string;
  category: string;
  title: string;
  authority: string;
  docRef: string;
  effectiveDate: string;
  expiryDate: string;
  dueDate: string;
  responsibleOfficer: string;
  status: 'Compliant' | 'Due Soon' | 'Overdue' | 'Under Review';
}

export interface DocumentRecord extends BaseEntity {
  templeId: string;
  fileName: string;
  category: string;
  financialYear: string;
  description: string;
  fileType: string;
  fileSize: number;
  uploadedBy: string;
  uploadDate: string;
  expiryDate?: string;
  status: 'Active' | 'Under Review' | 'Expired';
  tags: string;
  blob?: Blob;
}

export interface CommunicationRecord extends BaseEntity {
  templeId: string;
  devoteeId?: string;
  recipientName: string;
  category: string;
  channel: 'WhatsApp' | 'SMS' | 'Email';
  language: 'en' | 'ta';
  message: string;
  date: string;
  status: 'Draft Created' | 'Copied' | 'Manually Recorded' | 'Simulated';
}

export interface NotificationItem extends BaseEntity {
  eventKey: string;
  category: 'Booking' | 'Donation' | 'Festival' | 'Inventory' | 'Finance' | 'Accommodation' | 'Compliance' | 'Maintenance' | 'General';
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  targetRoute: string;
  isRead: boolean;
}

export interface ActivityLog extends BaseEntity {
  action: string;
  module: string;
  description: string;
  actor: string;
  role: string;
  timestamp: string;
}

export type UserRole =
  | 'Super Administrator'
  | 'Temple Administrator'
  | 'Trustee'
  | 'Executive Officer'
  | 'Accountant'
  | 'Cashier'
  | 'Booking Counter Executive'
  | 'Chief Priest'
  | 'Priest'
  | 'Festival Coordinator'
  | 'Annadanam Manager'
  | 'Kitchen Supervisor'
  | 'Prasadam Counter Executive'
  | 'Inventory Manager'
  | 'Property Manager'
  | 'Accommodation Manager'
  | 'Maintenance Manager'
  | 'Volunteer Coordinator'
  | 'Compliance Officer'
  | 'Devotee Demo User';
