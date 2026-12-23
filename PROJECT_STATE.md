# PROJECT_STATE.md — LEO Temple Administration, Donation & Pooja Booking ERP

## Product Overview
- **Full Product Name:** LEO Temple Administration, Donation & Pooja Booking ERP
- **Short Name:** LEO Temple ERP
- **Company:** Legendary One (https://www.legendaryone.in/)
- **Tagline:** Where Innovation Meets Excellence
- **Mode:** 100% Frontend-Only Enterprise Demonstration (React 18 + TypeScript + Vite 6 + Tailwind CSS 3 + Dexie.js IndexedDB)

## Current Development Phase
Complete — Verified Build & Unit/Integration Test Suite Passing

## Completed Modules
- Workspace (Dashboard Command Centre, Today's Operations, My Workspace, Master Calendar, Notifications)
- Temple Administration (Profiles, Shrines & Deities, Timings, Daily Rituals, Service Catalogue, Committee)
- Devotee Management (Directory, Groups, Family Profiles, Visit History, Simulated EN/TA Communication)
- Pooja & Darshan (All Bookings, Pooja Booking with Slot Validation & QR Receipts, Archana Express Counter, Abhishekam, Special Seva, Darshan Reservations, Calendar, Counter Sessions, Cancellations & Refunds)
- Donations (All Donations with Fund Credit, Printable Receipts with QR & Demo Watermark, Hundial Denomination Calculator & Approval, Ubayam, Sponsorships, In-Kind Donations)
- Festivals & Events (Festivals, Religious Events, Calendar, Processions, Sponsorships, Expenses)
- Annadanam & Prasadam (Schedule, Recipes/Kitchen, Prasadam Catalogue, Production Batches, Distribution)
- Temple Shop (Products, Fast Point of Sale with Cart & Stock Deduction, Sales History, Returns)
- Facility Management (Accommodation Rooms, Reservations, Marriage Hall & Mandapam Booking, Maintenance)
- Inventory & Procurement (Items with Negative-Stock Protection, Pooja Materials, Kitchen Inventory, Stores, Stock Movements, Purchase Requests, Purchase Orders, Vendors)
- Temple Assets & Properties (Asset Register, Jewellery & Valuables Demo Register, Properties, Rental Agreements, Rental Collections)
- Human Resources (Priests & Archakars, Employees, Attendance, Leave, Payroll Demo Records, Volunteers, Tasks)
- Finance & Accounting (Income, Expenses, Funds, Budgets, Double-Entry Journal Entries with Debit=Credit Validation, Bank Reconciliation, Income & Expenditure & Balance Sheet)
- Administration (Documents with IndexedDB Blob Upload/Preview, Compliance, Meetings, Activity History, Recycle Bin)
- Analytics & Reports (Reports Centre with CSV/Excel/PDF export, Recharts Analytics views)
- Simulated Devotee Portal (Demo Mode)
- Settings (Theme, Language EN/TA, Density, Roles & Permissions Matrix, JSON/ZIP Backup & Restore, Storage Meter, Reset Demo Data, Help & About)

## Database Schema Version
v1 (`LEOTempleERPDatabase`, 60+ Dexie.js tables with deterministic Tamil Nadu fictional demo seed)

## Verified Test Results
- TypeScript strict check (`tsc --noEmit`): **PASS (0 errors)**
- ESLint (`eslint src`): **PASS (0 errors, 15 warnings)**
- Vitest Unit & Integration Tests (`src/tests/erp.test.ts`): **PASS (11 / 11 tests)**
- Production Build (`vite build`): **PASS (2,646 modules, built in 15.07s)**
- Playwright E2E spec (`e2e/app.spec.ts`): Authored; requires local Playwright Chromium binary installation to execute.

## Known Notes
- Windows `cmd.exe` npm `.bin` shims fail when a directory path contains `&`. Run tools directly via `node node_modules/...` when running inside the current folder path, or rename the folder to remove `&`.
- Playwright E2E & interactive browser screenshot verification were not run in this session (Playwright browsers not installed in environment).
