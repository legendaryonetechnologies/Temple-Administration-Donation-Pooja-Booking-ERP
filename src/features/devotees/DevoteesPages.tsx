import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Copy, Send } from 'lucide-react';
import { db } from '@/database/db';
import { GenericEntityPage, StatusBadge } from '@/components/common/GenericEntityPage';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { generateId, formatDate, todayISO } from '@/utils/format';

export function DevoteesPage() {
  return (
    <GenericEntityPage
      title="All Devotees"
      subtitle="Devotee relationship management directory. Synthetic demo profiles only."
      breadcrumbGroup="Devotee Management"
      table={db.devotees}
      prefix="DEV"
      hasTempleId={false}
      columns={[
        { accessorKey: 'refNo', header: 'ID' },
        { accessorKey: 'name', header: 'Devotee Name' },
        { accessorKey: 'mobile', header: 'Mobile' },
        { accessorKey: 'city', header: 'City' },
        { accessorKey: 'groupName', header: 'Group' },
        { accessorKey: 'nakshatra', header: 'Nakshatra' },
        { accessorKey: 'rasi', header: 'Rasi' },
        { accessorKey: 'lastVisitDate', header: 'Last Visit', cell: ({ getValue }) => formatDate(String(getValue() ?? '')) },
        { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      ]}
      fields={[
        { name: 'name', label: 'Full Name', required: true },
        { name: 'nameTa', label: 'Name in Tamil (Optional)' },
        { name: 'mobile', label: 'Mobile Number', required: true },
        { name: 'email', label: 'Email' },
        { name: 'address', label: 'Address' },
        { name: 'city', label: 'City', required: true },
        { name: 'district', label: 'District' },
        { name: 'pinCode', label: 'PIN Code' },
        { name: 'nakshatra', label: 'Nakshatra (Optional)' },
        { name: 'rasi', label: 'Rasi (Optional)' },
        { name: 'gothram', label: 'Gothram (Optional)' },
        { name: 'groupName', label: 'Devotee Group', type: 'select', options: ['General', 'Regular Devotees', 'Annadanam Patrons', 'Festival Volunteers', 'Senior Devotees'], defaultValue: 'General' },
        { name: 'preferredLanguage', label: 'Preferred Language', type: 'select', options: [{ label: 'English', value: 'en' }, { label: 'Tamil', value: 'ta' }], defaultValue: 'en' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function DevoteeGroupsPage() {
  const devotees = useLiveQuery(() => db.devotees.filter((d) => !d.isArchived).toArray(), []) ?? [];
  const groups = Object.entries(
    devotees.reduce<Record<string, number>>((acc, d) => {
      const g = d.groupName || 'General';
      acc[g] = (acc[g] ?? 0) + 1;
      return acc;
    }, {}),
  ).map(([name, count]) => ({ name, count }));

  return (
    <div className="space-y-4">
      <PageHeader title="Devotee Groups" subtitle="Segmentation of registered devotees by participation and patronage." breadcrumbs={[{ label: 'Devotee Management' }, { label: 'Groups' }]} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <div key={g.name} className="rounded-lg border bg-card p-4">
            <h3 className="font-heading text-sm font-semibold">{g.name}</h3>
            <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-temple-maroon dark:text-amber-300">{g.count}</p>
            <p className="text-[11px] text-muted-foreground">registered devotees</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FamilyProfilesPage() {
  return (
    <GenericEntityPage
      title="Family Profiles"
      subtitle="Family-based devotee groups for collective pooja bookings and sponsorships."
      breadcrumbGroup="Devotee Management"
      table={db.families}
      prefix="FAM"
      hasTempleId={false}
      columns={[
        { accessorKey: 'refNo', header: 'Family ID' },
        { accessorKey: 'familyName', header: 'Family Name' },
        { accessorKey: 'address', header: 'Address' },
        { accessorKey: 'contactPreference', header: 'Contact Pref.' },
      ]}
      fields={[
        { name: 'familyName', label: 'Family Name', required: true },
        { name: 'address', label: 'Address', required: true },
        { name: 'contactPreference', label: 'Contact Preference', type: 'select', options: ['Mobile', 'WhatsApp', 'Email', 'SMS'], defaultValue: 'Mobile' },
        { name: 'notes', label: 'Notes', type: 'textarea' },
      ]}
    />
  );
}

export function VisitHistoryPage() {
  const bookings = useLiveQuery(() => db.poojaBookings.filter((b) => !b.isArchived).limit(200).toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Devotee Visit History" subtitle="Derived from confirmed and completed pooja bookings." breadcrumbs={[{ label: 'Devotee Management' }, { label: 'Visit History' }]} />
      <DataTable
        data={bookings}
        exportName="devotee-visit-history"
        exportTitle="Devotee Visit History"
        columns={[
          { accessorKey: 'refNo', header: 'Booking Ref' },
          { accessorKey: 'devoteeName', header: 'Devotee' },
          { accessorKey: 'serviceName', header: 'Service' },
          { accessorKey: 'poojaDate', header: 'Visit Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'timeSlot', header: 'Slot' },
          { accessorKey: 'bookingStatus', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        ]}
      />
    </div>
  );
}

export function DevoteeCommunicationPage() {
  const [recipient, setRecipient] = useState('Senthil Nathan');
  const [channel, setChannel] = useState<'WhatsApp' | 'SMS' | 'Email'>('WhatsApp');
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [category, setCategory] = useState('Booking Confirmation');
  const [message, setMessage] = useState('Namaskaram! Your temple booking reference has been confirmed (Simulated Demo Message).');

  const records = useLiveQuery(() => db.communications.orderBy('date').reverse().limit(100).toArray(), []) ?? [];

  const handleTemplate = (l: 'en' | 'ta') => {
    setLang(l);
    setMessage(
      l === 'ta'
        ? `வணக்கம் ${recipient}, உங்கள் திருக்கோவில் ${category} உறுதி செய்யப்பட்டது. இது மாதிரிச் செய்தி மட்டுமே.`
        : `Namaskaram ${recipient}, your temple ${category.toLowerCase()} is confirmed. (Simulated Demo Message)`,
    );
  };

  const handleSave = async () => {
    const now = new Date().toISOString();
    await db.communications.add({
      id: generateId(),
      refNo: `COM-${Date.now().toString().slice(-6)}`,
      templeId: 'tpl-1',
      recipientName: recipient,
      category,
      channel,
      language: lang,
      message,
      date: todayISO(),
      status: 'Draft Created',
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      isArchived: false,
    });
    toast.success('Simulated communication draft logged locally. No external message was sent.');
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Devotee Communication" subtitle="Draft & log English/Tamil message templates. No actual SMS, WhatsApp, or emails are sent." breadcrumbs={[{ label: 'Devotee Management' }, { label: 'Communication' }]} />
      <div className="rounded-lg border bg-card p-4 space-y-3">
        <div className="grid gap-3 sm:grid-cols-4">
          <input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Recipient Name" className="h-9 rounded-md border bg-background px-2.5 text-xs" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-9 rounded-md border bg-background px-2.5 text-xs">
            <option>Booking Confirmation</option>
            <option>Pooja Reminder</option>
            <option>Donation Acknowledgement</option>
            <option>Festival Information</option>
            <option>Ubayam Reminder</option>
          </select>
          <select value={channel} onChange={(e) => setChannel(e.target.value as any)} className="h-9 rounded-md border bg-background px-2.5 text-xs">
            <option>WhatsApp</option><option>SMS</option><option>Email</option>
          </select>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => handleTemplate('en')} className={`flex-1 rounded border text-xs font-medium ${lang === 'en' ? 'bg-temple-maroon text-white' : ''}`}>EN</button>
            <button type="button" onClick={() => handleTemplate('ta')} className={`flex-1 rounded border text-xs font-medium font-tamil ${lang === 'ta' ? 'bg-temple-maroon text-white' : ''}`}>தமிழ்</button>
          </div>
        </div>
        <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-md border bg-background p-2.5 text-xs" />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { navigator.clipboard?.writeText(message); toast.success('Message copied to clipboard.'); }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium hover:bg-muted"
          >
            <Copy className="h-3.5 w-3.5" /> Copy Message
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-temple-maroon px-3 text-xs font-medium text-temple-ivory hover:bg-temple-maroon-dark"
          >
            <Send className="h-3.5 w-3.5" /> Save Simulated Draft
          </button>
        </div>
      </div>

      <DataTable
        data={records}
        exportName="devotee-communications"
        exportTitle="Communication Log"
        columns={[
          { accessorKey: 'refNo', header: 'Ref' },
          { accessorKey: 'recipientName', header: 'Recipient' },
          { accessorKey: 'category', header: 'Category' },
          { accessorKey: 'channel', header: 'Channel' },
          { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(String(getValue())) },
          { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
        ]}
      />
    </div>
  );
}
