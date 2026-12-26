export const SITE_URL = 'https://aarnavbit.in';
export const SITE_NAME = 'AARNA VBIT';
export const SITE_FULL_NAME = 'AARNA — Official Freelancing Club of VBIT';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const DEFAULT_OG_IMAGE_ALT =
  'AARNA — Turning Passion into Profits. Official Freelancing Club of VBIT Hyderabad.';
export const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const NOINDEX_ROBOTS = 'noindex, nofollow';

export const VBIT_LOCATION = {
  '@type': 'Place',
  name: 'Vignana Bharathi Institute of Technology (VBIT)',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Near HPCL, Ghatkesar, Aushapur',
    addressLocality: 'Hyderabad',
    addressRegion: 'Telangana',
    postalCode: '501301',
    addressCountry: 'IN',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 17.4705097,
    longitude: 78.7214435,
  },
};

export const VBIT_ORGANIZATION = {
  '@type': 'CollegeOrUniversity',
  name: 'Vignana Bharathi Institute of Technology (VBIT)',
  alternateName: 'VBIT Hyderabad',
  url: 'https://vbithyd.ac.in/',
  address: VBIT_LOCATION.address,
  geo: VBIT_LOCATION.geo,
};

export const AARNA_ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'AARNA',
  alternateName: [
    'AARNA VBIT',
    'Aarna Club VBIT',
    'AARNA — Official Freelancing Club of VBIT',
  ],
  url: `${SITE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    url: `${SITE_URL}/icon-512.png`,
    width: 512,
    height: 512,
  },
  image: DEFAULT_OG_IMAGE,
  description:
    'AARNA is the official student-led creative studio and freelancing club at Vignana Bharathi Institute of Technology (VBIT), Ghatkesar, Hyderabad, turning passion into profits across design, development, media, marketing, and entrepreneurship.',
  email: 'aarna@vbithyd.ac.in',
  sameAs: [
    'https://www.instagram.com/aarna.vbit/',
    'https://www.linkedin.com/company/aarna-vbit/',
    'https://vbithyd.ac.in/aarna/',
  ],
  address: VBIT_LOCATION.address,
  parentOrganization: VBIT_ORGANIZATION,
};

export const AARNA_WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: SITE_FULL_NAME,
  alternateName: ['AARNA VBIT', 'aarnavbit.in'],
  description:
    'Official website of AARNA, the student-led creative studio and freelancing collective at VBIT Hyderabad.',
  publisher: { '@id': `${SITE_URL}/#organization` },
  inLanguage: 'en-IN',
};

function makeBreadcrumb(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function makeEventSchema({
  name,
  description,
  url,
  image,
  startDate,
  endDate,
  venueName,
  organizer,
  sponsor,
}) {
  const schema = {
    '@type': 'Event',
    name,
    description,
    url,
    image: [image],
    startDate,
    endDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: venueName,
      address: VBIT_LOCATION.address,
      geo: VBIT_LOCATION.geo,
    },
    organizer: organizer || {
      '@type': 'Organization',
      name: 'AARNA — Official Freelancing Club of VBIT',
      url: `${SITE_URL}/`,
    },
  };
  if (sponsor) {
    schema.sponsor = {
      '@type': 'Organization',
      name: sponsor,
    };
  }
  return schema;
}

const SHARED_NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/team', label: 'Team' },
  { href: '/events', label: 'Events' },
  { href: '/events/anvaya-2k27/register', label: 'Register' },
  { href: '/portfolios', label: 'Portfolios' },
  { href: '/gallery', label: 'Gallery' },
];

