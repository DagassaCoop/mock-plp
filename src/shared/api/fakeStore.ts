import 'server-only';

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

export async function fetchAllProducts(): Promise<FakeStoreProduct[]> {
  return [];
}

export async function fetchProductsByCategory(name: string): Promise<FakeStoreProduct[]> {
  void name;
  return [];
}

export async function fetchCategories(): Promise<string[]> {
  return [];
}
