import 'server-only';
import { FAKE_STORE_BASE_URL, REVALIDATE_SECONDS } from '@/shared/config';

export type FakeStoreProduct = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
};

export class UpstreamError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'UpstreamError';
    this.status = status;
  }
}

async function fetchUpstream<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${FAKE_STORE_BASE_URL}${path}`, { next: { revalidate: REVALIDATE_SECONDS } });
  } catch {
    throw new UpstreamError('Fake Store API unreachable', 502);
  }
  if (!response.ok) {
    throw new UpstreamError(`Fake Store API responded with ${response.status}`, response.status);
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw new UpstreamError('Fake Store API returned invalid JSON', 502);
  }
}

export function fetchAllProducts(): Promise<FakeStoreProduct[]> {
  return fetchUpstream<FakeStoreProduct[]>('/products');
}

export function fetchProductsByCategory(name: string): Promise<FakeStoreProduct[]> {
  return fetchUpstream<FakeStoreProduct[]>(`/products/category/${encodeURIComponent(name)}`);
}

export function fetchCategories(): Promise<string[]> {
  return fetchUpstream<string[]>('/products/categories');
}
