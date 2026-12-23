import { useLiveQuery } from 'dexie-react-hooks';
import { Bell, CheckCheck, ArrowRight, CalendarDays } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '@/database/db';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatDate, todayISO } from '@/utils/format';

export function TodaysOperationsPage() {
  const today = todayISO();
  const bookings = useLiveQuery(() => db.poojaBookings.where('poojaDate').equals(today).toArray(), [today]) ?? [];
  const rituals = useLiveQuery(() => db.ritualSchedules.where('scheduledDate').equals(today).toArray(), [today]) ?? [];
  const ann = useLiveQuery(() => db.annadanamSchedules.where('date').equals(today).toArray(), [today]) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Today's Operations" subtitle={`Operational summary for ${formatDate(today)}`} breadcrumbs={[{ label: 'Workspace' }, { label: "Today's Operations" }]} />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-heading text-sm font-semibold mb-3">Scheduled Rituals ({rituals.length})</h3>
          <div className="space-y-2">
            {rituals.map((r) => (
              <div key={r.id} className="flex justify-between items-center border rounded p-2 text-xs">
                <div><p className="font-medium">{r.ritualName}</p><p className="text-[11px] text-muted-foreground">{r.startTime}–{r.endTime} • {r.assignedPriestName}</p></div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-heading text-sm font-semibold mb-3">Pooja Bookings Today ({bookings.length})</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {bookings.map((b) => (
              <div key={b.id} className="flex justify-between items-center border rounded p-2 text-xs">
                <div><p className="font-medium">{b.serviceName}</p><p className="text-[11px] text-muted-foreground">{b.devoteeName} • {b.timeSlot}</p></div>
                <StatusBadge status={b.bookingStatus} />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-heading text-sm font-semibold mb-3">Annadanam Today ({ann.length})</h3>
          <div className="space-y-2">
            {ann.map((a) => (
              <div key={a.id} className="border rounded p-2.5 text-xs">
                <div className="flex justify-between"><span className="font-medium">{a.session} — {a.type}</span><StatusBadge status={a.status} /></div>
                <p className="mt-1 text-[11px] text-muted-foreground">Planned: {a.plannedMeals} | Prepared: {a.preparedMeals} | Served: {a.servedMeals}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MyWorkspacePage() {
  const tasks = useLiveQuery(() => db.tasks.filter((t) => !t.isArchived).limit(12).toArray(), []) ?? [];
  const toggleDone = async (id: string, status: string) => {
    await db.tasks.update(id, { status: status === 'Done' ? 'In Progress' : 'Done' });
  };
  return (
    <div className="space-y-4">
      <PageHeader title="My Workspace" subtitle="Your assigned temple administration tasks and reminders." breadcrumbs={[{ label: 'Workspace' }, { label: 'My Workspace' }]} />
      <div className="rounded-lg border bg-card p-4">
        <h3 className="font-heading text-sm font-semibold mb-3">Assigned Action Items</h3>
        <div className="space-y-2">
          {tasks.map((t) => (
            <div key={t.id} className="flex items-center justify-between border rounded-md px-3 py-2 text-xs">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={t.status === 'Done'} onChange={() => toggleDone(t.id, t.status)} className="h-4 w-4" />
                <div>
                  <p className={t.status === 'Done' ? 'line-through text-muted-foreground font-medium' : 'font-medium'}>{t.title}</p>
                  <p className="text-[11px] text-muted-foreground">{t.department} • Due {formatDate(t.dueDate)}</p>
                </div>
              </label>
              <StatusBadge status={t.priority} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MasterCalendarPage() {
  const festivals = useLiveQuery(() => db.festivals.filter((f) => !f.isArchived).toArray(), []) ?? [];
  const rituals = useLiveQuery(() => db.ritualSchedules.filter((r) => !r.isArchived).limit(30).toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Master Temple Calendar" subtitle="Unified schedule of upcoming festivals, processions, and daily rituals." breadcrumbs={[{ label: 'Workspace' }, { label: 'Master Calendar' }]} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-heading text-sm font-semibold mb-3 inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-temple-gold" /> Festivals</h3>
          <div className="space-y-2">
            {festivals.map((f) => (
              <div key={f.id} className="flex justify-between items-center border rounded p-2.5 text-xs">
                <div>
                  <p className="font-semibold">{f.name} <span className="font-tamil text-muted-foreground font-normal">({f.nameTa})</span></p>
                  <p className="text-[11px] text-muted-foreground">{formatDate(f.startDate)} – {formatDate(f.endDate)}</p>
                </div>
                <StatusBadge status={f.status} />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h3 className="font-heading text-sm font-semibold mb-3">Upcoming Rituals</h3>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {rituals.map((r) => (
              <div key={r.id} className="flex justify-between items-center border rounded p-2 text-xs">
                <div>
                  <p className="font-medium">{r.ritualName}</p>
                  <p className="text-[11px] text-muted-foreground">{formatDate(r.scheduledDate)} • {r.startTime}–{r.endTime} • {r.assignedPriestName}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function NotificationsPage() {
  const navigate = useNavigate();
  const list = useLiveQuery(() => db.notifications.filter((n) => !n.isArchived).toArray(), []) ?? [];
  const markAllRead = async () => {
    for (const n of list) await db.notifications.update(n.id, { isRead: true });
  };
  return (
    <div className="space-y-4">
      <PageHeader
        title="Notifications Centre"
        subtitle="Frontend rule-based operational alerts. Reminders run while this browser app is open."
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Notifications' }]}
        actions={
          <button type="button" onClick={markAllRead} className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-card px-3 text-xs font-medium hover:bg-muted">
            <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
          </button>
        }
      />
      <div className="space-y-2">
        {list.map((n) => (
          <div key={n.id} className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border p-3.5 text-xs ${n.isRead ? 'bg-card opacity-75' : 'bg-accent/40 border-temple-gold/50'}`}>
            <div className="flex items-start gap-2.5">
              <Bell className="h-4 w-4 text-temple-maroon mt-0.5 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{n.title}</span>
                  <StatusBadge status={n.priority} />
                </div>
                <p className="text-muted-foreground mt-0.5">{n.description}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await db.notifications.update(n.id, { isRead: true });
                navigate(n.targetRoute);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-md border bg-card px-3 text-xs font-medium hover:bg-muted shrink-0"
            >
              Open <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
