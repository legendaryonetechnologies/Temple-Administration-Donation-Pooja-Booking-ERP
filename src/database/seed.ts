import { db } from './db';
import { addDays, subDays, format } from 'date-fns';
import { numberToWordsINR, getFinancialYear, roundMoney } from '@/utils/format';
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
  PaymentMethod,
} from '@/types/models';

// Deterministic Mulberry32 PRNG
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20261223);
const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];
const randInt = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;

const now = new Date();
const isoNow = now.toISOString();
const dayStr = (offset: number) => format(addDays(now, offset), 'yyyy-MM-dd');
const pastDayStr = (daysAgo: number) => format(subDays(now, daysAgo), 'yyyy-MM-dd');
const currentFY = getFinancialYear(now);

function base(id: string, refNo: string, createdAt = isoNow) {
  return {
    id,
    refNo,
    createdAt,
    updatedAt: createdAt,
    createdBy: 'System Seed',
    updatedBy: 'System Seed',
    isArchived: false,
  };
}

const FIRST_NAMES = [
  'Senthil', 'Murugan', 'Lakshmi', 'Meenakshi', 'Karthik', 'Priya', 'Arun', 'Deepa', 'Saravanan', 'Kavitha',
  'Subramanian', 'Natarajan', 'Sundaram', 'Revathi', 'Balakrishnan', 'Gayathri', 'Velmurugan', 'Anitha',
  'Rajendran', 'Vasanthi', 'Suresh', 'Padma', 'Ramesh', 'Bhavani', 'Ganesan', 'Shanthi', 'Mahesh', 'Uma',
  'Prakash', 'Chitra', 'Venkatesh', 'Jayanthi', 'Selvam', 'Malar', 'Thirumalai', 'Nandhini', 'Dinesh', 'Keerthi',
];
const LAST_NAMES = [
  'Nathan', 'Kumar', 'Subramanian', 'Krishnan', 'Raman', 'Pillai', 'Gounder', 'Chettiar', 'Iyer', 'Iyengar',
  'Naidu', 'Nadar', 'Thevar', 'Mudaliar', 'Balu', 'Sundar', 'Samy', 'Rajan', 'Pandian', 'Mani',
];
const CITIES = [
  'Gobichettipalayam', 'Sathyamangalam', 'Erode', 'Coimbatore', 'Tiruppur', 'Salem', 'Namakkal',
  'Karur', 'Madurai', 'Thanjavur', 'Tiruchirappalli', 'Kumbakonam', 'Chidambaram', 'Tiruvannamalai', 'Tirunelveli',
];
const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
];
const RASIS = [
  'Mesham', 'Rishabam', 'Mithunam', 'Kadagam', 'Simmam', 'Kanni', 'Thulam', 'Viruchigam', 'Dhanusu', 'Magaram', 'Kumbam', 'Meenam',
];
const GOTHRAMS = ['Bharadwajam', 'Kashyapam', 'Vashishtam', 'Vishwamitram', 'Koundinyam', 'Atreyam', 'Haritham', 'Shandilyam'];
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'NEFT', 'Bank Transfer', 'Card', 'Cheque'];

export async function ensureDatabaseSeeded(): Promise<boolean> {
  const existingTemples = await db.temples.count();
  if (existingTemples > 0) return false;
  await seedDatabase();
  return true;
}

export async function resetAndReseedDatabase(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear();
    }
  });
  await seedDatabase();
}

