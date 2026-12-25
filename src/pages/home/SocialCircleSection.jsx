import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import InkReveal from '../../components/motion/InkReveal';

const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/aarna.vbit/',
  linkedin: 'https://www.linkedin.com/company/aarna-vbit/',
};

// Official website AARNA logo used as the real Instagram profile & handle avatar
const AARNA_PROFILE_IMG = '/aarna-logo.webp';

// Real non-introduction posts from https://www.instagram.com/aarna.vbit/
// Saved locally in /public/photos/instagram/ so CDN tokens never expire.
const IG_POSTS = [
  {
    id: 'ig-post-1',
    handle: 'aarna.vbit',
    sub: 'Oct 28, 2026',
    typeLabel: 'Carousel',
    permalink: 'https://www.instagram.com/aarna.vbit/p/DfC5ReVEy7M/',
    caption: "ISHANYA'26 moments on stage at Nalanda Auditorium, VBIT.",
    restRotate: -5,
    scrollRangeY: [54, -22],
    scrollRotate: [-3, 1.5],
    desktopPos: 'lg:bottom-0 lg:left-0 lg:w-[205px] xl:w-[225px]',
    defaultImg: '/photos/instagram/ig-ishanya-photos.webp',
    imgPosition: 'object-center',
  },
  {
    id: 'ig-post-2',
    handle: 'aarna.vbit',
    sub: 'Oct 6, 2026',
    typeLabel: 'Poster',
    permalink: 'https://www.instagram.com/aarna.vbit/p/DeKR5avzuOX/',
    caption: "ISHANYA'26 — Visualize. Create. Inspire. Designing, Video Editing & Marketing Automation.",
    restRotate: -2,
    scrollRangeY: [76, -48],
    scrollRotate: [-2, 1],
    desktopPos: 'lg:bottom-10 lg:left-[18%] xl:left-[19%] lg:w-[205px] xl:w-[225px]',
    defaultImg: '/photos/instagram/ig-ishanya-poster.webp',
    imgPosition: 'object-top',
  },
  {
    id: 'ig-post-3',
    handle: 'aarna.vbit',
    sub: 'Aug 14, 2026',
    typeLabel: 'Announcement',
    permalink: 'https://www.instagram.com/aarna.vbit/p/DcAzjqzzAvp/',
    caption: "We're hiring! Join the AARNA Organizing Committee across our wings.",
    restRotate: 2.5,
    scrollRangeY: [98, -74],
    scrollRotate: [2, -1],
    desktopPos: 'lg:bottom-24 lg:left-[39%] xl:left-[41%] lg:w-[205px] xl:w-[225px]',
    defaultImg: '/photos/instagram/ig-hiring.webp',
    imgPosition: 'object-top',
  },
  {
    id: 'ig-post-4',
    handle: 'aarna.vbit',
    sub: 'Jan 29, 2026',
    typeLabel: 'Event',
    permalink: 'https://www.instagram.com/aarna.vbit/p/DUGOEtuE3mT/',
    caption: 'Team AARNA presents SKILL QUEST — Design | Edit | Create | Win.',
    restRotate: 4.5,
    scrollRangeY: [122, -98],
    scrollRotate: [3, -1.5],
    desktopPos: 'lg:top-0 lg:right-0 lg:w-[205px] xl:w-[225px]',
    defaultImg: '/photos/instagram/ig-skill-quest.webp',
    imgPosition: 'object-top',
  },
];

function AarnaAvatar({ sizeClass = 'w-5 h-5' }) {
  return (
    <span
      className={`${sizeClass} rounded-full p-[1.5px] bg-gradient-to-tr from-[#D4FF3F] via-vermilion to-cobalt shrink-0 inline-flex`}
    >
      <span className="w-full h-full rounded-full bg-[#0E0E10] flex items-center justify-center overflow-hidden">
        <img
          src={AARNA_PROFILE_IMG}
          alt="AARNA"
          draggable={false}
          className="w-full h-full object-contain p-[1.5px]"
        />
      </span>
    </span>
  );
}

function PostArtwork({ post }) {
  return (
    <div className="relative w-full h-full bg-[#141418] text-white overflow-hidden">
      <img
        id={post.id}
        src={post.defaultImg}
        alt={post.caption}
        loading="lazy"
        draggable={false}
        className={`w-full h-full object-cover ${post.imgPosition || 'object-center'} group-hover:scale-105 transition-transform duration-500`}
      />
      <span className="pointer-events-none absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/15 text-[6.5px] sm:text-[7px] font-bold uppercase tracking-[0.12em] text-white/90">
        {post.typeLabel}
      </span>
    </div>
  );
}

