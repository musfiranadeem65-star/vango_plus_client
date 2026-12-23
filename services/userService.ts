import { authFetch } from "@/lib/api/authFetch";

// The default is the port `dotnet run` uses locally. Set
// NEXT_PUBLIC_API_URL in .env.local to point somewhere else.
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://localhost:7270";

export interface UserCreateRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  city: string;
  role: "Parent";
  status: "Active";
}

export interface UserCreateResponse {
  id: number;
  email?: string;
  name?: string;
  role?: string;
  phone?: string;
  city?: string;
  [key: string]: unknown;
}

export async function createUser(
  payload: UserCreateRequest
): Promise<UserCreateResponse> {
  const res = await authFetch(`${API_BASE_URL}/api/User`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let errorMessage = "Unable to create user.";
    try {
      const body = await res.json();
      if (body?.message) errorMessage = body.message;
      else if (body?.error) errorMessage = body.error;
    } catch {
      // ignore
    }
    throw new Error(errorMessage);
  }

  // Try to parse JSON response; some backends may return CreatedAtAction with
  // the created resource in the body or an alternate wrapper. Return whatever
  // the API returned so callers can extract the created id.
  try {
    return await res.json();
  } catch {
    // If no JSON body, return a minimal object with status for callers.
    return { id: undefined } as unknown as UserCreateResponse;
  }
}

export interface UserResponse {
  id?: number;
  userId?: number;
  email?: string;
  role?: string;
  name?: string;
  subscriptions?: Array<{
    id?: number;
    userId?: number;
    planId?: number | string;
    planName?: string;
    price?: number;
    status?: string;
    paymentMethod?: string;
    startedAt?: string;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  [key: string]: unknown;
}

export interface UpdateUserProfilePayload {
  name: string;
  email: string;
  phone: string;
}

export interface NotificationPreferences {
  emailAlerts: boolean;
  smsAlerts: boolean;
}

async function parseUserError(response: Response, fallback: string): Promise<string> {
  try {
    const body = await response.json();

    if (typeof body?.message === "string") return body.message;
    if (typeof body?.error === "string") return body.error;
  } catch {
    // Ignore non-JSON error responses.
  }

  return fallback;
}

export async function getUserProfile(userId: number): Promise<UserProfile> {
  const response = await authFetch(`${API_BASE_URL}/api/User/${userId}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await parseUserError(response, "Unable to load your profile."));
  }

  return response.json();
}

export async function updateUserProfile(
  userId: number,
  payload: UpdateUserProfilePayload
): Promise<UserProfile> {
  const response = await authFetch(`${API_BASE_URL}/api/User/${userId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseUserError(response, "Unable to save your profile."));
  }

  if (response.status === 204) {
    return { id: userId, ...payload };
  }

  return response.json();
}

export async function getNotificationPreferences(
  userId: number
): Promise<NotificationPreferences> {
  const response = await authFetch(
    `${API_BASE_URL}/api/User/${userId}/notification-preferences`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseUserError(
        response,
        "Unable to load notification preferences."
      )
    );
  }

  if (response.status === 204) {
    return { emailAlerts: true, smsAlerts: true };
  }

  return response.json();
}

export async function updateNotificationPreferences(
  userId: number,
  payload: NotificationPreferences
): Promise<NotificationPreferences> {
  const response = await authFetch(
    `${API_BASE_URL}/api/User/${userId}/notification-preferences`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseUserError(
        response,
        "Unable to save notification preferences."
      )
    );
  }

  return response.json();
}

function normalizeUserResponse(user: unknown): UserResponse | null {
  if (!user || typeof user !== "object") return null;

  const record = user as Record<string, unknown>;
  if (typeof record.email !== "string") return null;

  const nestedData = record.data && typeof record.data === "object" ? (record.data as Record<string, unknown>) : undefined;

  return {
    id: Number(record.id ?? record.userId ?? nestedData?.id ?? nestedData?.userId) || undefined,
    userId: Number(record.userId) || undefined,
    email: record.email,
    role: typeof record.role === "string" ? record.role : undefined,
    name: typeof record.name === "string" ? record.name : undefined,
    ...record,
  };
}

export async function getUserByEmail(email: string): Promise<UserResponse> {
  const queryUrl = `${API_BASE_URL}/api/User?email=${encodeURIComponent(email)}`;
  const fallbackUrl = `${API_BASE_URL}/api/User`;

  async function parseResponse(response: Response): Promise<UserResponse | null> {
    if (!response.ok) return null;
    const body = await response.json();

    if (Array.isArray(body)) {
      return body.find(
        (item) =>
          typeof item?.email === "string" &&
          item.email.trim().toLowerCase() === email.trim().toLowerCase()
      ) ?? null;
    }

    if (body && typeof body === "object") {
      if (typeof body.email === "string") {
        return normalizeUserResponse(body);
      }

      if (Array.isArray(body.data)) {
        return body.data.find(
          (item: Record<string, unknown> | null | undefined) =>
            typeof item?.email === "string" &&
            String(item.email).trim().toLowerCase() === email.trim().toLowerCase()
        ) ?? null;
      }

      if (body.data && typeof body.data.email === "string") {
        return normalizeUserResponse(body.data);
      }
    }

    return null;
  }

  let user = await parseResponse(await authFetch(queryUrl, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  }));

  if (!user) {
    user = await parseResponse(await authFetch(fallbackUrl, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    }));
  }

  if (!user) {
    throw new Error("Unable to determine your account. Please refresh and try again.");
  }

  return user;
}

/**
 * Signs in and returns the token, or null when the credentials are refused.
 *
 * The register page uses this: creating an account does not sign anyone in,
 * and every endpoint after that step requires a token.
 */
export async function signIn(
  email: string,
  password: string
): Promise<string | null> {
  try {
    const res = await authFetch(`${API_BASE_URL}/api/User/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) return null;

    const body = (await res.json()) as { token?: unknown };
    return typeof body.token === "string" && body.token ? body.token : null;
  } catch {
    return null;
  }
}
