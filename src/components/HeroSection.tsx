'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image, { type ImageLoaderProps } from 'next/image';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { useCategories } from '@/hooks/useCategories';
import type { HeroSlide } from '@/lib/heroSlides';
import {
  ArrowDown,
  Bike,
  CarFront,
  House,
  Pause,
  Play,
  Smartphone,
  Sun,
  Wrench,
} from 'lucide-react';

/** How long each product stays in the hero before cross-fading to the next. */
const ROTATE_MS = 4500;
// Cloudinary photos come straight from its CDN, sized for the screen, with wide blank borders
// trimmed so the product fills the hero. The stored upload is never changed.
const isCloudinary = (src: string) => src.includes('res.cloudinary.com');
const cloudinaryLoader = ({ src, width }: ImageLoaderProps) =>
  src.replace('/image/upload/', `/image/upload/e_trim:10/c_limit,w_${Math.min(width, 1600)}/f_auto,q_auto/`);

// Each link jumps to the matching category when one exists, otherwise to a sensible fallback.
const QUICK_LINKS = [
  { icon: Smartphone, label: 'Phones', categoryIcon: 'Smartphone', href: '/shop' },
  { icon: Sun, label: 'Solar', categoryIcon: 'Sun', href: '/solar' },
  { icon: House, label: 'Home', categoryIcon: 'Refrigerator', href: '/shop' },
  { icon: CarFront, label: 'Cars', categoryIcon: 'CarFront', href: '/shop' },
  { icon: Bike, label: 'Bikes', categoryIcon: 'Bike', href: '/shop' },
  { icon: Wrench, label: 'Repairs', categoryIcon: null, href: '/repairs' },
];

