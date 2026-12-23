import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { PageHeader } from '@/components/common/PageHeader';
import { formatINR, formatDate, todayISO } from '@/utils/format';

export function FestivalsPage() {
  return (
    <GenericEntityPage
      title="Festivals"
      subtitle="Configurable multi-day temple festival schedules, budgets, and sponsorship targets."
      breadcrumbGroup="Festivals & Events"
      table={db.festivals}
      prefix="FST"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Festival' },
        { accessorKey: 'nameTa', header: 'Tamil Name', cell: ({ getValue }) => <span className="font-tamil">{String(getValue() ?? '')}</span> },
        { accessorKey: 'startDate', header: 'Start', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'endDate', header: 'End', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'approvedBudget', header: 'Budget', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'actualExpense', header: 'Spent', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'sponsorshipReceived', header: 'Sponsors', cell: ({ getValue }) => formatINR(Number(getValue())) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Festival Name (EN)', required: true },
        { name: 'nameTa', label: 'Festival Name (Tamil)' },
        { name: 'startDate', label: 'Start Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'endDate', label: 'End Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'coordinator', label: 'Coordinator' },
        { name: 'estimatedDevotees', label: 'Estimated Devotees', type: 'number', defaultValue: 2000 },
        { name: 'approvedBudget', label: 'Approved Budget (₹)', type: 'number', defaultValue: 250000 },
        { name: 'sponsorshipTarget', label: 'Sponsorship Target (₹)', type: 'number', defaultValue: 150000 },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Planning', 'Approved', 'Scheduled', 'Preparation In Progress', 'Active', 'Completed', 'Cancelled'], defaultValue: 'Planning' },
      ]}
    />
  );
}

export function FestivalEventsPage() {
  return (
    <GenericEntityPage
      title="Religious Events"
      subtitle="Day-wise festival activities, abhishekams, and cultural programs."
      breadcrumbGroup="Festivals & Events"
      table={db.festivalActivities}
      prefix="FA"
      columns={[
        { accessorKey: 'refNo', header: 'Ref' },
        { accessorKey: 'title', header: 'Activity' },
        { accessorKey: 'dayNumber', header: 'Day' },
        { accessorKey: 'activityDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'startTime', header: 'Start' },
        { accessorKey: 'endTime', header: 'End' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'title', label: 'Activity Title', required: true },
        { name: 'dayNumber', label: 'Day Number', type: 'number', defaultValue: 1 },
        { name: 'activityDate', label: 'Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'startTime', label: 'Start Time', type: 'time', defaultValue: '06:00' },
        { name: 'endTime', label: 'End Time', type: 'time', defaultValue: '08:00' },
        { name: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'In Progress', 'Completed', 'Cancelled'], defaultValue: 'Scheduled' },
      ]}
    />
  );
}

export function ProcessionsPage() {
  return (
    <GenericEntityPage
      title="Procession Management"
      subtitle="Logistics, volunteers, equipment, and synthetic permission references for festival processions."
      breadcrumbGroup="Festivals & Events"
      table={db.processions}
      prefix="PRC"
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Procession' },
        { accessorKey: 'scheduledDate', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
        { accessorKey: 'location', header: 'Route (Synthetic)' },
        { accessorKey: 'coordinator', header: 'Coordinator' },
        { accessorKey: 'estimatedAttendance', header: 'Est. Attendance' },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Procession Name', required: true },
        { name: 'scheduledDate', label: 'Date', type: 'date', defaultValue: todayISO(), required: true },
        { name: 'location', label: 'General Route / Location' },
        { name: 'coordinator', label: 'Coordinator' },
        { name: 'equipment', label: 'Equipment Requirements' },
        { name: 'estimatedAttendance', label: 'Estimated Attendance', type: 'number', defaultValue: 500 },
        { name: 'status', label: 'Status', type: 'select', options: ['Planning', 'Approved', 'Scheduled', 'Completed', 'Cancelled'], defaultValue: 'Planning' },
      ]}
    />
  );
}

export function FestivalCalendarPage() {
  const festivals = useLiveQuery(() => db.festivals.filter((f) => !f.isArchived).toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Festival Calendar" subtitle="Chronological calendar view of temple festivals." breadcrumbs={[{ label: 'Festivals & Events' }, { label: 'Calendar' }]} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {festivals.map((f) => (
          <div key={f.id} className="rounded-lg border bg-card p-4 text-xs">
            <div className="flex justify-between items-start gap-2">
              <div>
                <h3 className="font-heading text-sm font-semibold">{f.name}</h3>
                <p className="font-tamil text-muted-foreground">{f.nameTa}</p>
              </div>
              <StatusBadge status={f.status} />
            </div>
            <p className="mt-2 font-medium text-temple-maroon dark:text-amber-300">{formatDate(f.startDate)} – {formatDate(f.endDate)}</p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-temple-gold" style={{ width: `${Math.min(100, Math.round((f.sponsorshipReceived / Math.max(1, f.sponsorshipTarget)) * 100))}%` }} />
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">Sponsorship: {formatINR(f.sponsorshipReceived)} / {formatINR(f.sponsorshipTarget)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
