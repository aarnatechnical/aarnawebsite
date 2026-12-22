import { useCallback, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import ScrollInkThread from '../../components/motion/ScrollInkThread';

const BEATS = [
  {
    id: 'problem',
    num: '01',
    label: 'Problem',
    color: '#E03E2D',
    tintClass: 'text-vermilion',
    bgClass: 'bg-vermilion',
    borderClass: 'border-vermilion/35',
    badgeClass: 'bg-vermilion/10 text-vermilion border-vermilion/25',
    title: 'We take on real problems worth solving.',
    bodyStart: 'As an entrepreneurial freelancing club, founders, startups, and brands bring us ',
    highlight: 'real problems',
    bodyEnd: ' — from product bottlenecks and missing brand identities to campaigns that need traction.',
    note: 'client briefs land',
    tags: ['Client Briefs', 'Discovery', 'Strategy'],
    stationAt: 0.14,
  },
  {
    id: 'solve',
    num: '02',
    label: 'Solve',
    color: '#1B49A8',
    tintClass: 'text-cobalt',
    bgClass: 'bg-cobalt',
    borderClass: 'border-cobalt/35',
    badgeClass: 'bg-cobalt/10 text-cobalt border-cobalt/25',
    title: 'Eight wings collaborate to build the solution.',
    bodyStart: 'Design, Technical, Production, SMP, Marketing, Documentation, Hospitality, and Core work as ',
    highlight: 'one agency',
    bodyEnd: ' — turning complex client challenges into sharp products, brand systems, and code.',
    note: '8 wings solving fast',
    tags: ['Design', 'Engineering', 'Media', 'Growth'],
    stationAt: 0.5,
  },
  {
    id: 'profit',
    num: '03',
    label: 'Profit',
    color: '#D4962A',
    tintClass: 'text-ochre',
    bgClass: 'bg-ochre',
    borderClass: 'border-ochre/40',
    badgeClass: 'bg-ochre/12 text-[#9E6C13] border-ochre/30',
    title: 'Deliver real value and turn passion into profit.',
    bodyStart: 'Every shipped deliverable creates measurable results for clients and ',
    highlight: 'real profits',
    bodyEnd: ' for student creators — building paid experience, strong portfolios, and campus entrepreneurship.',
    note: 'value shipped & earned',
    tags: ['Paid Projects', 'Client Impact', 'Portfolios'],
    stationAt: 0.86,
  },
];

const THREAD_GRADIENT = [
  { offset: '0%', color: '#E03E2D' },
  { offset: '48%', color: '#1B49A8' },
  { offset: '100%', color: '#D4962A' },
];

const SPLATTER_VECTORS = [
  { x: -64, y: -46, size: 11, color: '#E03E2D', delay: 0 },
  { x: 68, y: -38, size: 9, color: '#1B49A8', delay: 0.02 },
  { x: -74, y: 24, size: 8, color: '#D4FF3F', delay: 0.03 },
  { x: 56, y: 48, size: 12, color: '#D4962A', delay: 0.01 },
  { x: 6, y: -72, size: 7, color: '#0E0E10', delay: 0.04 },
  { x: -16, y: 66, size: 9, color: '#E03E2D', delay: 0.02 },
];

function StageArtwork({ stageIdx, compact = false }) {
  const dropClass = compact
    ? 'w-full h-full drop-shadow-[0_6px_12px_rgba(14,14,16,0.18)]'
    : 'w-full h-full drop-shadow-[0_24px_34px_rgba(14,14,16,0.2)]';

  if (stageIdx === 0) {
    return (
      <svg viewBox="0 0 280 280" className={dropClass} fill="none" aria-hidden="true">
        <path
          d="M36 196 C 78 242, 168 248, 228 184 C 246 164, 250 124, 218 102"
          stroke="#E03E2D"
          strokeWidth={compact ? 22 : 16}
          strokeLinecap="round"
          strokeOpacity="0.9"
        />
        <g transform="rotate(32 140 132)">
          <path d="M140 28 L192 152 L140 216 L88 152 Z" fill="#0E0E10" />
          <path d="M140 28 L192 152 L140 156 Z" fill="#2A292E" />
          <rect x="116" y="196" width="48" height="30" rx="7" fill="#D4962A" />
          <path d="M140 28 V 126" stroke="#FCFCFA" strokeWidth="4" strokeLinecap="round" />
          <circle cx="140" cy="130" r="10.5" fill="#FCFCFA" />
        </g>
        <circle cx="72" cy="76" r="16" fill="#D4FF3F" stroke="#0E0E10" strokeWidth={compact ? 8 : 5} />
      </svg>
    );
  }

  if (stageIdx === 1) {
    return (
      <svg viewBox="0 0 280 280" className={dropClass} fill="none" aria-hidden="true">
        <path
          d="M42 204 C 92 252, 208 242, 246 154"
          stroke="#1B49A8"
          strokeWidth={compact ? 22 : 16}
          strokeLinecap="round"
          strokeOpacity="0.92"
        />
        <circle cx="140" cy="136" r="88" fill="#0E0E10" />
        <circle cx="140" cy="136" r="70" stroke="#FCFCFA" strokeWidth="3.5" strokeOpacity="0.22" strokeDasharray="10 10" />
        <circle cx="140" cy="84" r="19" fill="#F3F2EE" />
        <circle cx="140" cy="188" r="19" fill="#F3F2EE" />
        <circle cx="88" cy="136" r="19" fill="#F3F2EE" />
        <circle cx="192" cy="136" r="19" fill="#F3F2EE" />
        <circle cx="140" cy="136" r="22" fill="#1B49A8" />
        <circle cx="140" cy="136" r="9" fill="#FCFCFA" />
        <circle cx="218" cy="68" r="16" fill="#E03E2D" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 280" className={dropClass} fill="none" aria-hidden="true">
      <path
        d="M34 198 C 86 240, 178 246, 232 178"
        stroke="#D4962A"
        strokeWidth={compact ? 22 : 16}
        strokeLinecap="round"
        strokeOpacity="0.94"
      />
      {/* Launch paper plane */}
      <g transform="rotate(-10 142 132)">
        <path d="M40 132 L236 56 L176 226 L132 162 Z" fill="#0E0E10" />
        <path d="M40 132 L236 56 L132 162 Z" fill="#2A292E" />
        <path d="M132 162 L236 56 L146 184 Z" fill="#D4962A" />
        <path d="M132 162 L146 184 L122 214 Z" fill="#1B49A8" />
      </g>
      {/* Checkmark stamp badge */}
      <circle cx="210" cy="202" r="26" fill="#D4FF3F" stroke="#0E0E10" strokeWidth={compact ? 9 : 6} />
      <path
        d="M198 202 L207 211 L224 194"
        stroke="#0E0E10"
        strokeWidth={compact ? 11 : 7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BeatPlate({ beat, index, activeIndex, onFocusBeat, innerRef }) {
  const plateRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: plateRef,
    offset: ['start 90%', 'end 20%'],
  });
  const smoothPlate = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    restDelta: 0.001,
  });

  const isActive = activeIndex === index;
  const isPassed = activeIndex > index;

  // Scroll-reactive typography transforms
  const titleY = useTransform(smoothPlate, [0, 0.35, 1], [20, 0, -6]);
  const numFillClip = useTransform(
    smoothPlate,
    [0.08, 0.38],
    ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']
  );

  return (
    <div
      ref={(el) => {
        plateRef.current = el;
        innerRef(el);
      }}
      className="py-4 sm:py-5"
    >
      <motion.div
        role="button"
        tabIndex={0}
        onClick={() => onFocusBeat(index)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onFocusBeat(index);
          }
        }}
        animate={{
          opacity: isActive ? 1 : isPassed ? 0.62 : 0.44,
          scale: isActive ? 1 : 0.982,
          x: isActive ? 0 : 4,
        }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        className={`relative rounded-[22px] p-5 sm:p-7 border text-left cursor-pointer transition-colors duration-300 ${
          isActive
            ? `bg-paper ${beat.borderClass} shadow-[0_22px_50px_rgba(14,14,16,0.08)]`
            : 'bg-paper/45 border-ink/8 hover:bg-paper/80 hover:border-ink/18'
        }`}
      >
        {/* Minimal architectural corner ticks on active drafting plate */}
        {isActive && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2.5 right-3 font-sans text-[10px] font-bold text-ink/25 select-none"
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-3 font-sans text-[10px] font-bold text-ink/25 select-none"
            >
              +
            </span>
            <motion.span
              layoutId="act2-active-bar"
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className={`absolute left-0 top-5 bottom-5 w-[3.5px] rounded-r-full ${beat.bgClass}`}
            />
          </>
        )}

        {/* Top Row: Hollow-to-Solid Serif Number + Phase Badge + Handwritten Note */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-3">
            {/* Scroll-filling Ink Numeral */}
            <div className="relative font-serif italic text-4xl sm:text-[46px] leading-none tabular-nums select-none">
              <span
                aria-hidden="true"
                style={{
                  WebkitTextStroke: `1.2px ${isActive || isPassed ? beat.color : '#0E0E10'}`,
                  color: 'transparent',
                  opacity: isActive || isPassed ? 0.48 : 0.25,
                }}
              >
                {beat.num}
              </span>
              <motion.span
                aria-hidden="true"
                style={{
                  clipPath: numFillClip,
                  color: beat.color,
                }}
                className="absolute inset-0"
              >
                {beat.num}
              </motion.span>
            </div>

            <span
              className={`px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-[0.18em] ${
                isActive ? beat.badgeClass : 'bg-paper-soft text-ink-muted border-ink/10'
              }`}
            >
              {beat.label}
            </span>
          </div>

          <span
            className={`font-hand text-[19px] sm:text-xl leading-none transition-opacity duration-300 ${
              isActive ? `${beat.tintClass} opacity-100` : 'text-ink-muted opacity-0 sm:opacity-45'
            }`}
          >
            {beat.note}
          </span>
        </div>

        {/* Scroll-Reactive Headline */}
        <motion.h3
          style={{ y: titleY }}
          className="font-sans font-extrabold text-[1.22rem] sm:text-[1.55rem] tracking-[-0.03em] text-ink leading-[1.15]"
        >
          {beat.title}
        </motion.h3>

        {/* Body copy with animated hand-drawn underline on key phrase */}
        <p className="text-[13.5px] sm:text-[15px] text-ink-muted mt-2.5 leading-relaxed max-w-xl">
          {beat.bodyStart}
          <span className="relative inline-block font-semibold text-ink">
            <span>{beat.highlight}</span>
            <svg
              viewBox="0 0 120 12"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -bottom-1 left-0 w-full h-2.5 overflow-visible"
              aria-hidden="true"
            >
              <motion.path
                d="M2 8 Q 34 2, 64 7 T 118 5"
                fill="none"
                stroke={beat.color}
                strokeWidth="2.8"
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: isActive || isPassed ? 1 : 0, opacity: isActive || isPassed ? 0.92 : 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
          </span>
          {beat.bodyEnd}
        </p>
      </motion.div>
    </div>
  );
}

