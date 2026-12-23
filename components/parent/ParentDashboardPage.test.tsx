import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ParentDashboardPage from "./ParentDashboardPage";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  useAuth: vi.fn(),
  getStudentsByParentId: vi.fn(),
  getStudentRouteAssignments: vi.fn(),
  getRouteDetails: vi.fn(),
  getSubscriptionPlans: vi.fn(),
  createGuardian: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: mocks.useAuth,
}));

vi.mock("@/services/studentService", () => ({
  getStudentsByParentId: mocks.getStudentsByParentId,
  getStudentRouteAssignments: mocks.getStudentRouteAssignments,
  getRouteDetails: mocks.getRouteDetails,
}));

vi.mock("@/services/subscriptionService", () => ({
  getSubscriptionPlans: mocks.getSubscriptionPlans,
}));

vi.mock("@/services/guardianService", () => ({
  createGuardian: mocks.createGuardian,
}));

const parentUser = {
  id: 21,
  email: "amina.yusuf@example.com",
  role: "parent" as const,
  name: "Amina Yusuf",
  subscription: {
    planId: 2,
    planName: "Family Plus",
    price: 2500,
    status: "Active",
    paymentMethod: "JazzCash",
    startedAt: "2026-12-01T00:00:00.000Z",
  },
};

const students = [
  {
    id: 101,
    parentUserId: 21,
    name: "Noor Yusuf",
    grade: "4",
    section: "A",
    status: "Active",
  },
  {
    id: 102,
    parentUserId: 21,
    name: "Zara Yusuf",
    grade: "2",
    section: "B",
    status: "Active",
  },
];

const assignments = [
  {
    id: 501,
    studentId: 101,
    routeId: 7,
    pickupTime: "07:30",
    dropoffTime: "14:15",
    assignedAt: "2026-12-01T00:00:00.000Z",
    status: "Active",
  },
];

beforeEach(() => {
  vi.clearAllMocks();

  mocks.useAuth.mockReturnValue({ user: parentUser });
  mocks.getStudentsByParentId.mockResolvedValue(students);
  mocks.getStudentRouteAssignments.mockResolvedValue(assignments);
  mocks.getRouteDetails.mockResolvedValue({
    id: 7,
    name: "North Route",
    status: "Active",
    driverId: 12,
  });
  mocks.getSubscriptionPlans.mockResolvedValue([
    {
      id: 2,
      name: "Family Plus",
      price: 2500,
      period: "month",
    },
  ]);
  mocks.createGuardian.mockResolvedValue({
    id: 9,
    userId: 21,
    name: "Example Guardian",
    status: "Pending",
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ParentDashboardPage", () => {
  it("displays the parent's name and active subscription details", async () => {
    render(<ParentDashboardPage />);

    await screen.findByText("2 children");

    expect(
      screen.getByRole("heading", { name: /Hello, Amina/ })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Family Plus Plan" })
    ).toBeInTheDocument();
    expect(screen.getByText(/Paid via JazzCash/)).toBeInTheDocument();
  });

  it("displays the correct number and names of children", async () => {
    render(<ParentDashboardPage />);

    expect(await screen.findByText("2 children")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Noor Yusuf" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Zara Yusuf" })).toBeInTheDocument();
  });

  it("displays the assigned route and pickup and drop-off times", async () => {
    render(<ParentDashboardPage />);

    expect(await screen.findByText("North Route")).toBeInTheDocument();
    expect(screen.getByText("Pickup: 7:30 AM")).toBeInTheDocument();
    expect(screen.getByText("Drop: 2:15 PM")).toBeInTheDocument();
  });
});
