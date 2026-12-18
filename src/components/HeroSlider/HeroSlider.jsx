import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { formatShortPrice } from '../../utils/formatters';

export default function HeroSlider() {
  const { heroSlides } = useStoreData();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || heroSlides.length === 0) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, heroSlides.length]);

  const goPrev = () => {
    if (heroSlides.length === 0) return;
    setActiveIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const goNext = () => {
    if (heroSlides.length === 0) return;
    setActiveIdx((prev) => (prev + 1) % heroSlides.length);
  };

  const slide = heroSlides[activeIdx] || heroSlides[0];
  if (!slide) return null;

  return (
    <section
      aria-label="Featured promotions"
      className="dt-container pt-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative rounded-xl overflow-hidden bg-gradient-to-r from-[#0b1528] via-[#1a273c] to-[#435268] text-white min-h-[290px] sm:min-h-[380px] lg:h-[460px] shadow-sm">
        <div
          className={`h-full grid grid-cols-1 md:grid-cols-2 items-center ${
            slide.layout === 'split-bleed' ? '' : 'px-6 sm:px-14 lg:px-16 py-7 pb-12 sm:py-10 gap-6'
          }`}
        >
          {/* Left Content */}
          <div
            className={`z-10 flex flex-col justify-center ${
              slide.layout === 'split-bleed' ? 'px-6 sm:px-14 lg:px-16 py-7 sm:py-10' : ''
            }`}
          >
            {slide.eyebrow && (
              <span className="text-[12px] sm:text-[13px] font-medium text-white/80 mb-2 tracking-wide">
                {slide.eyebrow}
              </span>
            )}

            <h1 className="text-[26px] sm:text-[36px] lg:text-[42px] font-extrabold tracking-tight leading-[1.08] whitespace-pre-line mb-3 sm:mb-4">
              {slide.title}
            </h1>

            {slide.specs && (
              <ul className="space-y-1 text-[13px] sm:text-[14.5px] text-white/90 font-medium mb-4">
                {slide.specs.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}

            {slide.description && (
              <p className="text-[13.5px] sm:text-[15.5px] text-white/85 leading-relaxed max-w-md mb-5">
                {slide.description}
              </p>
            )}

            {/* Pricing & Discount Badge */}
            <div className="mb-5">
              {slide.previousPrice && (
                <div className="flex items-center gap-2.5 mb-0.5">
                  <span className="text-[14px] sm:text-[15px] text-white/60 line-through font-medium">
                    {formatShortPrice(slide.previousPrice)}
                  </span>
                  {slide.discountText && (
                    <span className="text-[11px] font-semibold bg-[#AC2629] text-white px-2 py-0.5 rounded-full">
                      {slide.discountText}
                    </span>
                  )}
                </div>
              )}
              <div className="text-[22px] sm:text-[26px] font-extrabold text-[#e13c3f]">
                {formatShortPrice(slide.price)}
              </div>
            </div>

            <div>
              <Link
                to={slide.ctaLink}
                className="inline-flex items-center justify-center px-7 py-2.5 rounded-full border border-white/85 text-white hover:bg-white hover:text-[#0b1528] text-[13.5px] font-semibold transition-colors"
              >
                {slide.ctaLabel}
              </Link>
            </div>
          </div>

          {/* Right Product Image */}
          <div
            className={`flex items-center justify-center ${
              slide.layout === 'split-bleed'
                ? 'h-56 sm:h-72 md:h-full w-full overflow-hidden'
                : 'h-48 sm:h-64 lg:h-[360px]'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.imageAlt}
              className={
                slide.layout === 'split-bleed'
                  ? 'w-full h-full object-cover object-center'
                  : 'max-h-full max-w-full object-contain rounded-xl drop-shadow-2xl'
              }
            />
          </div>
        </div>

        {/* Left / Right Circular Controls */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute left-3.5 md:left-4 bottom-3 md:bottom-auto md:top-1/2 md:-translate-y-1/2 w-8 h-8 md:w-9 md:h-9 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-xs flex items-center justify-center transition-colors z-20 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="absolute right-3.5 md:right-4 bottom-3 md:bottom-auto md:top-1/2 md:-translate-y-1/2 w-8 h-8 md:w-9 md:h-9 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-xs flex items-center justify-center transition-colors z-20 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Pagination Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {heroSlides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIdx
                  ? 'w-6 bg-[#AC2629]'
                  : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
