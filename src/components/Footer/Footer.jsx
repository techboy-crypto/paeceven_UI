import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Facebook, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';

const FOOTER_COLUMNS = [
  {
    id: 'my-account',
    title: 'My account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
      { label: 'My Orders', to: '/account/orders' },
      { label: 'Account Details', to: '/account/details' },
    ],
  },
  {
    id: 'store-info',
    title: 'Store Information',
    links: [
      { label: 'About us', to: '/info/about' },
      { label: 'Contact us', to: '/contact' },
      { label: 'Gift certificates', to: '/info/gift-certificates' },
      { label: 'Our brands', to: '/info/brands' },
      { label: 'Blog', to: '/blog' },
      { label: 'Sitemap', to: '/info/sitemap' },
    ],
  },
  {
    id: 'customer-service',
    title: 'Customer Service',
    links: [
      { label: 'About your order', to: '/info/delivery' },
      { label: 'Returns & Warranty', to: '/info/returns' },
      { label: 'Wishlist', to: '/wishlist' },
      { label: 'Comparison list', to: '/compare' },
    ],
  },
];

export default function Footer() {
  const [openMobileId, setOpenMobileId] = useState('my-account');
  const { contactInfo, contactLoading, contactError } = useStoreData();

  const toggleSection = (id) => {
    setOpenMobileId((prev) => (prev === id ? null : id));
  };

  const addressText = contactLoading
    ? 'Loading...'
    : contactInfo?.address || (contactError ? 'Address unavailable' : 'Not available');
  const phoneText = contactLoading
    ? 'Loading...'
    : contactInfo?.phoneNumber || (contactError ? 'Phone unavailable' : 'Not available');
  const emailValue = contactInfo?.emailAddress || '';
  const emailFallback = contactLoading
    ? 'Loading...'
    : contactError
    ? 'Email unavailable'
    : 'Not available';

  return (
    <footer className="bg-[#202224] text-white border-t border-[#55585C] mt-14">
      <div className="dt-container py-10">
        {/* Desktop 4-Column Grid matching Paceven Footer */}
        <div className="hidden md:grid md:grid-cols-4 gap-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.id}>
              <h3 className="text-[14px] font-bold text-white mb-3.5">{col.title}</h3>
              <ul className="space-y-2.5 text-[13px] text-white/90">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="hover:text-[#FF4800] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="text-[14px] font-bold text-white mb-3.5">Contact us</h3>
            <ul className="space-y-2 text-[13px] text-white/90 leading-relaxed">
              <li>{addressText}</li>
              <li className="font-medium text-white">{phoneText}</li>
              <li>Mon–Fri 8:00a.m – 5:30p.m</li>
              <li>Sat 9:00a.m – 2:30p.m</li>
              <li>
                {emailValue ? (
                  <a
                    href={`mailto:${emailValue}`}
                    className="hover:text-[#FF4800] transition-colors"
                  >
                    {emailValue}
                  </a>
                ) : (
                  <span>{emailFallback}</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        {/* Mobile Expandable Accordions matching step_63_shot_4 */}
        <div className="md:hidden divide-y divide-[#55585C] border-b border-[#55585C]">
          {FOOTER_COLUMNS.map((col) => {
            const isOpen = openMobileId === col.id;
            return (
              <div key={col.id} className="py-3">
                <button
                  type="button"
                  onClick={() => toggleSection(col.id)}
                  className="w-full flex items-center justify-between text-left text-[14px] font-bold text-white py-1 cursor-pointer"
                >
                  <span>{col.title}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-white/75 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <ul className="pt-2 pb-1 space-y-2 text-[13px] text-white/90">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link to={link.to} className="block py-0.5 hover:text-[#FF4800]">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}

          <div className="py-3">
            <button
              type="button"
              onClick={() => toggleSection('contact-us')}
              className="w-full flex items-center justify-between text-left text-[14px] font-bold text-white py-1 cursor-pointer"
            >
              <span>Contact us</span>
              <ChevronDown
                className={`w-4 h-4 text-white/75 transition-transform ${
                  openMobileId === 'contact-us' ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openMobileId === 'contact-us' && (
              <ul className="pt-2 pb-1 space-y-1.5 text-[13px] text-white/90">
                <li>{addressText}</li>
                <li>{phoneText}</li>
                <li>Mon–Fri 8:00a.m – 5:30p.m • Sat 9:00a.m – 2:30p.m</li>
                <li>
                  {emailValue ? (
                    <a
                      href={`mailto:${emailValue}`}
                      className="hover:text-[#FF4800] transition-colors"
                    >
                      {emailValue}
                    </a>
                  ) : (
                    <span>{emailFallback}</span>
                  )}
                </li>
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Social Row */}
      <div className="border-t border-[#55585C] bg-[#202224]">
        <div className="dt-container py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12.5px] text-white/75">
          <p>&copy; {new Date().getFullYear()} Paceven Electronics Storefront. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <Link
              to="/contact"
              aria-label="Facebook"
              className="w-8 h-8 rounded-full border border-[#55585C] bg-[#303337] text-white hover:text-[#FF4800] hover:border-[#FF4800] flex items-center justify-center transition-colors"
            >
              <Facebook className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/contact"
              aria-label="Instagram"
              className="w-8 h-8 rounded-full border border-[#55585C] bg-[#303337] text-white hover:text-[#FF4800] hover:border-[#FF4800] flex items-center justify-center transition-colors"
            >
              <Instagram className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/contact"
              aria-label="Twitter"
              className="w-8 h-8 rounded-full border border-[#55585C] bg-[#303337] text-white hover:text-[#FF4800] hover:border-[#FF4800] flex items-center justify-center transition-colors"
            >
              <Twitter className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/contact"
              aria-label="YouTube"
              className="w-8 h-8 rounded-full border border-[#55585C] bg-[#303337] text-white hover:text-[#FF4800] hover:border-[#FF4800] flex items-center justify-center transition-colors"
            >
              <Youtube className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/contact"
              aria-label="LinkedIn"
              className="w-8 h-8 rounded-full border border-[#55585C] bg-[#303337] text-white hover:text-[#FF4800] hover:border-[#FF4800] flex items-center justify-center transition-colors"
            >
              <Linkedin className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