function IgCard({ post, scrollProgress, isMobile = false }) {
  const scrollY = useTransform(scrollProgress, [0, 1], post.scrollRangeY);
  const scrollRot = useTransform(scrollProgress, [0, 1], post.scrollRotate);

  if (isMobile) {
    return (
      <motion.a
        href={post.permalink}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className="photo-slot group block rounded-[14px] overflow-hidden bg-[#141418] text-white border border-white/12 shadow-lg cursor-pointer"
      >
        {/* Mini Instagram Post Header with Real AARNA Avatar */}
        <div className="px-2 py-1.5 flex items-center justify-between gap-1 bg-[#141418]">
          <div className="flex items-center gap-1.5 min-w-0">
            <AarnaAvatar sizeClass="w-4 h-4" />
            <p className="text-[8px] font-bold text-white truncate">{post.handle}</p>
          </div>
          <span className="text-white/50 text-[10px] leading-none" aria-hidden="true">&#8942;</span>
        </div>

        {/* Post Thumbnail */}
        <div className="relative aspect-[4/5] overflow-hidden bg-black">
          <PostArtwork post={post} />
        </div>

        {/* Mini Instagram Action Bar */}
        <div className="px-2 py-1.5 bg-[#141418]">
          <div className="flex items-center justify-between text-white/75 text-[7.5px] font-semibold">
            <span>{post.sub}</span>
            <span aria-hidden="true">&#8599;</span>
          </div>
          <p className="text-[7px] text-white/65 mt-0.5 line-clamp-1">
            {post.caption}
          </p>
        </div>
      </motion.a>
    );
  }

  return (
    <motion.div
      style={{ y: scrollY, rotate: scrollRot }}
      className={`pointer-events-auto lg:absolute z-10 hover:z-40 ${post.desktopPos}`}
    >
      <motion.a
        href={post.permalink}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, y: 24, rotate: post.restRotate * 1.25 }}
        whileInView={{ opacity: 1, y: 0, rotate: post.restRotate }}
        viewport={{ once: true, amount: 0.15 }}
        whileHover={{ rotate: 0, scale: 1.06, y: -14 }}
        whileTap={{ scale: 0.96, rotate: 0, y: -4 }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        className="photo-slot block group rounded-[16px] sm:rounded-[18px] overflow-hidden bg-[#0E0E10] text-white border border-white/10 shadow-[0_22px_48px_rgba(14,14,16,0.22)] hover:shadow-[0_32px_68px_rgba(14,14,16,0.34)] transition-shadow cursor-pointer"
      >
        {/* Dark Instagram Card Header with Real AARNA Profile Logo */}
        <div className="px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center justify-between gap-1.5 sm:gap-2 bg-[#0E0E10]">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <AarnaAvatar sizeClass="w-5 h-5" />
            <div className="min-w-0 leading-none">
              <p className="text-[8.5px] sm:text-[9px] font-bold text-white truncate">{post.handle}</p>
              <p className="text-[6.5px] sm:text-[7px] text-white/55 truncate mt-0.5">{post.sub}</p>
            </div>
          </div>
          <span className="text-white/55 text-xs leading-none" aria-hidden="true">&#8942;</span>
        </div>

        {/* Post Thumbnail */}
        <div className="relative aspect-[4/4.85] overflow-hidden bg-black">
          <PostArtwork post={post} />
        </div>

        {/* Dark Instagram Action Bar */}
        <div className="px-2 sm:px-3 py-2 sm:py-2.5 bg-[#0E0E10]">
          <div className="flex items-center justify-between text-white/80">
            <span className="text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.1em] text-[#D4FF3F]">
              View post &#8599;
            </span>
            <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/60" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <p className="text-[7.5px] sm:text-[8.5px] text-white/65 mt-1 sm:mt-1.5 line-clamp-1">
            <span className="font-bold text-white mr-1">{post.handle}</span>
            {post.caption}
          </p>
        </div>
      </motion.a>
    </motion.div>
  );
}