export default function HowWeWorkSection() {
  const sectionRef = useRef(null);
  const beatRefs = useRef([]);
  const [scrollStage, setScrollStage] = useState(0);
  const [manualOffset, setManualOffset] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [isTapping, setIsTapping] = useState(false);

  const { scrollYProgress: rawProgress } = useScroll({
    target: sectionRef,
    offset: ['start 72%', 'end 40%'],
  });
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  // Scroll-velocity driven flywheel rotation on the orbital accent ring!
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVel = useSpring(scrollVelocity, { stiffness: 120, damping: 24 });
  const orbitDeg = useMotionValue(0);

  useAnimationFrame((_, delta) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const dt = Math.min(delta, 40) / 1000;
    const vel = smoothVel.get();
    const spin = 10 + Math.min(Math.abs(vel) * 0.14, 180) * (vel >= 0 ? 1 : -1);
    orbitDeg.set(orbitDeg.get() + spin * dt);
  });

  useMotionValueEvent(rawProgress, 'change', (v) => {
    const next = v > 0.68 ? 2 : v > 0.34 ? 1 : 0;
    setScrollStage((prev) => {
      if (prev !== next) {
        setManualOffset(0);
        return next;
      }
      return prev;
    });
  });

  const activeIndex = (scrollStage + manualOffset) % 3;
  const activeBeat = BEATS[activeIndex];

  // Scroll-reactive typography transforms for the sticky left headline
  const roughInkY = useTransform(smoothProgress, [0, 0.4], [14, 0]);
  const roughInkOpacity = useTransform(smoothProgress, [0, 0.25], [0.55, 1]);
  const impactFillClip = useTransform(
    smoothProgress,
    [0.06, 0.62],
    ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)']
  );
  const limeSweepScale = useTransform(smoothProgress, [0.64, 0.88], [0, 1]);

  // Ghosted giant background phase word drifting horizontally on scroll
  const ghostX = useTransform(smoothProgress, [0, 1], ['8%', '-14%']);

  // 3 segmented bar scales
  const seg0Scale = useTransform(smoothProgress, [0, 0.34], [0.15, 1]);
  const seg1Scale = useTransform(smoothProgress, [0.32, 0.68], [0, 1]);
  const seg2Scale = useTransform(smoothProgress, [0.66, 0.96], [0, 1]);
  const segScales = [seg0Scale, seg1Scale, seg2Scale];

  const handleTapEmblem = useCallback(() => {
    setManualOffset((prev) => (prev + 1) % 3);
    setBurstKey((k) => k + 1);
    setIsTapping(true);
    window.setTimeout(() => setIsTapping(false), 380);
  }, []);

  const jumpToBeat = useCallback((idx) => {
    setManualOffset(0);
    setScrollStage(idx);
    const el = beatRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const stations = BEATS.map((b, i) => ({
    id: b.id,
    at: b.stationAt,
    color: b.color,
    active: activeIndex === i,
    passed: activeIndex > i,
  }));

  return (
    <div
      ref={sectionRef}
      className="grid-paper-soft border-y border-ink/8 py-20 sm:py-28 relative overflow-x-clip"
    >
      {/* Ghosted kinetic background phase word */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden z-0"
      >
        <AnimatePresence mode="wait">
          <motion.p
            key={activeBeat.id}
            style={{ x: ghostX, color: activeBeat.color }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 0.055, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="font-sans font-extrabold uppercase text-[clamp(5.2rem,22vw,16rem)] tracking-[-0.06em] leading-none whitespace-nowrap text-center"
          >
            {activeBeat.label}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start relative z-10">
        {/* LEFT COLUMN — Reactive Headline + Segmented Step Bar + Desktop 3-Stage Morph Emblem */}
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <p className="font-hand text-2xl text-vermilion leading-none mb-2">
            02 / how we work
          </p>

          <h2 className="font-sans font-extrabold text-[clamp(2rem,8.4vw,3.15rem)] tracking-[-0.045em] leading-[0.99] text-ink">
            <motion.span
              style={{ y: roughInkY, opacity: roughInkOpacity }}
              className="block will-change-transform"
            >
              Real problems to
            </motion.span>

            {/* Layered outline → scroll-wiped solid ink fill + lime highlighter at Profit! */}
            <span className="relative inline-block font-serif italic font-normal text-[1.12em] tracking-[-0.015em] mt-0.5 pr-1">
              <motion.span
                aria-hidden="true"
                style={{ scaleX: limeSweepScale }}
                className="pointer-events-none absolute -left-1.5 -right-1 bottom-[0.06em] h-[0.34em] origin-left rounded-full bg-[#D4FF3F] -rotate-[0.8deg]"
              />
              <span
                aria-hidden="true"
                style={{
                  WebkitTextStroke: '1.15px #0E0E10',
                  color: 'transparent',
                }}
                className="relative z-10 opacity-45"
              >
                real profits.
              </span>
              <motion.span
                style={{ clipPath: impactFillClip }}
                className="absolute inset-0 z-10 text-ink pr-1"
              >
                real profits.
              </motion.span>
            </span>
          </h2>

          {/* Interactive 3-Segment Progress Bar (click/tap to jump straight to any beat!) */}
          <div className="mt-6 grid grid-cols-3 gap-2 max-w-[290px]">
            {BEATS.map((beat, idx) => (
              <button
                key={beat.id}
                type="button"
                onClick={() => jumpToBeat(idx)}
                className="group text-left cursor-pointer focus:outline-none"
                aria-label={`Jump to ${beat.num} ${beat.label}`}
              >
                <div className="h-[3.5px] w-full bg-ink/10 rounded-full overflow-hidden">
                  <motion.div
                    style={{ scaleX: segScales[idx], backgroundColor: beat.color }}
                    className="h-full w-full origin-left rounded-full"
                  />
                </div>
                <span
                  className={`block mt-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] transition-colors ${
                    activeIndex === idx ? beat.tintClass : 'text-ink-muted group-hover:text-ink'
                  }`}
                >
                  {beat.num} {beat.label}
                </span>
              </button>
            ))}
          </div>

          {/* Desktop Interactive 3-Stage Morphing Studio Emblem + Ink Splatter */}
          <div className="hidden lg:flex flex-col items-start mt-9">
            <div className="relative w-56 h-56 flex items-center justify-center">
              {/* Velocity-driven rotating orbital drafting ring */}
              <motion.svg
                viewBox="0 0 220 220"
                style={{ rotate: orbitDeg }}
                className="pointer-events-none absolute inset-0 w-full h-full will-change-transform"
                aria-hidden="true"
              >
                <circle
                  cx="110"
                  cy="110"
                  r="102"
                  stroke={activeBeat.color}
                  strokeOpacity="0.26"
                  strokeWidth="1.5"
                  strokeDasharray="6 10"
                  fill="none"
                />
                <circle cx="110" cy="8" r="5" fill={activeBeat.color} />
                <circle cx="212" cy="110" r="3" fill="#0E0E10" fillOpacity="0.45" />
              </motion.svg>

              {/* Ink splatter burst particles on tap */}
              {burstKey > 0 && (
                <div key={burstKey} className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
                  {SPLATTER_VECTORS.map((drop, i) => (
                    <motion.span
                      key={i}
                      initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                      animate={{ x: drop.x, y: drop.y, scale: [0, 1.15, 0.4], opacity: [1, 1, 0] }}
                      transition={{ duration: 0.56, delay: drop.delay, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        width: drop.size,
                        height: drop.size,
                        backgroundColor: drop.color,
                      }}
                      className="absolute rounded-full"
                    />
                  ))}
                </div>
              )}

              {/* Clickable morphing artwork stage */}
              <motion.button
                type="button"
                onClick={handleTapEmblem}
                whileHover={{ scale: 1.06, rotate: 2 }}
                whileTap={{ scale: 0.88, rotate: -10 }}
                animate={isTapping ? { scale: [1, 0.9, 1.08, 1] } : undefined}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                aria-label="Morph studio emblem"
                className="relative z-10 w-44 h-44 cursor-pointer focus:outline-none"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeIndex}
                    initial={{ opacity: 0, scale: 0.72, rotate: -26 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.74, rotate: 22 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                    className="w-full h-full"
                  >
                    <StageArtwork stageIdx={activeIndex} />
                  </motion.div>
                </AnimatePresence>
              </motion.button>
            </div>

            <div className="mt-2 flex items-center gap-3 pl-2">
              <button
                type="button"
                onClick={handleTapEmblem}
                className="px-3 py-1 rounded-full bg-paper border border-ink/12 shadow-[0_6px_16px_rgba(14,14,16,0.06)] text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted hover:text-ink hover:border-ink/30 transition-colors cursor-pointer"
              >
                Tap to morph &amp; splash
              </button>
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeBeat.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className={`font-hand text-xl leading-none ${activeBeat.tintClass}`}
                >
                  {activeBeat.note}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Mobile Pinned Mini-Stage + Living Ink Thread + Interactive Drafting Plates */}
        <div className="lg:col-span-7 relative">
          {/* Mobile-Only Pinned Studio Status Bar (keeps morphing emblem visible while scrolling 01 → 03!) */}
          <div className="lg:hidden sticky top-[70px] z-30 mb-5">
            <div className="rounded-2xl bg-paper/92 backdrop-blur-md border border-ink/10 shadow-[0_14px_30px_rgba(14,14,16,0.09)] px-3 py-2 flex items-center gap-3">
              <motion.button
                type="button"
                onClick={handleTapEmblem}
                whileTap={{ scale: 0.85, rotate: -14 }}
                aria-label="Morph studio icon"
                className="relative w-11 h-11 rounded-xl bg-paper-soft border border-ink/8 flex items-center justify-center shrink-0 p-1 overflow-visible cursor-pointer"
              >
                {burstKey > 0 && (
                  <div key={burstKey} className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    {SPLATTER_VECTORS.slice(0, 4).map((drop, i) => (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                        animate={{ x: drop.x * 0.48, y: drop.y * 0.48, scale: [0, 1, 0], opacity: [1, 1, 0] }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          width: 6,
                          height: 6,
                          backgroundColor: drop.color,
                        }}
                        className="absolute rounded-full"
                      />
                    ))}
                  </div>
                )}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeIndex}
                    initial={{ opacity: 0, scale: 0.6, rotate: -22 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.6, rotate: 20 }}
                    transition={{ type: 'spring', stiffness: 340, damping: 22 }}
                    className="w-full h-full"
                  >
                    <StageArtwork stageIdx={activeIndex} compact />
                  </motion.div>
                </AnimatePresence>
              </motion.button>

              <div className="min-w-0 flex-1 leading-tight">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase tracking-[0.16em] ${activeBeat.tintClass}`}>
                    {activeBeat.num} &middot; {activeBeat.label}
                  </span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeBeat.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.22 }}
                    className="font-hand text-[17px] text-ink/85 truncate leading-snug"
                  >
                    {activeBeat.note}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 pr-0.5">
                {BEATS.map((beat, idx) => (
                  <button
                    key={`m-dot-${beat.id}`}
                    type="button"
                    onClick={() => jumpToBeat(idx)}
                    aria-label={`Jump to ${beat.label}`}
                    style={{
                      backgroundColor: activeIndex === idx ? beat.color : 'rgba(14,14,16,0.14)',
                    }}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      activeIndex === idx ? 'w-5' : 'w-2'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Living Thread + Elevated Drafting Beat Cards */}
          <div className="relative pl-9 sm:pl-14">
            <ScrollInkThread
              gradientStops={THREAD_GRADIENT}
              showBead
              stations={stations}
              progressOverride={smoothProgress}
              activeColor={activeBeat.color}
              className="absolute left-0 top-6 bottom-6 w-7 sm:w-9"
            />

            <div className="flex flex-col">
              {BEATS.map((beat, idx) => (
                <BeatPlate
                  key={beat.id}
                  beat={beat}
                  index={idx}
                  activeIndex={activeIndex}
                  onFocusBeat={jumpToBeat}
                  innerRef={(el) => {
                    beatRefs.current[idx] = el;
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
