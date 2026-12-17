import type { NextRequest } from 'next/server';
import { getProductsPage } from '@/entities/product/server';
import { PAGE_SIZE } from '@/shared/config';

export async function GET(request: NextRequest): Promise<Response> {
  void request;
  const page = await getProductsPage({ category: null, cursor: 0, limit: PAGE_SIZE });
  return Response.json(page);
}
