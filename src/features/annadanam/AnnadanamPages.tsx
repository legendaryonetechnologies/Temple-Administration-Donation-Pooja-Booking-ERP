import { db } from '@/database/db';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { formatINR, formatDate, todayISO } from '@/utils/format';

export function AnnadanamSchedulePage() {
  return (
    <GenericEntityPage
      title="Annadanam Schedule"
      subtitle="Track planned, prepared, served, and remaining charitable meals separately."
      breadcrumbGroup="Annadanam & Prasadam"
      table={db.annadanamSchedules}
      prefix="ANN"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'session', header: 'Session' },
        { accessorKey: 'type', header: 'Type' },
        { accessorKey: 'plannedMeals', header: 'Planned' },
        { accessorKey: 'preparedMeals', header: 'Prepared' },
        { accessorKey: 'servedMeals', header: 'Served' },
        { accessorKey: 'wastedMeals', header: 'Waste' },
        { accessorKey: 'sponsorName', header: 'Sponsor' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'date', label: 'Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'session', label: 'Meal Session', type: 'select', options: ['Breakfast', 'Lunch', 'Dinner', 'Special Session'], defaultValue: 'Lunch' },
        { name: 'type', label: 'Type', type: 'select', options: ['Daily Annadanam', 'Festival Annadanam', 'Sponsored Annadanam', 'Special Event Annadanam'], defaultValue: 'Daily Annadanam' },
        { name: 'plannedMeals', label: 'Planned Meals', type: 'number', defaultValue: 250, required: true },
        { name: 'preparedMeals', label: 'Prepared Meals', type: 'number', defaultValue: 0 },
        { name: 'servedMeals', label: 'Served Meals', type: 'number', defaultValue: 0 },
        { name: 'wastedMeals', label: 'Wasted Meals', type: 'number', defaultValue: 0 },
        { name: 'sponsorName', label: 'Sponsor (Optional)' },
        { name: 'approvedBudget', label: 'Budget (₹)', type: 'number', defaultValue: 12000 },
        { name: 'menu', label: 'Menu', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Planned', 'In Preparation', 'Serving', 'Completed', 'Cancelled'], defaultValue: 'Planned' },
      ]}
    />
  );
}

export function RecipesPage() {
  return (
    <GenericEntityPage
      title="Kitchen Operations & Recipes"
      subtitle="Configurable recipe templates for Annadanam and Prasadam preparation."
      breadcrumbGroup="Annadanam & Prasadam"
      table={db.recipes}
      prefix="RCP"
      hasTempleId={false}
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Recipe' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'baseServings', header: 'Base Servings' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Recipe / Menu Item', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['Annadanam', 'Prasadam'], defaultValue: 'Annadanam' },
        { name: 'baseServings', label: 'Base Serving Quantity', type: 'number', defaultValue: 100 },
        { name: 'notes', label: 'Preparation Notes', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function PrasadamCataloguePage() {
  return (
    <GenericEntityPage
      title="Prasadam Catalogue"
      subtitle="Configure prasadam items, selling prices, production costs, and shelf life."
      breadcrumbGroup="Annadanam & Prasadam"
      table={db.prasadamItems}
      prefix="PRS"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Item' },
        { accessorKey: 'nameTa', header: 'Tamil Name', cell: ({ getValue }) => <span className="font-tamil">{String(getValue() ?? '')}</span> },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'sellingPrice', header: 'Price', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'shelfLifeDays', header: 'Shelf Life (days)' },
        { accessorKey: 'availableStock', header: 'Stock' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Prasadam Name (EN)', required: true },
        { name: 'nameTa', label: 'Prasadam Name (Tamil)' },
        { name: 'category', label: 'Category', type: 'select', options: ['Edible Prasadam', 'Sacred Item'], defaultValue: 'Edible Prasadam' },
        { name: 'unit', label: 'Unit', defaultValue: 'Packet' },
        { name: 'sellingPrice', label: 'Selling Price (₹)', type: 'number', defaultValue: 25 },
        { name: 'shelfLifeDays', label: 'Shelf Life (days)', type: 'number', defaultValue: 3 },
        { name: 'availableStock', label: 'Available Stock', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function PrasadamProductionPage() {
  return (
    <GenericEntityPage
      title="Prasadam Production Batches"
      subtitle="Batch-level expiry tracking. Expired batches must not be issued."
      breadcrumbGroup="Annadanam & Prasadam"
      table={db.prasadamBatches}
      prefix="BATCH"
      columns={[
        { accessorKey: 'refNo', header: 'Batch ID' },
        { accessorKey: 'itemName', header: 'Prasadam Item' },
        { accessorKey: 'productionDate', header: 'Produced', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'expiryDate', header: 'Expiry', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'preparedQty', header: 'Prepared' },
        { accessorKey: 'remainingQty', header: 'Remaining' },
        { accessorKey: 'estimatedCost', header: 'Cost', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'itemName', label: 'Prasadam Item Name', required: true },
        { name: 'productionDate', label: 'Production Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'expiryDate', label: 'Expiry Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'preparedQty', label: 'Prepared Qty', type: 'number', defaultValue: 100 },
        { name: 'remainingQty', label: 'Remaining Qty', type: 'number', defaultValue: 100 },
        { name: 'supervisor', label: 'Supervisor' },
        { name: 'status', label: 'Status', type: 'select', options: ['Available', 'Low', 'Exhausted', 'Expired'], defaultValue: 'Available' },
      ]}
    />
  );
}

export function PrasadamDistributionPage() {
  return (
    <GenericEntityPage
      title="Prasadam Distribution"
      subtitle="Free, pooja-linked, sponsored, and paid counter distribution records."
      breadcrumbGroup="Annadanam & Prasadam"
      table={db.prasadamDistributions}
      prefix="PD"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'itemName', header: 'Item' },
        { accessorKey: 'distributionType', header: 'Type' },
        { accessorKey: 'quantity', header: 'Qty' },
        { accessorKey: 'totalAmount', header: 'Amount', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'responsibleEmployee', header: 'Staff' },
      ]}
      fields={[
        { name: 'itemName', label: 'Item Name', required: true },
        { name: 'distributionType', label: 'Type', type: 'select', options: ['Free Distribution', 'Pooja-Linked Distribution', 'Paid Counter Sale', 'Sponsored Distribution', 'Festival Distribution'], defaultValue: 'Paid Counter Sale' },
        { name: 'quantity', label: 'Quantity', type: 'number', defaultValue: 1 },
        { name: 'unitPrice', label: 'Unit Price (₹)', type: 'number', defaultValue: 0 },
        { name: 'totalAmount', label: 'Total Amount (₹)', type: 'number', defaultValue: 0 },
        { name: 'date', label: 'Date', type: 'date', defaultValue: todayISO() },
        { name: 'responsibleEmployee', label: 'Responsible Staff' },
      ]}
    />
  );
}
