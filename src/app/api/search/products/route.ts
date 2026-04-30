import { NextResponse } from 'next/server';
import { z } from 'zod';
import { searchProducts } from '@/features/search/services/searchProducts';

const requestSchema = z.object({
  query: z.string().min(1, 'Query is required').max(200),
  limit: z.number().int().min(1).max(48).optional(),
  page: z.number().int().min(1).optional(),
  source: z.enum(['typed', 'voice']).optional(),
  filters: z
    .object({
      category: z.array(z.string()).optional(),
      occasion: z.array(z.string()).optional(),
      recipient: z.array(z.string()).optional(),
      priceMin: z.number().min(0).nullable().optional(),
      priceMax: z.number().min(0).nullable().optional(),
      featured: z.boolean().nullable().optional(),
    })
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid request' },
        { status: 400 },
      );
    }

    const result = await searchProducts(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Search failed',
      },
      { status: 500 },
    );
  }
}
