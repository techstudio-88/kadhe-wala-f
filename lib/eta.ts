// Distance-based delivery estimates.
// Ready sets: already packed at a hub — only transit time applies.
// Custom sets: 1–2 days making at the Firozabad karkhana + transit.

export interface EtaEstimate {
  makingDays: [number, number];
  transitDays: [number, number];
  totalDays: [number, number];
  approxKm: number | null;
  label: string;
}

// Approximate transit windows by PIN first digit (postal zone), used when we
// know the pincode but not exact coordinates.
const PIN_ZONES: Record<string, [number, [number, number]]> = {
  '1': [320, [2, 3]], // Delhi NCR, Haryana, Punjab, HP, J&K
  '2': [180, [1, 2]], // Western UP / Uttarakhand — close to Firozabad
  '3': [650, [3, 4]], // Rajasthan, Gujarat, Maharashtra, Goa
  '4': [750, [3, 5]], // MP, Chhattisgarh, western routes
  '5': [1400, [4, 5]], // Karnataka, Andhra, Telangana
  '6': [1600, [4, 5]], // Tamil Nadu, Kerala
  '7': [1300, [4, 5]], // West Bengal, North-East
  '8': [800, [3, 4]], // Bihar, Jharkhand, Odisha, Assam
  '9': [900, [3, 4]], // Army PO / other
};

function transitForKm(km: number): [number, number] {
  if (km < 60) return [1, 2];
  if (km < 200) return [2, 3];
  if (km < 450) return [3, 4];
  if (km < 900) return [3, 5];
  return [4, 5];
}

/** PIN-zone ETA used for pincode-only locations. */
export function etaForPincode(pincode: string): { transit: [number, number]; approxKm: number; etaLabel: string } {
  const zone = PIN_ZONES[pincode?.[0] || '2'] || PIN_ZONES['2'];
  const [lo, hi] = zone[1];
  return { transit: zone[1], approxKm: zone[0], etaLabel: `${lo}-${hi} days` };
}

export interface EtaInput {
  instant: boolean;
  pincode?: string;
  distKm?: number | null;
}

export function estimateDelivery({ instant, pincode, distKm }: EtaInput): EtaEstimate {
  const makingDays: [number, number] = instant ? [0, 0] : [1, 2];
  let transitDays: [number, number];
  let approxKm: number | null = distKm ?? null;
  if (approxKm !== null && approxKm > 0) {
    transitDays = transitForKm(approxKm);
  } else if (pincode && /^\d{6}$/.test(pincode)) {
    const z = etaForPincode(pincode);
    transitDays = z.transit;
    approxKm = z.approxKm;
  } else {
    transitDays = [2, 4];
  }
  const totalDays: [number, number] = [makingDays[0] + transitDays[0], makingDays[1] + transitDays[1]];
  const label = instant
    ? `delivery ${totalDays[0]}–${totalDays[1]} din`
    : `banega ${makingDays[0]}–${makingDays[1]} din + transit — delivery ${totalDays[0]}–${totalDays[1]} din`;
  return { makingDays, transitDays, totalDays, approxKm, label };
}

export function deliveryDateRange(est: EtaEstimate): { from: Date; to: Date } {
  const now = Date.now();
  return {
    from: new Date(now + est.totalDays[0] * 86400000),
    to: new Date(now + est.totalDays[1] * 86400000),
  };
}

export function fmtDateIN(d: Date): string {
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}
