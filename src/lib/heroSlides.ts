import { prisma } from '@/lib/prisma';

export interface HeroSlide {
  id: string;
  name: string;
  image: string;
}

/**
 * The first hero slides, read on the server so the photos are already in the page HTML.
 * Same order as the client spotlight (featured first, then newest). Read only.
 */
export async function getHeroSlides(): Promise<HeroSlide[]> {
  try {
    return await prisma.product.findMany({
      where: { inStock: true, image: { not: '' } },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      take: 8,
      select: { id: true, name: true, image: true },
    });
  } catch (error: unknown) {
    // The hero fills itself from the product list instead.
    console.error('Hero slides query failed:', error instanceof Error ? error.message : error);
    return [];
  }
}
