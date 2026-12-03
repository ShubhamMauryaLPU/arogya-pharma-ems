import { afterEach, describe, expect, it, vi } from "vitest";
import { attendanceService } from "@/features/attendance/services/attendance.service";
import {
  computeSimilarityFromPixels,
  DEFAULT_FACE_MATCH_THRESHOLD,
} from "@/features/attendance/utils/face-match";
import {
  calculateDistanceKm,
  formatDistance,
  isWithinAttendanceRadius,
} from "@/features/attendance/utils/geo";
import { PUNCH_TYPE } from "@/features/employees/types";

afterEach(() => vi.unstubAllGlobals());

describe("attendance geo helpers", () => {
  const company = { lat: 28.6139, lng: 77.209 };

  it("returns 0 km for identical coordinates", () => {
    expect(calculateDistanceKm(company, company)).toBe(0);
    expect(isWithinAttendanceRadius(company, company)).toEqual({
      withinRadius: true,
      distanceKm: 0,
      distanceMetres: 0,
    });
  });

  it("allows coordinates within 1 km", () => {
    // ~556 m north
    const nearby = { lat: 28.6189, lng: 77.209 };
    const result = isWithinAttendanceRadius(company, nearby);
    expect(result.withinRadius).toBe(true);
    expect(result.distanceMetres).toBeGreaterThan(500);
    expect(result.distanceMetres).toBeLessThan(700);
  });

  it("rejects coordinates farther than 1 km", () => {
    // ~2.22 km north
    const far = { lat: 28.6339, lng: 77.209 };
    const result = isWithinAttendanceRadius(company, far);
    expect(result.withinRadius).toBe(false);
    expect(result.distanceKm).toBeGreaterThan(2);
  });

  it("formats metres and kilometres readably", () => {
    expect(formatDistance(420)).toBe("420 m");
    expect(formatDistance(1350)).toBe("1.35 km");
  });
});

describe("attendance face-match pixel similarity", () => {
  it("scores identical images as 1.0", () => {
    const pixels = new Uint8ClampedArray([
      120, 80, 60, 255,
      200, 180, 160, 255,
      40, 30, 20, 255,
      250, 220, 200, 255,
    ]);
    const score = computeSimilarityFromPixels(pixels, pixels);
    expect(score).toBeCloseTo(1, 5);
    expect(score).toBeGreaterThan(DEFAULT_FACE_MATCH_THRESHOLD);
    expect(DEFAULT_FACE_MATCH_THRESHOLD).toBe(0.5);
  });

  it("scores inverted images below threshold", () => {
    const a = new Uint8ClampedArray([
      10, 10, 10, 255,
      240, 240, 240, 255,
      20, 20, 20, 255,
      230, 230, 230, 255,
    ]);
    const b = new Uint8ClampedArray([
      245, 245, 245, 255,
      15, 15, 15, 255,
      235, 235, 235, 255,
      25, 25, 25, 255,
    ]);
    const score = computeSimilarityFromPixels(a, b);
    expect(score).toBeLessThan(DEFAULT_FACE_MATCH_THRESHOLD);
  });

  it("returns 0 for empty or mismatched buffers", () => {
    expect(computeSimilarityFromPixels(new Uint8ClampedArray(), new Uint8ClampedArray())).toBe(0);
    expect(
      computeSimilarityFromPixels(new Uint8ClampedArray(4), new Uint8ClampedArray(8)),
    ).toBe(0);
  });
});

describe("attendance service", () => {
  it("fetches today's attendance and submits punches", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ success: true, attendance: null }))
      .mockResolvedValueOnce(
        Response.json({
          success: true,
          distanceMetres: 240,
          attendance: {
            id: "att-1",
            user: "emp-1",
            date: "2026-12-03T00:00:00.000Z",
            status: "present",
            checkIn: "2026-12-03T09:00:00.000Z",
            checkOut: null,
            totalHours: 0,
            approval: "pending",
            sessions: [{ loginTime: "2026-12-03T09:00:00.000Z", logoutTime: null }],
            punches: [],
          },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const today = await attendanceService.getToday();
    expect(today.attendance).toBeNull();

    const punched = await attendanceService.punch({
      type: PUNCH_TYPE.CHECK_IN,
      image: "data:image/jpeg;base64,/9j/4AAQ",
      geo: { lat: 28.6139, lng: 77.209 },
    });
    expect(punched.distanceMetres).toBe(240);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/attendance/punch",
      expect.objectContaining({ method: "POST" }),
    );
  });
});
