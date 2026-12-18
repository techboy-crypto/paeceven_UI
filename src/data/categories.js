// Full 8-category Dukatech taxonomy & homepage shortcut cards

export const MAIN_CATEGORIES = [
  {
    id: 'cameras-photography',
    name: 'Cameras & Photography',
    slug: 'cameras-photography',
    description: 'Mirrorless cameras, DSLRs, lenses, drones, lighting, and professional surveillance systems.',
    subcategories: [
      { name: 'Bags & Cases', slug: 'camera-bags-cases', items: [] },
      { name: 'Camcorders', slug: 'camcorders', items: [] },
      { name: 'Camera Accessories', slug: 'camera-accessories', items: [] },
      { name: 'Digital SLRs', slug: 'digital-slrs', items: [] },
      { name: 'Drones', slug: 'drones', items: [] },
      { name: 'Flashes', slug: 'flashes', items: [] },
      { name: 'Lenses', slug: 'lenses', items: [] },
      { name: 'Lighting & Studio', slug: 'lighting-studio', items: [] },
      { name: 'Microphones', slug: 'microphones', items: [] },
      { name: 'Mirrorless Cameras', slug: 'mirrorless-cameras', items: [] },
      { name: 'Point & Shoot Cameras', slug: 'point-shoot-cameras', items: [] },
      { name: 'Sports & Action Cameras', slug: 'action-cameras', items: [] },
      {
        name: 'Surveillance (CCTV)',
        slug: 'surveillance-cctv',
        items: [
          { name: 'Security Accessories', slug: 'security-accessories' },
          { name: 'Dahua & TP-Link CCTV', slug: 'cctv-cameras' },
        ],
      },
    ],
  },
  {
    id: 'computing',
    name: 'Computing',
    slug: 'computing',
    description: 'Business laptops, workstations, desktops, crisp IPS monitors, storage drives, and UPS systems.',
    subcategories: [
      {
        name: 'Computer Accessories',
        slug: 'computer-accessories',
        items: [
          { name: 'Bags & Cases', slug: 'laptop-bags' },
          { name: 'Chargers & Adapters', slug: 'chargers-adapters' },
          { name: 'Headsets & Headphones', slug: 'headsets' },
          { name: 'Logitech Peripherals', slug: 'logitech' },
        ],
      },
      { name: 'Computer Components', slug: 'computer-components', items: [] },
      {
        name: 'Desktops',
        slug: 'desktops',
        items: [
          { name: 'Dell Desktops', slug: 'dell-desktops' },
          { name: 'HP Desktops', slug: 'hp-desktops' },
          { name: 'Lenovo Desktops', slug: 'lenovo-desktops' },
        ],
      },
      {
        name: 'Drives & Storage',
        slug: 'drives-storage',
        items: [
          { name: 'NVMe SSDs', slug: 'nvme-ssds' },
          { name: 'External Hard Drives', slug: 'external-drives' },
        ],
      },
      { name: 'GPS & Navigation', slug: 'gps-navigation', items: [] },
      {
        name: 'Laptops',
        slug: 'laptops',
        items: [
          { name: 'Asus Laptops', slug: 'asus-laptops' },
          { name: 'Dell Laptops', slug: 'dell-laptops' },
          { name: 'HP Laptops', slug: 'hp-laptops' },
          { name: 'Lenovo Laptops', slug: 'lenovo-laptops' },
          { name: 'Microsoft Surface', slug: 'microsoft-surface' },
        ],
      },
      {
        name: 'Monitors',
        slug: 'monitors',
        items: [
          { name: 'Dell Monitors', slug: 'dell-monitors' },
          { name: 'HP Monitors', slug: 'hp-monitors' },
          { name: 'Lenovo Monitors', slug: 'lenovo-monitors' },
        ],
      },
      { name: 'Power Accessories', slug: 'power-accessories', items: [] },
      { name: 'Projectors & Screens', slug: 'projectors', items: [] },
      { name: 'Signage & Interactive', slug: 'signage', items: [] },
      {
        name: 'UPS',
        slug: 'ups',
        items: [{ name: 'UPS Accessories', slug: 'ups-accessories' }],
      },
      { name: 'Video Conferencing', slug: 'video-conferencing', items: [] },
    ],
  },
  {
    id: 'gaming',
    name: 'Gaming',
    slug: 'gaming',
    description: 'Next-generation gaming consoles, controllers, headsets, and bestselling titles.',
    subcategories: [
      { name: 'Gaming Consoles', slug: 'gaming-consoles', items: [] },
      { name: 'PlayStation Accessories', slug: 'playstation-accessories', items: [] },
      { name: 'PlayStation Games', slug: 'playstation-games', items: [] },
      { name: 'Xbox Accessories', slug: 'xbox-accessories', items: [] },
      { name: 'Xbox Games', slug: 'xbox-games', items: [] },
    ],
  },
  {
    id: 'household-appliances',
    name: 'Household Appliances',
    slug: 'household-appliances',
    description: 'Smart refrigerators, freestanding cookers, air fryers, microwaves, and laundry machines.',
    subcategories: [
      { name: 'Air Fryers', slug: 'air-fryers', items: [] },
      { name: 'Blenders', slug: 'blenders', items: [] },
      { name: 'Coffee Makers', slug: 'coffee-makers', items: [] },
      { name: 'Cookers', slug: 'cookers', items: [] },
      { name: 'Electric Kettles', slug: 'electric-kettles', items: [] },
      { name: 'Freezers', slug: 'freezers', items: [] },
      { name: 'Microwaves', slug: 'microwaves', items: [] },
      { name: 'Refrigerators', slug: 'refrigerators', items: [] },
      { name: 'Washing Machines & Dryers', slug: 'washing-machines', items: [] },
      { name: 'Water Dispensers', slug: 'water-dispensers', items: [] },
    ],
  },
  {
    id: 'networking-equipment',
    name: 'Networking Equipment',
    slug: 'networking-equipment',
    description: 'Managed PoE switches, enterprise Wi-Fi 6 routers, access points, firewalls, and racks.',
    subcategories: [
      {
        name: 'Access Points',
        slug: 'access-points',
        items: [
          { name: 'TP-Link Omada', slug: 'tp-link-ap' },
          { name: 'Ubiquiti UniFi', slug: 'ubiquiti-ap' },
        ],
      },
      { name: 'Server Cabinets', slug: 'cabinets', items: [] },
      { name: 'Extenders & Bridges', slug: 'extenders-bridges', items: [] },
      { name: 'Firewalls & Security', slug: 'firewalls', items: [] },
      { name: 'IP Phones & PBX', slug: 'ip-phones', items: [] },
      { name: 'Routers', slug: 'routers', items: [] },
      { name: 'Servers', slug: 'servers', items: [] },
      {
        name: 'Switches',
        slug: 'switches',
        items: [
          { name: 'D-Link Switches', slug: 'dlink-switches' },
          { name: 'Ubiquiti Switches', slug: 'ubiquiti-switches' },
        ],
      },
      { name: 'Networking Accessories', slug: 'networking-accessories', items: [] },
    ],
  },
  {
    id: 'office-solutions',
    name: 'Office Solutions',
    slug: 'office-solutions',
    description: 'All-in-one tank printers, scanners, shredders, toners, and VoIP business hardware.',
    subcategories: [
      { name: 'Printers', slug: 'printers', items: [
        { name: 'Epson EcoTank', slug: 'epson-printers' },
        { name: 'HP LaserJet', slug: 'hp-printers' },
        { name: 'Canon PIXMA', slug: 'canon-printers' },
      ]},
      { name: 'Printer Ink & Toner', slug: 'ink-toner', items: [] },
      { name: 'Scanners', slug: 'scanners', items: [] },
      { name: 'Shredders', slug: 'shredders', items: [] },
      { name: 'Laminators & Binders', slug: 'laminators-binders', items: [] },
      { name: 'Money & Bill Counters', slug: 'bill-counters', items: [] },
      { name: 'Label Makers & Tapes', slug: 'labels-tapes', items: [] },
      { name: 'Telephones / VoIP', slug: 'voip-phones', items: [] },
    ],
  },
  {
    id: 'phones-tablets',
    name: 'Phones & Tablets',
    slug: 'phones-tablets',
    description: 'Flagship 5G smartphones, pro tablets, smartwatches, and genuine charging accessories.',
    subcategories: [
      { name: 'Smartphones', slug: 'smartphones', items: [] },
      { name: 'Tablets', slug: 'tablets', items: [] },
      { name: 'Smartwatches', slug: 'smartwatches', items: [] },
      { name: 'Feature Phones', slug: 'feature-phones', items: [] },
      {
        name: 'Mobile Accessories',
        slug: 'mobile-accessories',
        items: [
          { name: 'Cables & Hubs', slug: 'cables-hubs' },
          { name: 'Cases & Covers', slug: 'cases-covers' },
          { name: 'Chargers & Power Banks', slug: 'chargers-powerbanks' },
        ],
      },
    ],
  },
  {
    id: 'tv-video-audio',
    name: 'TV, Video & Audio',
    slug: 'tv-video-audio',
    description: '4K QLED & OLED smart TVs, soundbars, home theaters, and wireless Bluetooth audio.',
    subcategories: [
      {
        name: 'TVs',
        slug: 'tvs',
        items: [
          { name: 'Samsung TVs', slug: 'samsung-tvs' },
          { name: 'Hisense TVs', slug: 'hisense-tvs' },
          { name: 'TCL & Skyworth TVs', slug: 'tcl-tvs' },
        ],
      },
      { name: 'Sound Bars', slug: 'sound-bars', items: [] },
      { name: 'Home Theaters', slug: 'home-theaters', items: [] },
      { name: 'Bluetooth Speakers', slug: 'bluetooth-speakers', items: [] },
      { name: 'Audio Earbuds & Headphones', slug: 'earbuds-headphones', items: [] },
    ],
  },
];

