import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  Gift,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { apiClient, extractApiError, unwrapData } from '../../api/client';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';

const FALLBACK_INFO_CONTENT = {
  delivery: {
    title: 'Delivery & Payment Information',
    subtitle: 'Transparent dispatch timelines and verified payment options.',
    sections: [
      {
        heading: 'Same-Day & Next-Day Courier',
        body: 'Orders placed before 2:00 p.m EAT qualify for same-day dispatch within Nairobi Metro (KSh 500 standard / KSh 1,200 express). Upcountry deliveries reach Mombasa, Kisumu, Nakuru, and Eldoret within 24–48 hours.',
      },
      {
        heading: 'Store Pickup',
        body: 'Collect your order free of charge at our Nairobi pickup desk after receiving your ready-for-pickup confirmation.',
      },
      {
        heading: 'Payment Options',
        body: 'Pay seamlessly via M-Pesa Express STK push, Visa/Mastercard, or Pay on Delivery across eligible orders.',
      },
    ],
  },
  returns: {
    title: 'Returns & Manufacturer Warranty',
    subtitle: 'Shop confidently with verified electronics coverage.',
    sections: [
      {
        heading: '7-Day Hassle-Free Return Window',
        body: 'Items in unopened, factory-sealed packaging with original accessories and receipt may be returned or exchanged within 7 days of delivery.',
      },
      {
        heading: 'Official Distributor Warranty',
        body: 'All laptops, monitors, printers, cameras, and appliances carry 12-to-24 month manufacturer warranties serviced through authorized service centers.',
      },
    ],
  },
  stores: {
    title: 'Store Locator',
    subtitle: 'Visit our Nairobi showroom and pickup counter.',
    sections: [
      {
        heading: 'Nairobi Flagship Pickup Desk',
        body: 'Open Monday–Friday 8:00 a.m – 5:30 p.m and Saturday 9:00 a.m – 2:30 p.m.',
      },
      {
        heading: 'Corporate & Enterprise Desk',
        body: 'Dedicated B2B consultation for workstation rollouts, PoE networking hardware, and structured office equipment quotes.',
      },
    ],
  },
  about: {
    title: 'About Paceven Storefront',
    subtitle: 'Modern electronics shopping for workstations, networking, gaming, and imaging.',
    sections: [
      {
        heading: 'Our Electronics Catalog',
        body: 'We curate computing hardware, mirrorless photography gear, gaming consoles, enterprise networking switches, office printers, and smart home appliances.',
      },
      {
        heading: 'Genuine Hardware & Local Support',
        body: 'Every device is sourced through authorized regional distributors with dedicated Nairobi pre-sales advice and warranty coordination.',
      },
    ],
  },
  'gift-certificates': {
    title: 'Gift Certificates',
    subtitle: 'Share tech flexibility with colleagues, family, and friends.',
    sections: [
      {
        heading: 'Use Code SAVE500 or TECH2026 in Cart',
        body: 'Try applying promotional codes PACE10 (10% off), SAVE500 (KSh 500 off), or TECH2026 (5% off) inside the Shopping Cart page.',
      },
    ],
  },
};

