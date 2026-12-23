import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { TodaysOperationsPage, MyWorkspacePage, MasterCalendarPage, NotificationsPage } from '@/features/dashboard/WorkspacePages';
import { TemplesPage, ShrinesPage, TempleTimingsPage, DailyRitualsPage, ServiceCataloguePage, CommitteePage } from '@/features/temples/TemplesPages';
import { DevoteesPage, DevoteeGroupsPage, FamilyProfilesPage, VisitHistoryPage, DevoteeCommunicationPage } from '@/features/devotees/DevoteesPages';
import { PoojaBookingsPage, ArchanaCounterPage, DarshanReservationsPage, BookingCounterPage, BookingCalendarPage } from '@/features/bookings/BookingsPages';
import { DonationsPage, DonationReceiptsPage, HundialCollectionsPage, UbayamPage, SponsorshipsPage, InKindDonationsPage } from '@/features/donations/DonationsPages';
import { FestivalsPage, FestivalEventsPage, ProcessionsPage, FestivalCalendarPage } from '@/features/festivals/FestivalsPages';
import { AnnadanamSchedulePage, RecipesPage, PrasadamCataloguePage, PrasadamProductionPage, PrasadamDistributionPage } from '@/features/annadanam/AnnadanamPages';
import { ShopProductsPage, TempleShopPOSPage, SalesHistoryPage } from '@/features/shop/ShopPages';
import { InventoryItemsPage, StoresPage, StockMovementsPage, PurchaseOrdersPage, VendorsPage } from '@/features/inventory/InventoryPages';
import { AssetRegisterPage, JewelleryRegisterPage, PropertiesPage, RentalAgreementsPage, RentalCollectionsPage, AccommodationRoomsPage, RoomReservationsPage, FacilityBookingsPage, MaintenancePage } from '@/features/assets/AssetsAndFacilitiesPages';
import { PriestsPage, EmployeesPage, AttendancePage, LeaveManagementPage, PayrollPage, VolunteersPage, TasksPage } from '@/features/hr/HrPages';
import { IncomeRecordsPage, ExpensesPage, FundsPage, BudgetsPage, JournalEntriesPage, BankReconciliationPage, FinancialStatementsPage } from '@/features/finance/FinancePages';
import { DocumentsPage, CompliancePage, CommitteeMeetingsPage, ActivityHistoryPage, RecycleBinPage } from '@/features/admin/AdminPages';
import { ReportsCentrePage, AnalyticsPage } from '@/features/reports/ReportsPages';
import { DevoteePortalPage } from '@/features/devotee-portal/DevoteePortalPage';
import { GeneralSettingsPage, RolesPermissionsPage, DataManagementPage, HelpAboutPage } from '@/features/settings/SettingsPages';

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          {/* Workspace */}
          <Route path="/" element={<DashboardPage />} />
          <Route path="/today" element={<TodaysOperationsPage />} />
          <Route path="/workspace" element={<MyWorkspacePage />} />
          <Route path="/calendar" element={<MasterCalendarPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />

          {/* Temple Administration */}
          <Route path="/temples" element={<TemplesPage />} />
          <Route path="/temples/shrines" element={<ShrinesPage />} />
          <Route path="/temples/timings" element={<TempleTimingsPage />} />
          <Route path="/temples/rituals" element={<DailyRitualsPage />} />
          <Route path="/temples/services" element={<ServiceCataloguePage />} />
          <Route path="/temples/committee" element={<CommitteePage />} />

          {/* Devotee Management */}
          <Route path="/devotees" element={<DevoteesPage />} />
          <Route path="/devotees/groups" element={<DevoteeGroupsPage />} />
          <Route path="/devotees/families" element={<FamilyProfilesPage />} />
          <Route path="/devotees/visits" element={<VisitHistoryPage />} />
          <Route path="/devotees/communication" element={<DevoteeCommunicationPage />} />

          {/* Pooja & Darshan */}
          <Route path="/bookings" element={<PoojaBookingsPage title="All Bookings" />} />
          <Route path="/bookings/pooja" element={<PoojaBookingsPage title="Pooja Booking" />} />
          <Route path="/bookings/archana" element={<ArchanaCounterPage />} />
          <Route path="/bookings/abhishekam" element={<PoojaBookingsPage title="Abhishekam Booking" categoryFilter={['Abhishekam']} />} />
          <Route path="/bookings/seva" element={<PoojaBookingsPage title="Special Seva Booking" categoryFilter={['Special Seva', 'Special Pooja', 'Homam']} />} />
          <Route path="/bookings/darshan" element={<DarshanReservationsPage />} />
          <Route path="/bookings/calendar" element={<BookingCalendarPage />} />
          <Route path="/bookings/counter" element={<BookingCounterPage />} />
          <Route path="/bookings/refunds" element={<PoojaBookingsPage title="Cancellations & Refunds" />} />

          {/* Donations */}
          <Route path="/donations" element={<DonationsPage />} />
          <Route path="/donations/receipts" element={<DonationReceiptsPage />} />
          <Route path="/donations/hundial" element={<HundialCollectionsPage />} />
          <Route path="/donations/ubayam" element={<UbayamPage />} />
          <Route path="/donations/sponsorships" element={<SponsorshipsPage />} />
          <Route path="/donations/in-kind" element={<InKindDonationsPage />} />
          <Route path="/donations/campaigns" element={<DonationsPage />} />

          {/* Festivals & Events */}
          <Route path="/festivals" element={<FestivalsPage />} />
          <Route path="/festivals/events" element={<FestivalEventsPage />} />
          <Route path="/festivals/calendar" element={<FestivalCalendarPage />} />
          <Route path="/festivals/processions" element={<ProcessionsPage />} />
          <Route path="/festivals/sponsorships" element={<SponsorshipsPage />} />
          <Route path="/festivals/expenses" element={<ExpensesPage />} />

          {/* Annadanam & Prasadam */}
          <Route path="/annadanam" element={<AnnadanamSchedulePage />} />
          <Route path="/annadanam/sponsorships" element={<UbayamPage />} />
          <Route path="/annadanam/kitchen" element={<RecipesPage />} />
          <Route path="/annadanam/distribution" element={<AnnadanamSchedulePage />} />
          <Route path="/prasadam" element={<PrasadamCataloguePage />} />
          <Route path="/prasadam/production" element={<PrasadamProductionPage />} />
          <Route path="/prasadam/distribution" element={<PrasadamDistributionPage />} />

          {/* Temple Shop */}
          <Route path="/shop/products" element={<ShopProductsPage />} />
          <Route path="/shop/pos" element={<TempleShopPOSPage />} />
          <Route path="/shop/sales" element={<SalesHistoryPage />} />
          <Route path="/shop/counters" element={<BookingCounterPage />} />
          <Route path="/shop/returns" element={<SalesHistoryPage onlyReturns />} />

          {/* Facilities */}
          <Route path="/facilities/accommodation" element={<AccommodationRoomsPage />} />
          <Route path="/facilities/reservations" element={<RoomReservationsPage />} />
          <Route path="/facilities/marriage-hall" element={<FacilityBookingsPage title="Marriage Hall Booking" />} />
          <Route path="/facilities/mandapam" element={<FacilityBookingsPage title="Mandapam Booking" />} />
          <Route path="/facilities/maintenance" element={<MaintenancePage />} />

          {/* Inventory & Procurement */}
          <Route path="/inventory/items" element={<InventoryItemsPage title="Inventory Items" />} />
          <Route path="/inventory/pooja-materials" element={<InventoryItemsPage title="Pooja Materials" categoryFilter={['Pooja Materials', 'Flowers', 'Camphor', 'Incense', 'Ghee', 'Oil']} />} />
          <Route path="/inventory/kitchen" element={<InventoryItemsPage title="Kitchen Inventory" categoryFilter={['Rice', 'Pulses', 'Kitchen Ingredients', 'Milk']} />} />
          <Route path="/inventory/stores" element={<StoresPage />} />
          <Route path="/inventory/movements" element={<StockMovementsPage />} />
          <Route path="/inventory/requests" element={<PurchaseOrdersPage onlyRequests />} />
          <Route path="/inventory/orders" element={<PurchaseOrdersPage />} />
          <Route path="/inventory/vendors" element={<VendorsPage />} />
          <Route path="/inventory/reports" element={<ReportsCentrePage />} />

          {/* Assets & Properties */}
          <Route path="/assets" element={<AssetRegisterPage />} />
          <Route path="/assets/jewellery" element={<JewelleryRegisterPage title="Jewellery Register" />} />
          <Route path="/assets/valuables" element={<JewelleryRegisterPage title="Valuable Items Register" />} />
          <Route path="/assets/verification" element={<AssetRegisterPage />} />
          <Route path="/assets/maintenance" element={<MaintenancePage />} />
          <Route path="/assets/properties" element={<PropertiesPage />} />
          <Route path="/assets/rentals" element={<RentalAgreementsPage />} />
          <Route path="/assets/rental-collections" element={<RentalCollectionsPage />} />

          {/* HR */}
          <Route path="/hr/priests" element={<PriestsPage />} />
          <Route path="/hr/priest-duty" element={<DailyRitualsPage />} />
          <Route path="/hr/employees" element={<EmployeesPage />} />
          <Route path="/hr/attendance" element={<AttendancePage />} />
          <Route path="/hr/leave" element={<LeaveManagementPage />} />
          <Route path="/hr/payroll" element={<PayrollPage />} />
          <Route path="/hr/volunteers" element={<VolunteersPage />} />
          <Route path="/hr/tasks" element={<TasksPage />} />

          {/* Finance */}
          <Route path="/finance/income" element={<IncomeRecordsPage />} />
          <Route path="/finance/expenses" element={<ExpensesPage />} />
          <Route path="/finance/funds" element={<FundsPage />} />
          <Route path="/finance/budgets" element={<BudgetsPage />} />
          <Route path="/finance/cash-book" element={<IncomeRecordsPage />} />
          <Route path="/finance/bank-book" element={<BankReconciliationPage />} />
          <Route path="/finance/journals" element={<JournalEntriesPage />} />
          <Route path="/finance/reconciliation" element={<BankReconciliationPage />} />
          <Route path="/finance/statements" element={<FinancialStatementsPage />} />

          {/* Administration */}
          <Route path="/admin/documents" element={<DocumentsPage />} />
          <Route path="/admin/compliance" element={<CompliancePage />} />
          <Route path="/admin/meetings" element={<CommitteeMeetingsPage />} />
          <Route path="/admin/activity" element={<ActivityHistoryPage />} />
          <Route path="/admin/recycle-bin" element={<RecycleBinPage />} />

          {/* Analytics & Reports */}
          <Route path="/reports" element={<ReportsCentrePage />} />
          <Route path="/analytics/devotees" element={<AnalyticsPage focus="devotees" />} />
          <Route path="/analytics/bookings" element={<AnalyticsPage focus="bookings" />} />
          <Route path="/analytics/donations" element={<AnalyticsPage focus="donations" />} />
          <Route path="/analytics/festivals" element={<AnalyticsPage focus="festivals" />} />
          <Route path="/analytics/financial" element={<AnalyticsPage focus="donations" />} />
          <Route path="/analytics/inventory" element={<AnalyticsPage focus="inventory" />} />

          {/* Devotee Portal */}
          <Route path="/portal" element={<DevoteePortalPage />} />

          {/* Settings */}
          <Route path="/settings" element={<GeneralSettingsPage />} />
          <Route path="/settings/services" element={<ServiceCataloguePage />} />
          <Route path="/settings/finance" element={<FundsPage />} />
          <Route path="/settings/roles" element={<RolesPermissionsPage />} />
          <Route path="/settings/data" element={<DataManagementPage />} />
          <Route path="/settings/about" element={<HelpAboutPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
