import { useCallback, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import InkReveal from '../../components/motion/InkReveal';
import { JOURNEY_PHOTOS } from '../../data/homePhotos';

const JOURNEY_CHAPTERS = [
  {
    id: 'gap',
    num: '01',
    heading: '01 — THE GAP',
    shortLabel: 'The Gap',
    lead: 'Talent was everywhere. Opportunities were not.',
    body: (
      <>
        Students had skills, creativity, and the passion to do something meaningful. But many
        lacked the right platform, guidance, and opportunities to turn their abilities into
        real-world experience and income.
      </>
    ),
    accentHex: '#0E0E10',
    badgeClass: 'bg-ink text-[#D4FF3F]',
    cardClass: 'bg-paper text-ink border-ink/12',
    bodyClass: 'text-ink-muted',
    dividerClass: 'border-ink/10',
    tag: 'The Problem',
    restTilt: -1.6,
    enterTilt: -4.2,
    photoKey: 'spark',
  },
  {
    id: 'realization',
    num: '02',
    heading: '02 — THE REALIZATION',
    shortLabel: 'The Realization',
    lead: 'What if passion could become a profession?',
    body: (
      <>
        We believed that every skill had value and every student had the potential to earn through
        what they loved. What students needed was not just another college club, but a platform to
        discover, develop, showcase, and monetize their talents.
      </>
    ),
    accentHex: '#1B49A8',
    badgeClass: 'bg-white text-cobalt',
    cardClass: 'bg-cobalt text-white border-cobalt/40',
    bodyClass: 'text-white/85',
    dividerClass: 'border-white/20',
    tag: 'The Shift',
    restTilt: 1.5,
    enterTilt: 4.0,
    photoKey: 'spark',
  },
  {
    id: 'spark',
    num: '03',
    heading: '03 — THE SPARK',
    shortLabel: 'The Spark',
    lead: 'February 2025 · VBIT Hyderabad',
    body: (
      <>
        A movement began with <strong className="text-paper font-bold">CSBS</strong> and a shared
        vision: turning student passions into profits. Founded by{' '}
        <strong className="text-paper font-bold">
          Computer Science and Business Systems (CSBS) students
        </strong>
        , under the mentorship of <strong className="text-paper font-bold">Mrs. K. Keerthana</strong>,
        Aarna was born.
      </>
    ),
    accentHex: '#E03E2D',
    badgeClass: 'bg-vermilion text-white',
    cardClass: 'bg-ink text-paper border-white/12',
    bodyClass: 'text-paper/80',
    dividerClass: 'border-white/14',
    tag: 'Origin Story',
    restTilt: -1.3,
    enterTilt: -3.8,
    photoKey: 'spark',
  },
  {
    id: 'action',
    num: '04',
    heading: '04 — FROM IDEA TO ACTION',
    shortLabel: 'Idea to Action',
    lead: 'Creating opportunities, not just conversations.',
    body: (
      <>
        Aarna set out to bridge the gap between student skills and real-world opportunities.
        Through skill development, portfolio building, collaborations, and connections with clients
        and professionals, we began creating pathways for students to turn what they know into what
        they can achieve.
      </>
    ),
    accentHex: '#D4962A',
    badgeClass: 'bg-ochre text-ink',
    cardClass: 'bg-paper-soft text-ink border-ink/12',
    bodyClass: 'text-ink-muted',
    dividerClass: 'border-ink/10',
    tag: 'Execution',
    restTilt: 1.4,
    enterTilt: 3.8,
    photoKey: 'craft',
  },
  {
    id: 'community',
    num: '05',
    heading: '05 — THE COMMUNITY',
    shortLabel: 'The Community',
    lead: 'Different skills. One shared ambition.',
    body: (
      <>
        Aarna brings together passionate individuals from technical and non-technical backgrounds.
        Whether it&apos;s coding, designing, writing, marketing, or creating, we connect people
        with shared interests, encourage collaboration, and help students grow beyond classroom
        boundaries.
      </>
    ),
    accentHex: '#0F9D72',
    badgeClass: 'bg-[#D4FF3F] text-ink',
    cardClass: 'bg-emerald text-white border-emerald/40',
    bodyClass: 'text-white/90',
    dividerClass: 'border-white/22',
    tag: 'Aarna — Turning Passions into Profits.',
    restTilt: -0.9,
    enterTilt: -3.0,
    photoKey: 'today',
  },
];

function handleImgFallback(fallbackUrl) {
  return (e) => {
    const img = e.currentTarget;
    if (fallbackUrl && !img.dataset.fallbackTried) {
      img.dataset.fallbackTried = '1';
      img.src = fallbackUrl;
    } else {
      img.style.opacity = '0.18';
    }
  };
}

function StickyJourneyCard({
  chapter,
  index,
  total,
  stackProgress,
  photoSrc,
  photoFallback,
  photoAlt,
  isDesktop = false,
  innerRef,
}) {
  const isLast = index === total - 1;
  const stepStart = Math.max(0, (index - 0.75) / total);
  const stepMid = Math.min(0.92, (index + 0.35) / total);
  const stepEnd = Math.min(0.99, Math.max(stepMid + 0.05, (index + 1.15) / total));

  const topPx = isDesktop ? 112 + index * 14 : 122 + index * 10;

  const cardScale = useTransform(
    stackProgress,
    isLast ? [stepStart, stepMid, 1] : [stepStart, stepMid, stepEnd, 1],
    isLast ? [0.97, 1, 1] : [0.98, 1, 0.955, 0.925]
  );
  const cardRotate = useTransform(
    stackProgress,
    [stepStart, stepMid, 1],
    [chapter.enterTilt, chapter.restTilt, chapter.restTilt * 0.45]
  );

  return (
    <div
      ref={innerRef}
      style={{ top: `${topPx}px`, zIndex: 10 + index }}
      className={`sticky ${index === 0 ? '' : isDesktop ? 'mt-10' : 'mt-14'} w-full`}
    >
      <motion.article
        style={{ scale: cardScale, rotate: cardRotate, transformOrigin: 'top center' }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className={`relative rounded-[24px] border p-5 sm:p-7 shadow-[0_22px_52px_rgba(14,14,16,0.14)] will-change-transform ${chapter.cardClass}`}
      >
        <span className="bbox-handle -top-1 -left-1" />
        <span className="bbox-handle -top-1 -right-1" />
        <span className="bbox-handle -bottom-1 -left-1" />
        <span className="bbox-handle -bottom-1 -right-1" />

        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] shadow-sm ${chapter.badgeClass}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
            {chapter.heading}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-65 tabular-nums">
            {chapter.num} / 0{total}
          </span>
        </div>

        <h3 className="font-serif italic text-[24px] sm:text-[30px] leading-[1.08] tracking-[-0.015em]">
          {chapter.lead}
        </h3>

        <p className={`text-[13.5px] sm:text-[15px] leading-relaxed mt-3 ${chapter.bodyClass}`}>
          {chapter.body}
        </p>

        {!isDesktop && photoSrc && (
          <div className="mt-4 rounded-[14px] overflow-hidden aspect-[16/9] border border-black/10 bg-black/10">
            <img
              src={photoSrc}
              alt={photoAlt}
              loading="lazy"
              onError={handleImgFallback(photoFallback)}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div
          className={`mt-5 pt-3 border-t flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.15em] opacity-75 ${chapter.dividerClass}`}
        >
          <span>{chapter.tag}</span>
          <span>VBIT &middot; Hyderabad</span>
        </div>
      </motion.article>
    </div>
  );
}

export default function PassionDeckSection({
  homePhoto1,
  homePhoto3,
  homePhoto5,
}) {
  const sectionRef = useRef(null);
  const desktopStackRef = useRef(null);
  const mobileDeckRef = useRef(null);
  const desktopCardRefs = useRef([]);
  const [desktopActiveIdx, setDesktopActiveIdx] = useState(0);
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0);

  const { scrollYProgress: rawProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const scrollProgress = useSpring(rawProgress, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.001,
  });

  const { scrollYProgress: rawDesktopStack } = useScroll({
    target: desktopStackRef,
    offset: ['start 26%', 'end 74%'],
  });
  const desktopStackProgress = useSpring(rawDesktopStack, {
    stiffness: 145,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: rawMobileStack } = useScroll({
    target: mobileDeckRef,
    offset: ['start 28%', 'end 74%'],
  });
  const mobileStackProgress = useSpring(rawMobileStack, {
    stiffness: 145,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(rawDesktopStack, 'change', (v) => {
    const next = Math.min(4, Math.max(0, Math.floor(v * 5)));
    setDesktopActiveIdx((prev) => (prev === next ? prev : next));
  });

  useMotionValueEvent(rawMobileStack, 'change', (v) => {
    const next = Math.min(4, Math.max(0, Math.floor(v * 5)));
    setMobileActiveIdx((prev) => (prev === next ? prev : next));
  });

  const ghostX = useTransform(scrollProgress, [0, 1], ['8%', '-22%']);
  const desktopBarScale = useTransform(desktopStackProgress, [0, 1], [0.16, 1]);
  const mobileBarScale = useTransform(mobileStackProgress, [0, 1], [0.16, 1]);

  const photoMap = {
    spark: {
      src: homePhoto1 || JOURNEY_PHOTOS.spark.src,
      fallback: JOURNEY_PHOTOS.spark.fallback,
      alt: JOURNEY_PHOTOS.spark.alt,
    },
    craft: {
      src: homePhoto3 || JOURNEY_PHOTOS.craft.src,
      fallback: JOURNEY_PHOTOS.craft.fallback,
      alt: JOURNEY_PHOTOS.craft.alt,
    },
    today: {
      src: homePhoto5 || JOURNEY_PHOTOS.today.src,
      fallback: JOURNEY_PHOTOS.today.fallback,
      alt: JOURNEY_PHOTOS.today.alt,
    },
  };

  const activeChapter = JOURNEY_CHAPTERS[desktopActiveIdx];
  const activePhoto = photoMap[activeChapter.photoKey];

  const jumpToChapter = useCallback((idx) => {
    setDesktopActiveIdx(idx);
    const el = desktopCardRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  return (
    <div ref={sectionRef} className="relative py-8 sm:py-14 overflow-x-clip">
      {/* Giant ghosted kinetic background typography drifting smoothly on scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden z-0"
      >
        <motion.p
          style={{ x: ghostX }}
          className="font-sans font-extrabold uppercase text-[clamp(4.4rem,13vw,10.5rem)] tracking-[-0.06em] leading-none whitespace-nowrap text-ink/[0.045]"
        >
          JOURNEY &bull; ORIGIN &bull; PASSION &bull; IMPACT &bull; JOURNEY &bull;
        </motion.p>
      </div>

      {/* Desktop: Sticky Split Layout (Left Sticky Narrative & Visual + Right Sticky Stacked Chapter Cards) */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-10 xl:gap-12 items-start relative z-10">
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <p className="font-hand text-2xl text-cobalt leading-none mb-1.5">
            OUR JOURNEY
          </p>
          <h2 className="font-sans font-extrabold text-4xl xl:text-5xl tracking-[-0.045em] leading-[0.98] text-ink">
            Every movement starts with a{' '}
            <span className="font-serif italic font-normal text-[1.12em]">
              spark.
            </span>
          </h2>
          <p className="font-serif italic text-2xl xl:text-[28px] text-ink/85 leading-tight mt-2">
            Ours started with a purpose.
          </p>

          {/* Interactive 5-Chapter Sticky Progress Rail */}
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted tabular-nums">
              <span>0{desktopActiveIdx + 1} / 05 &middot; {activeChapter.shortLabel}</span>
              <span>2025 &rarr; Today</span>
            </div>
            <div className="h-[3px] w-full bg-ink/10 rounded-full overflow-hidden">
              <motion.div
                style={{ scaleX: desktopBarScale }}
                className="h-full w-full bg-gradient-to-r from-cobalt via-vermilion to-emerald origin-left rounded-full"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {JOURNEY_CHAPTERS.map((chap, idx) => {
                const isActive = desktopActiveIdx === idx;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-ink text-[#D4FF3F] border-ink shadow-sm'
                        : 'bg-paper/80 text-ink-muted border-ink/12 hover:border-ink/35 hover:text-ink'
                    }`}
                  >
                    {chap.num} {chap.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Synchronized Journey Photo Frame */}
          <div className="mt-5 p-2 bg-white rounded-[20px] border border-ink/10 shadow-[0_18px_42px_rgba(14,14,16,0.1)]">
            <div className="relative aspect-[16/9] rounded-[13px] overflow-hidden bg-paper-soft">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeChapter.photoKey}
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  initial={{ opacity: 0.35, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  onError={handleImgFallback(activePhoto.fallback)}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>
            <div className="pt-2.5 pb-1 px-1.5 flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-ink tracking-[-0.01em]">
                Aarna &mdash; Turning Passions into Profits.
              </p>
              <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-cobalt shrink-0">
                {activeChapter.num} &middot; {activeChapter.shortLabel}
              </span>
            </div>
          </div>
        </div>

        <div ref={desktopStackRef} className="lg:col-span-7 pb-36">
          {JOURNEY_CHAPTERS.map((chapter, idx) => (
            <StickyJourneyCard
              key={chapter.id}
              chapter={chapter}
              index={idx}
              total={JOURNEY_CHAPTERS.length}
              stackProgress={desktopStackProgress}
              isDesktop
              innerRef={(el) => {
                desktopCardRefs.current[idx] = el;
              }}
            />
          ))}
        </div>
      </div>

      {/* Mobile & Tablet: Header + Vertical Sticky Dealt-Card Deck (5 chapters) */}
      <div className="lg:hidden relative z-10">
        <InkReveal className="mb-8">
          <p className="font-hand text-2xl text-cobalt leading-none mb-1.5">
            OUR JOURNEY
          </p>
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-[-0.045em] leading-[0.98] text-ink">
            Every movement starts with a{' '}
            <span className="font-serif italic font-normal text-[1.12em]">
              spark.
            </span>
          </h2>
          <p className="font-serif italic text-xl sm:text-2xl text-ink/85 mt-1.5">
            Ours started with a purpose.
          </p>
        </InkReveal>

        <div ref={mobileDeckRef} className="relative pb-8">
          <div className="sticky top-[74px] z-40 flex justify-center mb-6 pointer-events-none">
            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-paper/92 backdrop-blur-md border border-ink/10 shadow-[0_8px_22px_rgba(14,14,16,0.08)]">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink tabular-nums">
                0{mobileActiveIdx + 1} <span className="text-ink/35">/ 05</span>
              </span>
              <span className="h-3 w-px bg-ink/15" aria-hidden="true" />
              <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                <span>Gap</span>
                <span className="relative w-12 h-[2.5px] bg-ink/12 rounded-full overflow-hidden">
                  <motion.span
                    style={{ scaleX: mobileBarScale }}
                    className="block h-full w-full bg-gradient-to-r from-cobalt to-vermilion origin-left"
                  />
                </span>
                <span>Community</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col max-w-[400px] mx-auto">
            {JOURNEY_CHAPTERS.map((chapter, idx) => {
              const p = photoMap[chapter.photoKey];
              const showPhoto = idx === 2 || idx === 4;
              return (
                <StickyJourneyCard
                  key={`mob-deck-${chapter.id}`}
                  chapter={chapter}
                  index={idx}
                  total={JOURNEY_CHAPTERS.length}
                  stackProgress={mobileStackProgress}
                  photoSrc={showPhoto ? p.src : ''}
                  photoFallback={p.fallback}
                  photoAlt={p.alt}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Signature Closing Line */}
      <InkReveal className="relative z-10 mt-8 sm:mt-12 flex items-center justify-center gap-3 text-center">
        <span className="hidden sm:block h-px w-16 bg-ink/15" />
        <p className="font-sans font-bold text-base sm:text-lg tracking-[-0.02em] text-ink">
          Aarna &mdash; Turning Passions into Profits.
        </p>
        <span className="hidden sm:block h-px w-16 bg-ink/15" />
      </InkReveal>
    </div>
  );
}
