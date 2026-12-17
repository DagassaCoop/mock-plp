import type { NextRequest } from 'next/server';
import type { ApiError } from '@/entities/product';
import { getProductsPage } from '@/entities/product/server';
import { MAX_PAGE_SIZE, PAGE_SIZE } from '@/shared/config';
import { UpstreamError, fetchCategories } from '@/shared/api/server';

const fail = (error: string, status: number) => Response.json({ error } satisfies ApiError, { status });

export async function GET(request: NextRequest): Promise<Response> {
  const params = request.nextUrl.searchParams;
  const cursorParam = params.get('cursor') ?? '0';
  const cursor = /^\d+$/.test(cursorParam) ? Number(cursorParam) : null;
  if (cursor === null) return fail('Invalid cursor', 400);
  const limitParam = Number(params.get('limit'));
  const limit = Number.isInteger(limitParam) && params.get('limit') ? Math.min(Math.max(limitParam, 1), MAX_PAGE_SIZE) : PAGE_SIZE;
  const category = params.get('category') || null;
  try {
    if (category && !(await fetchCategories()).includes(category)) return fail('Unknown category', 400);
    return Response.json(await getProductsPage({ category, cursor, limit }));
  } catch (error) {
    return error instanceof UpstreamError ? fail('Upstream unavailable', 502) : fail('Internal error', 500);
  }
}
