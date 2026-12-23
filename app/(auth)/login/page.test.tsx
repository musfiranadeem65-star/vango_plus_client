import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "./page";
import { AuthProvider } from "@/components/auth/AuthProvider";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  useAuth: vi.fn(),
  actualUseAuth: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/components/auth/AuthProvider", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/components/auth/AuthProvider")>();

  mocks.actualUseAuth.mockImplementation(actual.useAuth);

  return {
    ...actual,
    useAuth: mocks.useAuth,
  };
});

beforeEach(() => {
  vi.clearAllMocks();
  mocks.useAuth.mockReset();
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

describe("LoginPage", () => {
  it("shows validation messages and does not call login when fields are empty", () => {
    const login = vi.fn().mockResolvedValue({});
    mocks.useAuth.mockReturnValue({
      user: null,
      isLoading: false,
      login,
      register: vi.fn(),
      completeAuthentication: vi.fn(),
      subscribe: vi.fn(),
      logout: vi.fn(),
    });

    render(<LoginPage />);

    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("navigates to the parent dashboard after a successful login", async () => {
    mocks.useAuth.mockImplementation(mocks.actualUseAuth);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: {
          get: () => "application/json",
        },
        json: async () => ({
          id: 2,
          email: "parent@example.com",
          role: "parent",
          token: "test-jwt-token",
          name: "Test Parent",
        }),
      })
    );

    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "parent@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "ValidPassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith("/parent/dashboard");
    });
  });
});
