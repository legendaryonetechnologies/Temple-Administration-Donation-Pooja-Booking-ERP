import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, X } from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';

interface SearchResult {
  group: string;
  label: string;
  sub: string;
  route: string;
}

export function GlobalSearchModal() {
  const open = useAppStore((s) => s.globalSearchOpen);
  const setOpen = useAppStore((s) => s.setGlobalSearchOpen);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      setResults([
        { group: 'Quick Jump', label: 'Dashboard Command Centre', sub: 'KPIs & Today’s Temple Operations', route: '/' },
        { group: 'Quick Jump', label: 'Create Pooja Booking', sub: 'Book Archana, Abhishekam, or Special Seva', route: '/bookings/pooja' },
        { group: 'Quick Jump', label: 'Donations & Receipts', sub: 'Record donation and print receipt', route: '/donations' },
        { group: 'Quick Jump', label: 'Hundial Collections', sub: 'Denomination counting register', route: '/donations/hundial' },
        { group: 'Quick Jump', label: 'Temple Shop POS', sub: 'Fast billing & inventory sync', route: '/shop/pos' },
        { group: 'Quick Jump', label: 'Devotee Portal (Demo)', sub: 'Simulated devotee self-service', route: '/portal' },
      ]);
      return;
    }

    const timer = setTimeout(async () => {
      const found: SearchResult[] = [];
      const [temples, devotees, bookings, donations, festivals, inventory, priests] = await Promise.all([
        db.temples.filter((x) => x.name.toLowerCase().includes(q) || x.city.toLowerCase().includes(q)).limit(4).toArray(),
        db.devotees.filter((x) => x.name.toLowerCase().includes(q) || x.mobile.includes(q) || x.refNo.toLowerCase().includes(q)).limit(5).toArray(),
        db.poojaBookings.filter((x) => x.refNo.toLowerCase().includes(q) || x.devoteeName.toLowerCase().includes(q) || x.serviceName.toLowerCase().includes(q)).limit(5).toArray(),
        db.donations.filter((x) => x.donorName.toLowerCase().includes(q) || (x.receiptNo ?? '').toLowerCase().includes(q)).limit(5).toArray(),
        db.festivals.filter((x) => x.name.toLowerCase().includes(q) || x.nameTa.includes(q)).limit(4).toArray(),
        db.inventoryItems.filter((x) => x.name.toLowerCase().includes(q) || x.itemCode.toLowerCase().includes(q)).limit(4).toArray(),
        db.priests.filter((x) => x.name.toLowerCase().includes(q)).limit(4).toArray(),
      ]);

      temples.forEach((t) => found.push({ group: 'Temples', label: t.name, sub: `${t.city} • ${t.refNo}`, route: '/temples' }));
      devotees.forEach((d) => found.push({ group: 'Devotees', label: d.name, sub: `${d.mobile} • ${d.city}`, route: '/devotees' }));
      bookings.forEach((b) => found.push({ group: 'Bookings', label: `${b.refNo} — ${b.serviceName}`, sub: `${b.devoteeName} • ${b.poojaDate}`, route: '/bookings' }));
      donations.forEach((d) => found.push({ group: 'Donations', label: `${d.receiptNo ?? d.refNo} — ₹${d.amount}`, sub: `${d.donorName} • ${d.category}`, route: '/donations' }));
      festivals.forEach((f) => found.push({ group: 'Festivals', label: f.name, sub: `${f.startDate} → ${f.endDate}`, route: '/festivals' }));
      inventory.forEach((i) => found.push({ group: 'Inventory', label: i.name, sub: `Stock: ${i.currentStock} ${i.unit}`, route: '/inventory/items' }));
      priests.forEach((p) => found.push({ group: 'Priests', label: p.name, sub: p.shiftTime, route: '/hr/priests' }));

      setResults(found);
    }, 140);

    return () => clearTimeout(timer);
  }, [open, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-xl border bg-card shadow-2xl">
        <div className="flex items-center border-b px-3.5 py-2.5">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search temples, devotees, bookings, receipts, festivals…"
            className="mx-3 w-full bg-transparent text-sm outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded p-1 text-muted-foreground hover:bg-muted"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">No records match “{query}”.</p>
          ) : (
            results.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  navigate(r.route);
                  setOpen(false);
                  setQuery('');
                }}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left hover:bg-accent"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-temple-gold">{r.group}</span>
                  <p className="truncate text-xs font-medium text-foreground">{r.label}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{r.sub}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
