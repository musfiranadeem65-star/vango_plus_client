import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import RegisterPage from "./page";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  completeAuthentication: vi.fn(),
  createUser: vi.fn(),
  signIn: vi.fn(),
  getSubscriptionPlans: vi.fn(),
  createSubscription: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => ({
    completeAuthentication: mocks.completeAuthentication,
  }),
}));

vi.mock("@/services/userService", () => ({
  createUser: mocks.createUser,
  signIn: mocks.signIn,
}));

vi.mock("@/services/subscriptionService", () => ({
  getSubscriptionPlans: mocks.getSubscriptionPlans,
  createSubscription: mocks.createSubscription,
}));

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();

  mocks.createUser.mockResolvedValue({
    id: 42,
    email: "riley.parent@example.com",
  });
  mocks.signIn.mockResolvedValue("test-jwt-token");
  mocks.getSubscriptionPlans.mockResolvedValue([
    {
      id: 7,
      name: "Free Trial",
      price: 0,
      period: "7 Days",
    },
  ]);
  mocks.createSubscription.mockResolvedValue({
    id: 15,
    userId: 42,
    planId: 7,
    planName: "Free Trial",
    price: 0,
    status: "Active",
    paymentMethod: "None",
    startedAt: "2026-12-22T00:00:00.000Z",
  });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

describe("RegisterPage", () => {
  it("creates a parent account, completes authentication, and navigates to the dashboard", async () => {
    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Riley Parent" },
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "+1 555 0100" },
    });
    fireEvent.change(screen.getByLabelText("City / Area"), {
      target: { value: "Lahore" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "riley.parent@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "StrongPassword123!" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "StrongPassword123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    await screen.findByRole("checkbox", {
      name: "I agree to the Terms of Service and Privacy Policy.",
    });

    expect(mocks.createUser).toHaveBeenCalledWith({
      name: "Riley Parent",
      email: "riley.parent@example.com",
      password: "StrongPassword123!",
      phone: "+1 555 0100",
      city: "Lahore",
      role: "Parent",
      status: "Active",
    });

    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "I agree to the Terms of Service and Privacy Policy.",
      })
    );
    fireEvent.click(
      await screen.findByRole("button", { name: "Start Free Trial" })
    );

    await waitFor(() => {
      expect(mocks.completeAuthentication).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 42,
          email: "riley.parent@example.com",
          role: "parent",
          name: "Riley Parent",
          subscription: expect.objectContaining({
            planId: 7,
            planName: "Free Trial",
            price: 0,
            status: "Active",
          }),
        }),
        true,
        "test-jwt-token"
      );
      expect(mocks.push).toHaveBeenCalledWith("/parent/dashboard");
    });
  });
});
