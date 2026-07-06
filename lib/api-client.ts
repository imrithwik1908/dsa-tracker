"use client";

export type AuthUser = {
  id: string;
  username: string;
  profile?: {
    displayName?: string;
    dailyGoalMinutes?: number;
    dailyGoalCount?: number;
    reminderEmail?: string;
    reminderCadence?: "off" | "daily" | "twice-daily";
  };
};

export async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {})
    }
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.error ?? "Request failed");
  }

  return body as T;
}
