import { API_URL } from "@/lib/api";
import { getToken } from "@/lib/auth";

type ApiError = { message?: string };

async function parseJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

export async function apiAuthGet<T>(path: string): Promise<T> {
  const token = getToken();
  if (!token) throw new Error("No autenticado");

  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });

  const data = (await parseJson(res)) as ApiError;

  if (!res.ok) {
    throw new Error(data.message ?? `GET ${path} failed: ${res.status}`);
  }

  return data as T;
}

export async function apiAuthPost<T>(path: string, body: unknown): Promise<T> {
  const token = getToken();
  if (!token) throw new Error("No autenticado");

  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(body)
  });

  const data = (await parseJson(res)) as ApiError;

  if (!res.ok) {
    throw new Error(data.message ?? `POST ${path} failed: ${res.status}`);
  }

  return data as T;
}

export async function apiAuthDelete<T>(path: string): Promise<T> {
  const token = getToken();
  if (!token) throw new Error("No autenticado");

  const res = await fetch(`${API_URL}${path}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = (await parseJson(res)) as ApiError;

  if (!res.ok) {
    throw new Error(data.message ?? `DELETE ${path} failed: ${res.status}`);
  }

  return data as T;
}

export async function apiAuthPut<T>(path: string, body: unknown): Promise<T> {
  const token = getToken();
  if (!token) throw new Error("No autenticado");

  const res = await fetch(`${API_URL}${path}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(body)
  });

  const data = (await parseJson(res)) as ApiError;

  if (!res.ok) {
    throw new Error(data.message ?? `PUT ${path} failed: ${res.status}`);
  }

  return data as T;
}

    