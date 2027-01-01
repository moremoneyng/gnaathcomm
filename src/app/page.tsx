import React from 'react';
import { HeroSection } from '@/components/HeroSection';
import { CategoryBar } from '@/components/CategoryBar';
import { ProductGrid } from '@/components/ProductGrid';
import { HomeServicesSpotlight } from '@/components/HomeServicesSpotlight';
import { LocationsSection } from '@/components/LocationsSection';
import { BrandMarquee } from '@/components/BrandMarquee';
import { Footer } from '@/components/Footer';
import { ProductModal } from '@/components/ProductModal';
import { CartDrawer } from '@/components/CartDrawer';
import { getHeroSlides } from '@/lib/heroSlides';

// Served ready-made and rebuilt at most once a minute, so visitors never wait on the database.
export const revalidate = 60;

export default async function Home() {
  const heroSlides = await getHeroSlides();

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 selection:bg-brand-500 selection:text-white">
      <main className="grow">
        <HeroSection initialSlides={heroSlides} />

        <BrandMarquee />

        <section id="catalog" className="mx-auto max-w-7xl scroll-mt-24 space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <CategoryBar />
          <ProductGrid limit={12} />
        </section>

        <HomeServicesSpotlight />

        <LocationsSection />
      </main>

      <Footer />

      <ProductModal />
      <CartDrawer />
    </div>
  );
}
