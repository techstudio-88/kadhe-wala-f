// Server-side customer control book (demo persistence).
// Admin can put a customer on HOLD (can browse/login, cannot order) or
// BAN them outright (login itself is refused). Survives across route
// modules via globalThis; mirrors to Supabase `khanak_users` status when
// env keys are present is intentionally left to the admin API layer.

export type CustomerStatus = 'NORMAL' | 'HOLD' | 'BANNED';

export interface CustomerRecord {
  phone: string;
  email: string;
  name: string;
  status: CustomerStatus;
  updatedAt: number;
}

const book: CustomerRecord[] = ((globalThis as any).__khanakCustomers ||= []);

export function customerBook(): CustomerRecord[] {
  return book;
}

const normPhone = (p: string) => (p || '').replace(/\D/g, '').slice(-10);
const normEmail = (e: string) => (e || '').toLowerCase().trim();

export function findCustomerStatus(opts: { phone?: string; email?: string }): CustomerStatus {
  const phone = normPhone(opts.phone || '');
  const email = normEmail(opts.email || '');
  const rec = book.find((r) =>
    (phone && normPhone(r.phone) === phone) || (email && normEmail(r.email) === email));
  return rec?.status || 'NORMAL';
}

export function setCustomerStatus(opts: { phone?: string; email?: string; name?: string }, status: CustomerStatus): CustomerRecord {
  const phone = normPhone(opts.phone || '');
  const email = normEmail(opts.email || '');
  const ix = book.findIndex((r) =>
    (phone && normPhone(r.phone) === phone) || (email && normEmail(r.email) === email));
  const rec: CustomerRecord = {
    phone: phone || book[ix]?.phone || '',
    email: email || book[ix]?.email || '',
    name: opts.name || book[ix]?.name || '',
    status,
    updatedAt: Date.now(),
  };
  if (ix >= 0) book[ix] = rec; else book.unshift(rec);
  return rec;
}
