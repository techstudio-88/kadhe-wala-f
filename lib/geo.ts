import { CITIES } from '@/data/catalog';

const HUB_COORDS: Record<string, [number, number]> = {
  Moradabad: [28.9845, 78.7749], Firozabad: [27.1583, 78.3961], Delhi: [28.6519, 77.1907],
  Agra: [27.1767, 78.0081], Jaipur: [26.9124, 75.7873], Lucknow: [26.8467, 80.9462],
  Bareilly: [28.364, 79.4132], Meerut: [28.9845, 77.7061],
};

export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371, dLat = (b[0] - a[0]) * Math.PI / 180, dLon = (b[1] - a[1]) * Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export interface NearestHub { city: string; area: string; pincode: string; hub: string; eta: string; distKm: number }

export function nearestHub(lat: number, lng: number): NearestHub {
  let best = CITIES[0]; let bestKm = Infinity;
  CITIES.forEach((c) => {
    const km = haversineKm([lat, lng], HUB_COORDS[c.city]);
    if (km < bestKm) { bestKm = km; best = c; }
  });
  const eta = bestKm < 15 ? '1-2 days' : bestKm < 40 ? '2-3 days' : bestKm < 90 ? '3-4 days' : '4-6 days';
  return { city: best.city, area: best.area, pincode: best.pincode, hub: best.hub, eta, distKm: Math.round(bestKm) };
}

/** Real browser Geolocation permission + fix. Rejects with a readable message. */
export function requestCurrentPosition(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('Location is not supported on this device.'));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (e) => reject(new Error(e.code === e.PERMISSION_DENIED
        ? 'Location permission denied. You can allow it later in browser settings.'
        : 'Could not detect your location right now.')),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 120000 },
    );
  });
}

/** Asks the OS/browser for a media permission, then immediately releases the
 *  device. Used at onboarding to prime mic (voice search) and camera
 *  (lehenga photo match) so those features never surprise the user later. */
export async function primeMedia(kind: 'audio' | 'video'): Promise<boolean> {
  const nav: any = navigator;
  const gum = nav.mediaDevices?.getUserMedia?.bind(nav.mediaDevices);
  if (!gum) return false;
  const stream: MediaStream = await gum(kind === 'audio' ? { audio: true } : { video: true });
  stream.getTracks().forEach((tr) => tr.stop());
  return true;
}
