import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AttendanceManagementPage } from "./AttendanceManagementPage";

const mocks = vi.hoisted(() => ({
  getRoutes: vi.fn(),
  getRouteDay: vi.fn(),
  recordTrip: vi.fn(),
}));

vi.mock("@/services/routeService", () => ({
  getRoutes: mocks.getRoutes,
}));

vi.mock("@/services/tripRecordService", () => ({
  getRouteDay: mocks.getRouteDay,
  recordTrip: mocks.recordTrip,
}));

function currentPakistanDate(): string {
  const now = new Date();
  const pakistanTime = new Date(
    now.getTime() + (5 * 60 + now.getTimezoneOffset()) * 60_000
  );

  return [
    pakistanTime.getFullYear(),
    String(pakistanTime.getMonth() + 1).padStart(2, "0"),
    String(pakistanTime.getDate()).padStart(2, "0"),
  ].join("-");
}

const route = {
  id: 5,
  name: "Morning Route",
  status: "Active" as const,
  driverId: 12,
};

function studentDayStatus(
  boardedAt: string | null,
  droppedAt: string | null
) {
  return {
    studentId: 101,
    studentName: "Ayaan Malik",
    routeId: route.id,
    routeName: route.name,
    onDate: currentPakistanDate(),
    boardedAt,
    droppedAt,
  };
}

beforeEach(() => {
  vi.clearAllMocks();

  mocks.getRoutes.mockResolvedValue([route]);
  mocks.getRouteDay.mockResolvedValue([studentDayStatus(null, null)]);
  mocks.recordTrip.mockResolvedValue({
    id: 501,
    ...studentDayStatus(null, null),
    kind: "Boarded",
    occurredAt: new Date().toISOString(),
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("AttendanceManagementPage", () => {
  it("records Boarded and displays the updated status", async () => {
    const updatedStatus = studentDayStatus(new Date().toISOString(), null);
    mocks.getRouteDay
      .mockResolvedValueOnce([studentDayStatus(null, null)])
      .mockResolvedValueOnce([updatedStatus]);
    mocks.recordTrip.mockResolvedValue({
      id: 501,
      ...updatedStatus,
      kind: "Boarded",
      occurredAt: updatedStatus.boardedAt as string,
    });

    render(<AttendanceManagementPage />);

    const row = await screen.findByRole("row", { name: /Ayaan Malik/ });
    expect(screen.getByLabelText("Day")).toHaveValue(currentPakistanDate());

    fireEvent.click(within(row).getByRole("button", { name: "Boarded" }));

    expect(mocks.recordTrip).toHaveBeenCalledWith(101, 5, "Boarded");
    expect(await within(row).findByText("Boarded")).toBeInTheDocument();
    expect(
      within(row).queryByRole("button", { name: "Boarded" })
    ).not.toBeInTheDocument();
    expect(within(row).getAllByRole("cell")[1]).not.toHaveTextContent("—");
    await waitFor(() => expect(mocks.getRouteDay).toHaveBeenCalledTimes(2));
  });

  it("records Dropped and displays the updated status", async () => {
    const updatedStatus = studentDayStatus(null, new Date().toISOString());
    mocks.getRouteDay
      .mockResolvedValueOnce([studentDayStatus(null, null)])
      .mockResolvedValueOnce([updatedStatus]);
    mocks.recordTrip.mockResolvedValue({
      id: 502,
      ...updatedStatus,
      kind: "Dropped",
      occurredAt: updatedStatus.droppedAt as string,
    });

    render(<AttendanceManagementPage />);

    const row = await screen.findByRole("row", { name: /Ayaan Malik/ });
    expect(screen.getByLabelText("Day")).toHaveValue(currentPakistanDate());

    fireEvent.click(within(row).getByRole("button", { name: "Dropped" }));

    expect(mocks.recordTrip).toHaveBeenCalledWith(101, 5, "Dropped");
    expect(await within(row).findByText("Dropped")).toBeInTheDocument();
    expect(
      within(row).queryByRole("button", { name: "Dropped" })
    ).not.toBeInTheDocument();
    expect(within(row).getAllByRole("cell")[2]).not.toHaveTextContent("—");
    await waitFor(() => expect(mocks.getRouteDay).toHaveBeenCalledTimes(2));
  });
});
