import { db } from '@/database/db';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { formatINR } from '@/utils/format';

export function TemplesPage() {
  return (
    <GenericEntityPage
      title="Temple Profiles"
      subtitle="Multi-temple organization master with English & Tamil names and configurable practices."
      breadcrumbGroup="Temple Administration"
      table={db.temples}
      prefix="TPL"
      hasTempleId={false}
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Temple Name' },
        { accessorKey: 'nameTa', header: 'Tamil Name', cell: ({ getValue }) => <span className="font-tamil">{String(getValue() ?? '')}</span> },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'city', header: 'City' },
        { accessorKey: 'district', header: 'District' },
        { accessorKey: 'openingTime', header: 'Opens' },
        { accessorKey: 'closingTime', header: 'Closes' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Temple Name (English)', required: true },
        { name: 'nameTa', label: 'Temple Name (Tamil)', required: true },
        { name: 'mainDeity', label: 'Main Deity', required: true },
        { name: 'category', label: 'Category', type: 'select', options: ['Shiva Temple', 'Vishnu Temple', 'Murugan Temple', 'Amman Temple', 'Vinayagar Temple', 'Multi-Deity Temple', 'Other Temple'], required: true },
        { name: 'managementOrg', label: 'Management Organization' },
        { name: 'adminOfficer', label: 'Administrative Officer' },
        { name: 'address', label: 'Address' },
        { name: 'city', label: 'City', required: true },
        { name: 'district', label: 'District' },
        { name: 'state', label: 'State', defaultValue: 'Tamil Nadu' },
        { name: 'pinCode', label: 'PIN Code' },
        { name: 'phone', label: 'Phone' },
        { name: 'email', label: 'Email' },
        { name: 'openingTime', label: 'Opening Time', type: 'time', defaultValue: '05:30' },
        { name: 'closingTime', label: 'Closing Time', type: 'time', defaultValue: '21:00' },
        { name: 'authorizedSignatory', label: 'Authorized Signatory' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive', 'Maintenance'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function ShrinesPage() {
  return (
    <GenericEntityPage
      title="Shrines & Deities"
      subtitle="Configure sanctums, sub-shrines, deities, and shrine operating schedules."
      breadcrumbGroup="Temple Administration"
      table={db.shrines}
      prefix="SHR"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Shrine Name' },
        { accessorKey: 'nameTa', header: 'Tamil Name', cell: ({ getValue }) => <span className="font-tamil">{String(getValue() ?? '')}</span> },
        { accessorKey: 'deityName', header: 'Deity' },
        { accessorKey: 'location', header: 'Location' },
        { accessorKey: 'timings', header: 'Timings' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Shrine Name (English)', required: true },
        { name: 'nameTa', label: 'Shrine Name (Tamil)' },
        { name: 'deityName', label: 'Deity Name', required: true },
        { name: 'location', label: 'Location' },
        { name: 'timings', label: 'Timings', defaultValue: '06:00 - 12:30 & 16:00 - 20:30' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Closed for Maintenance', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function TempleTimingsPage() {
  return (
    <GenericEntityPage
      title="Temple Timings"
      subtitle="Configurable morning, noon closing, and evening darshan timings."
      breadcrumbGroup="Temple Administration"
      table={db.templeTimings}
      prefix="TIM"
      columns={[
        { accessorKey: 'refNo', header: 'Ref' },
        { accessorKey: 'sessionName', header: 'Session' },
        { accessorKey: 'startTime', header: 'Start' },
        { accessorKey: 'endTime', header: 'End' },
        { accessorKey: 'days', header: 'Days' },
        { accessorKey: 'notes', header: 'Notes' },
      ]}
      fields={[
        { name: 'sessionName', label: 'Session Name', required: true },
        { name: 'startTime', label: 'Start Time', type: 'time', required: true },
        { name: 'endTime', label: 'End Time', type: 'time', required: true },
        { name: 'days', label: 'Applicable Days', defaultValue: 'All Days' },
        { name: 'notes', label: 'Notes', type: 'textarea' },
      ]}
    />
  );
}

export function DailyRitualsPage() {
  return (
    <GenericEntityPage
      title="Daily Rituals"
      subtitle="Configurable temple-specific ritual timetable and priest assignment records."
      breadcrumbGroup="Temple Administration"
      table={db.ritualSchedules}
      prefix="RIT"
      columns={[
        { accessorKey: 'refNo', header: 'Ref' },
        { accessorKey: 'ritualName', header: 'Ritual' },
        { accessorKey: 'scheduledDate', header: 'Date' },
        { accessorKey: 'startTime', header: 'Start' },
        { accessorKey: 'endTime', header: 'End' },
        { accessorKey: 'assignedPriestName', header: 'Priest' },
        { accessorKey: 'frequency', header: 'Frequency' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'ritualName', label: 'Ritual Name', required: true },
        { name: 'scheduledDate', label: 'Date', type: 'date', required: true },
        { name: 'startTime', label: 'Start Time', type: 'time', required: true },
        { name: 'endTime', label: 'End Time', type: 'time', required: true },
        { name: 'assignedPriestName', label: 'Assigned Priest' },
        { name: 'frequency', label: 'Frequency', type: 'select', options: ['Daily', 'Weekly', 'Monthly', 'Annual', 'Festival-specific', 'Custom'], defaultValue: 'Daily' },
        { name: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'In Progress', 'Completed', 'Skipped'], defaultValue: 'Scheduled' },
      ]}
    />
  );
}

export function ServiceCataloguePage() {
  return (
    <GenericEntityPage
      title="Religious Service Catalogue"
      subtitle="Configure pooja, archana, abhishekam, homam, fees, slot capacities, and materials."
      breadcrumbGroup="Temple Administration"
      table={db.religiousServices}
      prefix="SRV"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Service Name' },
        { accessorKey: 'category', header: 'Category' },
        { accessorKey: 'fee', header: 'Fee', cell: ({ getValue }) => <span className="tabular-nums font-medium">{formatINR(Number(getValue()))}</span> },
        { accessorKey: 'durationMinutes', header: 'Duration (min)' },
        { accessorKey: 'slotCapacity', header: 'Slot Cap.' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Service Name (English)', required: true },
        { name: 'nameTa', label: 'Service Name (Tamil)' },
        { name: 'category', label: 'Category', type: 'select', options: ['Archana', 'Special Archana', 'Abhishekam', 'Homam', 'Alangaram', 'Deepa Aradhanai', 'Special Pooja', 'Special Seva', 'Annual Pooja', 'Other'], required: true },
        { name: 'fee', label: 'Configured Fee (₹)', type: 'number', required: true },
        { name: 'durationMinutes', label: 'Duration (minutes)', type: 'number', defaultValue: 30 },
        { name: 'slotCapacity', label: 'Slot Capacity', type: 'number', defaultValue: 10 },
        { name: 'maxParticipants', label: 'Max Participants', type: 'number', defaultValue: 4 },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Temporarily Disabled', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function CommitteePage() {
  return (
    <GenericEntityPage
      title="Temple Committee"
      subtitle="Trustees, governance members, designations, and term end reminders."
      breadcrumbGroup="Temple Administration"
      table={db.committeeMembers}
      prefix="CM"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Member Name' },
        { accessorKey: 'designation', header: 'Designation' },
        { accessorKey: 'role', header: 'Role' },
        { accessorKey: 'appointmentDate', header: 'Appointed' },
        { accessorKey: 'termEndDate', header: 'Term Ends' },
        { accessorKey: 'mobile', header: 'Mobile' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Full Name', required: true },
        { name: 'designation', label: 'Designation', required: true },
        { name: 'role', label: 'Committee Role' },
        { name: 'appointmentDate', label: 'Appointment Date', type: 'date' },
        { name: 'termEndDate', label: 'Term End Date', type: 'date' },
        { name: 'mobile', label: 'Mobile' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Term Ending', 'Expired'], defaultValue: 'Active' },
      ]}
    />
  );
}
