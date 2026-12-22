import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Gamepad2,
  Headphones,
  LayoutGrid,
  Monitor,
  Network,
  RefreshCw,
  ShieldCheck,
  Truck,
  Zap,
} from 'lucide-react';

const HERO_CAROUSEL_SLIDES = [
  {
    id: 'hero-next-gen',
    badge: 'New Arrival',
    headingLine1: 'Next-Gen Tech For',
    headingAccent: 'Every Need',
    description:
      'Laptops, PCs, Components, Printers, Monitors, UPS, Accessories and More – All in One Place.',
    primaryCta: { label: 'Shop Now', to: '/products' },
    secondaryCta: { label: 'Build Your PC', to: '/category/computing', icon: Monitor },
    image: '/images/hero-slide-1.webp',
    imageAlt:
      'Paceven computing showcase featuring laptop, desktop monitor, and APC UPS power backup units',
    imagePosition: 'object-[64%_center] lg:object-center',
  },
  {
    id: 'hero-workstation-gaming',
    badge: 'Workstation & Gaming',
    headingLine1: 'Power Built For',
    headingAccent: 'Peak Performance',
    description:
      'Ultrawide displays, high-airflow custom towers, mechanical keyboards and precision gear built for speed.',
    primaryCta: { label: 'Shop Monitors', to: '/category/monitors' },
    secondaryCta: { label: 'Explore Gaming', to: '/category/gaming', icon: Gamepad2 },
    image: '/images/hero-slide-2.webp',
    imageAlt:
      'Curved ultrawide monitor with tempered-glass desktop PC tower, wireless keyboard and gaming mouse',
    imagePosition: 'object-[68%_center] lg:object-center',
  },
  {
    id: 'hero-office-networking',
    badge: 'Office & Networking',
    headingLine1: 'Seamless Tech For',
    headingAccent: 'Modern Workspaces',
    description:
      'All-in-one wireless printers, Wi-Fi 6 routers, PoE switches and reliable power protection for growing teams.',
    primaryCta: { label: 'Office Solutions', to: '/category/office-solutions' },
    secondaryCta: {
      label: 'Networking Gear',
      to: '/category/networking-equipment',
      icon: Network,
    },
    image: '/images/hero-slide-3.webp',
    imageAlt:
      'All-in-one office printer, multi-antenna Wi-Fi router, network switch, and tablet display setup',
    imagePosition: 'object-[64%_center] lg:object-center',
  },
];

const FEATURE_PILLS = [
  { label: 'Latest Processors', icon: Cpu },
  { label: 'High Performance', icon: Zap },
  { label: 'Trusted Brands', icon: ShieldCheck },
  { label: 'Wide Product Range', icon: LayoutGrid },
];

const HERO_TRUST_ITEMS = [
  {
    title: 'Free Delivery',
    subtitle: 'On orders above Ksh 5,000',
    icon: Truck,
  },
  {
    title: 'Genuine Products',
    subtitle: '100% original & trusted',
    icon: ShieldCheck,
  },
  {
    title: 'Easy Returns',
    subtitle: 'Hassle-free process',
    icon: RefreshCw,
  },
  {
    title: 'Dedicated Support',
    subtitle: 'Here to help, always',
    icon: Headphones,
  },
];

const AUTO_SLIDE_INTERVAL_MS = 6000;