export async function seedDatabase(): Promise<void> {
  // 1. TEMPLES (3 fictional Tamil Nadu temples)
  const temples: Temple[] = [
    {
      ...base('tpl-1', 'TPL-001'),
      name: 'Sri Arulmigu Karpagavinayagar & Sivakamasundari Thirukkovil (Demo)',
      nameTa: 'ஸ்ரீ அருள்மிகு கற்பகவிநாயகர் மற்றும் சிவகாமசுந்தரி திருக்கோவில் (மாதிரி)',
      mainDeity: 'Lord Karpagavinayagar & Goddess Sivakamasundari',
      category: 'Multi-Deity Temple',
      managementOrg: 'Legendary Heritage Temple Trust (Fictional Demo)',
      establishedYear: '1892',
      address: '14 Sannadhi Street, Near River Bank',
      village: 'Gobi Town',
      city: 'Gobichettipalayam',
      district: 'Erode',
      state: 'Tamil Nadu',
      pinCode: '638452',
      phone: '+91 4285 200101',
      email: 'admin.gobi@leotemple-demo.in',
      website: 'https://www.legendaryone.in/',
      adminOfficer: 'Thiru. R. Subramanian',
      openingTime: '05:30',
      closingTime: '21:00',
      weeklySchedule: 'Open all days (Special abhishekam on Tuesdays & Fridays)',
      accessInstructions: 'Wheelchair ramp available at East Gopuram entrance.',
      authorizedSignatory: 'Executive Officer — Demo Trust',
      status: 'Active',
    },
    {
      ...base('tpl-2', 'TPL-002'),
      name: 'Sri Shanmugasundaram Murugan Devasthanam (Demo)',
      nameTa: 'ஸ்ரீ சண்முகசுந்தரம் முருகன் தேவஸ்தானம் (மாதிரி)',
      mainDeity: 'Lord Murugan (Shanmugar)',
      category: 'Murugan Temple',
      managementOrg: 'Kongu Spiritual Service Trust (Fictional Demo)',
      establishedYear: '1934',
      address: '82 Hill Foot Road, Bannari Cross',
      village: 'Sathyamangalam',
      city: 'Sathyamangalam',
      district: 'Erode',
      state: 'Tamil Nadu',
      pinCode: '638401',
      phone: '+91 4295 220202',
      email: 'admin.sathy@leotemple-demo.in',
      adminOfficer: 'Tmt. K. Meenakshi',
      openingTime: '06:00',
      closingTime: '20:30',
      weeklySchedule: 'Open all days (Extended hours on Sashti & Krittika)',
      accessInstructions: 'Dedicated senior citizen queue from South Gate.',
      authorizedSignatory: 'Managing Trustee — Demo Trust',
      status: 'Active',
    },
    {
      ...base('tpl-3', 'TPL-003'),
      name: 'Sri Kaveri Ranganathar Perumal Kovil (Demo)',
      nameTa: 'ஸ்ரீ காவேரி ரங்கநாதர் பெருமாள் கோவில் (மாதிரி)',
      mainDeity: 'Lord Ranganathar & Goddess Thayar',
      category: 'Vishnu Temple',
      managementOrg: 'Cauvery Heritage Charitable Trust (Fictional Demo)',
      establishedYear: '1918',
      address: '27 Agraharam East Street',
      village: 'Bhavani Road',
      city: 'Coimbatore',
      district: 'Coimbatore',
      state: 'Tamil Nadu',
      pinCode: '641001',
      phone: '+91 422 230303',
      email: 'admin.cbe@leotemple-demo.in',
      adminOfficer: 'Thiru. V. Narayanan',
      openingTime: '06:00',
      closingTime: '20:45',
      weeklySchedule: 'Open all days (Saturday Thirumanjanam special)',
      accessInstructions: 'Main Mandapam parking available for devotees.',
      authorizedSignatory: 'Trust Secretary — Demo Trust',
      status: 'Active',
    },
  ];

  // 2. SHRINES (12)
  const shrineDefs: [string, string, string, string, string][] = [
    ['tpl-1', 'Karpagavinayagar Moolavar Sannadhi', 'கற்பகவிநாயகர் மூலவர் சன்னதி', 'Lord Karpagavinayagar', 'Main Sanctum'],
    ['tpl-1', 'Sivakamasundari Amman Sannadhi', 'சிவகாமசுந்தரி அம்மன் சன்னதி', 'Goddess Sivakamasundari', 'North Prakaram'],
    ['tpl-1', 'Natarajar Mandapa Sannadhi', 'நடராஜர் மண்டப சன்னதி', 'Lord Natarajar', 'East Mandapam'],
    ['tpl-1', 'Navagraha Sannadhi', 'நவக்கிரக சன்னதி', 'Navagraha Deities', 'Outer Prakaram'],
    ['tpl-2', 'Shanmugar Moolavar Sannadhi', 'சண்முகர் மூலவர் சன்னதி', 'Lord Murugan', 'Main Sanctum'],
    ['tpl-2', 'Valli Devasena Sannadhi', 'வள்ளி தேவசேனா சன்னதி', 'Goddess Valli & Devasena', 'Inner Prakaram'],
    ['tpl-2', 'Idumban Sannadhi', 'இடும்பன் சன்னதி', 'Lord Idumban', 'South Entrance'],
    ['tpl-2', 'Dhandayuthapani Sannadhi', 'தண்டாயுதபாணி சன்னதி', 'Lord Dhandayuthapani', 'West Mandapam'],
    ['tpl-3', 'Ranganathar Moolavar Sannadhi', 'ரங்கநாதர் மூலவர் சன்னதி', 'Lord Ranganathar', 'Main Sanctum'],
    ['tpl-3', 'Thayar Sannadhi', 'தாயார் சன்னதி', 'Goddess Ranganayaki', 'South Prakaram'],
    ['tpl-3', 'Andal Sannadhi', 'ஆண்டாள் சன்னதி', 'Goddess Andal', 'West Prakaram'],
    ['tpl-3', 'Anjaneyar Sannadhi', 'ஆஞ்சநேயர் சன்னதி', 'Lord Hanuman', 'East Entrance'],
  ];
  const shrines: Shrine[] = shrineDefs.map(([templeId, name, nameTa, deityName, location], i) => ({
    ...base(`shr-${i + 1}`, `SHR-${String(i + 1).padStart(3, '0')}`),
    templeId,
    name,
    nameTa,
    deityName,
    location,
    timings: '05:30 - 12:30 & 16:00 - 20:30',
    assignedPriestIds: [`pri-${(i % 20) + 1}`],
    status: i === 6 ? 'Closed for Maintenance' : 'Active',
  }));

  // 3. DEITIES (15)
  const deities: Deity[] = [
    ...shrines.map((s, i) => ({
      ...base(`dei-${i + 1}`, `DEI-${String(i + 1).padStart(3, '0')}`),
      templeId: s.templeId,
      shrineId: s.id,
      name: s.deityName,
      nameTa: s.nameTa,
      description: `Configurable demonstration deity record for ${s.name}.`,
      status: 'Active' as const,
    })),
    ...['Lord Dakshinamurthy', 'Lord Bhairavar', 'Lord Chandikeswarar'].map((name, idx) => ({
      ...base(`dei-${13 + idx}`, `DEI-${String(13 + idx).padStart(3, '0')}`),
      templeId: `tpl-${(idx % 3) + 1}`,
      name,
      nameTa: name,
      description: 'Parivara deity record (demo).',
      status: 'Active' as const,
    })),
  ];

  // 4. TEMPLE TIMINGS (9)
  const templeTimings: TempleTiming[] = [];
  temples.forEach((t, ti) => {
    templeTimings.push(
      { ...base(`tim-${ti * 3 + 1}`, `TIM-${ti * 3 + 1}`), templeId: t.id, sessionName: 'Morning Darshan', startTime: t.openingTime, endTime: '12:30', days: 'All Days' },
      { ...base(`tim-${ti * 3 + 2}`, `TIM-${ti * 3 + 2}`), templeId: t.id, sessionName: 'Noon Closing & Rest', startTime: '12:30', endTime: '16:00', days: 'All Days' },
      { ...base(`tim-${ti * 3 + 3}`, `TIM-${ti * 3 + 3}`), templeId: t.id, sessionName: 'Evening Darshan', startTime: '16:00', endTime: t.closingTime, days: 'All Days' },
    );
  });

  // 5. PRIESTS (20)
  const priests: Priest[] = Array.from({ length: 20 }, (_, i) => {
    const tId = `tpl-${(i % 3) + 1}`;
    const fname = FIRST_NAMES[i % FIRST_NAMES.length];
    return {
      ...base(`pri-${i + 1}`, `PRI-${String(i + 1).padStart(3, '0')}`),
      templeId: tId,
      name: `Sri. ${fname} Bhattar`,
      assignedShrineIds: [shrines[i % shrines.length].id],
      supportedServices: ['Archana', 'Abhishekam', 'Homam', 'Special Pooja'],
      languages: 'Tamil, Sanskrit, English',
      joiningDate: pastDayStr(randInt(300, 3000)),
      mobile: `9840${String(100000 + i * 37).slice(0, 6)}`,
      availableDays: 'Mon–Sun (1 weekly off)',
      shiftTime: i % 2 === 0 ? '05:30 - 13:00' : '15:30 - 21:00',
      remuneration: randInt(18000, 42000),
      status: i === 18 ? 'On Leave' : 'Active',
    };
  });

  // 6. DEVOTEES (300)
  const devotees: Devotee[] = Array.from({ length: 300 }, (_, i) => {
    const fn = pick(FIRST_NAMES);
    const ln = pick(LAST_NAMES);
    const city = pick(CITIES);
    return {
      ...base(`dev-${i + 1}`, `DEV-${String(i + 1).padStart(4, '0')}`, pastDayStr(randInt(10, 500))),
      name: `${fn} ${ln}`,
      mobile: `9${randInt(100000000, 999999999)}`,
      email: `${fn.toLowerCase()}.${i + 1}@example-demo.in`,
      address: `${randInt(1, 250)} West Street, ${city}`,
      city,
      district: city === 'Gobichettipalayam' || city === 'Sathyamangalam' ? 'Erode' : city,
      state: 'Tamil Nadu',
      pinCode: `6${randInt(0, 4)}${randInt(1000, 9999)}`,
      preferredLanguage: i % 3 === 0 ? 'ta' : 'en',
      preferredTempleId: `tpl-${(i % 3) + 1}`,
      nakshatra: pick(NAKSHATRAS),
      rasi: pick(RASIS),
      gothram: pick(GOTHRAMS),
      groupName: pick(['Regular Devotees', 'Annadanam Patrons', 'Festival Volunteers', 'General', 'Senior Devotees']),
      communicationConsent: rng() > 0.15,
      lastVisitDate: pastDayStr(randInt(0, 120)),
      status: i % 25 === 0 ? 'Inactive' : 'Active',
    };
  });

  // 7. FAMILIES (60) & FAMILY MEMBERS (150)
  const families: Family[] = Array.from({ length: 60 }, (_, i) => ({
    ...base(`fam-${i + 1}`, `FAM-${String(i + 1).padStart(3, '0')}`),
    primaryDevoteeId: devotees[i].id,
    familyName: `${devotees[i].name.split(' ')[1] || devotees[i].name} Family`,
    address: devotees[i].address,
    preferredTempleId: devotees[i].preferredTempleId,
    contactPreference: pick(['Mobile', 'WhatsApp', 'Email', 'SMS']),
  }));
  const familyMembers: FamilyMember[] = Array.from({ length: 150 }, (_, i) => {
    const fam = families[i % families.length];
    return {
      ...base(`fmem-${i + 1}`, `FMEM-${String(i + 1).padStart(4, '0')}`),
      familyId: fam.id,
      devoteeId: fam.primaryDevoteeId,
      name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      relationship: pick(['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Grandparent']),
      ageGroup: pick(['Child', 'Adult', 'Senior']),
      nakshatra: pick(NAKSHATRAS),
      rasi: pick(RASIS),
      gothram: pick(GOTHRAMS),
    };
  });

  // 8. RELIGIOUS SERVICES (40)
  const serviceTemplates: [string, string, ReligiousService['category'], number, number][] = [
    ['Archana', 'அர்ச்சனை', 'Archana', 20, 15],
    ['Special Archana', 'சிறப்பு அர்ச்சனை', 'Special Archana', 50, 20],
    ['Sahasranama Archana', 'சஹஸ்ரநாம அர்ச்சனை', 'Special Archana', 150, 30],
    ['Milk Abhishekam', 'பால் அபிஷேகம்', 'Abhishekam', 350, 45],
    ['Panchamirtha Abhishekam', 'பஞ்சாமிர்த அபிஷேகம்', 'Abhishekam', 500, 45],
    ['Sandal Abhishekam', 'சந்தன அபிஷேகம்', 'Abhishekam', 400, 45],
    ['Ganapathy Homam', 'கணபதி ஹோமம்', 'Homam', 1500, 90],
    ['Navagraha Homam', 'நவக்கிரக ஹோமம்', 'Homam', 2100, 90],
    ['Special Alangaram', 'சிறப்பு அலங்காரம்', 'Alangaram', 1000, 60],
    ['Deepa Aradhanai', 'தீப ஆராதனை', 'Deepa Aradhanai', 250, 20],
    ['Special Pooja', 'சிறப்பு பூஜை', 'Special Pooja', 750, 45],
    ['Annual Pooja', 'ஆண்டு பூஜை', 'Annual Pooja', 3500, 120],
    ['Special Seva', 'சிறப்பு சேவை', 'Special Seva', 1200, 60],
  ];
  const religiousServices: ReligiousService[] = Array.from({ length: 40 }, (_, i) => {
    const tpl = serviceTemplates[i % serviceTemplates.length];
    const shrine = shrines[i % shrines.length];
    return {
      ...base(`srv-${i + 1}`, `SRV-${String(i + 1).padStart(3, '0')}`),
      templeId: shrine.templeId,
      shrineId: shrine.id,
      name: `${tpl[0]} — ${shrine.deityName.replace('Lord ', '').replace('Goddess ', '')}`,
      nameTa: `${tpl[1]} (${shrine.nameTa})`,
      category: tpl[2],
      description: `Temple-configurable ${tpl[0].toLowerCase()} service for ${shrine.name}.`,
      fee: tpl[3],
      durationMinutes: tpl[4],
      maxParticipants: tpl[2] === 'Homam' ? 6 : 4,
      slotCapacity: tpl[2] === 'Archana' ? 20 : 6,
      requiredPriests: tpl[2] === 'Homam' ? 2 : 1,
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      timeSlots: ['06:30', '08:00', '09:30', '11:00', '17:00', '18:30'],
      advanceBookingDays: 60,
      cutoffMinutes: 30,
      cancellationPolicy: 'Free cancellation up to 24 hours prior (Demo Policy).',
      requiredMaterials: [
        { name: 'Flowers', qty: 1, unit: 'Garland' },
        { name: 'Camphor', qty: 20, unit: 'g' },
      ],
      status: i === 38 ? 'Temporarily Disabled' : 'Active',
    };
  });

  // 9. COUNTERS (6) & COUNTER SESSIONS (40)
  const counters: Counter[] = [
    { ...base('ctr-1', 'CTR-001'), templeId: 'tpl-1', name: 'Main Pooja Counter', type: 'Pooja Counter', status: 'Active' },
    { ...base('ctr-2', 'CTR-002'), templeId: 'tpl-1', name: 'Archana Express Counter', type: 'Archana Counter', status: 'Active' },
    { ...base('ctr-3', 'CTR-003'), templeId: 'tpl-1', name: 'Donation & Ubayam Counter', type: 'Donation Counter', status: 'Active' },
    { ...base('ctr-4', 'CTR-004'), templeId: 'tpl-2', name: 'Murugan Pooja & Darshan Counter', type: 'Pooja Counter', status: 'Active' },
    { ...base('ctr-5', 'CTR-005'), templeId: 'tpl-2', name: 'Prasadam Counter', type: 'Prasadam Counter', status: 'Active' },
    { ...base('ctr-6', 'CTR-006'), templeId: 'tpl-3', name: 'Perumal Seva Counter', type: 'Donation Counter', status: 'Active' },
  ];
  const counterSessions: CounterSession[] = Array.from({ length: 40 }, (_, i) => {
    const ctr = counters[i % counters.length];
    const open = i < 3;
    const opening = 2000;
    const cashR = randInt(3500, 18000);
    const nonCash = randInt(2000, 14000);
    const refunds = randInt(0, 500);
    const withdrawals = open ? 0 : randInt(0, 5000);
    const expected = opening + cashR - refunds - withdrawals;
    const variance = open ? 0 : pick([0, 0, 0, -50, 100]);
    return {
      ...base(`cs-${i + 1}`, `CS-${String(i + 1).padStart(4, '0')}`),
      counterId: ctr.id,
      counterName: ctr.name,
      templeId: ctr.templeId,
      employeeName: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      openedAt: `${pastDayStr(open ? 0 : i)}T06:00:00`,
      closedAt: open ? undefined : `${pastDayStr(i)}T20:30:00`,
      openingCash: opening,
      cashReceipts: cashR,
      nonCashReceipts: nonCash,
      cashRefunds: refunds,
      cashWithdrawals: withdrawals,
      expectedCash: expected,
      actualCash: open ? undefined : expected + variance,
      variance: open ? undefined : variance,
      status: open ? 'Open' : 'Closed',
    };
  });

  // 10. POOJA BOOKINGS (600)
  const bookingStatuses: PoojaBooking['bookingStatus'][] = ['Confirmed', 'Completed', 'Checked In', 'Pending Confirmation', 'Cancelled', 'Confirmed', 'Completed'];
  const poojaBookings: PoojaBooking[] = Array.from({ length: 600 }, (_, i) => {
    const srv = religiousServices[i % religiousServices.length];
    const dev = devotees[i % devotees.length];
    const priest = priests[i % priests.length];
    const dateOffset = i < 28 ? 0 : randInt(-120, 45);
    const poojaDate = dayStr(dateOffset);
    const qty = randInt(1, 3);
    const total = roundMoney(srv.fee * qty);
    const status: PoojaBooking['bookingStatus'] = dateOffset > 2 ? pick<PoojaBooking['bookingStatus']>(['Confirmed', 'Pending Confirmation', 'Confirmed']) : pick(bookingStatuses);
    const paid = status === 'Cancelled' ? 0 : status === 'Pending Confirmation' ? 0 : total;
    const paymentStatus: PoojaBooking['paymentStatus'] =
      status === 'Cancelled' ? 'Refunded' : paid === total ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Unpaid';
    return {
      ...base(`bk-${i + 1}`, `PB-${String(10001 + i)}`, pastDayStr(Math.max(0, -dateOffset + 1))),
      templeId: srv.templeId,
      shrineId: srv.shrineId,
      serviceId: srv.id,
      serviceCategory: srv.category,
      serviceName: srv.name,
      devoteeId: dev.id,
      devoteeName: dev.name,
      bookingDate: pastDayStr(Math.max(0, -dateOffset + 1)),
      poojaDate,
      timeSlot: pick(srv.timeSlots),
      participants: qty,
      participantNames: [dev.name],
      nakshatra: dev.nakshatra,
      rasi: dev.rasi,
      gothram: dev.gothram,
      quantity: qty,
      unitFee: srv.fee,
      additionalCharges: 0,
      discount: 0,
      totalAmount: total,
      paidAmount: paid,
      refundedAmount: status === 'Cancelled' ? total : 0,
      paymentMethod: pick(PAYMENT_METHODS),
      paymentStatus,
      bookingStatus: status,
      assignedPriestId: priest.id,
      assignedPriestName: priest.name,
      receiptNo: paid > 0 ? `REC-PB-${String(10001 + i)}` : undefined,
      materialsSource: 'Temple',
      materialsConsumed: status === 'Completed',
      qrToken: `DEMO-PB-${10001 + i}`,
    };
  });

  // 11. DARSHAN RESERVATIONS (250)
  const darshanCats: DarshanReservation['category'][] = ['General Darshan', 'Special Darshan', 'Group Darshan', 'Festival Darshan', 'Assisted Access'];
  const darshanReservations: DarshanReservation[] = Array.from({ length: 250 }, (_, i) => {
    const dev = devotees[i % devotees.length];
    const shrine = shrines[i % shrines.length];
    const cat = pick(darshanCats);
    const count = cat === 'Group Darshan' ? randInt(5, 15) : randInt(1, 5);
    const fee = cat === 'Special Darshan' ? 100 : cat === 'Festival Darshan' ? 200 : 0;
    const total = fee * count;
    const dOffset = i < 20 ? 0 : randInt(-60, 30);
    return {
      ...base(`dar-${i + 1}`, `DR-${String(20001 + i)}`),
      templeId: shrine.templeId,
      shrineId: shrine.id,
      devoteeId: dev.id,
      devoteeName: dev.name,
      category: cat,
      reservationDate: dayStr(dOffset),
      timeSlot: pick(['06:00 - 07:00', '08:00 - 09:00', '10:00 - 11:00', '17:00 - 18:00', '19:00 - 20:00']),
      visitorCount: count,
      feePerVisitor: fee,
      totalAmount: total,
      paidAmount: total,
      paymentMethod: total === 0 ? 'Cash' : pick(PAYMENT_METHODS),
      paymentStatus: 'Paid',
      status: dOffset < 0 ? 'Completed' : pick(['Confirmed', 'Checked In', 'Confirmed']),
      queueToken: `Q-${String((i % 90) + 10)}`,
      qrToken: `DEMO-DR-${20001 + i}`,
    };
  });

  // 12. FUNDS (25)
  const fundCategories: Fund['category'][] = [
    'General Temple Fund', 'Annadanam Fund', 'Festival Fund', 'Temple Development Fund',
    'Renovation Fund', 'Restricted Donation Fund', 'Charitable Activity Fund', 'Corpus Fund', 'Endowment Fund',
  ];
  const funds: Fund[] = Array.from({ length: 25 }, (_, i) => {
    const tId = `tpl-${(i % 3) + 1}`;
    const cat = fundCategories[i % fundCategories.length];
    const openBal = randInt(150000, 1200000);
    const recv = randInt(50000, 450000);
    const spent = randInt(20000, 200000);
    const alloc = randInt(30000, 150000);
    const committed = randInt(10000, 60000);
    return {
      ...base(`fnd-${i + 1}`, `FND-${String(i + 1).padStart(3, '0')}`),
      templeId: tId,
      name: `${cat} — ${tId.toUpperCase()}${i >= 9 ? ` #${Math.floor(i / 9) + 1}` : ''}`,
      category: cat,
      openingBalance: openBal,
      receivedAmount: recv,
      allocatedAmount: alloc,
      committedAmount: committed,
      spentAmount: spent,
      availableBalance: openBal + recv - spent - committed,
      isRestricted: ['Annadanam Fund', 'Renovation Fund', 'Restricted Donation Fund', 'Corpus Fund', 'Endowment Fund'].includes(cat),
      purpose: `Designated demonstration fund for ${cat.toLowerCase()}.`,
      administrator: temples[i % 3].adminOfficer,
      status: 'Active',
    };
  });

  // 13. DONATIONS (500) & LINKED RECEIPTS (500)
  const donCategories: Donation['category'][] = [
    'General Donation', 'Temple Development', 'Annadanam Donation', 'Festival Donation',
    'Pooja Donation', 'Renovation Fund', 'Goshala Support', 'Education and Charity', 'Corpus Fund', 'Anonymous Donation',
  ];
  const donations: Donation[] = [];
  const donationReceipts: DonationReceipt[] = [];
  for (let i = 0; i < 500; i++) {
    const dev = devotees[i % devotees.length];
    const fund = funds[i % funds.length];
    const cat = pick(donCategories);
    const isAnon = cat === 'Anonymous Donation' || i % 19 === 0;
    const amt = pick([500, 1000, 1500, 2500, 5000, 10000, 15000, 25000, 50000]);
    const daysAgo = i < 16 ? 0 : randInt(1, 320);
    const dDate = pastDayStr(daysAgo);
    const status: Donation['status'] = i % 37 === 0 ? 'Pending Confirmation' : i % 43 === 0 ? 'Cancelled' : 'Confirmed';
    const receiptNo = `DON/${currentFY}/${String(i + 1).padStart(5, '0')}`;
    const method = pick(PAYMENT_METHODS);
    const donorName = isAnon ? 'Anonymous Devotee' : dev.name;
    const tObj = temples.find((t) => t.id === fund.templeId) ?? temples[0];
    donations.push({
      ...base(`don-${i + 1}`, `DON-${String(30001 + i)}`, dDate),
      templeId: fund.templeId,
      devoteeId: isAnon ? undefined : dev.id,
      donorName,
      isAnonymous: isAnon,
      donationDate: dDate,
      category: cat,
      fundId: fund.id,
      fundName: fund.name,
      amount: amt,
      paymentMethod: method,
      transactionRef: method === 'Cash' ? undefined : `TXN${randInt(100000, 999999)}`,
      purpose: cat,
      receiptNo,
      status,
      isRestricted: fund.isRestricted,
    });
    donationReceipts.push({
      ...base(`rec-${i + 1}`, receiptNo, dDate),
      receiptNo,
      donationId: `don-${i + 1}`,
      templeId: fund.templeId,
      templeName: tObj.name,
      donorName,
      donationDate: dDate,
      purpose: cat,
      category: cat,
      amount: amt,
      amountInWords: numberToWordsINR(amt),
      paymentMethod: method,
      transactionRef: method === 'Cash' ? undefined : `TXN${randInt(100000, 999999)}`,
      authorizedSignatory: tObj.authorizedSignatory,
      financialYear: currentFY,
      status: status === 'Cancelled' ? 'Cancelled' : 'Issued',
      snapshotJson: JSON.stringify({ donorName, amt, cat, dDate }),
    });
  }

  // 14. HUNDIALS (10) & COLLECTIONS (50)
  const hundials: Hundial[] = Array.from({ length: 10 }, (_, i) => ({
    ...base(`hun-${i + 1}`, `HUN-${String(i + 1).padStart(3, '0')}`),
    templeId: `tpl-${(i % 3) + 1}`,
    shrineId: shrines[i % shrines.length].id,
    name: `Hundial #${i + 1} — ${shrines[i % shrines.length].name.split(' ')[0]}`,
    location: shrines[i % shrines.length].location,
    custodian: temples[i % 3].adminOfficer,
    status: i === 9 ? 'Under Maintenance' : 'Active',
  }));
  const hundialCollections: HundialCollection[] = Array.from({ length: 50 }, (_, i) => {
    const h = hundials[i % hundials.length];
    const denoms = [500, 200, 100, 50, 20, 10].map((d) => {
      const q = randInt(5, d === 500 ? 40 : 120);
      return { denomination: d, label: `₹${d}`, quantity: q, total: d * q };
    });
    const noteTotal = denoms.reduce((s, d) => s + d.total, 0);
    const coinTotal = randInt(1200, 8500);
    const total = noteTotal + coinTotal;
    const revStatus = pick<HundialCollection['reviewStatus']>(['Deposited', 'Approved', 'Under Review', 'Deposited', 'Counting']);
    return {
      ...base(`hc-${i + 1}`, `HC-${String(i + 1).padStart(4, '0')}`),
      hundialId: h.id,
      hundialName: h.name,
      templeId: h.templeId,
      countingDate: pastDayStr(i * 4),
      authorizedStaff: ['Cashier Staff', 'Temple Clerk'],
      witnesses: ['Trustee Representative', 'Committee Observer'],
      denominations: denoms,
      noteTotal,
      coinTotal,
      totalAmount: total,
      expectedDeposit: total,
      actualDepositRef: revStatus === 'Deposited' ? `DEP-${randInt(10000, 99999)}` : undefined,
      variance: 0,
      reviewStatus: revStatus,
      journalPosted: revStatus === 'Approved' || revStatus === 'Deposited',
    };
  });

  // 15. FESTIVALS (15), ACTIVITIES (60), PROCESSIONS (10)
  const festNames: [string, string][] = [
    ['Thai Poosam', 'தைப்பூசம்'],
    ['Panguni Uthiram', 'பங்குனி உத்திரம்'],
    ['Vaikasi Visakam', 'வைகாசி விசாகம்'],
    ['Mahasivarathri', 'மகாசிவராத்திரி'],
    ['Navaratri', 'நவராத்திரி'],
    ['Deepavali', 'தீபாவளி'],
    ['Karthigai Deepam', 'கார்த்திகை தீபம்'],
    ['Vaikunta Ekadasi', 'வைகுண்ட ஏகாதசி'],
    ['Vinayagar Chaturthi', 'விநாயகர் சதுர்த்தி'],
    ['Aadi Perukku', 'ஆடிப்பெருக்கு'],
    ['Varalakshmi Pooja', 'வரலட்சுமி பூஜை'],
    ['Skanda Sashti', 'ஸ்கந்த சஷ்டி'],
    ['Annual Brahmotsavam', 'ஆண்டு பிரம்மோற்சவம்'],
    ['Kumbabishekam Anniversary', 'கும்பாபிஷேக ஆண்டுவிழா'],
    ['Margazhi Thiruppavai', 'மார்கழி திருப்பாவை'],
  ];
  const festivals: Festival[] = festNames.map(([name, nameTa], i) => {
    const startOff = (i - 5) * 18;
    const budget = randInt(150000, 900000);
    const spTarget = Math.round(budget * 0.7);
    return {
      ...base(`fest-${i + 1}`, `FST-${String(i + 1).padStart(3, '0')}`),
      templeId: `tpl-${(i % 3) + 1}`,
      name,
      nameTa,
      startDate: dayStr(startOff),
      endDate: dayStr(startOff + randInt(1, 5)),
      description: `Configurable annual festival schedule for ${name} (demonstration data).`,
      coordinator: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      estimatedDevotees: randInt(1500, 15000),
      approvedBudget: budget,
      actualExpense: startOff < 0 ? Math.round(budget * (0.7 + rng() * 0.25)) : Math.round(budget * 0.25),
      sponsorshipTarget: spTarget,
      sponsorshipReceived: Math.round(spTarget * (0.4 + rng() * 0.6)),
      volunteerRequirement: randInt(25, 120),
      checklist: [
        { id: 'c1', task: 'Confirm priest duty schedule', done: true },
        { id: 'c2', task: 'Annadanam ingredient procurement', done: startOff < 15 },
        { id: 'c3', task: 'Volunteer briefing & shifts', done: startOff < 5 },
      ],
      status: startOff < -5 ? 'Completed' : startOff < 2 ? 'Active' : startOff < 25 ? 'Preparation In Progress' : 'Scheduled',
    };
  });
  const festivalActivities: FestivalActivity[] = Array.from({ length: 60 }, (_, i) => {
    const f = festivals[i % festivals.length];
    return {
      ...base(`fact-${i + 1}`, `FA-${String(i + 1).padStart(3, '0')}`),
      festivalId: f.id,
      templeId: f.templeId,
      dayNumber: (i % 3) + 1,
      activityDate: f.startDate,
      startTime: pick(['06:00', '09:00', '11:30', '18:00', '20:00']),
      endTime: pick(['08:00', '11:00', '13:00', '20:00', '22:00']),
      title: pick(['Flag Hoisting', 'Special Abhishekam', 'Alangaram Darshan', 'Annadanam Service', 'Deepa Aradhanai', 'Cultural Program']),
      shrineId: shrines[i % shrines.length].id,
      assignedPriestId: priests[i % priests.length].id,
      status: f.status === 'Completed' ? 'Completed' : 'Scheduled',
    };
  });
  const processions: Procession[] = Array.from({ length: 10 }, (_, i) => {
    const f = festivals[i % festivals.length];
    return {
      ...base(`prc-${i + 1}`, `PRC-${String(i + 1).padStart(3, '0')}`),
      templeId: f.templeId,
      festivalId: f.id,
      name: `${f.name} — Veedhi Ula (Demo)`,
      scheduledDate: f.startDate,
      location: 'Four Mada Streets (Synthetic Route)',
      coordinator: f.coordinator,
      assignedPriests: [priests[i].name, priests[i + 1].name],
      volunteerTeam: `Team ${String.fromCharCode(65 + (i % 4))}`,
      equipment: 'Pallakku, Lamps, Sound System',
      estimatedAttendance: randInt(500, 4000),
      permissionRef: `DEMO-REF-${2026}-${100 + i}`,
      status: f.status === 'Completed' ? 'Completed' : 'Scheduled',
    };
  });

  // 16. UBAYAMS (80) & SPONSORSHIPS (40)
  const ubayamCats: Ubayam['category'][] = [
    'Daily Pooja Ubayam', 'Abhishekam Ubayam', 'Annadanam Ubayam', 'Festival Ubayam',
    'Alangaram Ubayam', 'Procession Sponsorship', 'Flower Decoration Sponsorship', 'Special Seva Sponsorship',
  ];
  const ubayams: Ubayam[] = Array.from({ length: 80 }, (_, i) => {
    const dev = devotees[i % devotees.length];
    const amt = pick([5000, 10000, 15000, 25000, 50000]);
    const st = pick<Ubayam['status']>(['Confirmed', 'Pending Payment', 'Reserved', 'Completed', 'Enquiry']);
    const recv = st === 'Confirmed' || st === 'Completed' ? amt : st === 'Pending Payment' ? Math.round(amt * 0.4) : 0;
    return {
      ...base(`uby-${i + 1}`, `UBY-${String(i + 1).padStart(4, '0')}`),
      templeId: dev.preferredTempleId,
      shrineId: shrines[i % shrines.length].id,
      sponsorId: dev.id,
      sponsorName: dev.name,
      category: pick(ubayamCats),
      sponsoredDate: dayStr(randInt(-40, 60)),
      festivalId: festivals[i % festivals.length].id,
      amount: amt,
      receivedAmount: recv,
      outstandingAmount: amt - recv,
      coordinator: temples[i % 3].adminOfficer,
      isRecurringAnnual: i % 3 === 0,
      status: st,
    };
  });
  const sponsorships: Sponsorship[] = Array.from({ length: 40 }, (_, i) => {
    const dev = devotees[(i + 50) % devotees.length];
    const f = festivals[i % festivals.length];
    const comm = pick([10000, 25000, 50000, 75000]);
    const paid = i % 4 === 0 ? Math.round(comm * 0.5) : comm;
    return {
      ...base(`spn-${i + 1}`, `SPN-${String(i + 1).padStart(3, '0')}`),
      templeId: f.templeId,
      festivalId: f.id,
      sponsorName: dev.name,
      devoteeId: dev.id,
      sponsorshipType: pick(['Annadanam', 'Flower Alangaram', 'Lighting', 'Procession', 'Prasadam']),
      committedAmount: comm,
      paidAmount: paid,
      eventDate: f.startDate,
      purpose: `${f.name} Support`,
      status: paid === comm ? 'Confirmed' : 'Partially Paid',
    };
  });

  // 17. RITUAL SCHEDULES (180)
  const ritualNames = ['Temple Opening', 'Morning Kala Sandhi', 'Uchikala Pooja', 'Sayaraksha Pooja', 'Ardhajama Pooja', 'Temple Closing'];
  const ritualSchedules: RitualSchedule[] = [];
  let rIdx = 1;
  for (let d = -10; d < 20; d++) {
    for (let r = 0; r < ritualNames.length; r++) {
      const sh = shrines[(d + r + 120) % shrines.length];
      const pr = priests[(d + r + 120) % priests.length];
      const times = [['05:30', '06:00'], ['07:00', '08:00'], ['11:30', '12:30'], ['17:30', '18:30'], ['19:30', '20:30'], ['20:30', '21:00']];
      ritualSchedules.push({
        ...base(`rit-${rIdx}`, `RIT-${String(rIdx).padStart(4, '0')}`),
        templeId: sh.templeId,
        shrineId: sh.id,
        ritualName: ritualNames[r],
        scheduledDate: dayStr(d),
        startTime: times[r][0],
        endTime: times[r][1],
        assignedPriestId: pr.id,
        assignedPriestName: pr.name,
        frequency: 'Daily',
        status: d < 0 ? 'Completed' : d === 0 && r < 2 ? 'Completed' : 'Scheduled',
      });
      rIdx++;
    }
  }

  // 18. ANNADANAM (60) & RECIPES (30)
  const annadanamSchedules: AnnadanamSchedule[] = Array.from({ length: 60 }, (_, i) => {
    const off = i - 30;
    const planned = randInt(150, 800);
    const prepared = off <= 0 ? planned + randInt(0, 30) : 0;
    const served = off < 0 ? Math.min(prepared, planned - randInt(0, 25)) : off === 0 ? Math.round(planned * 0.65) : 0;
    const wasted = off < 0 ? randInt(0, 12) : 0;
    const budget = planned * 45;
    return {
      ...base(`ann-${i + 1}`, `ANN-${String(i + 1).padStart(4, '0')}`),
      templeId: `tpl-${(i % 3) + 1}`,
      date: dayStr(off),
      session: pick(['Breakfast', 'Lunch', 'Dinner', 'Lunch']),
      type: pick(['Daily Annadanam', 'Sponsored Annadanam', 'Festival Annadanam']),
      plannedMeals: planned,
      preparedMeals: prepared,
      servedMeals: served,
      remainingMeals: Math.max(0, prepared - served - wasted),
      wastedMeals: wasted,
      sponsorName: i % 2 === 0 ? devotees[i % devotees.length].name : undefined,
      approvedBudget: budget,
      actualCost: off <= 0 ? Math.round(budget * (0.85 + rng() * 0.2)) : 0,
      menu: pick(['Sambar Rice, Curd Rice, Appalam, Sweet Pongal', 'Lemon Rice, Veg Pulao, Payasam', 'Steamed Rice, Sambar, Rasam, Kootu, Curd']),
      kitchenManager: `${pick(FIRST_NAMES)} (Kitchen)`,
      volunteerCount: randInt(5, 20),
      status: off < 0 ? 'Completed' : off === 0 ? 'Serving' : 'Planned',
    };
  });
  const recipes: Recipe[] = Array.from({ length: 30 }, (_, i) => ({
    ...base(`rcp-${i + 1}`, `RCP-${String(i + 1).padStart(3, '0')}`),
    name: `${pick(['Sambar Rice', 'Curd Rice', 'Sweet Pongal', 'Puliyodarai', 'Laddu', 'Panchamirtham', 'Ven Pongal', 'Lemon Rice'])} — Std #${i + 1}`,
    category: i % 3 === 0 ? 'Prasadam' : 'Annadanam',
    baseServings: 100,
    ingredients: [
      { name: 'Rice', qty: 12, unit: 'kg' },
      { name: 'Toor Dal / Jaggery', qty: 4, unit: 'kg' },
      { name: 'Ghee / Oil', qty: 1.5, unit: 'L' },
    ],
    status: 'Active',
  }));

  // 19. PRASADAM (25 items, 100 batches, 200 distributions)
  const pNames: [string, string, number][] = [
    ['Laddu', 'லட்டு', 30], ['Sweet Pongal', 'சர்க்கரைப் பொங்கல்', 25], ['Puliyodarai', 'புளியோதரை', 25],
    ['Panchamirtham', 'பஞ்சாமிர்தம்', 60], ['Vibhuti Packet', 'விபூதி', 10], ['Kumkum Packet', 'குங்குமம்', 10],
    ['Ven Pongal', 'வெண் பொங்கல்', 20], ['Kesari', 'கேசரி', 25],
  ];
  const prasadamItems: PrasadamItem[] = Array.from({ length: 25 }, (_, i) => {
    const p = pNames[i % pNames.length];
    return {
      ...base(`prs-${i + 1}`, `PRS-${String(i + 1).padStart(3, '0')}`),
      templeId: `tpl-${(i % 3) + 1}`,
      name: `${p[0]} (${i < 8 ? 'Std' : `Var ${Math.floor(i / 8) + 1}`})`,
      nameTa: p[1],
      category: p[0].includes('Packet') ? 'Sacred Item' : 'Edible Prasadam',
      unit: p[0].includes('Panchamirtham') ? 'Jar' : 'Packet',
      sellingPrice: p[2],
      productionCostPerUnit: Math.round(p[2] * 0.55),
      shelfLifeDays: p[0].includes('Packet') ? 365 : 3,
      availableStock: randInt(25, 250),
      status: 'Active',
    };
  });
  const prasadamBatches: PrasadamBatch[] = Array.from({ length: 100 }, (_, i) => {
    const item = prasadamItems[i % prasadamItems.length];
    const prodDaysAgo = randInt(0, 12);
    const expOff = item.shelfLifeDays - prodDaysAgo;
    const qty = randInt(50, 300);
    const rem = expOff < 0 ? randInt(0, 15) : randInt(0, qty);
    return {
      ...base(`pb-${i + 1}`, `BATCH-${String(i + 1).padStart(4, '0')}`),
      prasadamItemId: item.id,
      itemName: item.name,
      templeId: item.templeId,
      productionDate: pastDayStr(prodDaysAgo),
      expiryDate: dayStr(expOff),
      preparedQty: qty,
      rejectedQty: randInt(0, 8),
      remainingQty: rem,
      estimatedCost: qty * item.productionCostPerUnit,
      supervisor: `${pick(FIRST_NAMES)}`,
      status: expOff < 0 ? 'Expired' : rem === 0 ? 'Exhausted' : rem < 20 ? 'Low' : 'Available',
    };
  });
  const prasadamDistributions: PrasadamDistribution[] = Array.from({ length: 200 }, (_, i) => {
    const batch = prasadamBatches[i % prasadamBatches.length];
    const item = prasadamItems.find((p) => p.id === batch.prasadamItemId) ?? prasadamItems[0];
    const dtype = pick<PrasadamDistribution['distributionType']>(['Paid Counter Sale', 'Free Distribution', 'Pooja-Linked Distribution', 'Sponsored Distribution']);
    const qty = randInt(1, 15);
    const price = dtype === 'Paid Counter Sale' ? item.sellingPrice : 0;
    return {
      ...base(`pd-${i + 1}`, `PD-${String(i + 1).padStart(4, '0')}`),
      batchId: batch.id,
      prasadamItemId: item.id,
      itemName: item.name,
      templeId: item.templeId,
      distributionType: dtype,
      quantity: qty,
      unitPrice: price,
      totalAmount: qty * price,
      date: pastDayStr(randInt(0, 40)),
      counterName: 'Main Prasadam Counter',
      responsibleEmployee: pick(FIRST_NAMES),
    };
  });

  // 20. TEMPLE SHOP PRODUCTS (50) & SALES (300)
  const shopCats: ShopProduct['category'][] = ['Pooja Materials', 'Religious Books', 'Devotional Items', 'Prasadam', 'Flowers', 'Oil and Lamps', 'Spiritual Accessories', 'Temple Souvenirs'];
  const shopProducts: ShopProduct[] = Array.from({ length: 50 }, (_, i) => {
    const price = pick([15, 25, 40, 60, 100, 150, 250, 350, 500]);
    return {
      ...base(`shp-${i + 1}`, `SKU-${String(101 + i)}`),
      templeId: `tpl-${(i % 3) + 1}`,
      sku: `LEO-${String(101 + i)}`,
      name: `${pick(['Brass Lamp', 'Camphor Box', 'Ghee Bottle', 'Incense Pack', 'Rudraksha Mala', 'Tamil Devaram Book', 'Sandalwood Paste', 'Archana Plate', 'Cotton Wick', 'Rose Garland'])} #${i + 1}`,
      category: shopCats[i % shopCats.length],
      unit: pick(['Pcs', 'Pack', 'Bottle', 'Book', 'Box']),
      sellingPrice: price,
      costPrice: Math.round(price * 0.6),
      currentStock: randInt(10, 150),
      minStock: 15,
      taxPercent: 0,
      status: 'Active',
    };
  });
  const sales: Sale[] = Array.from({ length: 300 }, (_, i) => {
    const p1 = shopProducts[i % shopProducts.length];
    const p2 = shopProducts[(i + 7) % shopProducts.length];
    const q1 = randInt(1, 3);
    const q2 = randInt(1, 2);
    const l1 = p1.sellingPrice * q1;
    const l2 = p2.sellingPrice * q2;
    const sub = l1 + l2;
    return {
      ...base(`sal-${i + 1}`, `POS-${String(5001 + i)}`),
      templeId: p1.templeId,
      saleDate: pastDayStr(i < 15 ? 0 : randInt(1, 120)),
      customerName: i % 3 === 0 ? 'Walk-in Devotee' : devotees[i % devotees.length].name,
      lines: [
        { productId: p1.id, name: p1.name, qty: q1, unitPrice: p1.sellingPrice, taxPercent: 0, lineTotal: l1 },
        { productId: p2.id, name: p2.name, qty: q2, unitPrice: p2.sellingPrice, taxPercent: 0, lineTotal: l2 },
      ],
      subtotal: sub,
      discount: 0,
      taxTotal: 0,
      totalAmount: sub,
      paymentMethod: pick(['Cash', 'UPI', 'Card']),
      status: i % 50 === 0 ? 'Returned' : 'Completed',
    };
  });

  // 21. STORES (6), INVENTORY (150), MOVEMENTS (500), IN-KIND (80)
  const stores: Store[] = [
    { ...base('str-1', 'STR-01'), templeId: 'tpl-1', name: 'Main Central Store', location: 'North Block', manager: 'Senthil K', type: 'Main Store', status: 'Active' },
    { ...base('str-2', 'STR-02'), templeId: 'tpl-1', name: 'Pooja Material Store', location: 'East Corridor', manager: 'Balu M', type: 'Pooja Store', status: 'Active' },
    { ...base('str-3', 'STR-03'), templeId: 'tpl-1', name: 'Annadanam Kitchen Store', location: 'South Annadanam Hall', manager: 'Saravanan R', type: 'Kitchen Store', status: 'Active' },
    { ...base('str-4', 'STR-04'), templeId: 'tpl-2', name: 'Sathy Main Store', location: 'Base Complex', manager: 'Murugan P', type: 'Main Store', status: 'Active' },
    { ...base('str-5', 'STR-05'), templeId: 'tpl-2', name: 'Prasadam Store', location: 'Counter Rear', manager: 'Revathi S', type: 'Prasadam Store', status: 'Active' },
    { ...base('str-6', 'STR-06'), templeId: 'tpl-3', name: 'Perumal General Store', location: 'Agraharam Annex', manager: 'Venkatesh N', type: 'Main Store', status: 'Active' },
  ];
  const invCats = ['Pooja Materials', 'Flowers', 'Milk', 'Oil', 'Ghee', 'Camphor', 'Incense', 'Rice', 'Pulses', 'Kitchen Ingredients', 'Cleaning Supplies', 'Festival Supplies'];
  const inventoryItems: InventoryItem[] = Array.from({ length: 150 }, (_, i) => {
    const st = stores[i % stores.length];
    const minStock = randInt(15, 40);
    const curStock = i % 9 === 0 ? randInt(2, minStock - 3) : randInt(minStock + 5, 250);
    return {
      ...base(`inv-${i + 1}`, `INV-${String(1001 + i)}`),
      templeId: st.templeId,
      storeId: st.id,
      storeName: st.name,
      itemCode: `ITM-${String(1001 + i)}`,
      name: `${pick(['Pure Cow Ghee', 'Sesame Oil', 'Sandal Powder', 'Bhimseni Camphor', 'Vibhuti', 'Kumkum', 'Ponni Rice', 'Toor Dal', 'Jaggery', 'Turmeric Powder', 'Rose Water', 'Incense Sticks', 'Coconut'])} (${i + 1})`,
      category: invCats[i % invCats.length],
      unit: pick(['kg', 'L', 'Pack', 'Box', 'Pcs']),
      openingStock: curStock + 20,
      currentStock: curStock,
      reservedStock: randInt(0, Math.min(5, curStock)),
      minStock,
      unitCost: randInt(30, 650),
      batchTracked: i % 3 === 0,
      expiryTracked: i % 4 === 0,
      nearestExpiryDate: i % 4 === 0 ? dayStr(randInt(-5, 90)) : undefined,
      status: 'Active',
    };
  });
  const stockMovements: StockMovement[] = Array.from({ length: 500 }, (_, i) => {
    const itm = inventoryItems[i % inventoryItems.length];
    const isOut = i % 2 === 1;
    const qty = isOut ? -randInt(1, 10) : randInt(5, 30);
    return {
      ...base(`sm-${i + 1}`, `SM-${String(i + 1).padStart(5, '0')}`),
      templeId: itm.templeId,
      itemId: itm.id,
      itemName: itm.name,
      storeId: itm.storeId,
      movementType: isOut ? pick(['Pooja Consumption', 'Kitchen Consumption', 'Prasadam Production']) : pick(['Purchase Receipt', 'Donation Receipt']),
      quantity: qty,
      balanceAfter: Math.max(0, itm.currentStock + qty),
      unitCost: itm.unitCost,
      date: pastDayStr(randInt(0, 90)),
    };
  });
  const inKindDonations: InKindDonation[] = Array.from({ length: 80 }, (_, i) => {
    const dev = devotees[i % devotees.length];
    const st = stores[i % stores.length];
    return {
      ...base(`ikd-${i + 1}`, `IKD-${String(i + 1).padStart(4, '0')}`),
      templeId: st.templeId,
      donorName: dev.name,
      devoteeId: dev.id,
      donationDate: pastDayStr(randInt(0, 120)),
      itemName: pick(['Ponni Rice Bags', 'Pure Cow Ghee Tins', 'Fresh Flower Baskets', 'Sesame Oil Cans', 'Toor Dal Bags', 'Copper Kalasam']),
      quantity: randInt(2, 25),
      unit: pick(['Bags', 'Tins', 'Baskets', 'Cans', 'Pcs']),
      condition: pick(['Fresh', 'Sealed', 'Good']),
      estimatedValuation: randInt(1500, 25000),
      valuationBasis: 'Local Market Estimate (Non-Cash)',
      intendedUse: pick(['Annadanam', 'Daily Pooja', 'Festival']),
      receivedBy: st.manager,
      storeId: st.id,
    };
  });

  // 22. VENDORS (30) & PURCHASE ORDERS (60)
  const vendors: Vendor[] = Array.from({ length: 30 }, (_, i) => ({
    ...base(`vnd-${i + 1}`, `VND-${String(i + 1).padStart(3, '0')}`),
    name: `${pick(['Sri Murugan', 'Kaveri', 'Kongu', 'Sakthi', 'Bharathi', 'Annapoorna'])} ${pick(['Traders', 'Agro Supplies', 'Flower Mart', 'Oil Mills', 'Electricals', 'Hardware'])} ${i + 1}`,
    contactPerson: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    mobile: `9443${String(100000 + i * 71).slice(0, 6)}`,
    email: `vendor${i + 1}@demo-supplier.in`,
    address: `${randInt(1, 90)} Bazaar Road, ${pick(CITIES)}`,
    categories: pick(invCats),
    paymentTerms: pick(['Net 15', 'Net 30', 'Immediate']),
    outstandingAmount: randInt(0, 45000),
    status: 'Active',
  }));
  const purchaseOrders: PurchaseOrder[] = Array.from({ length: 60 }, (_, i) => {
    const v = vendors[i % vendors.length];
    const itm = inventoryItems[i % inventoryItems.length];
    const qty = randInt(10, 50);
    const sub = qty * itm.unitCost;
    const st = pick<PurchaseOrder['status']>(['Received', 'Ordered', 'Approved', 'Request', 'Partially Received']);
    return {
      ...base(`po-${i + 1}`, `PO-${currentFY}-${String(i + 1).padStart(4, '0')}`),
      templeId: itm.templeId,
      vendorId: v.id,
      vendorName: v.name,
      orderDate: pastDayStr(randInt(1, 90)),
      expectedDate: dayStr(randInt(1, 20)),
      department: pick(['Pooja Store', 'Kitchen', 'Maintenance', 'Festival']),
      lines: [{ itemId: itm.id, name: itm.name, qty, receivedQty: st === 'Received' ? qty : st === 'Partially Received' ? Math.floor(qty / 2) : 0, unitPrice: itm.unitCost, total: sub }],
      subtotal: sub,
      taxAmount: 0,
      totalAmount: sub,
      status: st,
    };
  });

  // 23. ASSETS (100), VALUABLES (25), PROPERTIES (30), LEASES (20), RENTAL PAYMENTS (100)
  const assetCats = ['Temple Buildings', 'Vehicles', 'Temple Chariots', 'Furniture', 'Electrical Equipment', 'Sound Systems', 'Kitchen Equipment', 'Office Computers', 'Religious Equipment'];
  const assets: Asset[] = Array.from({ length: 100 }, (_, i) => ({
    ...base(`ast-${i + 1}`, `AST-${String(1001 + i)}`),
    templeId: `tpl-${(i % 3) + 1}`,
    name: `${pick(['Brass Deepam Stand', 'PA Sound Amplifier', 'Stainless Rice Boiler', 'Wooden Mandapam Bench', 'Utility Van', 'LED Gopuram Light Set', 'Office Desktop'])} #${i + 1}`,
    category: assetCats[i % assetCats.length],
    acquisitionDate: pastDayStr(randInt(200, 2500)),
    acquisitionValue: randInt(12000, 850000),
    fundingSource: 'General Temple Fund',
    location: pick(['Main Sanctum', 'East Mandapam', 'Kitchen Block', 'Office', 'Store Room']),
    custodian: temples[i % 3].adminOfficer,
    condition: pick(['Excellent', 'Good', 'Good', 'Fair', 'Needs Repair']),
    lastVerificationDate: pastDayStr(randInt(10, 180)),
    nextVerificationDate: dayStr(randInt(30, 300)),
    status: i % 20 === 0 ? 'Under Maintenance' : 'Active',
  }));
  const valuableAssets: ValuableAsset[] = Array.from({ length: 25 }, (_, i) => ({
    ...base(`val-${i + 1}`, `VAL-${String(101 + i)}`),
    templeId: `tpl-${(i % 3) + 1}`,
    category: pick(['Gold Jewellery', 'Silver Articles', 'Religious Ornaments', 'Crowns', 'Donation Valuables']),
    description: `Synthetic demo record — ${pick(['Kavacham Ornament', 'Silver Thiruvachi', 'Decorative Crown', 'Ceremonial Kalasam', 'Traditional Necklace'])} #${i + 1}`,
    material: i % 2 === 0 ? 'Gold (Demo)' : 'Silver (Demo)',
    recordedWeightGrams: randInt(85, 1850),
    acquisitionDate: pastDayStr(randInt(300, 4000)),
    source: 'Fictional Devotee Donation',
    associatedDeity: deities[i % deities.length].name,
    valuationRef: randInt(45000, 1500000),
    condition: pick(['Excellent', 'Good']),
    custodialRole: 'Chief Custodian Role (Demo)',
    lastVerificationDate: pastDayStr(randInt(5, 120)),
    reviewStatus: pick(['Verified', 'Verified', 'Pending Review']),
  }));
  const properties: Property[] = Array.from({ length: 30 }, (_, i) => ({
    ...base(`prp-${i + 1}`, `PRP-${String(i + 1).padStart(3, '0')}`),
    templeId: `tpl-${(i % 3) + 1}`,
    name: `${pick(['Commercial Shop Block', 'Agricultural Plot', 'Residential Quarter', 'East Street Shop', 'Community Land'])} #${i + 1}`,
    category: pick(['Land', 'Agricultural Land', 'Commercial Building', 'Shops', 'Residential Property', 'Marriage Hall']),
    address: `${randInt(1, 50)} Temple Road, ${pick(CITIES)}`,
    district: pick(['Erode', 'Coimbatore', 'Tiruppur']),
    area: randInt(400, 5000),
    areaUnit: pick(['Sq.Ft', 'Cents', 'Acres']),
    ownershipRef: `DEMO-DEED-${2000 + i}`,
    usage: pick(['Commercial Lease', 'Temple Service', 'Cultivation', 'Vacant']),
    occupancyStatus: i % 5 === 0 ? 'Vacant' : i % 2 === 0 ? 'Leased' : 'Self Use',
    manager: 'Property Manager (Demo)',
  }));
  const leaseAgreements: LeaseAgreement[] = Array.from({ length: 20 }, (_, i) => {
    const prp = properties[i];
    const rent = randInt(6000, 45000);
    return {
      ...base(`lea-${i + 1}`, `LEA-${String(i + 1).padStart(3, '0')}`),
      templeId: prp.templeId,
      propertyId: prp.id,
      propertyName: prp.name,
      tenantName: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      tenantMobile: `9842${String(100000 + i * 97).slice(0, 6)}`,
      startDate: pastDayStr(randInt(100, 500)),
      endDate: dayStr(randInt(-10, 320)),
      monthlyRent: rent,
      securityDeposit: rent * 6,
      dueDay: 5,
      outstandingRent: i % 3 === 0 ? rent * randInt(1, 2) : 0,
      status: i % 6 === 0 ? 'Expiring Soon' : 'Active',
    };
  });
  const rentalPayments: RentalPayment[] = Array.from({ length: 100 }, (_, i) => {
    const l = leaseAgreements[i % leaseAgreements.length];
    return {
      ...base(`rp-${i + 1}`, `RP-${String(i + 1).padStart(4, '0')}`),
      templeId: l.templeId,
      leaseId: l.id,
      propertyName: l.propertyName,
      tenantName: l.tenantName,
      paymentDate: pastDayStr(randInt(2, 180)),
      forMonth: format(subDays(now, (i % 6) * 30), 'MMM yyyy'),
      amount: l.monthlyRent,
      paymentMethod: pick(['NEFT', 'UPI', 'Cheque', 'Cash']),
      status: 'Confirmed',
    };
  });

  // 24. ACCOMMODATION ROOMS (40), RESERVATIONS (100), FACILITIES (5), FACILITY BOOKINGS (60)
  const rooms: Room[] = Array.from({ length: 40 }, (_, i) => {
    const cat = pick<Room['category']>(['Standard Room', 'Family Room', 'AC Room', 'Non-AC Room', 'Dormitory']);
    return {
      ...base(`rm-${i + 1}`, `RM-${String(101 + i)}`),
      templeId: `tpl-${(i % 3) + 1}`,
      roomNumber: `${100 + Math.floor(i / 10) * 100 + (i % 10) + 1}`,
      building: pick(['Yatri Nivas Block A', 'Pilgrim Annex B', 'Guest House C']),
      category: cat,
      capacity: cat === 'Dormitory' ? 8 : cat === 'Family Room' ? 4 : 2,
      tariffPerNight: cat === 'AC Room' ? 1400 : cat === 'Family Room' ? 1100 : cat === 'Dormitory' ? 400 : 750,
      availability: i % 4 === 0 ? 'Occupied' : i % 7 === 0 ? 'Maintenance' : 'Available',
      cleaningStatus: i % 5 === 0 ? 'Dirty' : 'Clean',
    };
  });
  const roomReservations: RoomReservation[] = Array.from({ length: 100 }, (_, i) => {
    const rm = rooms[i % rooms.length];
    const dev = devotees[i % devotees.length];
    const off = randInt(-30, 30);
    const nights = randInt(1, 4);
    const total = nights * rm.tariffPerNight;
    return {
      ...base(`rr-${i + 1}`, `RR-${String(i + 1).padStart(4, '0')}`),
      templeId: rm.templeId,
      roomId: rm.id,
      roomNumber: rm.roomNumber,
      devoteeId: dev.id,
      devoteeName: dev.name,
      checkIn: dayStr(off),
      checkOut: dayStr(off + nights),
      guests: Math.min(rm.capacity, randInt(1, 4)),
      nights,
      tariffPerNight: rm.tariffPerNight,
      deposit: 500,
      totalAmount: total,
      paidAmount: total,
      status: off + nights < 0 ? 'Checked Out' : off <= 0 ? 'Checked In' : 'Confirmed',
    };
  });
  const facilities: Facility[] = [
    { ...base('fac-1', 'FAC-001'), templeId: 'tpl-1', name: 'Karpagam Thirumana Mandapam', category: 'Marriage Hall', capacity: 600, amenities: 'AC, Stage, Dining Hall, Parking', bookingFee: 35000, depositRequired: 10000, cleaningBufferHours: 4, status: 'Active' },
    { ...base('fac-2', 'FAC-002'), templeId: 'tpl-1', name: 'Natarajar Religious Hall', category: 'Religious Function Hall', capacity: 250, amenities: 'Fans, Sound System, Seating', bookingFee: 12000, depositRequired: 3000, cleaningBufferHours: 2, status: 'Active' },
    { ...base('fac-3', 'FAC-003'), templeId: 'tpl-2', name: 'Shanmuga Annadanam Dining Hall', category: 'Dining Hall', capacity: 350, amenities: 'Steel Tables, Water RO, Serving Counters', bookingFee: 8000, depositRequired: 2000, cleaningBufferHours: 2, status: 'Active' },
    { ...base('fac-4', 'FAC-004'), templeId: 'tpl-2', name: 'Valli Mandapam', category: 'Mandapam', capacity: 400, amenities: 'Open Air, Stage, Lighting', bookingFee: 20000, depositRequired: 5000, cleaningBufferHours: 3, status: 'Active' },
    { ...base('fac-5', 'FAC-005'), templeId: 'tpl-3', name: 'Ranganathar Kalyana Mandapam', category: 'Marriage Hall', capacity: 500, amenities: 'AC, Kitchen, Guest Rooms', bookingFee: 40000, depositRequired: 12000, cleaningBufferHours: 4, status: 'Active' },
  ];
  const facilityBookings: FacilityBooking[] = Array.from({ length: 60 }, (_, i) => {
    const f = facilities[i % facilities.length];
    const dev = devotees[i % devotees.length];
    const off = randInt(-30, 60);
    return {
      ...base(`fb-${i + 1}`, `FB-${String(i + 1).padStart(4, '0')}`),
      templeId: f.templeId,
      facilityId: f.id,
      facilityName: f.name,
      customerName: dev.name,
      devoteeId: dev.id,
      eventType: pick(['Marriage', 'Engagement', 'Namakaranam', 'Upanayanam', 'Religious Discourse', 'Community Event']),
      bookingDate: dayStr(off),
      startTime: '06:00',
      endTime: '18:00',
      expectedParticipants: Math.min(f.capacity, randInt(100, 450)),
      baseFee: f.bookingFee,
      additionalCharges: 2500,
      deposit: f.depositRequired,
      totalAmount: f.bookingFee + 2500,
      paidAmount: off < 0 ? f.bookingFee + 2500 : f.depositRequired,
      status: off < 0 ? 'Completed' : pick(['Confirmed', 'Enquiry']),
    };
  });

  // 25. MAINTENANCE (80)
  const maintenanceRequests: MaintenanceRequest[] = Array.from({ length: 80 }, (_, i) => ({
    ...base(`mnt-${i + 1}`, `MNT-${String(i + 1).padStart(4, '0')}`),
    templeId: `tpl-${(i % 3) + 1}`,
    targetName: pick(['East Gopuram Lighting', 'Annadanam Boiler', 'Water Pump Motor', 'Guest House Plumbing', 'Sound Amplifier', 'Mandapam Painting']),
    category: pick(['Electrical', 'Plumbing', 'Building Maintenance', 'Cleaning', 'Kitchen Equipment', 'Sound System', 'Water Supply']),
    issueDescription: `Routine preventive or corrective maintenance task #${i + 1} (demo).`,
    reportedDate: pastDayStr(randInt(1, 60)),
    targetDate: dayStr(randInt(-5, 25)),
    priority: pick(['Low', 'Medium', 'High', 'Urgent']),
    assignedTo: pick(['In-house Maintenance', 'Sri Sakthi Electricals', 'Plumbing Vendor']),
    estimatedCost: randInt(1500, 35000),
    actualCost: randInt(0, 28000),
    status: pick(['Reported', 'Assigned', 'In Progress', 'Completed', 'Waiting for Materials']),
  }));

  // 26. EMPLOYEES (50), ATTENDANCE (600), LEAVES (20), PAYROLL (50), VOLUNTEERS (100), ASSIGNMENTS (100)
  const depts = ['Administration', 'Accounts', 'Booking Counter', 'Kitchen', 'Prasadam', 'Temple Shop', 'Maintenance', 'Sanitation', 'Facilities', 'Inventory'];
  const employees: Employee[] = Array.from({ length: 50 }, (_, i) => ({
    ...base(`emp-${i + 1}`, `EMP-${String(101 + i)}`),
    templeId: `tpl-${(i % 3) + 1}`,
    name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    designation: pick(['Clerk', 'Accountant', 'Counter Executive', 'Cook', 'Supervisor', 'Electrician', 'Store Keeper', 'Manager']),
    department: depts[i % depts.length],
    mobile: `9789${String(100000 + i * 53).slice(0, 6)}`,
    email: `emp${i + 1}@leotemple-demo.in`,
    joiningDate: pastDayStr(randInt(100, 2500)),
    shift: pick(['Morning', 'Evening', 'General', 'Rotating']),
    employmentType: i % 8 === 0 ? 'Contract' : 'Full-Time',
    salary: randInt(14000, 48000),
    status: 'Active',
  }));
  const attendanceRecords: AttendanceRecord[] = Array.from({ length: 600 }, (_, i) => {
    const emp = employees[i % employees.length];
    const d = Math.floor(i / employees.length);
    const st = pick<AttendanceRecord['status']>(['Present', 'Present', 'Present', 'Present', 'Late', 'Approved Leave']);
    return {
      ...base(`att-${i + 1}`, `ATT-${String(i + 1).padStart(5, '0')}`),
      templeId: emp.templeId,
      employeeId: emp.id,
      employeeName: emp.name,
      date: pastDayStr(d),
      shift: emp.shift,
      checkIn: st === 'Approved Leave' ? undefined : '08:55',
      checkOut: st === 'Approved Leave' ? undefined : '17:30',
      workingHours: st === 'Approved Leave' ? 0 : st === 'Late' ? 7.5 : 8,
      status: st,
    };
  });
  const leaveRecords: LeaveRecord[] = Array.from({ length: 20 }, (_, i) => {
    const emp = employees[i % employees.length];
    return {
      ...base(`lv-${i + 1}`, `LV-${String(i + 1).padStart(3, '0')}`),
      templeId: emp.templeId,
      employeeId: emp.id,
      employeeName: emp.name,
      leaveType: pick(['Casual', 'Sick', 'Festival', 'Earned']),
      fromDate: dayStr(randInt(-5, 20)),
      toDate: dayStr(randInt(1, 22)),
      days: randInt(1, 3),
      reason: 'Personal family matter (demo)',
      status: pick(['Pending', 'Approved', 'Approved', 'Rejected']),
    };
  });
  const payrollRecords: PayrollRecord[] = employees.map((emp, i) => {
    const allow = Math.round(emp.salary * 0.15);
    const ded = Math.round(emp.salary * 0.05);
    return {
      ...base(`pay-${i + 1}`, `PAY-${String(i + 1).padStart(4, '0')}`),
      templeId: emp.templeId,
      employeeId: emp.id,
      employeeName: emp.name,
      month: format(subDays(now, 30), 'MMM yyyy'),
      baseSalary: emp.salary,
      allowances: allow,
      deductions: ded,
      grossPay: emp.salary + allow,
      netPay: emp.salary + allow - ded,
      paymentDate: pastDayStr(2),
      status: i % 5 === 0 ? 'Reviewed' : 'Paid',
    };
  });
  const volunteers: Volunteer[] = Array.from({ length: 100 }, (_, i) => ({
    ...base(`vol-${i + 1}`, `VOL-${String(i + 1).padStart(3, '0')}`),
    templeId: `tpl-${(i % 3) + 1}`,
    name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    mobile: `9600${String(100000 + i * 67).slice(0, 6)}`,
    skills: pick(['Crowd Guidance', 'Annadanam Serving', 'Floral Decoration', 'Data Entry', 'Medical Aid', 'Cleaning']),
    languages: 'Tamil, English',
    availableDays: pick(['Weekends', 'Festivals', 'All Days']),
    preferredActivity: pick(['Festival Assistance', 'Annadanam Support', 'Devotee Assistance', 'Event Coordination']),
    coordinator: 'Volunteer Coordinator',
    totalHours: randInt(12, 180),
    status: 'Active',
  }));
  const volunteerAssignments: VolunteerAssignment[] = Array.from({ length: 100 }, (_, i) => {
    const v = volunteers[i % volunteers.length];
    return {
      ...base(`va-${i + 1}`, `VA-${String(i + 1).padStart(4, '0')}`),
      templeId: v.templeId,
      volunteerId: v.id,
      volunteerName: v.name,
      activity: v.preferredActivity,
      date: dayStr(randInt(-15, 30)),
      startTime: '08:00',
      endTime: '13:00',
      hours: 5,
      status: i % 3 === 0 ? 'Completed' : 'Assigned',
    };
  });

  // 27. COMMITTEE (15), MEETINGS (20), TASKS (30)
  const committeeMembers: CommitteeMember[] = Array.from({ length: 15 }, (_, i) => ({
    ...base(`cm-${i + 1}`, `CM-${String(i + 1).padStart(3, '0')}`),
    templeId: `tpl-${(i % 3) + 1}`,
    name: `Thiru/Tmt. ${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    designation: i % 5 === 0 ? 'Chairman Trustee' : i % 5 === 1 ? 'Secretary' : i % 5 === 2 ? 'Treasurer' : 'Member',
    role: i % 5 === 0 ? 'Governance' : 'Advisory & Oversight',
    appointmentDate: pastDayStr(randInt(200, 900)),
    termEndDate: dayStr(randInt(15, 700)),
    mobile: `9841${String(100000 + i * 89).slice(0, 6)}`,
    status: i === 4 ? 'Term Ending' : 'Active',
  }));
  const committeeMeetings: CommitteeMeeting[] = Array.from({ length: 20 }, (_, i) => ({
    ...base(`mtg-${i + 1}`, `MTG-${String(i + 1).padStart(3, '0')}`),
    templeId: `tpl-${(i % 3) + 1}`,
    title: `${pick(['Monthly Trust Review', 'Festival Planning Meeting', 'Annual Budget Approval', 'Annadanam Review'])} #${i + 1}`,
    meetingDate: dayStr(randInt(-90, 45)),
    location: 'Main Administrative Conference Room',
    chairperson: committeeMembers[i % 3].name,
    agenda: 'Review income/expense statements, upcoming festivals, maintenance requests.',
    minutes: 'Resolutions recorded for demonstration purposes only.',
    attendeeCount: randInt(7, 14),
    status: i < 15 ? 'Completed' : 'Scheduled',
  }));
  const tasks: TaskItem[] = Array.from({ length: 30 }, (_, i) => ({
    ...base(`tsk-${i + 1}`, `TSK-${String(i + 1).padStart(3, '0')}`),
    templeId: `tpl-${(i % 3) + 1}`,
    title: pick(['Verify today counter closing cash', 'Confirm priest roster for Sashti', 'Reorder pure cow ghee stock', 'Review pending Ubayam receipts', 'Update festival volunteer list']),
    department: depts[i % depts.length],
    assignedTo: employees[i % employees.length].name,
    dueDate: dayStr(randInt(-2, 14)),
    priority: pick(['Low', 'Medium', 'High']),
    status: pick(['Todo', 'In Progress', 'Done']),
  }));

  // 28. BUDGETS (40), EXPENSES (250), LEDGER ACCOUNTS, JOURNAL ENTRIES, BANK TXNS
  const expCats = ['Pooja Materials', 'Priest Remuneration', 'Employee Salaries', 'Annadanam', 'Kitchen Expenses', 'Festival Expenses', 'Maintenance', 'Electricity', 'Water', 'Administrative Expenses', 'Procurement'];
  const budgets: Budget[] = Array.from({ length: 40 }, (_, i) => {
    const app = randInt(100000, 800000);
    const act = randInt(25000, Math.round(app * 0.9));
    return {
      ...base(`bdg-${i + 1}`, `BDG-${String(i + 1).padStart(3, '0')}`),
      templeId: `tpl-${(i % 3) + 1}`,
      financialYear: currentFY,
      category: expCats[i % expCats.length],
      title: `${expCats[i % expCats.length]} Budget — FY ${currentFY}`,
      approvedAmount: app,
      committedAmount: randInt(5000, 40000),
      actualAmount: act,
      remainingAmount: app - act,
      approver: 'Board of Trustees (Demo)',
      status: 'Approved',
    };
  });
  const expenses: Expense[] = Array.from({ length: 250 }, (_, i) => {
    const f = funds[i % funds.length];
    const b = budgets[i % budgets.length];
    const st = pick<Expense['status']>(['Completed', 'Payment Recorded', 'Approved', 'Under Review', 'Submitted', 'Draft']);
    return {
      ...base(`exp-${i + 1}`, `EXP-${String(40001 + i)}`),
      templeId: f.templeId,
      expenseDate: pastDayStr(randInt(0, 180)),
      category: expCats[i % expCats.length],
      description: `${expCats[i % expCats.length]} operational voucher #${i + 1}`,
      vendorName: vendors[i % vendors.length].name,
      amount: randInt(1200, 42000),
      paymentMethod: pick(['NEFT', 'UPI', 'Cash', 'Cheque']),
      fundId: f.id,
      fundName: f.name,
      budgetId: b.id,
      submittedBy: employees[i % employees.length].name,
      status: st,
    };
  });
  const ledgerAccounts: LedgerAccount[] = [
    { ...base('acc-1', '1001'), code: '1001', name: 'Cash in Hand', type: 'Asset', openingBalance: 120000, currentBalance: 245000 },
    { ...base('acc-2', '1002'), code: '1002', name: 'Bank Operating Account (Demo)', type: 'Asset', openingBalance: 2500000, currentBalance: 3840000 },
    { ...base('acc-3', '1101'), code: '1101', name: 'Fixed Deposits — Corpus', type: 'Asset', openingBalance: 5000000, currentBalance: 5000000 },
    { ...base('acc-4', '2001'), code: '2001', name: 'Security Deposits Payable', type: 'Liability', openingBalance: 450000, currentBalance: 480000 },
    { ...base('acc-5', '2002'), code: '2002', name: 'Vendors Payable', type: 'Liability', openingBalance: 120000, currentBalance: 95000 },
    { ...base('acc-6', '3001'), code: '3001', name: 'General Temple Corpus', type: 'Equity', openingBalance: 7050000, currentBalance: 7050000 },
    { ...base('acc-7', '4001'), code: '4001', name: 'Donation Income', type: 'Income', openingBalance: 0, currentBalance: 1850000 },
    { ...base('acc-8', '4002'), code: '4002', name: 'Pooja & Archana Income', type: 'Income', openingBalance: 0, currentBalance: 640000 },
    { ...base('acc-9', '4003'), code: '4003', name: 'Hundial Collection Income', type: 'Income', openingBalance: 0, currentBalance: 920000 },
    { ...base('acc-10', '4004'), code: '4004', name: 'Prasadam & Shop Sales', type: 'Income', openingBalance: 0, currentBalance: 310000 },
    { ...base('acc-11', '4005'), code: '4005', name: 'Rental & Hall Income', type: 'Income', openingBalance: 0, currentBalance: 420000 },
    { ...base('acc-12', '5001'), code: '5001', name: 'Annadanam & Kitchen Expenses', type: 'Expense', openingBalance: 0, currentBalance: 680000 },
    { ...base('acc-13', '5002'), code: '5002', name: 'Salaries & Priest Remuneration', type: 'Expense', openingBalance: 0, currentBalance: 1120000 },
    { ...base('acc-14', '5003'), code: '5003', name: 'Pooja Materials & Festivals', type: 'Expense', openingBalance: 0, currentBalance: 530000 },
    { ...base('acc-15', '5004'), code: '5004', name: 'Maintenance & Utilities', type: 'Expense', openingBalance: 0, currentBalance: 350000 },
  ];
  const journalEntries: JournalEntry[] = Array.from({ length: 40 }, (_, i) => {
    const amt = randInt(5000, 75000);
    const isInc = i % 2 === 0;
    const drAcc = isInc ? ledgerAccounts[1] : ledgerAccounts[11 + (i % 4)];
    const crAcc = isInc ? ledgerAccounts[6 + (i % 5)] : ledgerAccounts[1];
    return {
      ...base(`je-${i + 1}`, `JV-${currentFY}-${String(i + 1).padStart(4, '0')}`),
      templeId: `tpl-${(i % 3) + 1}`,
      date: pastDayStr(randInt(0, 120)),
      financialYear: currentFY,
      narration: isInc ? `Auto-posted ${crAcc.name} receipt` : `Auto-posted ${drAcc.name} voucher`,
      lines: [
        { accountId: drAcc.id, accountCode: drAcc.code, accountName: drAcc.name, debit: amt, credit: 0 },
        { accountId: crAcc.id, accountCode: crAcc.code, accountName: crAcc.name, debit: 0, credit: amt },
      ],
      totalDebit: amt,
      totalCredit: amt,
      status: i === 39 ? 'Draft' : 'Posted',
    };
  });
  const bankTransactions: BankTransaction[] = Array.from({ length: 40 }, (_, i) => ({
    ...base(`btx-${i + 1}`, `BTX-${String(i + 1).padStart(4, '0')}`),
    templeId: `tpl-${(i % 3) + 1}`,
    bankAccountRef: 'DEMO-BANK-001 (XXXX4321)',
    txnDate: pastDayStr(randInt(0, 60)),
    description: i % 2 === 0 ? 'UPI/NEFT Donation Credit (Synthetic)' : 'Vendor Settlement Debit (Synthetic)',
    reference: `UTR${randInt(1000000, 9999999)}`,
    type: i % 2 === 0 ? 'Credit' : 'Debit',
    amount: randInt(2000, 48000),
    status: i % 4 === 0 ? 'Unmatched' : i % 11 === 0 ? 'Discrepancy' : 'Matched',
  }));

  // 29. COMPLIANCE (50), DOCUMENTS (150), COMMUNICATIONS (150), ACTIVITY (200), NOTIFICATIONS
  const complianceRecords: ComplianceRecord[] = Array.from({ length: 50 }, (_, i) => ({
    ...base(`cmp-${i + 1}`, `CMP-${String(i + 1).padStart(3, '0')}`),
    templeId: `tpl-${(i % 3) + 1}`,
    category: pick(['Trust Registration', 'Periodic Financial Reporting', 'Property Record Review', 'Lease Renewal', 'Food Service Docs', 'Insurance Renewal']),
    title: `Demo Compliance Tracking Item #${i + 1}`,
    authority: 'Configurable Authority (Demo Only)',
    docRef: `DEMO-DOC-${2026}-${100 + i}`,
    effectiveDate: pastDayStr(300),
    expiryDate: dayStr(randInt(-15, 180)),
    dueDate: dayStr(randInt(-15, 90)),
    responsibleOfficer: 'Compliance Officer',
    status: pick(['Compliant', 'Due Soon', 'Overdue', 'Under Review']),
  }));
  const documents: DocumentRecord[] = Array.from({ length: 150 }, (_, i) => {
    const isTextPreview = i < 25;
    const content = `LEO Temple ERP — Synthetic Demonstration Document #${i + 1}\nCategory: Administrative Record\nNote: This is fictional demo content generated locally in IndexedDB.`;
    return {
      ...base(`doc-${i + 1}`, `DOC-${String(i + 1).padStart(4, '0')}`),
      templeId: `tpl-${(i % 3) + 1}`,
      fileName: isTextPreview ? `Demo_Record_${i + 1}.txt` : `Temple_Doc_${i + 1}.pdf`,
      category: pick(['Temple Registration', 'Trust Records', 'Property Records', 'Committee Resolutions', 'Financial Statements', 'Festival Documents', 'Lease Agreements']),
      financialYear: currentFY,
      description: `Synthetic metadata document record #${i + 1}.`,
      fileType: isTextPreview ? 'text/plain' : 'application/pdf',
      fileSize: isTextPreview ? content.length : randInt(42000, 950000),
      uploadedBy: 'Admin User',
      uploadDate: pastDayStr(randInt(0, 200)),
      status: 'Active',
      tags: 'demo, temple',
      blob: isTextPreview ? new Blob([content], { type: 'text/plain' }) : undefined,
    };
  });
  const communications: CommunicationRecord[] = Array.from({ length: 150 }, (_, i) => {
    const dev = devotees[i % devotees.length];
    return {
      ...base(`com-${i + 1}`, `COM-${String(i + 1).padStart(4, '0')}`),
      templeId: dev.preferredTempleId,
      devoteeId: dev.id,
      recipientName: dev.name,
      category: pick(['Booking Confirmation', 'Pooja Reminder', 'Donation Acknowledgement', 'Festival Information']),
      channel: pick(['WhatsApp', 'SMS', 'Email']),
      language: dev.preferredLanguage,
      message: dev.preferredLanguage === 'ta'
        ? `வணக்கம் ${dev.name}, உங்கள் திருக்கோவில் முன்பதிவு உறுதி செய்யப்பட்டது (மாதிரி செய்தி).`
        : `Namaskaram ${dev.name}, your temple booking/donation reference is confirmed (Simulated Demo Message).`,
      date: pastDayStr(randInt(0, 90)),
      status: pick(['Draft Created', 'Copied', 'Manually Recorded', 'Simulated']),
    };
  });
  const activityLogs: ActivityLog[] = Array.from({ length: 200 }, (_, i) => ({
    ...base(`act-${i + 1}`, `ACT-${String(i + 1).padStart(5, '0')}`),
    action: pick(['Created', 'Updated', 'Confirmed', 'Printed Receipt', 'Approved', 'Reviewed']),
    module: pick(['Pooja Booking', 'Donations', 'Hundial', 'Inventory', 'Finance', 'Festivals', 'Annadanam']),
    description: `Local demonstration activity record #${i + 1} performed in ERP.`,
    actor: pick(['Super Administrator', 'Temple Administrator', 'Cashier', 'Accountant']),
    role: pick(['Super Administrator', 'Temple Administrator', 'Cashier', 'Accountant']),
    timestamp: new Date(now.getTime() - i * 3600 * 1000).toISOString(),
  }));

  const notifications: NotificationItem[] = [
    { ...base('ntf-1', 'NTF-001'), eventKey: 'low-stock-alert', category: 'Inventory', title: 'Low Stock Pooja Materials', description: `${inventoryItems.filter((x) => x.currentStock < x.minStock).length} inventory items are below minimum threshold.`, priority: 'High', targetRoute: '/inventory/items', isRead: false },
    { ...base('ntf-2', 'NTF-002'), eventKey: 'pending-expenses', category: 'Finance', title: 'Pending Expense Approvals', description: `${expenses.filter((e) => e.status === 'Submitted' || e.status === 'Under Review').length} expense vouchers await review.`, priority: 'Medium', targetRoute: '/finance/expenses', isRead: false },
    { ...base('ntf-3', 'NTF-003'), eventKey: 'upcoming-festival', category: 'Festival', title: 'Upcoming Festival Preparation', description: 'Check festival checklists, priest duties, and Annadanam stock reservations.', priority: 'Medium', targetRoute: '/festivals', isRead: false },
    { ...base('ntf-4', 'NTF-004'), eventKey: 'compliance-due', category: 'Compliance', title: 'Compliance Renewals Due', description: `${complianceRecords.filter((c) => c.status === 'Due Soon' || c.status === 'Overdue').length} demo compliance items need attention.`, priority: 'High', targetRoute: '/admin/compliance', isRead: false },
  ];

  // Persist everything in parallel batched transactions
  await db.transaction('rw', db.tables, async () => {
    await db.temples.bulkPut(temples);
    await db.shrines.bulkPut(shrines);
    await db.deities.bulkPut(deities);
    await db.templeTimings.bulkPut(templeTimings);
    await db.priests.bulkPut(priests);
    await db.devotees.bulkPut(devotees);
    await db.families.bulkPut(families);
    await db.familyMembers.bulkPut(familyMembers);
    await db.religiousServices.bulkPut(religiousServices);
    await db.counters.bulkPut(counters);
    await db.counterSessions.bulkPut(counterSessions);
    await db.poojaBookings.bulkPut(poojaBookings);
    await db.darshanReservations.bulkPut(darshanReservations);
    await db.funds.bulkPut(funds);
    await db.donations.bulkPut(donations);
    await db.donationReceipts.bulkPut(donationReceipts);
    await db.hundials.bulkPut(hundials);
    await db.hundialCollections.bulkPut(hundialCollections);
    await db.festivals.bulkPut(festivals);
    await db.festivalActivities.bulkPut(festivalActivities);
    await db.processions.bulkPut(processions);
    await db.ubayams.bulkPut(ubayams);
    await db.sponsorships.bulkPut(sponsorships);
    await db.ritualSchedules.bulkPut(ritualSchedules);
    await db.annadanamSchedules.bulkPut(annadanamSchedules);
    await db.recipes.bulkPut(recipes);
    await db.prasadamItems.bulkPut(prasadamItems);
    await db.prasadamBatches.bulkPut(prasadamBatches);
    await db.prasadamDistributions.bulkPut(prasadamDistributions);
    await db.shopProducts.bulkPut(shopProducts);
    await db.sales.bulkPut(sales);
    await db.stores.bulkPut(stores);
    await db.inventoryItems.bulkPut(inventoryItems);
    await db.stockMovements.bulkPut(stockMovements);
    await db.inKindDonations.bulkPut(inKindDonations);
    await db.vendors.bulkPut(vendors);
    await db.purchaseOrders.bulkPut(purchaseOrders);
    await db.assets.bulkPut(assets);
    await db.valuableAssets.bulkPut(valuableAssets);
    await db.properties.bulkPut(properties);
    await db.leaseAgreements.bulkPut(leaseAgreements);
    await db.rentalPayments.bulkPut(rentalPayments);
    await db.rooms.bulkPut(rooms);
    await db.roomReservations.bulkPut(roomReservations);
    await db.facilities.bulkPut(facilities);
    await db.facilityBookings.bulkPut(facilityBookings);
    await db.maintenanceRequests.bulkPut(maintenanceRequests);
    await db.employees.bulkPut(employees);
    await db.attendanceRecords.bulkPut(attendanceRecords);
    await db.leaveRecords.bulkPut(leaveRecords);
    await db.payrollRecords.bulkPut(payrollRecords);
    await db.volunteers.bulkPut(volunteers);
    await db.volunteerAssignments.bulkPut(volunteerAssignments);
    await db.committeeMembers.bulkPut(committeeMembers);
    await db.committeeMeetings.bulkPut(committeeMeetings);
    await db.tasks.bulkPut(tasks);
    await db.budgets.bulkPut(budgets);
    await db.expenses.bulkPut(expenses);
    await db.ledgerAccounts.bulkPut(ledgerAccounts);
    await db.journalEntries.bulkPut(journalEntries);
    await db.bankTransactions.bulkPut(bankTransactions);
    await db.complianceRecords.bulkPut(complianceRecords);
    await db.documents.bulkPut(documents);
    await db.communications.bulkPut(communications);
    await db.activityLogs.bulkPut(activityLogs);
    await db.notifications.bulkPut(notifications);
  });
}
