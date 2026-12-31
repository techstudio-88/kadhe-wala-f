// Admin audit trail (demo persistence, server-side).
// Every sensitive admin action — order rejection, customer hold/block,
// product changes, seller approvals — is recorded here so the Super
// Admin can review who did what, and when.

export interface AuditEntry {
  id: string;
  ts: number;
  role: string;
  action: string;
  target: string;
  detail: string;
}

const entries: AuditEntry[] = ((globalThis as any).__khanakAudit ||= []);

export function logAudit(role: string, action: string, target: string, detail = ''): void {
  entries.unshift({
    id: 'A' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 900 + 100),
    ts: Date.now(), role, action, target, detail,
  });
  if (entries.length > 300) entries.length = 300;
}

export function auditEntries(): AuditEntry[] {
  return entries.slice(0, 120);
}
