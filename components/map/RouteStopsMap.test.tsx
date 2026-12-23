import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LatLngExpression, MarkerOptions } from "leaflet";
import RouteStopsMap from "./RouteStopsMap";

const mocks = vi.hoisted(() => {
  const map = {
    remove: vi.fn(),
    setView: vi.fn(),
    fitBounds: vi.fn(),
  };
  const layer = {
    clearLayers: vi.fn(),
    addTo: vi.fn(),
  };
  const markerInstances: Array<{
    addTo: ReturnType<typeof vi.fn>;
    bindPopup: ReturnType<typeof vi.fn>;
  }> = [];
  const marker = vi.fn((_point: LatLngExpression, _options: MarkerOptions) => {
    const instance = {
      addTo: vi.fn(),
      bindPopup: vi.fn(),
    };
    instance.addTo.mockReturnValue(instance);
    instance.bindPopup.mockReturnValue(instance);
    markerInstances.push(instance);
    return instance;
  });

  return {
    map,
    layer,
    marker,
    markerInstances,
    mapFactory: vi.fn(() => map),
    tileLayer: vi.fn(() => ({ addTo: vi.fn() })),
    layerGroup: vi.fn(() => ({ addTo: vi.fn(() => layer) })),
    divIcon: vi.fn((options: unknown) => ({ options })),
    polyline: vi.fn(() => ({ addTo: vi.fn() })),
    latLngBounds: vi.fn(() => ({ pad: vi.fn(() => "padded-bounds") })),
  };
});

vi.mock("leaflet", () => ({
  default: {
    map: mocks.mapFactory,
    tileLayer: mocks.tileLayer,
    layerGroup: mocks.layerGroup,
    marker: mocks.marker,
    divIcon: mocks.divIcon,
    polyline: mocks.polyline,
    latLngBounds: mocks.latLngBounds,
  },
}));

vi.mock("leaflet/dist/leaflet.css", () => ({}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.markerInstances.length = 0;
});

afterEach(() => {
  cleanup();
});

describe("RouteStopsMap", () => {
  it("creates ordered markers with popups for route stops", async () => {
    render(
      <RouteStopsMap
        stops={[
          {
            id: 3,
            routeId: 10,
            stopName: "School Gate",
            arrivalTime: "08:00",
            orderIndex: 3,
            latitude: 31.52,
            longitude: 74.36,
          },
          {
            id: 1,
            routeId: 10,
            stopName: "Home",
            arrivalTime: "07:15",
            orderIndex: 1,
            latitude: 31.5,
            longitude: 74.34,
          },
          {
            id: 2,
            routeId: 10,
            stopName: "Park",
            arrivalTime: "07:35",
            orderIndex: 2,
            latitude: 31.51,
            longitude: 74.35,
          },
        ]}
      />
    );

    await screen.findByRole("application", { name: "Route stops map" });

    expect(mocks.marker.mock.calls.map(([point]) => point)).toEqual([
      [31.5, 74.34],
      [31.51, 74.35],
      [31.52, 74.36],
    ]);

    const popups = mocks.markerInstances.map(
      (marker) => marker.bindPopup.mock.calls[0][0]
    );
    expect(popups).toEqual([
      "<strong>Home</strong><br/>07:15",
      "<strong>Park</strong><br/>07:35",
      "<strong>School Gate</strong><br/>08:00",
    ]);
  });

  it("draws a connecting line through stops in route order", async () => {
    render(
      <RouteStopsMap
        stops={[
          {
            id: 2,
            routeId: 10,
            stopName: "Library",
            arrivalTime: "07:45",
            orderIndex: 2,
            latitude: 31.51,
            longitude: 74.35,
          },
          {
            id: 1,
            routeId: 10,
            stopName: "Home",
            arrivalTime: "07:15",
            orderIndex: 1,
            latitude: 31.5,
            longitude: 74.34,
          },
        ]}
      />
    );

    await screen.findByRole("application", { name: "Route stops map" });

    expect(mocks.polyline).toHaveBeenCalledWith(
      [
        [31.5, 74.34],
        [31.51, 74.35],
      ],
      { color: "#0B5394", weight: 4, opacity: 0.7 }
    );
  });

  it("omits stops without coordinates and shows the no-location message", async () => {
    render(
      <RouteStopsMap
        stops={[
          {
            id: 1,
            routeId: 10,
            stopName: "Unlocated Stop",
            arrivalTime: "07:15",
            orderIndex: 1,
            latitude: null,
            longitude: 74.34,
          },
          {
            id: 2,
            routeId: 10,
            stopName: "Another Unlocated Stop",
            arrivalTime: "07:45",
            orderIndex: 2,
            latitude: 31.51,
            longitude: null,
          },
        ]}
      />
    );

    await screen.findByRole("application", { name: "Route stops map" });

    expect(mocks.marker).not.toHaveBeenCalled();
    expect(mocks.polyline).not.toHaveBeenCalled();
    expect(
      screen.getByText(/No stop on this route has a location yet/)
    ).toBeInTheDocument();
  });
});