export const HeroSection: React.FC<{ initialSlides?: HeroSlide[] }> = ({ initialSlides = [] }) => {
  const { products, openProductModal } = useStore();
  const { categories } = useCategories();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Featured, in-stock products lead the spotlight; newest in-stock items fill the rest.
  const spotlight = useMemo(() => {
    const available = products.filter((p) => p.inStock && p.image);
    const featured = available.filter((p) => p.isFeatured);
    const rest = available.filter((p) => !p.isFeatured);
    return [...featured, ...rest].slice(0, 8);
  }, [products]);

  // The server's slides show until the full product list arrives in the browser.
  const slides: HeroSlide[] = spotlight.length ? spotlight : initialSlides;
  const slideCount = slides.length;
  const activeSlide = slideCount ? activeIndex % slideCount : 0;
  const current = spotlight[activeSlide];
  // Only the photos on either side of the current one are fetched, so the first isn't held up.
  const isNear = (index: number) =>
    [0, 1, slideCount - 1].includes((index - activeSlide + slideCount) % slideCount);

  useEffect(() => {
    if (slideCount < 2 || isPaused) return;
    const timer = window.setTimeout(() => setActiveIndex((i) => (i + 1) % slideCount), ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, slideCount, isPaused]);

  const quickLinks = QUICK_LINKS.map((link) => {
    const match = link.categoryIcon && categories.find((category) => category.iconName === link.categoryIcon);
    return { ...link, href: match ? `/shop?category=${encodeURIComponent(match.slug)}` : link.href };
  });

  return (
    <section className="overflow-hidden bg-white text-ink-900">
      {/* The product photo is the backdrop of the whole screen; the words sit over its lower edge. */}
      <div className="relative mx-auto flex flex-col h-[calc(100svh-8rem)] min-h-[440px] max-w-7xl lg:h-[calc(100svh-5rem)] lg:min-h-[600px] lg:max-h-[860px]">
        <div className="relative min-h-0 flex-1">
          {/* Every slide stays mounted and cross-fades, so the next picture is already loaded. */}
          {slides.map((product, index) => (
            <div
              key={product.id}
              className={`absolute inset-x-4 inset-y-3 transition-opacity duration-700 sm:inset-x-8 lg:inset-y-6 ${
                index === activeSlide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {isNear(index) && (
                <Image
                  loader={isCloudinary(product.image) ? cloudinaryLoader : undefined}
                  src={product.image}
                  alt=""
                  fill
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-contain brightness-[1.04] mix-blend-multiply"
                />
              )}
            </div>
          ))}
          {/* Shown until the catalogue arrives, or when it has nothing in stock. */}
          {slideCount === 0 && (
            <Image src="/brand/wordmark.png" alt="" width={600} height={86} className="absolute left-1/2 top-1/2 w-2/3 max-w-md -translate-x-1/2 -translate-y-1/2" />
          )}
          {current && (
            <button
              type="button"
              onClick={() => openProductModal(current)}
              aria-label={`View ${current.name}`}
              className="absolute inset-0 cursor-pointer"
            />
          )}
        </div>

        <div className="pointer-events-none relative px-4 pb-4 sm:px-6 lg:px-8 lg:pb-8">
          {slideCount > 1 && (
            <div className="pointer-events-auto mx-auto flex w-fit items-center gap-1 lg:mx-0">
              <div className="flex" role="tablist" aria-label="Hero slides">
                {slides.map((product, index) => (
                  <button
                    key={product.id}
                    type="button"
                    role="tab"
                    aria-selected={index === activeSlide}
                    aria-label={`Show ${product.name}`}
                    onClick={() => setActiveIndex(index)}
                    className="group flex h-8 items-center px-1"
                  >
                    <span
                      className={`h-1.5 rounded-full transition-all ${
                        index === activeSlide ? 'w-6 bg-brand-600' : 'w-1.5 bg-brand-200 group-hover:bg-brand-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setIsPaused((paused) => !paused)}
                aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:text-brand-600"
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            </div>
          )}

          <div className="text-center lg:flex lg:items-end lg:justify-between lg:gap-8 lg:text-left">
            <div>
              <h1 className="font-heading text-balance text-[clamp(1.5rem,7.4vw,2.1rem)] font-extrabold leading-[1.05] tracking-[-0.045em] sm:text-5xl">
                Everything Modern and Original.
                <span className="block">All in One Place.</span>
              </h1>
              <p className="mt-1.5 text-[13px] font-medium text-slate-600 sm:text-base">
                Gadgets, solar, cars, bikes and repairs.
              </p>
            </div>

            <div className="pointer-events-auto mt-3 grid shrink-0 grid-cols-2 gap-2.5 sm:flex sm:justify-center sm:gap-3 lg:mt-0">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-full bg-brand-600 px-3 py-3 text-[13px] font-extrabold text-white transition-colors hover:bg-brand-700 sm:px-7 sm:py-4 sm:text-sm"
              >
                <span className="whitespace-nowrap min-[400px]:hidden">Shop Products</span>
                <span className="hidden whitespace-nowrap min-[400px]:inline">Shop All Products</span>
              </Link>
              <Link
                href="#catalog"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-ink-900/20 bg-white px-3 py-3 text-[13px] font-extrabold transition-colors hover:border-brand-600 hover:text-brand-600 sm:px-7 sm:py-4 sm:text-sm"
              >
                <span className="whitespace-nowrap min-[400px]:hidden">Categories</span>
                <span className="hidden whitespace-nowrap min-[400px]:inline">Explore Categories</span>
                <ArrowDown className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quick category links */}
      <nav className="border-t border-brand-100 bg-white" aria-label="Shop by category">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-2.5 overflow-x-auto px-4 py-3.5 sm:px-6 lg:px-8">
          {quickLinks.map(({ icon: Icon, label, href }) => (
            <Link
              key={label}
              href={href}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand-100 px-3.5 py-2 text-xs font-bold transition-colors hover:border-brand-600 hover:text-brand-600"
            >
              <Icon className="h-3.5 w-3.5 text-brand-600" />
              {label}
            </Link>
          ))}
          <span className="mx-1 h-4 w-px shrink-0 bg-brand-200" />
          <span className="shrink-0 text-xs font-semibold text-slate-500">
            {products.length > 0
              ? `${products.length} products across ${categories.length || 1} categor${categories.length === 1 ? 'y' : 'ies'}`
              : 'Two branches: Lagos & Abia'}
          </span>
        </div>
      </nav>
    </section>
  );
};

export default HeroSection;
