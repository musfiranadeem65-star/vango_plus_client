import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TransportSchedulePage from "./TransportSchedulePage";
import type { RouteStop } from "@/types/route";
import type { Student } from "@/types/student";
import type { StudentSchedule } from "@/types/schedule";
import type { StudentDayStatus } from "@/types/tripRecord";

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
  getRouteStops: vi.fn(),
  getDriverDetails: vi.fn(),
  getRouteDetails: vi.fn(),
  getStudentRouteAssignments: vi.fn(),
  getStudentSchedule: vi.fn(),
  getStudentsByParentId: vi.fn(),
  getUserByEmail: vi.fn(),
  getMyChildrenTravel: vi.fn(),
}));

vi.mock("next/dynamic", () => ({
  default: () => () => null,
}));

vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: mocks.useAuth,
}));

vi.mock("@/services/routeService", () => ({
  getRouteStops: mocks.getRouteStops,
}));

vi.mock("@/services/studentService", () => ({
  getDriverDetails: mocks.getDriverDetails,
  getRouteDetails: mocks.getRouteDetails,
  getStudentRouteAssignments: mocks.getStudentRouteAssignments,
  getStudentSchedule: mocks.getStudentSchedule,
  getStudentsByParentId: mocks.getStudentsByParentId,
}));

vi.mock("@/services/userService", () => ({
  getUserByEmail: mocks.getUserByEmail,
}));

vi.mock("@/services/tripRecordService", () => ({
  getMyChildrenTravel: mocks.getMyChildrenTravel,
}));

const child: Student = {
  id: 101,
  parentUserId: 20,
  name: "Maya Khan",
  grade: "3",
  section: "A",
  status: "Active",
};

const routeStops: RouteStop[] = [
  {
    id: 1,
    routeId: 42,
    stopName: "Maya's Home",
    arrivalTime: "07:15",
    orderIndex: 1,
    latitude: 31.52,
    longitude: 74.36,
  },
  {
    id: 2,
    routeId: 42,
    stopName: "City School",
    arrivalTime: "08:00",
    orderIndex: 2,
    latitude: 31.54,
    longitude: 74.38,
  },
];

const schedule: StudentSchedule = {
  routeId: 42,
  routeName: "North Route",
  stops: routeStops,
};

function travelRecord(
  boardedAt: string | null,
  droppedAt: string | null
): StudentDayStatus {
  return {
    studentId: child.id,
    studentName: child.name,
    routeId: 42,
    routeName: "North Route",
    onDate: "2026-12-22",
    boardedAt,
    droppedAt,
  };
}

function formatTime(value: string): string {
  return new Date(`1970-01-01T${value}`).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTimestamp(value: string): string {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

beforeEach(() => {
  vi.clearAllMocks();

  mocks.useAuth.mockReturnValue({
    user: {
      id: 20,
      email: "parent@example.com",
      role: "parent",
      name: "Parent Khan",
    },
  });
  mocks.getStudentsByParentId.mockResolvedValue([child]);
  mocks.getMyChildrenTravel.mockResolvedValue([
    travelRecord(null, null),
  ]);
  mocks.getStudentRouteAssignments.mockResolvedValue([]);
  mocks.getStudentSchedule.mockResolvedValue(schedule);
  mocks.getRouteStops.mockResolvedValue([]);
  mocks.getRouteDetails.mockResolvedValue({
    id: 42,
    name: "North Route",
    status: "Active",
    driverId: 12,
    routeStops,
  });
  mocks.getDriverDetails.mockResolvedValue({
    id: 12,
    name: "Ali Driver",
    phone: "+92 300 1234567",
    email: "driver@example.com",
    licenseNo: "L-123",
    status: "Active",
  });
  mocks.getUserByEmail.mockResolvedValue({
    id: 20,
    email: "parent@example.com",
    role: "parent",
    name: "Parent Khan",
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("TransportSchedulePage", () => {
  it("displays planned stop names and arrival times", async () => {
    render(<TransportSchedulePage />);

    expect(await screen.findByText("Maya's Home")).toBeInTheDocument();
    expect(screen.getByText("City School")).toBeInTheDocument();
    expect(screen.getByText(formatTime("07:15"))).toBeInTheDocument();
    expect(screen.getByText(formatTime("08:00"))).toBeInTheDocument();
  });

  it("displays actual pickup and drop-off times for the selected child", async () => {
    const boardedAt = "2026-12-22T07:15:00.000Z";
    const droppedAt = "2026-12-22T14:30:00.000Z";
    mocks.getMyChildrenTravel.mockResolvedValue([
      travelRecord(boardedAt, droppedAt),
    ]);

    render(<TransportSchedulePage />);

    expect(await screen.findByText("Picked up")).toBeInTheDocument();
    expect(screen.getByText(formatTimestamp(boardedAt))).toBeInTheDocument();
    expect(screen.getByText("Dropped off")).toBeInTheDocument();
    expect(screen.getByText(formatTimestamp(droppedAt))).toBeInTheDocument();
  });

  it("displays Not yet when pickup and drop-off times are missing", async () => {
    mocks.getMyChildrenTravel.mockResolvedValue([
      travelRecord(null, null),
    ]);

    render(<TransportSchedulePage />);

    expect(await screen.findByText("Picked up")).toBeInTheDocument();
    expect(screen.getAllByText("Not yet")).toHaveLength(2);
  });
});
