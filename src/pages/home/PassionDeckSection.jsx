import { useCallback, useMemo, useRef, useState } from 'react';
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
    restTilt: -1.8,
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
    restTilt: 1.9,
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
    restTilt: 1.6,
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
    restTilt: -1.0,
    photoKey: 'today',
  },
];

/** Circular doubly linked list node for cycling the journey sticky-note stack. */
function buildCircularList(items) {
  if (!items.length) return [];
  const nodes = items.map((data, index) => ({
    data,
    index,
    next: null,
    prev: null,
  }));
  const len = nodes.length;
  for (let i = 0; i < len; i += 1) {
    nodes[i].next = nodes[(i + 1) % len];
    nodes[i].prev = nodes[(i - 1 + len) % len];
  }
  return nodes;
}

// Simultaneous small visual offsets so cards sit cleanly RIGHT on top of each other like a physical stack
const STACK_OFFSETS = [
  { x: 0, y: 0, rotOffset: 0, scale: 1, opacity: 1 },
  { x: 8, y: 8, rotOffset: 1.6, scale: 0.978, opacity: 0.96 },
  { x: -7, y: 15, rotOffset: -1.8, scale: 0.956, opacity: 0.9 },
  { x: 10, y: 22, rotOffset: 2.1, scale: 0.934, opacity: 0.82 },
  { x: -5, y: 28, rotOffset: -1.2, scale: 0.912, opacity: 0.72 },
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

function CircularJourneyDeck({
  nodes,
  activeNode,
  total,
  photoMap,
  showMobilePhotos = false,
  onCycleNext,
  onCyclePrev,
}) {
  // Compute depth map by walking the circular linked list forward from `activeNode`
  const depthByIndex = useMemo(() => {
    const map = new Map();
    let cursor = activeNode;
    for (let depth = 0; depth < total; depth += 1) {
      map.set(cursor.index, depth);
      cursor = cursor.next;
    }
    return map;
  }, [activeNode, total]);

  return (
    <div className="relative w-full">
      {/* CSS Grid stacking: all cards occupy cell (1,1) directly on top of each other */}
      <div className="grid items-stretch pb-8 pr-2 sm:pr-3">
        {nodes.map((node) => {
          const chapter = node.data;
          const depth = depthByIndex.get(node.index) ?? 0;
          const slot = STACK_OFFSETS[Math.min(depth, STACK_OFFSETS.length - 1)];
          const isFront = depth === 0;
          const p = photoMap[chapter.photoKey];
          const showPhoto = showMobilePhotos && (node.index === 2 || node.index === 4);

          return (
            <motion.article
              key={chapter.id}
              aria-hidden={!isFront}
              onClick={isFront ? onCycleNext : undefined}
              animate={{
                x: slot.x,
                y: slot.y,
                scale: slot.scale,
                rotate: chapter.restTilt + slot.rotOffset,
                opacity: slot.opacity,
              }}
              whileHover={isFront ? { y: -4, rotate: 0, scale: 1.008 } : undefined}
              whileTap={isFront ? { scale: 0.99 } : undefined}
              transition={{
                type: 'spring',
                stiffness: 260,
                damping: 26,
                mass: 0.85,
              }}
              style={{
                zIndex: total - depth + 10,
                transformOrigin: 'center top',
              }}
              className={`col-start-1 row-start-1 relative rounded-[24px] border p-5 sm:p-7 shadow-[0_20px_48px_rgba(14,14,16,0.14)] will-change-transform flex flex-col justify-between ${
                isFront ? 'cursor-pointer' : 'pointer-events-none select-none'
              } ${chapter.cardClass}`}
            >
              <span className="bbox-handle -top-1 -left-1" />
              <span className="bbox-handle -top-1 -right-1" />
              <span className="bbox-handle -bottom-1 -left-1" />
              <span className="bbox-handle -bottom-1 -right-1" />

              <div>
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

                <h3 className="font-serif italic text-[24px] sm:text-[31px] leading-[1.08] tracking-[-0.015em]">
                  {chapter.lead}
                </h3>

                <p className={`text-[13.5px] sm:text-[15px] leading-relaxed mt-3 ${chapter.bodyClass}`}>
                  {chapter.body}
                </p>

                {showPhoto && p?.src && (
                  <div className="mt-4 rounded-[14px] overflow-hidden aspect-[16/9] border border-black/10 bg-black/10">
                    <img
                      src={p.src}
                      alt={p.alt}
                      loading="lazy"
                      onError={handleImgFallback(p.fallback)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div
                className={`mt-5 pt-3 border-t flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.15em] opacity-75 ${chapter.dividerClass}`}
              >
                <span>{chapter.tag}</span>
                <span>{isFront ? 'Tap for next ↻' : 'VBIT · Hyderabad'}</span>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Circular Deck Controls */}
      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.15em] text-ink-muted tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-ink">
            <span className="w-1.5 h-1.5 rounded-full bg-vermilion" />
            {activeNode.data.num} / 0{total}
          </span>
          <span className="text-ink/30">&middot;</span>
          <span>{activeNode.data.shortLabel}</span>
          <span className="hidden sm:inline text-ink/35">
            (next: {activeNode.next.data.num})
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCyclePrev}
            aria-label="Previous journey card"
            className="w-9 h-9 rounded-full border border-ink/15 bg-paper hover:bg-ink hover:text-paper hover:border-ink text-ink flex items-center justify-center text-sm transition-colors cursor-pointer"
          >
            &larr;
          </button>
          <button
            type="button"
            onClick={onCycleNext}
            aria-label="Next journey card"
            className="w-9 h-9 rounded-full border border-ink/15 bg-ink text-paper hover:bg-vermilion hover:border-vermilion flex items-center justify-center text-sm transition-colors cursor-pointer"
          >
            &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PassionDeckSection({
  homePhoto1,
  homePhoto3,
  homePhoto5,
}) {
  const sectionRef = useRef(null);
  const desktopRunwayRef = useRef(null);
  const mobileRunwayRef = useRef(null);

  const nodes = useMemo(() => buildCircularList(JOURNEY_CHAPTERS), []);
  const total = nodes.length;

  const [activeNode, setActiveNode] = useState(nodes[0]);
  const [userPinned, setUserPinned] = useState(false);

  const { scrollYProgress: rawProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const scrollProgress = useSpring(rawProgress, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.001,
  });

  const { scrollYProgress: rawDesktopScroll } = useScroll({
    target: desktopRunwayRef,
    offset: ['start 18%', 'end 82%'],
  });
  const desktopBarScale = useTransform(rawDesktopScroll, [0, 1], [0.16, 1]);

  const { scrollYProgress: rawMobileScroll } = useScroll({
    target: mobileRunwayRef,
    offset: ['start 18%', 'end 82%'],
  });
  const mobileBarScale = useTransform(rawMobileScroll, [0, 1], [0.16, 1]);

  useMotionValueEvent(rawDesktopScroll, 'change', (v) => {
    if (window.innerWidth < 1024) return;
    setUserPinned(false);
    const nextIdx = Math.min(total - 1, Math.max(0, Math.floor(v * total)));
    setActiveNode((prev) => (prev.index === nextIdx ? prev : nodes[nextIdx]));
  });

  useMotionValueEvent(rawMobileScroll, 'change', (v) => {
    if (window.innerWidth >= 1024) return;
    setUserPinned(false);
    const nextIdx = Math.min(total - 1, Math.max(0, Math.floor(v * total)));
    setActiveNode((prev) => (prev.index === nextIdx ? prev : nodes[nextIdx]));
  });

  const ghostX = useTransform(scrollProgress, [0, 1], ['8%', '-22%']);

  const photoMap = useMemo(
    () => ({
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
    }),
    [homePhoto1, homePhoto3, homePhoto5]
  );

  const activeChapter = activeNode.data;
  const activePhoto = photoMap[activeChapter.photoKey];

  const handleCycleNext = useCallback(() => {
    setUserPinned(true);
    setActiveNode((prev) => prev.next);
  }, []);

  const handleCyclePrev = useCallback(() => {
    setUserPinned(true);
    setActiveNode((prev) => prev.prev);
  }, []);

  const jumpToChapter = useCallback(
    (idx) => {
      setUserPinned(true);
      setActiveNode(nodes[idx]);
    },
    [nodes]
  );

  const displayProgressScale = userPinned ? (activeNode.index + 1) / total : undefined;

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

      {/* Desktop: Sticky Split Layout — Cards sit stacked directly on top of each other */}
      <div ref={desktopRunwayRef} className="hidden lg:block relative z-10 min-h-[210vh]">
        <div className="lg:sticky lg:top-24 grid lg:grid-cols-12 gap-10 xl:gap-12 items-center">
          <div className="lg:col-span-5">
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

            {/* Interactive 5-Chapter Progress Rail */}
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted tabular-nums">
                <span>
                  0{activeNode.index + 1} / 0{total} &middot; {activeChapter.shortLabel}
                </span>
                <span>2025 &rarr; Today</span>
              </div>
              <div className="h-[3px] w-full bg-ink/10 rounded-full overflow-hidden">
                <motion.div
                  style={{
                    scaleX: displayProgressScale ?? desktopBarScale,
                  }}
                  animate={displayProgressScale !== undefined ? { scaleX: displayProgressScale } : undefined}
                  className="h-full w-full bg-gradient-to-r from-cobalt via-vermilion to-emerald origin-left rounded-full"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {JOURNEY_CHAPTERS.map((chap, idx) => {
                  const isActive = activeNode.index === idx;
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

          <div className="lg:col-span-7">
            <CircularJourneyDeck
              nodes={nodes}
              activeNode={activeNode}
              total={total}
              photoMap={photoMap}
              onCycleNext={handleCycleNext}
              onCyclePrev={handleCyclePrev}
            />
          </div>
        </div>
      </div>

      {/* Mobile & Tablet: Compact Sticky Circular Stack (NOT spread vertically) */}
      <div ref={mobileRunwayRef} className="lg:hidden relative z-10 min-h-[165vh]">
        <div className="sticky top-[74px]">
          <InkReveal className="mb-5">
            <p className="font-hand text-2xl text-cobalt leading-none mb-1.5">
              OUR JOURNEY
            </p>
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-[-0.045em] leading-[0.98] text-ink">
              Every movement starts with a{' '}
              <span className="font-serif italic font-normal text-[1.12em]">
                spark.
              </span>
            </h2>
            <p className="font-serif italic text-xl sm:text-2xl text-ink/85 mt-1">
              Ours started with a purpose.
            </p>
          </InkReveal>

          <div className="flex items-center justify-center mb-5">
            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-paper/92 backdrop-blur-md border border-ink/10 shadow-[0_8px_22px_rgba(14,14,16,0.08)]">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink tabular-nums">
                0{activeNode.index + 1} <span className="text-ink/35">/ 0{total}</span>
              </span>
              <span className="h-3 w-px bg-ink/15" aria-hidden="true" />
              <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                <span>Gap</span>
                <span className="relative w-12 h-[2.5px] bg-ink/12 rounded-full overflow-hidden">
                  <motion.span
                    style={{ scaleX: displayProgressScale ?? mobileBarScale }}
                    className="block h-full w-full bg-gradient-to-r from-cobalt to-vermilion origin-left"
                  />
                </span>
                <span>Community</span>
              </div>
            </div>
          </div>

          <div className="max-w-[420px] mx-auto">
            <CircularJourneyDeck
              nodes={nodes}
              activeNode={activeNode}
              total={total}
              photoMap={photoMap}
              showMobilePhotos
              onCycleNext={handleCycleNext}
              onCyclePrev={handleCyclePrev}
            />
          </div>
        </div>
      </div>

      {/* Signature Closing Line */}
      <InkReveal className="relative z-10 mt-10 sm:mt-14 flex items-center justify-center gap-3 text-center">
        <span className="hidden sm:block h-px w-16 bg-ink/15" />
        <p className="font-sans font-bold text-base sm:text-lg tracking-[-0.02em] text-ink">
          Aarna &mdash; Turning Passions into Profits.
        </p>
        <span className="hidden sm:block h-px w-16 bg-ink/15" />
      </InkReveal>
    </div>
  );
}