export default function SocialCircleSection() {
  const sectionRef = useRef(null);
  const { scrollYProgress: rawScroll } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(rawScroll, {
    stiffness: 135,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      ref={sectionRef}
      id="social-circle"
      className="grid-paper text-ink pt-20 sm:pt-28 pb-16 sm:pb-24 overflow-x-clip relative border-t border-ink/8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Copy + Social CTAs */}
        <InkReveal className="lg:col-span-5 text-center lg:text-left relative z-20">
          <div className="inline-flex items-center gap-2 mb-2.5">
            <AarnaAvatar sizeClass="w-7 h-7" />
            <p className="font-hand text-2xl text-cobalt leading-none">
              @aarna.vbit &mdash; stay connected
            </p>
          </div>
          <h2 className="font-sans font-extrabold text-[clamp(2.15rem,5.4vw,3.5rem)] leading-[1.03] tracking-[-0.045em] text-ink">
            Your Creative Circle,
            <span className="block">Just a Click Away!</span>
          </h2>
          <p className="text-sm sm:text-base text-ink-muted mt-4 max-w-md mx-auto lg:mx-0 leading-relaxed">
            Stay in the loop with our latest club moments, sprint highlights, and behind-the-scenes fun. Follow us on Instagram and LinkedIn to be part of the story.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3">
            <motion.a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
              className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-ink text-white text-[13px] sm:text-sm font-semibold shadow-[0_14px_30px_rgba(14,14,16,0.16)] inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              <span>Follow on Instagram</span>
              <span aria-hidden="true">&#8599;</span>
            </motion.a>

            <motion.a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
              className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white text-ink border border-ink/15 hover:border-cobalt shadow-[0_8px_22px_rgba(14,14,16,0.06)] text-[13px] sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
              <span>Connect on LinkedIn</span>
              <span aria-hidden="true">&#8599;</span>
            </motion.a>
          </div>
        </InkReveal>

        {/* Right: 4 Cascading Scroll-Responsive Instagram Post Cards (Desktop) */}
        <div className="hidden lg:block lg:col-span-7 relative h-[430px] xl:h-[470px]">
          {IG_POSTS.map((post) => (
            <IgCard
              key={post.id}
              post={post}
              scrollProgress={smoothScroll}
            />
          ))}
        </div>

        {/* Mobile/Tablet: Sleek Smartphone Mockup housing 2×2 Instagram Post Grid, 10:10 Clock & Real AARNA Avatar */}
        <div className="lg:hidden w-full max-w-[460px] mx-auto pt-2 pb-6">
          <div className="relative max-w-[368px] mx-auto">
            {/* Hardware Side Buttons */}
            <span aria-hidden="true" className="hidden sm:block absolute -left-[3px] top-24 w-[3px] h-7 rounded-l bg-[#2c2c32]" />
            <span aria-hidden="true" className="hidden sm:block absolute -left-[3px] top-36 w-[3px] h-11 rounded-l bg-[#2c2c32]" />
            <span aria-hidden="true" className="hidden sm:block absolute -right-[3px] top-28 w-[3px] h-14 rounded-r bg-[#2c2c32]" />

            {/* Outer Phone Bezel */}
            <div className="rounded-[40px] bg-[#16161A] p-[9px] border border-ink/25 shadow-[0_28px_64px_rgba(14,14,16,0.28)]">
              {/* Inner Phone Screen */}
              <div className="rounded-[32px] bg-[#0B0B0E] text-white overflow-hidden border border-white/10">
                {/* Phone Status Bar (10:10 happy-hour clock!) + Dynamic Island */}
                <div className="px-5 pt-2.5 pb-2 flex items-center justify-between text-[10px] font-semibold text-white/85">
                  <span className="tabular-nums">10:10</span>
                  <span
                    aria-hidden="true"
                    className="w-20 h-[18px] rounded-full bg-black border border-white/10 flex items-center justify-end pr-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#1a2b4a] ring-1 ring-white/15" />
                  </span>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M2 18h2v-4H2v4zm5 0h2v-7H7v7zm5 0h2V7h-2v11zm5 0h2V3h-2v15z" />
                    </svg>
                    <svg className="w-4 h-3" viewBox="0 0 28 14" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="1" y="2" width="22" height="10" rx="2.5" />
                      <rect x="3.5" y="4.5" width="15" height="5" rx="1" fill="currentColor" stroke="none" />
                      <path d="M25 5v4" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>

                {/* Instagram App Header Inside Phone — Real AARNA Logo & Handle */}
                <div className="px-3.5 py-2 border-y border-white/10 flex items-center justify-between gap-2 bg-[#111115]">
                  <div className="flex items-center gap-2 min-w-0">
                    <AarnaAvatar sizeClass="w-8 h-8" />
                    <div className="min-w-0 leading-tight">
                      <p className="text-[11px] font-bold text-white truncate">@aarna.vbit</p>
                      <p className="text-[9px] text-white/55 truncate">AARNA &bull; Turning Passions into Profits</p>
                    </div>
                  </div>
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 px-2.5 py-1 rounded-full bg-[#D4FF3F] text-ink text-[9px] font-extrabold uppercase tracking-[0.08em]"
                  >
                    Follow
                  </a>
                </div>

                {/* 4 Instagram Posts 2×2 Grid Inside Phone Screen */}
                <div className="p-2.5 grid grid-cols-2 gap-2.5 bg-[#0B0B0E]">
                  {IG_POSTS.map((post) => (
                    <IgCard
                      key={`phone-${post.id}`}
                      post={post}
                      scrollProgress={smoothScroll}
                      isMobile
                    />
                  ))}
                </div>

                {/* Phone App Bottom Bar + Home Indicator */}
                <div className="px-5 pt-2 pb-2.5 border-t border-white/10 bg-[#111115]">
                  <div className="flex items-center justify-between text-white/60" aria-hidden="true">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                    </svg>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect x="3" y="3" width="18" height="18" rx="4" />
                      <path d="M12 8v8M8 12h8" />
                    </svg>
                    <AarnaAvatar sizeClass="w-5 h-5" />
                  </div>
                  <div className="mt-2.5 flex justify-center" aria-hidden="true">
                    <span className="w-24 h-1 rounded-full bg-white/30" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