export default function InfoPage({ pageType }) {
  const { slug } = useParams();
  const key = pageType || slug || 'about';
  const {
    categories: mainCategories,
    brands,
    contactInfo,
    contactLoading,
    contactError,
  } = useStoreData();
  const { showToast } = useToast();

  const [storeInfo, setStoreInfo] = useState(null);
  const [storeInfoLoading, setStoreInfoLoading] = useState(true);
  const [submittingContact, setSubmittingContact] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get('/store/info/')
      .then((res) => {
        if (!cancelled) setStoreInfo(unwrapData(res));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setStoreInfoLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmittingContact(true);
    try {
      await apiClient.post('/contact/', {
        name: contactForm.name.trim(),
        email: contactForm.email.trim(),
        subject: contactForm.subject.trim(),
        message: contactForm.message.trim(),
      });
      showToast({
        title: 'Message received',
        message: `Thank you ${contactForm.name.trim()}. Our team has logged your inquiry.`,
      });
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      const { message } = extractApiError(err, 'Could not submit inquiry.');
      showToast({ title: 'Contact error', message, type: 'error' });
    } finally {
      setSubmittingContact(false);
    }
  };

  if (key === 'brands') {
    return (
      <main className="dt-container py-6">
        <nav className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-4">
          <Link to="/" className="hover:text-[#1B4289]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-800 font-medium">Our Brands</span>
        </nav>
        <h1 className="text-[28px] sm:text-[34px] font-extrabold text-gray-900 mb-2">
          Authorized Partner Brands
        </h1>
        <p className="text-[14px] text-gray-500 mb-6">
          Browse genuine products from world-leading electronics manufacturers.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {brands.map((brand) => (
            <Link
              key={brand.id || brand.slug || brand.name}
              to={`/search?q=${encodeURIComponent(brand.name)}`}
              className="rounded-xl border border-gray-200 bg-white p-6 text-center hover:border-[#1B4289] hover:shadow-md transition-all"
            >
              <span className="text-[18px] font-extrabold tracking-wide text-gray-900">
                {brand.name}
              </span>
              <span className="block text-[12px] text-[#1B4289] mt-1 font-medium">
                View products →
              </span>
            </Link>
          ))}
        </div>
      </main>
    );
  }

  if (key === 'sitemap') {
    return (
      <main className="dt-container py-6">
        <nav className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-4">
          <Link to="/" className="hover:text-[#1B4289]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-800 font-medium">Sitemap</span>
        </nav>
        <h1 className="text-[28px] sm:text-[34px] font-extrabold text-gray-900 mb-6">
          Storefront Sitemap
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {mainCategories.map((cat) => (
            <div key={cat.id} className="rounded-xl border border-gray-200 bg-white p-5">
              <Link
                to={`/category/${cat.slug}`}
                className="text-[15px] font-bold text-[#1B4289] hover:text-[#AC2629] block mb-2.5"
              >
                {cat.name}
              </Link>
              <ul className="space-y-1.5 text-[13px] text-gray-600">
                {(cat.subcategories || []).map((sub) => (
                  <li key={sub.slug}>
                    <Link to={`/category/${sub.slug}`} className="hover:text-[#1B4289]">
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </main>
    );
  }

  if (key === 'contact') {
    const resolvedAddress = contactInfo?.address || storeInfo?.address || '';
    const resolvedPhone =
      contactInfo?.phoneNumber ||
      (Array.isArray(storeInfo?.phones) ? storeInfo.phones.filter(Boolean).join(' / ') : '');
    const resolvedEmail = contactInfo?.emailAddress || storeInfo?.email || '';
    const isFetchingContact = contactLoading && storeInfoLoading;

    return (
      <main className="dt-container py-6">
        <nav className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-4">
          <Link to="/" className="hover:text-[#1B4289]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-800 font-medium">Contact Us</span>
        </nav>

        <h1 className="text-[28px] sm:text-[34px] font-extrabold text-gray-900 mb-2">
          Contact Us
        </h1>
        <p className="text-[14px] text-gray-500 mb-8">
          Reach our sales and technical support team for quotes, compatibility checks, or order help.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
          <form
            onSubmit={handleContactSubmit}
            className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4"
          >
            <h2 className="text-[18px] font-bold text-gray-900">Send a Message</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, name: e.target.value })
                  }
                  placeholder="Full name"
                  className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, email: e.target.value })
                  }
                  placeholder="name@example.com"
                  className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                Subject *
              </label>
              <input
                type="text"
                required
                value={contactForm.subject}
                onChange={(e) =>
                  setContactForm({ ...contactForm, subject: e.target.value })
                }
                placeholder="How can we help?"
                className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={contactForm.message}
                onChange={(e) =>
                  setContactForm({ ...contactForm, message: e.target.value })
                }
                placeholder="Write your message here..."
                className="w-full p-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
              />
            </div>
            <button
              type="submit"
              disabled={submittingContact}
              className="px-7 py-2.5 rounded-full bg-[#AC2629] hover:bg-[#8f1d20] disabled:opacity-60 text-white font-semibold text-[13.5px] cursor-pointer"
            >
              {submittingContact ? 'Sending...' : 'Send Message'}
            </button>
          </form>

          <aside className="rounded-2xl border border-gray-200 bg-gray-50 p-6 space-y-5 h-fit">
            <h2 className="text-[17px] font-bold text-gray-900">Store Information</h2>
            <div className="space-y-4 text-[13.5px] text-gray-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#AC2629] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-900">Address</p>
                  <p>
                    {resolvedAddress ||
                      (isFetchingContact
                        ? 'Loading...'
                        : contactError
                        ? 'Unable to load address'
                        : 'Not available')}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#AC2629] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-900">Phone</p>
                  <p>
                    {resolvedPhone ||
                      (isFetchingContact
                        ? 'Loading...'
                        : contactError
                        ? 'Unable to load phone number'
                        : 'Not available')}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#AC2629] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-900">Business Hours</p>
                  <p>{storeInfo?.hours?.weekdays || 'Mon–Fri: 8:00 a.m – 5:30 p.m'}</p>
                  <p>{storeInfo?.hours?.saturday || 'Sat: 9:00 a.m – 2:30 p.m'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#AC2629] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-900">Email</p>
                  {resolvedEmail ? (
                    <a
                      href={`mailto:${resolvedEmail}`}
                      className="hover:text-[#AC2629] transition-colors"
                    >
                      {resolvedEmail}
                    </a>
                  ) : (
                    <p>
                      {isFetchingContact
                        ? 'Loading...'
                        : contactError
                        ? 'Unable to load email address'
                        : 'Not available'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    );
  }

  const page =
    storeInfo?.policies?.[key] ||
    FALLBACK_INFO_CONTENT[key] ||
    storeInfo?.policies?.about ||
    FALLBACK_INFO_CONTENT.about;

  return (
    <main className="dt-container py-6">
      <nav className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-4">
        <Link to="/" className="hover:text-[#1B4289]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium">{page.title}</span>
      </nav>

      <div className="max-w-3xl">
        <h1 className="text-[28px] sm:text-[34px] font-extrabold text-gray-900 mb-2">
          {page.title}
        </h1>
        <p className="text-[14.5px] text-gray-500 mb-8">{page.subtitle}</p>

        <div className="space-y-6">
          {page.sections.map((sec) => (
            <section
              key={sec.heading}
              className="rounded-2xl border border-gray-200 bg-white p-6"
            >
              <h2 className="text-[17px] font-bold text-gray-900 mb-2 flex items-center gap-2">
                {key === 'delivery' ? (
                  <Truck className="w-4 h-4 text-[#1B4289]" />
                ) : key === 'returns' ? (
                  <ShieldCheck className="w-4 h-4 text-[#AC2629]" />
                ) : (
                  <Gift className="w-4 h-4 text-[#1B4289]" />
                )}
                {sec.heading}
              </h2>
              <p className="text-[14px] text-gray-600 leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
