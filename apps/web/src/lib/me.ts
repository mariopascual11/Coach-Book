import { API_URL } from "@/lib/api";
import { getToken } from "@/lib/auth";

export type MeUser = { _id: string; email: string; role: "coach" | "client" };

export async function fetchMe(): Promise<MeUser | null> {
  const token = getToken();
  if (!token) return null;

  const res = await fetch(`${API_URL}/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });

  if (!res.ok) return null;

  const data = (await res.json()) as { user: MeUser };
  return data.user ?? null;
}
