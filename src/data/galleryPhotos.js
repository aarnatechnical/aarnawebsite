// ============================================================================
// DEDICATED GALLERY PAGE PHOTOS FILE
// All gallery photos are saved locally inside `/public/gallery/` so they load
// fast and reliably with zero external blocking.
//
// HOW TO REPLACE, ADD, OR REMOVE A GALLERY PHOTO:
// 1. Drop your `.jpg` or `.png` file into `/public/gallery/`.
// 2. Edit the `img` path below (for example: `img: '/gallery/my-photo.jpg'`).
//
// Valid category (`cat`) values matching the Gallery page filter pills:
//   'Events' | 'Studio Sprints' | 'Design & UI' | 'Production' | 'Behind the Scenes'
// ============================================================================

export const galleryPhotos = [
  {
    title: 'Campus Crowd Watch',
    cat: 'Events',
    wingId: 'core',
    wingName: 'Core Team',
    img: '/gallery/gallery-01.webp',
  },
  {
    title: "Ishanya'26 Cup Challenge",
    cat: 'Events',
    wingId: 'hospitality',
    wingName: 'Hospitality Team',
    img: '/gallery/gallery-02.webp',
  },
  {
    title: 'Confetti Banner Drop',
    cat: 'Events',
    wingId: 'production',
    wingName: 'Production Team',
    img: '/gallery/gallery-03.webp',
  },
  {
    title: "Ishanya'26 Banner Reveal",
    cat: 'Design & UI',
    wingId: 'design',
    wingName: 'Design Team',
    img: '/gallery/gallery-04.webp',
  },
  {
    title: 'Post-Drop Buzz',
    cat: 'Behind the Scenes',
    wingId: 'core',
    wingName: 'Core Team',
    img: '/gallery/gallery-05.webp',
  },
  {
    title: 'Handprint Stall Activity',
    cat: 'Behind the Scenes',
    wingId: 'hospitality',
    wingName: 'Hospitality Team',
    img: '/gallery/gallery-06.webp',
  },
  {
    title: 'Tabletop Challenge Prep',
    cat: 'Studio Sprints',
    wingId: 'design',
    wingName: 'Design Team',
    img: '/gallery/gallery-07.webp',
  },
  {
    title: 'Aim & Win Toss',
    cat: 'Events',
    wingId: 'smp',
    wingName: 'SMP Team',
    img: '/gallery/gallery-08.webp',
  },
  {
    title: 'Balcony Launch Crew',
    cat: 'Production',
    wingId: 'production',
    wingName: 'Production Team',
    img: '/gallery/gallery-09.webp',
  },
  {
    title: 'Stall Fun & Laughter',
    cat: 'Behind the Scenes',
    wingId: 'marketing',
    wingName: 'Marketing Team',
    img: '/gallery/gallery-10.webp',
  },
  {
    title: 'Quick Hands Round',
    cat: 'Studio Sprints',
    wingId: 'technical',
    wingName: 'Technical Team',
    img: '/gallery/gallery-11.webp',
  },
  {
    title: 'Corridor Bounce Game',
    cat: 'Events',
    wingId: 'smp',
    wingName: 'SMP Team',
    img: '/gallery/gallery-12.webp',
  },
  {
    title: 'VBIT Gathering Overhead',
    cat: 'Behind the Scenes',
    wingId: 'documentation',
    wingName: 'Documentation Team',
    img: '/gallery/gallery-13.webp',
  },
  {
    title: 'Phones Up for the Drop',
    cat: 'Production',
    wingId: 'smp',
    wingName: 'SMP Team',
    img: '/gallery/gallery-14.webp',
  },
];

// ----------------------------------------------------------------------------
// VERTICAL SLOW-ZOOM WALL PHOTOS (Community Wall section on Gallery page)
// To replace, add, or remove any wall photo, drop a `.jpg` or `.png` file into
// `/public/gallery/` and update its `img` path below.
// ----------------------------------------------------------------------------
export const galleryWallPhotos = [
  {
    title: 'Interactive Q&A Moment',
    cat: 'Behind the Scenes',
    wingId: 'marketing',
    wingName: 'Marketing Team',
    img: '/gallery/wall-01.webp',
  },
  {
    title: "Ishanya'26 Auditorium Wide",
    cat: 'Events',
    wingId: 'core',
    wingName: 'Core Team',
    img: '/gallery/wall-02.webp',
  },
  {
    title: "Ishanya'26 Full Team on Stage",
    cat: 'Events',
    wingId: 'core',
    wingName: 'Core Team',
    img: '/gallery/wall-03.webp',
  },
  {
    title: 'AARNA 2K26–27 Session',
    cat: 'Behind the Scenes',
    wingId: 'documentation',
    wingName: 'Documentation Team',
    img: '/gallery/wall-04.webp',
  },
  {
    title: 'Engaged Student Audience',
    cat: 'Events',
    wingId: 'smp',
    wingName: 'SMP Team',
    img: '/gallery/wall-05.webp',
  },
  {
    title: "Ishanya'26 Goodies Kit",
    cat: 'Design & UI',
    wingId: 'design',
    wingName: 'Design Team',
    img: '/gallery/wall-06.webp',
  },
  {
    title: "Ishanya'26 Coding & Design Teams",
    cat: 'Studio Sprints',
    wingId: 'technical',
    wingName: 'Technical Team',
    img: '/gallery/wall-07.webp',
  },
  {
    title: 'Packed Auditorium Crowd',
    cat: 'Events',
    wingId: 'smp',
    wingName: 'SMP Team',
    img: '/gallery/wall-08.webp',
  },
  {
    title: 'Main Stage Screening',
    cat: 'Production',
    wingId: 'production',
    wingName: 'Production Team',
    img: '/gallery/wall-09.webp',
  },
  {
    title: 'Orientation Day ft. AARNA',
    cat: 'Events',
    wingId: 'core',
    wingName: 'Core Team',
    img: '/gallery/wall-10.webp',
  },
  {
    title: 'AARNA Podium Address',
    cat: 'Events',
    wingId: 'core',
    wingName: 'Core Team',
    img: '/gallery/wall-11.webp',
  },
  {
    title: "Ishanya'26 Winners Felicitation",
    cat: 'Events',
    wingId: 'core',
    wingName: 'Core Team',
    img: '/gallery/wall-12.webp',
  },
  {
    title: 'Goodies & Check-In Desk',
    cat: 'Behind the Scenes',
    wingId: 'hospitality',
    wingName: 'Hospitality Team',
    img: '/gallery/wall-13.webp',
  },
  {
    title: "Ishanya'26 Keynote Stage",
    cat: 'Events',
    wingId: 'core',
    wingName: 'Core Team',
    img: '/gallery/wall-14.webp',
  },
];

// Deduplicated list used by the full-screen Lightbox so pressing Next/Prev never repeats a photo
export const allGalleryPhotos = [...galleryPhotos, ...galleryWallPhotos].filter(
  (item, idx, arr) => arr.findIndex((other) => other.img === item.img) === idx
);
