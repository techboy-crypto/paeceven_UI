export const BLOG_CATEGORIES = ['All articles', 'Buying Guides', 'Products', 'How Tos'];

export const BLOG_POSTS = [
  {
    id: 'routers-buying-guide',
    slug: 'routers-buying-guide',
    title: 'Routers: What They Are, Main Types & How to Choose the Right One',
    shortTitle: 'Routers',
    category: 'Buying Guides',
    date: 'June 21, 2026',
    readTime: '9 min read',
    author: 'DukaTech Hardware Lab',
    image: '/images/blog-routers.jpg',
    excerpt:
      'Having reliable access to the internet is crucial for any modern work or home environment. Learn how dual-band, Wi-Fi 6, mesh, and 5G routers differ so you can choose the ideal fit.',
    featured: true,
    tags: ['Wi-Fi 6', 'Networking', 'Home Office', 'Routers'],
    content: [
      {
        heading: 'Why Your Router Choice Matters More Than Your ISP Speed Alone',
        paragraphs: [
          'Even the fastest fiber connection feels sluggish when bottlenecked by an underpowered router. Modern offices and smart homes juggle dozens of concurrent devices—from laptops and IP phones to 4K TVs and cloud security cameras.',
          'Upgrading to a modern Wi-Fi 6 (802.11ax) or Tri-Band mesh router introduces OFDMA and MU-MIMO scheduling, allowing simultaneous data streams without latency spikes during video calls.',
        ],
      },
      {
        heading: 'Main Types of Routers Compared',
        paragraphs: [
          'Single-unit dual-band routers work well for apartments and compact offices up to 1,200 sq ft. Multi-node Mesh Wi-Fi systems eliminate dead zones across multi-story homes and expansive workspaces using unified SSID handoff.',
          'For teams without fiber coverage or requiring automatic failover, 4G/5G LTE business routers combine SIM cellular connectivity with Gigabit WAN ports for uninterrupted uptime.',
        ],
      },
      {
        heading: 'Key Specifications to Check Before Buying',
        paragraphs: [
          'Look for Gigabit Ethernet LAN/WAN ports (never settle for 10/100 Mbps ports on fiber lines), WPA3 encryption support, and external high-gain antennas or dedicated beamforming arrays.',
          'If you plan to expand later with ceiling-mounted access points, select ecosystems with unified controller apps such as TP-Link Omada or Ubiquiti UniFi.',
        ],
      },
    ],
  },
  {
    id: 'right-ups-device',
    slug: 'how-to-find-the-right-ups-device',
    title: 'How to find the right UPS device',
    shortTitle: 'How to find the right UPS device',
    category: 'How Tos',
    date: 'November 27, 2025',
    readTime: '8 min read',
    author: 'Power Systems Team',
    image: '/images/blog-ups.jpg',
    excerpt:
      'Protect workstations, POS terminals, and network racks from sudden blackouts and voltage surges by sizing your VA capacity and battery topology accurately.',
    featured: false,
    tags: ['UPS', 'Power Backup', 'Workstations', 'Servers'],
    content: [
      {
        heading: 'Calculate Your Total Wattage Load First',
        paragraphs: [
          'Add up the wattage of every critical device you need kept online—desktop PC, monitor, router, and NAS—and multiply by 1.25 for headroom. Remember that VA ratings translate to roughly 60%–70% real Watts depending on power factor.',
        ],
      },
      {
        heading: 'Line-Interactive vs. Online Double-Conversion',
        paragraphs: [
          'Line-interactive UPS units (650VA–2000VA) are cost-effective for office PCs and routers, offering AVR voltage regulation. Online double-conversion rackmount UPS units deliver zero-millisecond transfer time and pure sine wave output for servers and sensitive studio equipment.',
        ],
      },
    ],
  },
  {
    id: 'wireless-access-points',
    slug: 'benefits-of-wireless-access-points',
    title: 'The benefits of wireless Access Points',
    shortTitle: 'The benefits of wireless Access Points',
    category: 'Products',
    date: 'September 14, 2025',
    readTime: '6 min read',
    author: 'Enterprise Networking Desk',
    image: '/images/prod-router.jpg',
    excerpt:
      'Discover why dedicated PoE wireless access points outperform consumer range extenders for dense office floors, hospitality venues, and large residences.',
    featured: false,
    tags: ['Access Points', 'PoE', 'Wi-Fi 6', 'Enterprise'],
    content: [
      {
        heading: 'True Seamless Roaming & Higher Client Density',
        paragraphs: [
          'Unlike repeaters that halve bandwidth with every hop, wired PoE access points connect directly to a central switch over Cat6 cabling—delivering full throughput and fast 802.11k/v/r roaming as staff walk between rooms.',
        ],
      },
      {
        heading: 'Single-Cable Power & Clean Ceiling Mounting',
        paragraphs: [
          'Power over Ethernet (PoE+) eliminates cluttered wall adapters near ceiling tiles and enables centralized rebooting or VLAN segmentation for guest vs. staff traffic.',
        ],
      },
    ],
  },
  {
    id: 'essentials-office-network',
    slug: 'essentials-of-an-office-network',
    title: 'The essentials of an office network',
    shortTitle: 'The essentials of an office network',
    category: 'Buying Guides',
    date: 'July 15, 2025',
    readTime: '7 min read',
    author: 'DukaTech Hardware Lab',
    image: '/images/blog-office-net.jpg',
    excerpt:
      'From managed PoE switches and Cat6 patch panels to firewall gateways and battery backup, here is the foundational hardware checklist for a reliable SME office.',
    featured: false,
    tags: ['Office Setup', 'Switches', 'Structured Cabling'],
    content: [
      {
        heading: 'Core Building Blocks for Reliability',
        paragraphs: [
          'A dependable office network balances five layers: a dual-WAN gateway router, a managed PoE switch, ceiling access points, a wall-mount 6U/9U cabinet with neat patch cabling, and a line-interactive UPS.',
        ],
      },
      {
        heading: 'Planning for Future Growth',
        paragraphs: [
          'Always reserve 30% spare ports on your PoE switch so adding IP desk phones, biometric attendance units, or CCTV cameras never forces an unexpected switch replacement.',
        ],
      },
    ],
  },
  {
    id: 'choosing-business-laptop-2026',
    slug: 'choosing-business-laptop-2026',
    title: 'Intel Core Ultra vs. Core i7: Choosing the Right Business Laptop',
    shortTitle: 'Intel Core Ultra vs. Core i7 Laptops',
    category: 'Buying Guides',
    date: 'May 10, 2026',
    readTime: '5 min read',
    author: 'DukaTech Computing Team',
    image: '/images/prod-laptop-dell.jpg',
    excerpt:
      'Compare battery efficiency, integrated NPU AI acceleration, RAM upgradability, and display panels across modern ASUS, Dell, HP, and Lenovo business laptops.',
    featured: false,
    tags: ['Laptops', 'Intel Core Ultra', 'Dell', 'ASUS'],
    content: [
      {
        heading: 'Performance & All-Day Battery Life',
        paragraphs: [
          'Intel Core Ultra processors pair efficiency cores with a dedicated NPU for background video-call effects and local AI workloads while extending unplugged productivity well past a full workday.',
        ],
      },
    ],
  },
];
