"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function apiFetch<T>(
  url: string,
  init?: RequestInit
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        error: json?.error ?? `Request failed (${res.status})`,
      };
    }
    return { ok: true, data: json as T };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

const listeners = new Set<(prefix: string) => void>();

export function invalidateQueries(prefix: string) {
  listeners.forEach((fn) => fn(prefix));
}

export function useQuery<T>(
  url: string | null,
  options: { initialData?: T; pollIntervalMs?: number } = {}
) {
  const [data, setData] = useState<T | undefined>(options.initialData);
  const [loading, setLoading] = useState<boolean>(!options.initialData && Boolean(url));
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  const refetch = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    const res = await apiFetch<T>(url);
    if (!mounted.current) return;
    if (res.ok) {
      setData(res.data);
    } else {
      setError(res.error);
    }
    setLoading(false);
  }, [url]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!url) return;
    refetch();
  }, [url, refetch]);

  useEffect(() => {
    if (!url) return;
    const handler = (prefix: string) => {
      if (url.startsWith(prefix)) refetch();
    };
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, [url, refetch]);

  useEffect(() => {
    if (!url || !options.pollIntervalMs) return;
    const id = setInterval(refetch, options.pollIntervalMs);
    return () => clearInterval(id);
  }, [url, options.pollIntervalMs, refetch]);

  return { data, setData, loading, error, refetch };
}

export function useMutation<TArgs, TRes>(
  fn: (args: TArgs) => Promise<ApiResult<TRes>>
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(
    async (args: TArgs): Promise<ApiResult<TRes>> => {
      setLoading(true);
      setError(null);
      const res = await fn(args);
      setLoading(false);
      if (!res.ok) setError(res.error);
      return res;
    },
    [fn]
  );

  return { mutate, loading, error };
}
