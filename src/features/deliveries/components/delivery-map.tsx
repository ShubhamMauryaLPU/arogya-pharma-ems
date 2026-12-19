"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import type { TrackingPoint } from "@/features/deliveries/types";

type LatLng = [number, number];
type MapInstance = {
  setView(point: LatLng, zoom: number): void;
  fitBounds(
    points: LatLng[],
    options: { padding: LatLng; maxZoom: number },
  ): void;
  getBounds(): { contains(point: LatLng): boolean };
  remove(): void;
};
type MapMarker = {
  addTo(map: MapInstance): MapMarker;
  setLatLng(point: LatLng): MapMarker;
  bindTooltip(label: string): MapMarker;
  remove(): void;
};
type Leaflet = {
  map(
    container: HTMLElement,
    options: { scrollWheelZoom: boolean },
  ): MapInstance;
  tileLayer(
    url: string,
    options: { maxZoom: number; attribution: string },
  ): {
    addTo(map: MapInstance): void;
    on(event: "tileerror", listener: () => void): void;
  };
  circleMarker(
    point: LatLng,
    options: {
      radius: number;
      color: string;
      weight: number;
      fillColor: string;
      fillOpacity: number;
    },
  ): MapMarker;
};

const LEAFLET_CDN = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/";

export function DeliveryMap({
  destination,
  location,
}: {
  destination: { lat: number; lng: number } | null;
  location: TrackingPoint | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapStateRef = useRef<{
    map: MapInstance;
    driver: MapMarker;
    dropoff: MapMarker;
    fitted: number;
  } | null>(null);
  const [ready, setReady] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean((window as Window & { L?: Leaflet }).L),
  );
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    const leaflet = (window as Window & { L?: Leaflet }).L;
    if (!ready || !leaflet || !containerRef.current) return;

    const map = leaflet.map(containerRef.current, { scrollWheelZoom: false });
    const tiles = leaflet.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      },
    );
    tiles.addTo(map);
    tiles.on("tileerror", () => setTileError(true));

    mapStateRef.current = {
      map,
      driver: leaflet
        .circleMarker([0, 0], {
          radius: 10,
          color: "#ffffff",
          weight: 3,
          fillColor: "#1d4ed8",
          fillOpacity: 1,
        })
        .bindTooltip("Driver"),
      dropoff: leaflet
        .circleMarker([0, 0], {
          radius: 9,
          color: "#ffffff",
          weight: 3,
          fillColor: "#047857",
          fillOpacity: 1,
        })
        .bindTooltip("Drop-off"),
      fitted: 0,
    };

    return () => {
      map.remove();
      mapStateRef.current = null;
    };
  }, [ready]);

  useEffect(() => {
    const view = mapStateRef.current;
    if (!view) return;

    const points: LatLng[] = [];
    for (const [marker, point] of [
      [view.driver, location],
      [view.dropoff, destination],
    ] as const) {
      if (point) {
        const latLng: LatLng = [point.lat, point.lng];
        marker.setLatLng(latLng).addTo(view.map);
        points.push(latLng);
      } else {
        marker.remove();
      }
    }

    if (
      points.length &&
      (view.fitted < points.length ||
        points.some((pt) => !view.map.getBounds().contains(pt)))
    ) {
      if (points.length === 2) {
        view.map.fitBounds(points, { padding: [32, 32], maxZoom: 16 });
      } else if (points[0]) {
        view.map.setView(points[0], 15);
      }
    }
    view.fitted = points.length;
  }, [ready, destination, location]);

  function fitBounds() {
    const view = mapStateRef.current;
    if (!view) return;
    const points: LatLng[] = [];
    if (location) points.push([location.lat, location.lng]);
    if (destination) points.push([destination.lat, destination.lng]);
    if (points.length === 2) {
      view.map.fitBounds(points, { padding: [32, 32], maxZoom: 16 });
    } else if (points[0]) {
      view.map.setView(points[0], 15);
    }
  }

  return (
    <div className="space-y-2">
      <link
        rel="stylesheet"
        href={`${LEAFLET_CDN}leaflet.css`}
        precedence="default"
        integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
        crossOrigin="anonymous"
      />
      <Script
        src={`${LEAFLET_CDN}leaflet.js`}
        strategy="afterInteractive"
        integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
        crossOrigin="anonymous"
        onReady={() => setReady(true)}
        onError={() => setTileError(true)}
      />

      {destination || location ? (
        <>
          <div
            ref={containerRef}
            role="region"
            aria-label="Live delivery tracking map"
            className="isolate h-64 w-full overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 sm:h-72 dark:border-zinc-800 dark:bg-zinc-900"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-400">
            <div className="flex flex-wrap items-center gap-4">
              {location && (
                <span>
                  Driver: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                </span>
              )}
              {destination && (
                <span>
                  Drop-off: {destination.lat.toFixed(5)},{" "}
                  {destination.lng.toFixed(5)}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={fitBounds}
              className="font-medium text-emerald-700 underline underline-offset-2 dark:text-emerald-400"
            >
              Fit map
            </button>
          </div>
          {tileError && (
            <p className="text-xs text-zinc-500">
              Map tiles could not load; coordinates and delivery updates remain active.
            </p>
          )}
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-zinc-300 p-6 text-center text-xs text-zinc-500 dark:border-zinc-700">
          No map coordinates available for this delivery yet.
        </div>
      )}
    </div>
  );
}
