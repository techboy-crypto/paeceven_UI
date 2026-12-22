import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 'cust-1',
    name: 'David Mwangi',
    role: 'IT Manager, Westlands',
    rating: 5,
    quote:
      '"Great prices and genuine products. Delivery was fast and the packaging was perfect!"',
  },
  {
    id: 'cust-2',
    name: 'Linda Njeri',
    role: 'Operations Lead, Nairobi',
    rating: 5,
    quote:
      '"Excellent customer service and a seamless shopping experience. Highly recommended!"',
  },
  {
    id: 'cust-3',
    name: 'Brian Otieno',
    role: 'Systems Architect, Mombasa',
    rating: 5,
    quote:
      '"Paceven is my go-to store for all tech needs. Reliable, affordable and always professional."',
  },
  {
    id: 'cust-4',
    name: 'Grace Wanjiku',
    role: 'Creative Director, Kilimani',
    rating: 5,
    quote:
      '"Ordered our studio Dell UltraSharp monitors and got same-day Nairobi delivery with full warranty."',
  },
  {
    id: 'cust-5',
    name: 'Kevin Kiprop',
    role: 'Network Engineer, Eldoret',
    rating: 5,
    quote:
      '"Genuine UniFi switches and EcoTank printers straight from authorized stock. Smooth M-Pesa checkout."',
  },
  {
    id: 'cust-6',
    name: 'Amina Hassan',
    role: 'Procurement Lead, Upper Hill',
    rating: 5,
    quote:
      '"Quick turnaround on workstation laptops for our team. Honest advice and responsive support."',
  },
];

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function TestimonialsSection() {
  const [page, setPage] = useState(0);
  const pageSize = 3;
  const pageCount = Math.ceil(TESTIMONIALS.length / pageSize);
  const visible = TESTIMONIALS.slice(page * pageSize, page * pageSize + pageSize);

  const goPrev = () => setPage((prev) => (prev - 1 + pageCount) % pageCount);
  const goNext = () => setPage((prev) => (prev + 1) % pageCount);

  return (
    <section aria-label="What Our Customers Say" className="dt-container pt-6 pb-4">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="text-[22px] sm:text-[24px] font-extrabold text-[#101318] tracking-tight">
          What Our Customers Say
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous customer testimonials"
            className="w-8 h-8 rounded-full border border-[#EEEEEE] bg-white text-[#FF4800] hover:bg-[#FF4800] hover:text-white hover:border-[#FF4800] shadow-[0_2px_5px_rgba(0,0,0,0.07)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next customer testimonials"
            className="w-8 h-8 rounded-full border border-[#EEEEEE] bg-white text-[#FF4800] hover:bg-[#FF4800] hover:text-white hover:border-[#FF4800] shadow-[0_2px_5px_rgba(0,0,0,0.07)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {visible.map((item) => (
          <article
            key={item.id}
            className="relative rounded-[18px] border border-[#EEEEEE] bg-gradient-to-b from-white to-[#F8F8F9] p-4 shadow-[0_3px_7px_rgba(0,0,0,0.05)] flex items-start gap-3.5 min-h-[118px]"
          >
            {/* Avatar Badge */}
            <div className="w-14 h-14 rounded-full bg-[#E6E9EE] text-[#154377] font-bold text-[15px] flex items-center justify-center shrink-0">
              {getInitials(item.name)}
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1 pr-6">
              <h3 className="text-[15.5px] font-bold text-[#101318] leading-tight">
                {item.name}
              </h3>

              <div className="flex items-center gap-0.5 my-1">
                {Array.from({ length: item.rating }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-4 h-4 fill-[#FF9500] text-[#FF9500]"
                  />
                ))}
              </div>

              <p className="text-[13.5px] font-medium text-[#101318] leading-[1.4]">
                {item.quote}
              </p>
            </div>

            {/* Top-right Orange Quote Mark */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#FF4800] fill-current absolute top-4 right-4 shrink-0"
            >
              <path d="M10 7H6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v2a1 1 0 0 1-1 1H6a1 1 0 1 0 0 2h1a3 3 0 0 0 3-3V9a2 2 0 0 0-2-2Zm10 0h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v2a1 1 0 0 1-1 1h-1a1 1 0 1 0 0 2h1a3 3 0 0 0 3-3V9a2 2 0 0 0-2-2Z" />
            </svg>
          </article>
        ))}
      </div>
    </section>
  );
}
