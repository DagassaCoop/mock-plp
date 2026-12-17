import 'server-only';
import { FAKE_STORE_BASE_URL, REVALIDATE_SECONDS } from '@/shared/config';
import snapshotCategories from './snapshot/categories.json';
import snapshotProducts from './snapshot/products.json';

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

const SNAPSHOT_PRODUCTS: FakeStoreProduct[] = snapshotProducts;
const SNAPSHOT_CATEGORIES: string[] = snapshotCategories;

function fail(path: string, message: string, status: number): never {
  console.error(`[fake-store] ${path}: ${message}`);
  throw new UpstreamError(message, status);
}

async function fetchUpstream<T>(path: string, fallback: () => T): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${FAKE_STORE_BASE_URL}${path}`, { next: { revalidate: REVALIDATE_SECONDS } });
  } catch {
    return fail(path, 'Fake Store API unreachable', 502);
  }
  const mitigated = response.headers.get('cf-mitigated');
  if (mitigated !== null) {
    console.warn(`[fake-store] ${path}: blocked by Cloudflare (status ${response.status}, cf-mitigated: ${mitigated}), serving snapshot`);
    return fallback();
  }
  if (!response.ok) {
    return fail(path, `Fake Store API responded with ${response.status}`, response.status);
  }
  try {
    return (await response.json()) as T;
  } catch {
    return fail(path, 'Fake Store API returned invalid JSON', 502);
  }
}

export function fetchAllProducts(): Promise<FakeStoreProduct[]> {
  return fetchUpstream('/products', () => SNAPSHOT_PRODUCTS);
}

export function fetchProductsByCategory(name: string): Promise<FakeStoreProduct[]> {
  return fetchUpstream(`/products/category/${encodeURIComponent(name)}`, () =>
    SNAPSHOT_PRODUCTS.filter((product) => product.category === name),
  );
}

export function fetchCategories(): Promise<string[]> {
  return fetchUpstream('/products/categories', () => SNAPSHOT_CATEGORIES);
}