// 8 Shortcut cards right below Hero Slider matching Dukatech
export const SHORTCUT_CATEGORIES = [
  {
    id: 'laptops',
    label: 'Laptops',
    slug: 'laptops',
    image: '/images/cat-laptop.jpg',
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #7c3aed 100%)',
  },
  {
    id: 'cameras',
    label: 'Cameras',
    slug: 'cameras-photography',
    image: '/images/cat-camera.jpg',
    gradient: 'linear-gradient(135deg, #10b981 0%, #0d9488 100%)',
  },
  {
    id: 'gaming-consoles',
    label: 'Gaming Consoles',
    slug: 'gaming-consoles',
    image: '/images/hero-console.jpg',
    gradient: 'linear-gradient(135deg, #475569 0%, #1e293b 100%)',
  },
  {
    id: 'refrigerators',
    label: 'Refrigerators',
    slug: 'refrigerators',
    image: '/images/cat-fridge.jpg',
    gradient: 'linear-gradient(135deg, #64748b 0%, #334155 100%)',
  },
  {
    id: 'cookers',
    label: 'Cookers',
    slug: 'cookers',
    image: '/images/cat-cooker.jpg',
    gradient: 'linear-gradient(135deg, #2563eb 0%, #6d28d9 100%)',
  },
  {
    id: 'switches',
    label: 'Network Switches',
    slug: 'switches',
    image: '/images/cat-switch.jpg',
    gradient: 'linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)',
  },
  {
    id: 'printers',
    label: 'Printers',
    slug: 'printers',
    image: '/images/cat-printer.jpg',
    gradient: 'linear-gradient(135deg, #9ca3af 0%, #4b5563 100%)',
  },
  {
    id: 'tvs',
    label: 'TVs',
    slug: 'tvs',
    image: '/images/cat-tv.jpg',
    gradient: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
  },
];

export function findCategoryBySlug(slug) {
  if (!slug || slug === 'all') {
    return {
      id: 'all',
      name: 'All Products',
      slug: 'all',
      description: 'Browse our complete electronics catalog across computing, cameras, networking, gaming, and home appliances.',
      parent: null,
    };
  }

  for (const main of MAIN_CATEGORIES) {
    if (main.slug === slug) {
      return { ...main, parent: null };
    }
    for (const sub of main.subcategories) {
      if (sub.slug === slug) {
        return {
          ...sub,
          id: sub.slug,
          description: `Explore top-rated ${sub.name.toLowerCase()} backed by local manufacturer warranty and nationwide courier delivery.`,
          parent: main,
        };
      }
      for (const leaf of sub.items || []) {
        if (leaf.slug === slug) {
          return {
            ...leaf,
            id: leaf.slug,
            description: `Shop curated ${leaf.name} with verified performance specs and genuine warranty coverage.`,
            parent: main,
            subParent: sub,
          };
        }
      }
    }
  }

  return null;
}
