import type { AttendanceGeo } from "@/features/attendance/types";

export const MAX_ATTENDANCE_DISTANCE_KM = 1;
const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Calculates great-circle distance in kilometres using the Haversine formula. */
export function calculateDistanceKm(from: AttendanceGeo, to: AttendanceGeo): number {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

export function isWithinAttendanceRadius(
  companyGeo: AttendanceGeo,
  currentGeo: AttendanceGeo,
  maxKm = MAX_ATTENDANCE_DISTANCE_KM,
) {
  const distanceKm = calculateDistanceKm(companyGeo, currentGeo);
  return {
    withinRadius: distanceKm <= maxKm,
    distanceKm,
    distanceMetres: Math.round(distanceKm * 1000),
  };
}

export function formatDistance(metres: number): string {
  if (metres < 1000) return `${metres} m`;
  return `${(metres / 1000).toFixed(2)} km`;
}

export function getConfiguredCompanyCoordinates(): AttendanceGeo | null {
  const rawLat = process.env.NEXT_PUBLIC_COMPANY_LAT;
  const rawLng = process.env.NEXT_PUBLIC_COMPANY_LNG;
  if (!rawLat || !rawLng) return null;

  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;

  return { lat, lng };
}