export default function HeroSlider() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const totalSlides = HERO_CAROUSEL_SLIDES.length;

  const goPrev = useCallback(() => {
    setActiveIdx((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goNext = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (paused || totalSlides <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % totalSlides);
    }, AUTO_SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, totalSlides]);

  const currentSlide = HERO_CAROUSEL_SLIDES[activeIdx] || HERO_CAROUSEL_SLIDES[0];
  const SecondaryIcon = currentSlide.secondaryCta.icon || Monitor;

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured technology showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="group relative w-full overflow-hidden bg-[#06121F] text-white lg:-mt-[68px] focus:outline-none"
    >
      {/* Full-bleed Slide Image Layers */}
      <div aria-hidden="true" className="absolute inset-0">
        {HERO_CAROUSEL_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIdx;
          return (
            <img
              key={slide.id}
              src={slide.image}
              alt=""
              loading={idx === 0 || isActive ? 'eager' : 'lazy'}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                slide.imagePosition
              } ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'}`}
            />
          );
        })}

        {/* Directional dark navy contrast scrim so headline & CTAs remain crisp on all screens */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(4, 13, 24, 0.88) 0%, rgba(4, 13, 24, 0.64) 36%, rgba(4, 13, 24, 0.14) 68%, rgba(4, 13, 24, 0.32) 100%)',
          }}
        />
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(4, 13, 24, 0.58) 0%, rgba(4, 13, 24, 0.48) 55%, rgba(4, 13, 24, 0.86) 100%)',
          }}
        />
      </div>

      {/* Desktop Left / Right Slider Arrow Controls */}
      {totalSlides > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="hidden md:flex absolute left-3 xl:left-5 top-[44%] -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-white/25 bg-[#06121F]/65 hover:bg-[#EF7217] hover:border-[#EF7217] text-white items-center justify-center backdrop-blur-xs shadow-lg transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="hidden md:flex absolute right-3 xl:right-5 top-[44%] -translate-y-1/2 z-30 w-10 h-10 rounded-full border border-white/25 bg-[#06121F]/65 hover:bg-[#EF7217] hover:border-[#EF7217] text-white items-center justify-center backdrop-blur-xs shadow-lg transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Main Content Container */}
      <div className="dt-container relative z-20 pt-8 sm:pt-10 lg:pt-[118px] pb-16 sm:pb-[72px] lg:pb-[76px] flex flex-col justify-between min-h-[540px] sm:min-h-[575px] lg:min-h-[660px] xl:min-h-[695px]">
        {/* Hero Upper Grid: Left Text + Center Showcase Space + Right Feature Pills */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 my-auto py-3 sm:py-5 lg:py-4">
          {/* Left Hero Copy & CTAs */}
          <div
            key={currentSlide.id}
            className="lg:col-span-6 xl:col-span-5 flex flex-col items-start animate-fade-slide"
          >
            <span className="inline-flex items-center px-4 py-1 rounded-full text-[13px] font-semibold text-white bg-gradient-to-b from-[#EF7217] to-[#A64803] shadow-sm mb-4">
              {currentSlide.badge}
            </span>

            <h1 className="text-[32px] sm:text-[42px] lg:text-[44px] xl:text-[48px] font-extrabold tracking-tight leading-[1.08] text-white mb-3.5">
              {currentSlide.headingLine1}
              <span className="block text-[#EF7217]">{currentSlide.headingAccent}</span>
            </h1>

            <p className="text-[14.5px] sm:text-[16px] text-white/90 leading-relaxed max-w-[445px] mb-6">
              {currentSlide.description}
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                to={currentSlide.primaryCta.to}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-b from-[#EF7217] to-[#9C4200] hover:from-[#154377] hover:to-[#123761] text-white text-[14px] font-semibold shadow-md transition-all"
              >
                <span>{currentSlide.primaryCta.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to={currentSlide.secondaryCta.to}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/85 bg-[#06121F]/45 hover:bg-white/15 text-white text-[14px] font-semibold backdrop-blur-xs transition-colors"
              >
                <span>{currentSlide.secondaryCta.label}</span>
                <SecondaryIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Center Spacer allowing background hardware photography to breathe */}
          <div className="hidden lg:block lg:col-span-3 xl:col-span-4" aria-hidden="true" />

          {/* Right Floating Feature Pills */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-3 items-end">
            {FEATURE_PILLS.map((pill) => {
              const Icon = pill.icon;
              return (
                <div
                  key={pill.label}
                  className="w-[215px] flex items-center gap-2.5 rounded-full border border-white/35 bg-[#040E1A]/75 px-2.5 py-1.5 backdrop-blur-xs shadow-sm"
                >
                  <span className="w-7 h-7 rounded-full border border-white/45 bg-white/10 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5 text-white" />
                  </span>
                  <span className="text-[12.5px] font-medium text-white/95 truncate">
                    {pill.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Slide Indicator Dots (plus Mobile Arrow Controls) */}
        {totalSlides > 1 && (
          <div className="flex items-center justify-center gap-2.5 pt-2 pb-4">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="md:hidden w-7 h-7 rounded-full border border-white/25 bg-[#06121F]/70 hover:bg-[#EF7217] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Choose a hero slide">
              {HERO_CAROUSEL_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Slide ${idx + 1}: ${slide.headingLine1} ${slide.headingAccent}`}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-7 bg-[#EF7217] shadow-[0_0_10px_rgba(239,114,23,0.75)]'
                        : 'w-2 bg-white/45 hover:bg-white/80'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="md:hidden w-7 h-7 rounded-full border border-white/25 bg-[#06121F]/70 hover:bg-[#EF7217] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Bottom 4-Column Trust Strip */}
        <div className="pt-4 border-t border-white/15 lg:border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3.5 lg:gap-0 lg:divide-x lg:divide-white/25">
          {HERO_TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center justify-start lg:justify-center gap-3 px-1 lg:px-4"
              >
                <Icon className="w-6 h-6 text-white/95 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-white leading-tight truncate">
                    {item.title}
                  </p>
                  <p className="text-[12px] text-white/75 leading-snug truncate">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Screen-reader active slide announcement */}
      <span className="sr-only" aria-live="polite">
        {currentSlide.imageAlt}
      </span>
    </section>
  );
}
