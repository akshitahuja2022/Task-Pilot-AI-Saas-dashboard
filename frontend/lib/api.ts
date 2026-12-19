export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: { field: string; message: string }[]
  ) {
    super(message);
  }
}

const NO_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh"];

const raw = (path: string, options: RequestInit = {}) =>
  fetch(`/api${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
  });

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  let res = await raw(path, options);
  if (res.status === 401 && !NO_REFRESH.includes(path)) {
    const r = await raw("/auth/refresh", { method: "POST" });
    if (r.ok) res = await raw(path, options);
  }
  const data = await res.json().catch(() => ({}));
 if (!res.ok) {
  throw new ApiError(
    res.status,
    data.message ?? `${options.method ?? "GET"} /api${path} failed (${res.status})`,
    data.errors
  );
}
  return data as T;
}

export const qs = (params: Record<string, unknown> = {}) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : "";
};