export const ROUTE_SEO = {
  home: {
    path: '/',
    outputFile: 'index.html',
    inSitemap: true,
    changefreq: 'weekly',
    priority: '1.0',
    title: 'AARNA VBIT — Turning Passion into Profits | Freelancing Club of VBIT Hyderabad',
    description:
      'Official website of AARNA, the student-led creative studio and freelancing club at Vignana Bharathi Institute of Technology (VBIT), Ghatkesar, Hyderabad. Explore our 8 wings, team, flagship events like Ishanya \'26, Skill Quest & ANVAYA 2K27, freelance tracks, and gallery.',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        AARNA_ORGANIZATION,
        AARNA_WEBSITE,
        {
          '@type': 'WebPage',
          '@id': `${SITE_URL}/#webpage`,
          url: `${SITE_URL}/`,
          name: 'AARNA VBIT — Turning Passion into Profits',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@id': `${SITE_URL}/#organization` },
          inLanguage: 'en-IN',
        },
      ],
    },
    noscript: {
      heading: 'AARNA — Official Freelancing Club of VBIT Hyderabad',
      summary:
        'Turning Passion into Profits. AARNA is the student-led creative studio and freelancing collective at Vignana Bharathi Institute of Technology (VBIT), Ghatkesar, Hyderabad, empowering builders, designers, video editors, writers, and marketers across 8 wings.',
      extra:
        'Flagship events include Skill Quest, Ishanya \'26 (300 participants, title sponsor BharathCloud), and upcoming ANVAYA 2K27 (16–18 February 2027).',
      links: SHARED_NAV_LINKS,
    },
  },
  team: {
    path: '/team',
    outputFile: 'team.html',
    inSitemap: true,
    changefreq: 'monthly',
    priority: '0.8',
    title: 'Team & 8 Wings | AARNA VBIT Hyderabad',
    description:
      'Meet the 45 creators behind AARNA VBIT 2026–27 across Faculty Coordinator, Core Team, Technical, Design, Production, SMP, Marketing, Documentation, Hospitality, and Sponsorship wings.',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'Meet the AARNA VBIT 2026–27 team and 8 creative wings',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          url: `${SITE_URL}/team`,
          name: 'Team & 8 Wings | AARNA VBIT',
          description:
            'Leadership, Faculty Coordinator, Core Team, and 8 portfolio wings powering AARNA at VBIT Hyderabad.',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@id': `${SITE_URL}/#organization` },
          inLanguage: 'en-IN',
        },
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Team', url: `${SITE_URL}/team` },
        ]),
      ],
    },
    noscript: {
      heading: 'AARNA VBIT Team — 45 Creators Across 10 Sections',
      summary:
        'Meet our Faculty Coordinator Dr. K. Keerthana, the Core Team (Chairperson, Vice Chairperson, Secretary), and 8 student-led wings powering AARNA at Vignana Bharathi Institute of Technology, Hyderabad.',
      extra:
        'Wings include Technical, Design, Production, SMP (Social Media), Marketing, Documentation, Hospitality, and Sponsorship.',
      links: SHARED_NAV_LINKS,
    },
  },
  events: {
    path: '/events',
    outputFile: 'events.html',
    inSitemap: true,
    changefreq: 'weekly',
    priority: '0.9',
    title: 'Events — ANVAYA 2K27, E-SUMMIT, Ishanya \'26 & Skill Quest | AARNA VBIT',
    description:
      'Explore upcoming and conducted events hosted by AARNA at VBIT Hyderabad, including ANVAYA 2K27, E-SUMMIT, Ishanya \'26, and Skill Quest.',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'AARNA VBIT Events — ANVAYA 2K27, E-SUMMIT, Ishanya \'26, and Skill Quest',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          url: `${SITE_URL}/events`,
          name: 'Events | AARNA VBIT',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          inLanguage: 'en-IN',
        },
        {
          '@type': 'ItemList',
          name: 'AARNA VBIT Events',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'ANVAYA 2K27',
              url: `${SITE_URL}/events/anvaya-2k27`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'E-SUMMIT',
              url: `${SITE_URL}/events/e-summit`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: 'Skill Quest',
              url: `${SITE_URL}/events/skill-quest`,
            },
            {
              '@type': 'ListItem',
              position: 4,
              name: "Ishanya '26",
              url: `${SITE_URL}/events/ishanya`,
            },
          ],
        },
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Events', url: `${SITE_URL}/events` },
        ]),
      ],
    },
    noscript: {
      heading: 'AARNA VBIT Events — Upcoming & Conducted',
      summary:
        'Discover student-led branding, entrepreneurship, design, video editing, AI automation, and creative competitions organized by AARNA at VBIT Hyderabad.',
      extra:
        'Featured events: ANVAYA 2K27 (16–18 Feb 2027), E-SUMMIT (March 2027), Ishanya \'26 (9 Oct 2026), and Skill Quest (6 Feb 2026).',
      links: [
        ...SHARED_NAV_LINKS,
        { href: '/events/anvaya-2k27', label: 'ANVAYA 2K27' },
        { href: '/events/e-summit', label: 'E-SUMMIT' },
        { href: '/events/ishanya', label: "Ishanya '26" },
        { href: '/events/skill-quest', label: 'Skill Quest' },
      ],
    },
  },
  'events/anvaya-2k27': {
    path: '/events/anvaya-2k27',
    outputFile: 'events/anvaya-2k27.html',
    inSitemap: true,
    changefreq: 'weekly',
    priority: '0.9',
    title: 'ANVAYA 2K27 — Branding & Entrepreneurship Event | AARNA VBIT',
    description:
      'ANVAYA 2K27 (16–18 February 2027) is a 3-day physical branding and entrepreneurship event by AARNA at VBIT Hyderabad featuring 75 teams of 4 in LEARN, BUILD, and LAUNCH stages with Shark Tank-style finals.',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'ANVAYA 2K27 by AARNA VBIT — 16–18 February 2027',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        makeEventSchema({
          name: 'ANVAYA 2K27',
          description:
            'A 3-day student-led branding and entrepreneurship event by AARNA at VBIT Hyderabad where 75 teams of 4 design, style, market, and pitch their own product brand.',
          url: `${SITE_URL}/events/anvaya-2k27`,
          image: DEFAULT_OG_IMAGE,
          startDate: '2027-02-16T10:00:00+05:30',
          endDate: '2027-02-18T16:30:00+05:30',
          venueName: 'Vignana Bharathi Institute of Technology (VBIT)',
        }),
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Events', url: `${SITE_URL}/events` },
          { name: 'ANVAYA 2K27', url: `${SITE_URL}/events/anvaya-2k27` },
        ]),
      ],
    },
    noscript: {
      heading: 'ANVAYA 2K27 — Think Global. Build Local. Brand Beyond Borders.',
      summary:
        '16–18 February 2027 at VBIT, Hyderabad. A 3-day physical branding and entrepreneurship event organized by AARNA featuring 300 target participants across 75 teams of 4, expert speaker sessions, product styling, marketing sprint, and Shark Tank-style finals.',
      extra: 'Overview PDF available on the page.',
      links: SHARED_NAV_LINKS,
    },
  },
  'events/anvaya-2k27/register': {
    path: '/events/anvaya-2k27/register',
    outputFile: 'events/anvaya-2k27/register.html',
    inSitemap: true,
    changefreq: 'weekly',
    priority: '0.9',
    title: 'Register for ANVAYA 2K27 | AARNA VBIT Event Portal',
    description:
      'Register your team of 4 for ANVAYA 2K27 (16–18 February 2027) at VBIT Hyderabad, download your QR entry pass, or check your team verification status.',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'ANVAYA 2K27 Team Registration Portal — AARNA VBIT',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          url: `${SITE_URL}/events/anvaya-2k27/register`,
          name: 'ANVAYA 2K27 Registration | AARNA VBIT',
          description:
            'Official team registration and status verification portal for ANVAYA 2K27 hosted by AARNA at VBIT Hyderabad.',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          inLanguage: 'en-IN',
        },
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Events', url: `${SITE_URL}/events` },
          { name: 'ANVAYA 2K27', url: `${SITE_URL}/events/anvaya-2k27` },
          { name: 'Register', url: `${SITE_URL}/events/anvaya-2k27/register` },
        ]),
      ],
    },
    noscript: {
      heading: 'ANVAYA 2K27 — Team Registration & Status Portal',
      summary:
        'Register your team of 4 for ANVAYA 2K27 (16–18 February 2027) at VBIT Hyderabad, submit payment details, download your entry pass with QR code, and check live verification status.',
      extra: 'JavaScript is required to submit registrations and check status.',
      links: SHARED_NAV_LINKS,
    },
  },
  'events/e-summit': {
    path: '/events/e-summit',
    outputFile: 'events/e-summit.html',
    inSitemap: true,
    changefreq: 'monthly',
    priority: '0.7',
    title: 'E-SUMMIT (March 2027) | AARNA VBIT Hyderabad',
    description:
      'E-SUMMIT by AARNA VBIT is an upcoming entrepreneurship summit scheduled for March 2027. Venue, speaker lineup, schedule, and registration links coming soon.',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'E-SUMMIT — Upcoming Entrepreneurship Summit by AARNA VBIT',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          url: `${SITE_URL}/events/e-summit`,
          name: 'E-SUMMIT | AARNA VBIT',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          inLanguage: 'en-IN',
        },
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Events', url: `${SITE_URL}/events` },
          { name: 'E-SUMMIT', url: `${SITE_URL}/events/e-summit` },
        ]),
      ],
    },
    noscript: {
      heading: 'E-SUMMIT — March 2027 | AARNA VBIT',
      summary:
        'Entrepreneurship summit details coming soon. Venue, schedule, speaker lineup, and registration links will be announced here.',
      extra: 'Follow @aarna.vbit for live updates.',
      links: SHARED_NAV_LINKS,
    },
  },
  'events/e-summit/register': {
    path: '/events/e-summit/register',
    outputFile: 'events/e-summit/register.html',
    inSitemap: true,
    changefreq: 'monthly',
    priority: '0.7',
    title: 'Register for E-SUMMIT (March 2027) | AARNA VBIT',
    description:
      'Registration and status verification portal for E-SUMMIT (March 2027) hosted by AARNA at VBIT Hyderabad.',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'E-SUMMIT Registration Portal — AARNA VBIT',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          url: `${SITE_URL}/events/e-summit/register`,
          name: 'E-SUMMIT Registration | AARNA VBIT',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          inLanguage: 'en-IN',
        },
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Events', url: `${SITE_URL}/events` },
          { name: 'E-SUMMIT', url: `${SITE_URL}/events/e-summit` },
          { name: 'Register', url: `${SITE_URL}/events/e-summit/register` },
        ]),
      ],
    },
    noscript: {
      heading: 'E-SUMMIT — Team Registration & Status Portal',
      summary:
        'Register your team or check your existing registration status for E-SUMMIT (March 2027) hosted by AARNA at VBIT Hyderabad.',
      extra: 'JavaScript is required to submit registrations and check status.',
      links: SHARED_NAV_LINKS,
    },
  },
  'events/skill-quest': {
    path: '/events/skill-quest',
    outputFile: 'events/skill-quest.html',
    inSitemap: true,
    changefreq: 'yearly',
    priority: '0.8',
    title: 'Skill Quest — Media, Design & Animations Event | AARNA VBIT',
    description:
      'Recap of Skill Quest (6 February 2026) organized by Aarna Club VBIT with Dept. of CSBS at Nalanda Auditorium, featuring keynote by Mr. K. Vivek Ram and hands-on zones in Media & Editing, Design & Create, and Animations.',
    robots: DEFAULT_ROBOTS,
    ogType: 'article',
    ogImage: `${SITE_URL}/events/skill-quest/og-skill-quest.jpg`,
    ogImageAlt: 'Skill Quest event poster — Aarna Club VBIT and Dept. of CSBS',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        makeEventSchema({
          name: 'Skill Quest',
          description:
            'Hands-on creative and technical event organized by Aarna Club, VBIT in association with the Department of Computer Science and Business Systems, covering Media & Editing, Design & Create, and Animations.',
          url: `${SITE_URL}/events/skill-quest`,
          image: `${SITE_URL}/events/skill-quest/og-skill-quest.jpg`,
          startDate: '2026-02-06T10:00:00+05:30',
          endDate: '2026-02-06T16:00:00+05:30',
          venueName: 'Nalanda Auditorium, VBIT',
        }),
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Events', url: `${SITE_URL}/events` },
          { name: 'Skill Quest', url: `${SITE_URL}/events/skill-quest` },
        ]),
      ],
    },
    noscript: {
      heading: 'Skill Quest — 6th February 2026 | AARNA VBIT × Dept. of CSBS',
      summary:
        'Held at Nalanda Auditorium, VBIT with guest speaker Mr. K. Vivek Ram (Saddle Point Technologies). Three hands-on zones: Media & Editing, Design & Create, and Animations.',
      extra: 'Explore highlights, photos, and full event summary.',
      links: SHARED_NAV_LINKS,
    },
  },
  'events/ishanya': {
    path: '/events/ishanya',
    outputFile: 'events/ishanya.html',
    inSitemap: true,
    changefreq: 'yearly',
    priority: '0.8',
    title: "Ishanya '26 — Visualize. Create. Inspire. | AARNA VBIT",
    description:
      "Full recap and report of Ishanya '26 (9 October 2026) at Nalanda Auditorium, VBIT — 300 participants, title sponsor BharathCloud, and 3 tracks: Designing, Video Editing / Media, and AI & Marketing Automation.",
    robots: DEFAULT_ROBOTS,
    ogType: 'article',
    ogImage: `${SITE_URL}/events/ishanya/og-ishanya.jpg`,
    ogImageAlt: "Ishanya '26 poster — Visualize. Create. Inspire. by AARNA VBIT",
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        makeEventSchema({
          name: "Ishanya '26",
          description:
            'Flagship creative and technology competition by AARNA VBIT at Nalanda Auditorium with 300 registered participants and title sponsor BharathCloud across Designing, Video Editing / Media, and AI & Marketing Automation.',
          url: `${SITE_URL}/events/ishanya`,
          image: `${SITE_URL}/events/ishanya/og-ishanya.jpg`,
          startDate: '2026-10-09T10:00:00+05:30',
          endDate: '2026-10-09T16:20:00+05:30',
          venueName: 'Nalanda Auditorium, VBIT',
          sponsor: 'BharathCloud',
        }),
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Events', url: `${SITE_URL}/events` },
          { name: "Ishanya '26", url: `${SITE_URL}/events/ishanya` },
        ]),
      ],
    },
    noscript: {
      heading: "Ishanya '26 — Visualize. Create. Inspire. | AARNA VBIT",
      summary:
        'Held on 9th October 2026 at Nalanda Auditorium, VBIT with 300 registered participants and title sponsor BharathCloud across Designing, Video Editing / Media, and AI & Marketing Automation.',
      extra: 'Includes event highlights, photo gallery, feedback insights, and downloadable 16-page report PDF.',
      links: SHARED_NAV_LINKS,
    },
  },
  portfolios: {
    path: '/portfolios',
    outputFile: 'portfolios.html',
    inSitemap: true,
    changefreq: 'monthly',
    priority: '0.8',
    title: 'Freelance Ideas & Creator Tracks | AARNA VBIT',
    description:
      'Explore 8 student freelancing tracks at AARNA VBIT: Video Editing & Reels, Graphic Design, Web Development, Social Media Management, Photography, Copywriting, UI/UX Prototyping, and Open Track.',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: '8 Student Freelancing Tracks at AARNA VBIT Hyderabad',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          url: `${SITE_URL}/portfolios`,
          name: 'Freelance Ideas & Creator Tracks | AARNA VBIT',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          inLanguage: 'en-IN',
        },
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Portfolios', url: `${SITE_URL}/portfolios` },
        ]),
      ],
    },
    noscript: {
      heading: 'Freelance Ideas & Portfolios — AARNA VBIT',
      summary:
        'Turn skills into income across 8 tracks: Video Editing & Reels, Graphic Design & Posters, Web Design & Development, Social Media Management, Photography & Shoots, Content & Copywriting, UI/UX & App Prototyping, and Open Track.',
      extra: 'Connect with AARNA VBIT to collaborate on real creative briefs and client projects.',
      links: SHARED_NAV_LINKS,
    },
  },
  gallery: {
    path: '/gallery',
    outputFile: 'gallery.html',
    inSitemap: true,
    changefreq: 'monthly',
    priority: '0.7',
    title: 'Gallery — Moments, Events & Community Wall | AARNA VBIT',
    description:
      'Browse photos from AARNA VBIT sprints, Skill Quest, Ishanya \'26, stage moments, design studios, and the student community wall at VBIT Hyderabad.',
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'AARNA VBIT Gallery — Campus Events and Creative Studio Moments',
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          url: `${SITE_URL}/gallery`,
          name: 'Gallery | AARNA VBIT',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          inLanguage: 'en-IN',
        },
        makeBreadcrumb([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Gallery', url: `${SITE_URL}/gallery` },
        ]),
      ],
    },
    noscript: {
      heading: 'AARNA VBIT Gallery',
      summary:
        'A visual archive of studio sprints, flagship events, behind-the-scenes moments, and the AARNA community at Vignana Bharathi Institute of Technology, Hyderabad.',
      extra: '',
      links: SHARED_NAV_LINKS,
    },
  },
  admin: {
    path: '/admin',
    outputFile: 'admin.html',
    inSitemap: false,
    title: 'Admin Inbox | AARNA VBIT',
    description: 'Internal admin inbox for AARNA VBIT.',
    robots: NOINDEX_ROBOTS,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    jsonLd: null,
    noscript: {
      heading: 'AARNA Admin',
      summary: 'JavaScript is required to access the AARNA admin inbox.',
      extra: '',
      links: [{ href: '/', label: 'Back to Home' }],
    },
  },
};

export function getCanonicalUrl(seo) {
  return `${SITE_URL}${seo.path}`;
}

export function getRouteSeo(routeKey) {
  return ROUTE_SEO[routeKey] || ROUTE_SEO.home;
}
