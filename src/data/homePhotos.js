// ============================================================================
// DEDICATED HOME PAGE PHOTOS & MEDIA FILE
// All active images are saved locally as lightweight JPGs inside `/public/photos/`
// so they ALWAYS render reliably and load fast with zero external blocking.
//
// HOW TO REPLACE ANY PHOTO YOU DISLIKE:
// 1. Drop your new `.jpg` or `.png` file into `/public/photos/`
// 2. Update its `src` below (for example: `src: '/photos/my-new-photo.jpg'`).
//
// Source Google Drive folder (for reference / extra photos):
// https://drive.google.com/drive/folders/10LC4kOwvRylf1Je0m6V-Rnz1X37KlXvW
// ============================================================================

export const AARNA_VBIT_URL = 'https://vbithyd.ac.in/aarna/';
export const VBIT_OFFICIAL_URL = 'https://vbithyd.ac.in/';
export const DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/10LC4kOwvRylf1Je0m6V-Rnz1X37KlXvW';

// ----------------------------------------------------------------------------
// 0. Hero Collage 6-Frame Photos (sized to each image's natural aspect ratio)
// ----------------------------------------------------------------------------
export const HERO_PHOTOS = {
  'hero-card-1': {
    src: '/photos/hero/hero-sprint-room.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'AARNA build sprint workshop with students collaborating on laptops',
    aspect: 'aspect-[16/9]',
  },
  'hero-card-2': {
    src: '/photos/hero/hero-design-studio.webp',
    fallback: '/photos/journey-craft.webp',
    alt: 'AARNA design team working on BharathCloud brand identity',
    aspect: 'aspect-[16/9]',
  },
  'hero-card-3': {
    src: '/photos/hero/hero-goodies-table.webp',
    fallback: '/photos/journey-spark.webp',
    alt: 'AARNA team member handing goodies bags to seated students at laptops',
    aspect: 'aspect-[16/9]',
  },
  'hero-card-4': {
    src: '/photos/hero/hero-ishanya-podium.webp',
    fallback: '/photos/archive-04.webp',
    alt: 'Student speaker presenting at VBIT Ishanya 26 stage',
    aspect: 'aspect-[435/755]',
  },
  'hero-card-5': {
    src: '/photos/hero/hero-ishanya-keynote.webp',
    fallback: '/photos/vbit-campus.webp',
    alt: 'Keynote address at Ishanya 26 hosted by AARNA VBIT',
    aspect: 'aspect-[2000/1414]',
  },
  'hero-card-6': {
    src: '/photos/hero/hero-goodies-auditorium.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'AARNA team member distributing goodies bags to students in the auditorium',
    aspect: 'aspect-[16/9]',
  },
};

// ----------------------------------------------------------------------------
// 1. "The AARNA Journey" (5-Card Deck) photos — replace any file path here!
// ----------------------------------------------------------------------------
export const JOURNEY_PHOTOS = {
  spark: {
    src: '/photos/journey-spark.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'AARNA early campus moment and student energy',
  },
  craft: {
    src: '/photos/journey-craft.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'AARNA team collaborating and building projects',
  },
  today: {
    src: '/photos/aarna-team-2026.webp',
    fallback: '/photos/journey-craft.webp',
    alt: 'AARNA 2026–2027 team at VBIT',
  },
};

// ----------------------------------------------------------------------------
// 2. "Inside the Archive" strip photos — add, remove, or reorder entries here!
// ----------------------------------------------------------------------------
export const ARCHIVE_PHOTOS = [
  {
    id: 'archive-01',
    src: '/photos/aarna-team-2026.webp',
    fallback: '/photos/archive-02.webp',
    alt: 'AARNA 2026–2027',
    chip: '01 · Squad',
  },
  {
    id: 'archive-02',
    src: '/photos/archive-02.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'Campus Moments',
    chip: '02 · Moments',
  },
  {
    id: 'archive-03',
    src: '/photos/archive-03.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'Behind the Scenes',
    chip: '03 · Crew',
  },
  {
    id: 'archive-04',
    src: '/photos/archive-04.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'Stage & Energy',
    chip: '04 · Stage',
  },
  {
    id: 'archive-05',
    src: '/photos/archive-05.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'Build & Showcase',
    chip: '05 · Showcase',
  },
  {
    id: 'archive-06',
    src: '/photos/archive-06.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'Studio Sessions',
    chip: '06 · Sessions',
  },
  {
    id: 'archive-07',
    src: '/photos/archive-07.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'Event Highlights',
    chip: '07 · Highlights',
  },
  {
    id: 'archive-08',
    src: '/photos/archive-08.webp',
    fallback: '/photos/aarna-team-2026.webp',
    alt: 'Team Frames',
    chip: '08 · Frames',
  },
];

// ----------------------------------------------------------------------------
// 3. Official VBIT Campus Photo (shown in the "AARNA Club from VBIT" section)
// ----------------------------------------------------------------------------
export const VBIT_CAMPUS_PHOTO = {
  src: '/photos/vbit-campus.webp',
  fallback: '/photos/aarna-team-2026.webp',
  alt: 'Vignana Bharathi Institute of Technology (VBIT) campus in Ghatkesar, Hyderabad',
};
