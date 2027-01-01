'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { useCategories } from '@/hooks/useCategories';
import { formatCurrency } from '@/utils/whatsapp';
import {
  ArrowDown,
  ArrowRight,
  Bike,
  CarFront,
  House,
  LockKeyhole,
  Pause,
  Play,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sun,
  Truck,
  Wrench,
} from 'lucide-react';

/** How long each product stays in the hero before cross-fading to the next. */
const ROTATE_MS = 4500;
// Each link jumps to the matching category when one exists, otherwise to a sensible fallback.
const QUICK_LINKS = [
  { icon: Smartphone, label: 'Phones', categoryIcon: 'Smartphone', href: '/shop' },
  { icon: Sun, label: 'Solar', categoryIcon: 'Sun', href: '/solar' },
  { icon: House, label: 'Home', categoryIcon: 'Refrigerator', href: '/shop' },
  { icon: CarFront, label: 'Cars', categoryIcon: 'CarFront', href: '/shop' },
  { icon: Bike, label: 'Bikes', categoryIcon: 'Bike', href: '/shop' },
  { icon: Wrench, label: 'Repairs', categoryIcon: null, href: '/repairs' },
];

export const HeroSection: React.FC = () => {
  const { storeConfig, products, openProductModal } = useStore();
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

  const slideCount = spotlight.length;
  const activeSlide = slideCount ? activeIndex % slideCount : 0;
  const current = spotlight[activeSlide];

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
    <section className="overflow-hidden bg-linear-to-b from-white to-brand-50 text-ink-900">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 pb-10 pt-4 sm:px-6 sm:pb-14 lg:min-h-[600px] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 lg:px-8 lg:py-12">
        {/* Product stage: the outer arc of the logo's G, holding the products on show. */}
        <div className="lg:order-2">
          <div className="relative mx-auto aspect-[1505/1585] w-full max-w-[min(250px,34svh)] max-sm:[@media(max-height:700px)]:max-w-[26svh] sm:max-w-[420px] lg:max-w-[520px]">
            {/* Every slide stays mounted and cross-fades, so the next picture is already loaded. */}
            <div className="absolute left-[15.7%] top-[9.5%] aspect-square w-[70.4%] overflow-hidden rounded-full bg-white shadow-[0_30px_80px_-30px_rgba(11,31,69,0.35)]">
              {spotlight.map((product, index) => (
                <div
                  key={product.id}
                  className={`absolute inset-0 bg-white transition-opacity duration-700 ${
                    index === activeSlide ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <Image
                    src={product.image}
                    alt=""
                    fill
                    preload={index === 0}
                    sizes="(max-width: 640px) 180px, (max-width: 1024px) 300px, 370px"
                    className="object-contain p-[11%] brightness-[1.04] mix-blend-multiply"
                  />
                </div>
              ))}
              {/* Shown until the catalogue arrives, or when it has nothing in stock. */}
              {slideCount === 0 && (
                <Image src="/brand/wordmark.png" alt="" width={600} height={86} className="absolute left-1/2 top-1/2 w-[62%] -translate-x-1/2 -translate-y-1/2" />
              )}
            </div>
            <Image key={activeSlide} src="/brand/ring.svg" alt="" fill className="hero-ring pointer-events-none" />
          </div>

          <div className={`mx-auto flex max-w-md items-center justify-center ${spotlight.length ? 'mt-2 min-h-14' : ''}`}>
            {current && (
              <button
                type="button"
                onClick={() => openProductModal(current)}
                className="group flex max-w-full items-center gap-4 rounded-full border border-brand-100 bg-white py-2 pl-5 pr-4 text-left transition-colors hover:border-brand-400"
                aria-label={`View ${current.name}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{current.name}</span>
                  <span className="block text-xs text-slate-600">
                    {current.isPreorder ? 'Pre-order now' : current.isFeatured ? 'Featured' : 'Just in'}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-extrabold text-brand-600">
                  {formatCurrency(current.price, storeConfig.currencySymbol)}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-brand-600 transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>

          {slideCount > 1 && (
            <div className="flex items-center justify-center gap-2">
              <div className="flex" role="tablist" aria-label="Hero slides">
                {spotlight.map((product, index) => (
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
        </div>

        <div className="text-center lg:order-1 lg:text-left">
          <h1 className="font-heading text-[clamp(1.6rem,8vw,2.05rem)] min-[400px]:text-[2.4rem] font-extrabold leading-[1.04] tracking-[-0.045em] sm:text-6xl lg:text-[3.25rem] xl:text-[3.75rem]">
            Everything Modern.
            <span className="block">All in One Place.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl max-sm:[@media(max-height:700px)]:mt-2 max-sm:[@media(max-height:700px)]:text-[13px] max-sm:[@media(max-height:700px)]:leading-5 max-sm:[@media(max-height:600px)]:hidden text-[15px] leading-7 text-slate-600 sm:text-lg sm:leading-8 lg:mx-0">
            Phones, electronics, appliances, solar systems, cars and bikes, plus expert repairs and
            installation, from one trusted store in Lagos and Abia.
          </p>

          <div className="mt-7 max-sm:[@media(max-height:700px)]:mt-4 grid grid-cols-2 gap-2.5 sm:flex sm:justify-center sm:gap-3 lg:justify-start">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-3 py-3.5 text-[13px] font-extrabold text-white transition-colors hover:bg-brand-700 sm:px-7 sm:py-4 sm:text-sm"
            >
              <ShoppingBag className="hidden h-4 w-4 sm:block" />
              <span className="whitespace-nowrap min-[400px]:hidden">Shop Products</span>
              <span className="hidden whitespace-nowrap min-[400px]:inline">Shop All Products</span>
            </Link>
            <Link
              href="#catalog"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-ink-900/20 bg-white px-3 py-3.5 text-[13px] font-extrabold transition-colors hover:border-brand-600 hover:text-brand-600 sm:px-7 sm:py-4 sm:text-sm"
            >
              <span className="whitespace-nowrap min-[400px]:hidden">Categories</span>
              <span className="hidden whitespace-nowrap min-[400px]:inline">Explore Categories</span>
              <ArrowDown className="h-4 w-4" />
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs sm:mt-8 font-semibold text-slate-700 sm:gap-x-6 lg:justify-start">
            {[
              { icon: ShieldCheck, text: storeConfig.motto || 'Original & certified' },
              { icon: Truck, text: 'Lagos & Abia dispatch' },
              { icon: LockKeyhole, text: 'Secure Flutterwave checkout' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-brand-600" />
                {text}
              </li>
            ))}
          </ul>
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
