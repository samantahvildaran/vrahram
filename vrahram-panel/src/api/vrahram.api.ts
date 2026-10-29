import { authHeaders, requestJson } from "./client";
import { getUser, isAgencyContext } from "./auth.api";

export type Status = "active" | "inactive";
export type Page<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
};
export type Category = {
  id: number;
  name: string;
  slug: string;
  status: Status;
  sort_order: number;
  parent_id: number | null;
  parent?: { id: number; name: string };
  products_count?: number;
};
export type Feature = {
  id: number;
  title: string;
  status: Status;
  sort_order: number;
  products_count?: number;
};
export type Workshop = {
  id: number;
  name: string;
  address: string;
  contact_phone: string;
  manager_name: string;
  status: Status;
  products_count?: number;
};
export type ProductImage = {
  id: number;
  url: string;
  alt?: string | null;
  is_featured: boolean;
  sort_order: number;
};
export type Product = {
  id: number;
  name: string;
  sku: string;
  status: Status;
  description?: string | null;
  product_category_id: number | null;
  product_workshop_id?: number | null;
  category?: { id: number; name: string };
  workshop?: {
    id: number;
    name: string;
    address: string;
    contact_phone: string;
    manager_name: string;
  };
  images?: ProductImage[];
  features?: Array<Feature & { pivot: { value: string } }>;
  batches_count?: number;
  serials_count?: number;
};
export type Agency = {
  id: number;
  code: string;
  name: string;
  province?: string | null;
  city?: string | null;
  phone?: string | null;
  mobile?: string | null;
  email?: string | null;
  status: Status;
  address?: Record<string, string> | null;
  users_count?: number;
};
export type AgencyUser = {
  id: number;
  agency_id: number;
  name: string;
  mobile: string;
  email?: string | null;
  agency?: { id: number; name: string; code: string };
};
export type Customer = {
  id: number;
  name: string;
  mobile?: string | null;
  email?: string | null;
  status: Status;
  serials_count?: number;
};

export async function vrahramRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const user = getUser();
  const context = isAgencyContext(user) ? "agency" : "admin";
  const { response, data } = await requestJson<{
    data: T;
    message?: string;
    errors?: Record<string, string[]>;
  }>(`/${context}${path}`, {
    ...init,
    headers: { ...authHeaders(), ...(init?.headers || {}) },
  });
  if (!response.ok) {
    const message =
      data.message ||
      Object.values(data.errors || {}).flat()[0] ||
      `خطای سرور (${response.status})`;
    throw new Error(message);
  }
  return data.data;
}
export function query(params: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") q.set(k, String(v));
  });
  return q.size ? `?${q}` : "";
}
export const remove = (path: string) =>
  vrahramRequest<void>(path, { method: "DELETE" });
export const save = <T>(path: string, value: unknown, method = "POST") =>
  vrahramRequest<T>(path, { method, body: JSON.stringify(value) });
export async function upload<T>(path: string, form: FormData): Promise<T> {
  const user = getUser();
  const context = isAgencyContext(user) ? "agency" : "admin";
  const { response, data } = await requestJson<{
    data: T;
    message?: string;
    errors?: Record<string, string[]>;
  }>(`/${context}${path}`, {
    method: "POST",
    headers: authHeaders({ json: false }),
    body: form,
  });
  if (!response.ok)
    throw new Error(
      data.message ||
        Object.values(data.errors || {}).flat()[0] ||
        `خطای سرور (${response.status})`,
    );
  return data.data;
}
