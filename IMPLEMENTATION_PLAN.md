# IMPLEMENTATION_PLAN.md — LEO Temple ERP

1. **Phase 1 — Foundation:** Project init, TypeScript/Vite/Tailwind/ESLint/Vitest/Playwright config, Legendary One branding, index.html, vercel.json.
2. **Phase 2 — Data Layer & Services:** Complete strongly typed data models (`src/types/models.ts`), Dexie IndexedDB (`src/database/db.ts`), deterministic rich Tamil Nadu seed generator (`src/database/seed.ts`), business services (booking, donation, hundial, inventory, accounting, backup/restore, notifications, export).
3. **Phase 3 — Shell & Design System:** App shell with collapsible sidebar (all required navigation groups), sticky header (temple switcher, FY selector, Ctrl+K global search, notifications, language toggle EN/TA, theme toggle, role switcher), reusable UI components (DataTable with TanStack Table, StatusBadge, KpiCard, Modal, Drawer, ReceiptPreview, PrintHeader, EmptyState, LegendaryFooter).
4. **Phase 4 — Core Operational Modules:**
   - Workspace (Dashboard, Today's Operations, My Workspace, Master Calendar, Notifications)
   - Temple Administration (Profiles, Shrines & Deities, Timings, Daily Rituals, Service Catalogue, Committee)
   - Devotee Management (All Devotees, Groups, Family Profiles, Visit History, Communication)
   - Pooja & Darshan (All Bookings, Pooja, Archana, Abhishekam, Special Seva, Darshan, Calendar, Counter, Cancellations/Refunds)
   - Donations (All Donations, Receipts, Hundial, Ubayam, Sponsorships, In-Kind, Campaigns)
5. **Phase 5 — Temple Operations & Resources:**
   - Festivals & Events (Festivals, Events, Calendar, Processions, Sponsorships, Expenses)
   - Annadanam & Prasadam (Schedule, Sponsorships, Kitchen, Meal Distribution, Catalogue, Production, Distribution)
   - Temple Shop (Products, POS, Sales History, Counter Management, Returns)
   - Facilities (Accommodation, Room Reservations, Marriage Hall, Mandapam, Maintenance)
   - Inventory & Procurement (Items, Pooja Materials, Kitchen Inventory, Stores, Stock Movements, PR, PO, Vendors, Stock Reports)
   - Temple Assets (Asset Register, Jewellery, Valuables, Verification, Maintenance, Properties, Rental Agreements, Rental Collections)
6. **Phase 6 — Organization, Finance & Governance:**
   - HR (Priests, Duty Schedule, Employees, Attendance, Leave, Payroll, Volunteers, Tasks)
   - Finance (Income, Expenses, Funds, Budgets, Cash Book, Bank Book, Journal Entries, Bank Reconciliation, Financial Statements)
   - Administration (Documents, Compliance, Committee Meetings, Activity History, Recycle Bin)
   - Analytics & Reports (Reports Centre with PDF/Excel/CSV export & charts)
   - Simulated Devotee Portal
   - Settings (General, Services, Finance, Roles & Permissions, Data Management/Backup/Restore, Help & About)
7. **Phase 7 — Testing, Verification & Delivery:** Unit/integration tests (Vitest), E2E tests (Playwright), ESLint, TypeScript check, production build, browser visual verification & final report.
