import { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import gsap from 'gsap';
import {
  AARNA_VBIT_URL,
  ARCHIVE_PHOTOS,
  HERO_PHOTOS,
  JOURNEY_PHOTOS,
  VBIT_CAMPUS_PHOTO,
  VBIT_OFFICIAL_URL,
} from '../../data/homePhotos';
import AchievementsSection from './AchievementsSection';
import CampusMapSection from './CampusMapSection';
import HowWeWorkSection from './HowWeWorkSection';
import PassionDeckSection from './PassionDeckSection';
import SocialCircleSection from './SocialCircleSection';
import InkReveal from '../../components/motion/InkReveal';
import PaperGliderLaunch from '../../components/motion/PaperGliderLaunch';

const HERO_CARDS_LEFT = [
  {
    id: 'hero-card-1',
    note: 'first build sprint. still proud!',
    wingId: 'core',
    wingLabel: 'Core Team',
    defaultImg: HERO_PHOTOS['hero-card-1'].src,
    fallback: HERO_PHOTOS['hero-card-1'].fallback,
    alt: HERO_PHOTOS['hero-card-1'].alt,
    aspect: HERO_PHOTOS['hero-card-1'].aspect,
    restRotate: -6,
    burstFrom: { x: 320, y: 175, rotate: -18, scale: 0.28 },
    scrollTo: { x: -58, y: -135, rotate: -9 },
    posClass: 'top-2 left-3 xl:left-5 w-[211px] lg:w-[230px] xl:w-[264px]',
    noteClass: 'top-5 left-[248px] xl:left-[288px]',
    arrowDir: 'left',
    delay: 0.22,
  },
  {
    id: 'hero-card-2',
    note: 'Friday coworking with the crew',
    wingId: 'design',
    wingLabel: 'Design Team',
    defaultImg: HERO_PHOTOS['hero-card-2'].src,
    fallback: HERO_PHOTOS['hero-card-2'].fallback,
    alt: HERO_PHOTOS['hero-card-2'].alt,
    aspect: HERO_PHOTOS['hero-card-2'].aspect,
    restRotate: 4,
    burstFrom: { x: 280, y: 18, rotate: 16, scale: 0.24 },
    scrollTo: { x: -42, y: -88, rotate: 7 },
    posClass: 'top-[33%] left-3 xl:left-5 w-[204px] lg:w-[221px] xl:w-[252px]',
    noteClass: 'top-[55.5%] left-6 xl:left-10',
    arrowDir: 'up-left',
    delay: 0.3,
  },
  {
    id: 'hero-card-3',
    note: 'came with an idea, left with a film',
    wingId: 'production',
    wingLabel: 'Production Team',
    disableLink: true,
    imgPosition: 'object-[19%_center]',
    defaultImg: HERO_PHOTOS['hero-card-3'].src,
    fallback: HERO_PHOTOS['hero-card-3'].fallback,
    alt: HERO_PHOTOS['hero-card-3'].alt,
    aspect: HERO_PHOTOS['hero-card-3'].aspect,
    restRotate: -3.5,
    burstFrom: { x: 310, y: -165, rotate: -15, scale: 0.28 },
    scrollTo: { x: -64, y: -48, rotate: -8 },
    posClass: 'bottom-4 left-3 xl:left-5 w-[211px] lg:w-[230px] xl:w-[264px]',
    noteClass: 'bottom-2 left-[244px] xl:left-[288px]',
    arrowDir: 'down-left',
    delay: 0.38,
  },
];

const HERO_CARDS_RIGHT = [
  {
    id: 'hero-card-4',
    note: 'Turning Passions into Profits',
    wingId: 'events',
    wingLabel: 'Events',
    isRoute: true,
    defaultImg: HERO_PHOTOS['hero-card-4'].src,
    fallback: HERO_PHOTOS['hero-card-4'].fallback,
    alt: HERO_PHOTOS['hero-card-4'].alt,
    aspect: HERO_PHOTOS['hero-card-4'].aspect,
    restRotate: 5.5,
    burstFrom: { x: -320, y: 175, rotate: 18, scale: 0.28 },
    scrollTo: { x: 58, y: -135, rotate: 9 },
    posClass: 'top-0 right-4 xl:right-6 w-[149px] lg:w-[158px] xl:w-[186px]',
    noteClass: 'top-4 right-[180px] xl:right-[218px] text-right',
    arrowDir: 'right',
    delay: 0.25,
  },
  {
    id: 'hero-card-5',
    note: 'creating on our own terms',
    wingId: 'smp',
    wingLabel: 'SMP Team',
    defaultImg: HERO_PHOTOS['hero-card-5'].src,
    fallback: HERO_PHOTOS['hero-card-5'].fallback,
    alt: HERO_PHOTOS['hero-card-5'].alt,
    aspect: HERO_PHOTOS['hero-card-5'].aspect,
    restRotate: -3.5,
    burstFrom: { x: -280, y: 18, rotate: -16, scale: 0.24 },
    scrollTo: { x: 42, y: -88, rotate: -7 },
    posClass: 'top-[44%] right-3 xl:right-5 w-[209px] lg:w-[223px] xl:w-[254px]',
    noteClass: 'top-[71%] right-[192px] xl:right-[230px] text-right',
    arrowDir: 'right',
    delay: 0.33,
  },
  {
    id: 'hero-card-6',
    note: 'came for the sprint, stayed for the people',
    wingId: 'gallery',
    wingLabel: 'Gallery',
    isRoute: true,
    defaultImg: HERO_PHOTOS['hero-card-6'].src,
    fallback: HERO_PHOTOS['hero-card-6'].fallback,
    alt: HERO_PHOTOS['hero-card-6'].alt,
    aspect: HERO_PHOTOS['hero-card-6'].aspect,
    restRotate: 3.5,
    burstFrom: { x: -310, y: -165, rotate: 15, scale: 0.28 },
    scrollTo: { x: 64, y: -48, rotate: 8 },
    posClass: 'bottom-4 right-3 xl:right-5 w-[211px] lg:w-[230px] xl:w-[264px]',
    noteClass: 'bottom-2 right-[244px] xl:right-[288px] text-right',
    arrowDir: 'down-right',
    delay: 0.41,
  },
];

const CLUB_IDENTITY_PILLARS = [
  {
    id: 'mission',
    num: '01',
    label: 'Our Mission',
    accentClass: 'text-vermilion',
    dotClass: 'bg-vermilion',
    title: 'Skills into thriving opportunities.',
    body: 'Our mission is to empower students to harness their skills and passions, transforming them into thriving professional opportunities. We strive to inspire growth that is both personal and professional, paving the way for fulfilling careers and impactful contributions to the world.',
  },
  {
    id: 'vision',
    num: '02',
    label: 'Our Vision',
    accentClass: 'text-emerald',
    dotClass: 'bg-emerald',
    title: 'Igniting financial independence.',
    body: 'Our vision is to ignite the spark of potential in students, empowering them to embark on a journey toward financial independence. We cultivate a thriving ecosystem of innovation and freelancing, nurturing a culture where creativity and ambition flourish across both technical and non-technical enthusiasts.',
  },
];

function handlePhotoFallback(fallbackUrl) {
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

function DoodleSparkle({ className = '', delay = 0 }) {
  return (
    <motion.svg
      viewBox="0 0 28 28"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
      animate={{ scale: [0.88, 1.08, 0.88], rotate: [-4, 6, -4], opacity: [0.65, 1, 0.65] }}
      transition={{ duration: 4.2, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M14 2 L16.2 11.8 L26 14 L16.2 16.2 L14 26 L11.8 16.2 L2 14 L11.8 11.8 Z"
        stroke="#0E0E10"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

function CurvedNote({ note, arrowDir = 'left', scrollProgress, introReady = true, className = '' }) {
  const noteOpacity = useTransform(scrollProgress, [0, 0.36], [1, 0]);
  const noteY = useTransform(scrollProgress, [0, 0.4], [0, -26]);

  const isUp = arrowDir === 'up-left' || arrowDir === 'up-right';
  const isRightSide = arrowDir === 'right' || arrowDir === 'down-right' || arrowDir === 'up-right';
  const isDownFlip = arrowDir === 'down-left' || arrowDir === 'down-right';

  return (
    <motion.div
      style={{ opacity: noteOpacity, y: noteY }}
      className={`pointer-events-none select-none z-10 ${className}`}
      aria-hidden="true"
    >
      <motion.div
        data-glider-wake
        initial={{ scale: 0.9, y: 10 }}
        animate={introReady ? { scale: 1, y: 0 } : { scale: 0.9, y: 10 }}
        transition={{ delay: 0.14, duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className={`flex items-center gap-1.5 ${
          isUp
            ? arrowDir === 'up-right'
              ? 'flex-row-reverse items-start'
              : 'flex-row items-start'
            : isRightSide
              ? 'flex-row-reverse'
              : 'flex-row'
        }`}
      >
        {isUp ? (
          <svg
            viewBox="0 0 28 36"
            fill="none"
            className={`w-6 h-7 shrink-0 -mt-2 text-ink/75 ${
              arrowDir === 'up-right' ? 'scale-x-[-1]' : ''
            }`}
          >
            <path
              d="M22 33 C 14 23, 12 14, 13 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M8 9 L 13 3.5 L 18 9.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 38 24"
            fill="none"
            className={`w-7 h-5 shrink-0 text-ink/75 ${isRightSide ? 'scale-x-[-1]' : ''} ${
              isDownFlip ? 'scale-y-[-1]' : ''
            }`}
          >
            <path
              d="M35 6 C 24 18, 14 19, 4 11"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M9 9 L 3.5 11 L 6 17"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        <span className="font-hand text-[19px] leading-[1.08] text-ink/90 max-w-[132px]">
          {note}
        </span>
      </motion.div>
    </motion.div>
  );
}

/* Desktop card with 3 independent layers:
   1. Outer: scroll-linked radial drift & rotation
   2. Middle: burst-out-from-behind-the-quote refresh spring
   3. Inner: hover/tap straighten & lift */
function BurstCollageCard({ card, src, onOpen, scrollProgress, cursorX, cursorY, introReady = true }) {
  const sX = useTransform(scrollProgress, [0, 1], [0, card.scrollTo.x]);
  const sY = useTransform(scrollProgress, [0, 1], [0, card.scrollTo.y]);
  const sRot = useTransform(scrollProgress, [0, 1], [0, card.scrollTo.rotate]);

  return (
    <motion.div
      data-glider-wake
      style={{ x: sX, y: sY, rotate: sRot }}
      className={`pointer-events-auto absolute z-10 hover:z-40 ${card.posClass}`}
    >
      <motion.div style={{ x: cursorX, y: cursorY }}>
        <motion.div
          initial={{
            x: card.burstFrom.x * 0.45,
            y: card.burstFrom.y * 0.45,
            scale: 0.72,
            rotate: card.burstFrom.rotate * 0.65,
          }}
          animate={
            introReady
              ? {
                  x: 0,
                  y: 0,
                  scale: 1,
                  rotate: card.restRotate,
                }
              : {
                  x: card.burstFrom.x * 0.45,
                  y: card.burstFrom.y * 0.45,
                  scale: 0.72,
                  rotate: card.burstFrom.rotate * 0.65,
                }
          }
          transition={{
            x: { type: 'spring', stiffness: 170, damping: 18, mass: 0.85, delay: card.delay * 0.35 },
            y: { type: 'spring', stiffness: 170, damping: 18, mass: 0.85, delay: card.delay * 0.35 },
            scale: { type: 'spring', stiffness: 200, damping: 18, mass: 0.8, delay: card.delay * 0.35 },
            rotate: { type: 'spring', stiffness: 170, damping: 17, delay: card.delay * 0.35 },
          }}
        >
          <motion.div
            whileHover={{ rotate: -card.restRotate, scale: 1.08, y: -8 }}
            whileTap={onOpen ? { scale: 0.95 } : undefined}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className={`photo-slot group relative rounded-[18px] bg-white p-1.5 shadow-[0_18px_40px_rgba(14,14,16,0.13)] border border-ink/8 ${
              onOpen ? 'cursor-pointer' : 'cursor-default'
            }`}
            onClick={onOpen}
            role={onOpen ? 'button' : undefined}
            tabIndex={onOpen ? 0 : undefined}
            onKeyDown={
              onOpen
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpen();
                    }
                  }
                : undefined
            }
            aria-label={onOpen ? `Open ${card.wingLabel}` : undefined}
          >
            <div className={`relative ${card.aspect} rounded-[12px] overflow-hidden bg-paper-soft`}>
              <img
                id={card.id}
                src={src}
                alt={card.alt || card.note}
                draggable={false}
                className={`w-full h-full object-cover ${card.imgPosition || 'object-center'} group-hover:scale-105 transition-transform duration-500`}
                onError={handlePhotoFallback(card.fallback)}
              />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// Symmetric fanned-arc slots & elastic parting choreography matched to
// the landonorris-off-track [data-social-callout="wrap"] deck.
const MOBILE_FAN_SLOTS_SM = [
  { x: -136, y: 34, rotation: -18, scale: 0.7756, zIndex: 1 },
  { x: -86, y: 18, rotation: -11, scale: 0.8498, zIndex: 2 },
  { x: -30, y: 2, rotation: -3.5, scale: 0.96, zIndex: 10 },
  { x: 30, y: 2, rotation: 3.5, scale: 0.96, zIndex: 9 },
  { x: 86, y: 18, rotation: 11, scale: 0.8498, zIndex: 2 },
  { x: 136, y: 34, rotation: 18, scale: 0.7756, zIndex: 1 },
];

const MOBILE_FAN_SLOTS_MD = [
  { x: -158, y: 36, rotation: -20, scale: 0.7756, zIndex: 1 },
  { x: -100, y: 19, rotation: -12, scale: 0.8498, zIndex: 2 },
  { x: -34, y: 2, rotation: -4, scale: 0.96, zIndex: 10 },
  { x: 34, y: 2, rotation: 4, scale: 0.96, zIndex: 9 },
  { x: 100, y: 19, rotation: 12, scale: 0.8498, zIndex: 2 },
  { x: 158, y: 36, rotation: 20, scale: 0.7756, zIndex: 1 },
];

function getFanSlots() {
  if (typeof window !== 'undefined' && window.innerWidth >= 640) {
    return MOBILE_FAN_SLOTS_MD;
  }
  return MOBILE_FAN_SLOTS_SM;
}

function MobileHeroImageWindow({ card, onClose }) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (card) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [card]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e) => {
      pressedOutsideRef.current = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        dialog.close();
      }
      pressedOutsideRef.current = false;
    };
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="mob-hero-dialog-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="mobile-hero-dialog m-auto w-[min(94vw,440px)] h-[min(82dvh,640px)] max-w-none max-h-none p-0 rounded-[26px] bg-[#0e0e10] text-paper border border-white/15 shadow-[0_28px_72px_rgba(0,0,0,0.65)] overflow-hidden"
    >
      {card && (
        <div className="relative w-full h-full overflow-hidden bg-[#121216]">
          <img
            src={card.defaultImg}
            alt={card.alt || card.note}
            onError={handlePhotoFallback(card.fallback)}
            className={`absolute inset-0 w-full h-full object-cover ${card.imgPosition || 'object-center'}`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35"
          />
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close photo preview"
            className="absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-full bg-black/55 hover:bg-vermilion text-white border border-white/25 backdrop-blur-md flex items-center justify-center text-xl leading-none transition-colors cursor-pointer"
          >
            &times;
          </button>
          <div className="absolute inset-x-0 bottom-0 z-10 p-5">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#D4FF3F] mb-2">
              {card.wingLabel}
            </span>
            <h2
              id="mob-hero-dialog-title"
              className="font-hand text-2xl text-white leading-snug"
            >
              {card.note}
            </h2>
            <p className="text-xs text-white/80 mt-1 leading-relaxed">
              {card.alt}
            </p>
          </div>
        </div>
      )}
    </dialog>
  );
}

function MobileHeroFan({ cards, onOpenCard, introReady = true }) {
  const wrapRef = useRef(null);
  const cardRefs = useRef([]);
  const activeIndexRef = useRef(null);
  const leaveTimerRef = useRef(null);
  const introTlRef = useRef(null);

  const resetDeck = useCallback(() => {
    const slots = getFanSlots();
    const els = cardRefs.current.filter(Boolean);
    if (!els.length) return;
    const center = (els.length - 1) / 2;

    const ordered = els
      .map((el, index) => ({ el, index, distance: Math.abs(index - center) }))
      .sort((a, b) => a.distance - b.distance);

    const tl = gsap.timeline();
    ordered.forEach(({ el, index, distance }) => {
      const slot = slots[index] || slots[2];
      el.style.zIndex = String(slot.zIndex);
      tl.to(
        el,
        {
          xPercent: -50,
          x: slot.x,
          y: slot.y,
          scale: slot.scale,
          rotation: slot.rotation,
          duration: 0.5,
          ease: 'elastic.out(1, 0.75)',
          overwrite: 'auto',
        },
        distance * 0.02
      );
    });
  }, []);

  const fanAroundCard = useCallback((activeIdx) => {
    const slots = getFanSlots();
    const els = cardRefs.current.filter(Boolean);
    if (!els.length) return;
    const center = (els.length - 1) / 2;
    const lastIdx = els.length - 1;
    const pushBase = typeof window !== 'undefined' && window.innerWidth >= 640 ? 42 : 34;

    const ordered = els
      .map((el, index) => ({ el, index, distance: Math.abs(index - activeIdx) }))
      .sort((a, b) => {
        if (a.index === activeIdx) return -1;
        if (b.index === activeIdx) return 1;
        return a.distance - b.distance;
      });

    const tl = gsap.timeline();
    ordered.forEach(({ el, index, distance }) => {
      const slot = slots[index] || slots[2];
      const isActive = index === activeIdx;
      const isLeft = index < activeIdx;
      const isLast = index === lastIdx;
      const h = (index - center) / center;
      const p = 1 - Math.abs(h);
      const c = 1 + 0.2 * Math.max(0, 3 - distance);

      if (isActive) {
        el.style.zIndex = '30';
        tl.to(
          el,
          {
            xPercent: -50,
            x: slot.x,
            y: slot.y - 28,
            scale: slot.scale * 1.1,
            rotation: slot.rotation,
            duration: 0.5,
            ease: 'elastic.out(1, 0.75)',
            overwrite: 'auto',
          },
          distance * 0.02
        );
      } else if (isLeft) {
        el.style.zIndex = String(slot.zIndex);
        const push = pushBase * p * c;
        const extraRot = -3 * (1 / (distance + 1));
        tl.to(
          el,
          {
            xPercent: -50,
            x: slot.x - push,
            y: slot.y,
            scale: slot.scale,
            rotation: slot.rotation + extraRot,
            duration: 0.5,
            ease: 'elastic.out(1, 0.75)',
            overwrite: 'auto',
          },
          distance * 0.02
        );
      } else {
        el.style.zIndex = String(slot.zIndex);
        const push = isLast ? 0 : pushBase * p * c;
        const extraRot = 3 * (1 / (distance + 1));
        tl.to(
          el,
          {
            xPercent: -50,
            x: slot.x + push,
            y: slot.y + (isLast ? -10 : 0),
            scale: slot.scale,
            rotation: slot.rotation + extraRot,
            duration: 0.5,
            ease: 'elastic.out(1, 0.75)',
            overwrite: 'auto',
          },
          distance * 0.02
        );
      }
    });
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const els = cardRefs.current.filter(Boolean);
    if (!wrap || !els.length) return undefined;

    const ctx = gsap.context(() => {
      const slots = getFanSlots();
      gsap.set(els, {
        xPercent: -50,
        x: (i) => (slots[i] || slots[2]).x * 0.5,
        y: 34,
        scale: 0.92,
        rotation: (i) => (slots[i] || slots[2]).rotation * 0.55,
        transformOrigin: 'center center',
      });
      els.forEach((el, i) => {
        el.style.zIndex = String((slots[i] || slots[2]).zIndex);
      });

      if (!introReady) return;

      const tl = gsap.timeline({
        onComplete: () => {
          introTlRef.current = null;
        },
      });
      introTlRef.current = tl;
      tl.to(els, {
        x: (i) => (slots[i] || slots[2]).x,
        y: (i) => (slots[i] || slots[2]).y,
        scale: (i) => (slots[i] || slots[2]).scale,
        rotation: (i) => (slots[i] || slots[2]).rotation,
        duration: 0.78,
        ease: 'elastic.out(1, 0.78)',
        stagger: { amount: 0.16, from: 'center' },
      });
    }, wrap);

    const handleResize = () => {
      if (activeIndexRef.current === null) {
        resetDeck();
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (introTlRef.current) {
        introTlRef.current.kill();
        introTlRef.current = null;
      }
      if (leaveTimerRef.current) {
        clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
      ctx.revert();
    };
  }, [introReady, resetDeck]);

  const handleCardEnter = (index) => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (introTlRef.current) {
      introTlRef.current.kill();
      introTlRef.current = null;
    }
    activeIndexRef.current = index;
    fanAroundCard(index);
  };

  const handleCardLeave = (index) => {
    if (activeIndexRef.current !== index) return;
    leaveTimerRef.current = setTimeout(() => {
      if (activeIndexRef.current === index) {
        activeIndexRef.current = null;
        resetDeck();
      }
      leaveTimerRef.current = null;
    }, 50);
  };

  const handleWrapLeave = () => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (activeIndexRef.current === null) return;
    activeIndexRef.current = null;
    resetDeck();
  };

  return (
    <div className="lg:hidden mt-8 w-full max-w-[460px] mx-auto">
      <motion.div
        data-glider-wake
        initial={{ y: 10 }}
        animate={introReady ? { y: 0 } : { y: 10 }}
        transition={{ delay: 0.15, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center justify-center gap-1.5 mb-2"
      >
        <span className="font-hand text-[22px] text-ink/90 leading-none">
          Turning Passions into Profits
        </span>
        <span className="text-base leading-none" aria-hidden="true">
          &#128064;
        </span>
      </motion.div>

      <div
        ref={wrapRef}
        data-social-callout="wrap"
        onPointerLeave={handleWrapLeave}
        className="relative h-[205px] sm:h-[235px] w-full flex items-end justify-center overflow-visible"
      >
        {cards.map((card, i) => (
          <button
            key={`mob-fan-${card.id}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            type="button"
            data-glider-wake
            onClick={() => onOpenCard(card)}
            onPointerEnter={() => handleCardEnter(i)}
            onPointerLeave={() => handleCardLeave(i)}
            onFocus={() => handleCardEnter(i)}
            onBlur={() => handleCardLeave(i)}
            aria-label={`View ${card.wingLabel} photo`}
            className="photo-slot group absolute bottom-3 left-1/2 w-[112px] sm:w-[132px] rounded-[16px] bg-white p-1.5 shadow-[0_14px_30px_rgba(14,14,16,0.18)] border border-ink/10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cobalt will-change-transform"
          >
            <div className="relative aspect-[3/4] rounded-[11px] overflow-hidden bg-paper-soft">
              <img
                id={`mob-${card.id}`}
                src={card.defaultImg}
                alt={card.alt || card.note}
                draggable={false}
                className={`w-full h-full object-cover ${card.imgPosition || 'object-center'} group-active:scale-105 transition-transform duration-300`}
                onError={handlePhotoFallback(card.fallback)}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function ArchiveShutterCard({ item, onNavigate, tiltFrom = 0, className = '' }) {
  const frameRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ['-10%', '10%']);
  const cardScale = useTransform(scrollYProgress, [0, 0.38, 1], [0.93, 1, 1]);
  const cardRotate = useTransform(scrollYProgress, [0, 0.44, 1], [tiltFrom, 0, -tiltFrom * 0.3]);

  return (
    <motion.a
      ref={frameRef}
      href="/gallery"
      onClick={(e) => {
        e.preventDefault();
        onNavigate('gallery');
      }}
      style={{ scale: cardScale, rotate: cardRotate }}
      whileTap={{ scale: 0.965 }}
      className={`group relative block rounded-[22px] overflow-hidden border border-ink/10 bg-paper-soft shadow-[0_18px_38px_rgba(14,14,16,0.09)] ${className}`}
    >
      <motion.img
        src={item.src}
        alt={item.alt}
        loading="lazy"
        onError={handlePhotoFallback(item.fallback)}
        style={{ y: imgY }}
        className="w-full h-full object-cover scale-[1.24] will-change-transform"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
      <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-full bg-ink/75 backdrop-blur-md text-[9px] font-bold uppercase tracking-[0.14em] text-[#D4FF3F] border border-white/10">
        {item.chip}
      </span>
      <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
        <span className="font-sans font-bold text-sm text-white leading-tight drop-shadow">
          {item.alt}
        </span>
        <span className="w-6 h-6 rounded-full bg-white/90 text-ink flex items-center justify-center text-[11px] font-bold shrink-0">
          &#8599;
        </span>
      </div>
    </motion.a>
  );
}

function MarqueeStrip({ marqueeRef }) {
  return (
    <div className="mt-12 sm:mt-14 mb-16 sm:mb-20 w-[108%] -ml-[4%] -rotate-[1.5deg] bg-ink text-paper py-3.5 border-y border-white/10 shadow-xl overflow-hidden">
      <div
        id="hero-marquee"
        ref={marqueeRef}
        className="marquee-track text-xs sm:text-sm tracking-[0.2em] uppercase font-bold"
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-8 pr-8" aria-hidden={dup === 1}>
            <span>Turning Passion Into Profits</span>
            <span className="text-vermilion">&#10022;</span>
            <span className="font-serif italic normal-case tracking-normal text-base sm:text-lg text-paper/90">
              Build Fast
            </span>
            <span className="text-cobalt">&#10022;</span>
            <span>Create Together</span>
            <span className="text-ochre">&#10022;</span>
            <span className="font-serif italic normal-case tracking-normal text-base sm:text-lg text-paper/90">
              Ship Real Work
            </span>
            <span className="text-vermilion">&#10022;</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage({
  introReady = true,
  onNavigate,
  onOpenApply,
  onJumpToTeamWing,
  marqueeRef,
  spawnSparks,
}) {
  const heroStageRef = useRef(null);
  const [selectedMobileCard, setSelectedMobileCard] = useState(null);
  const [revealWaveKey, setRevealWaveKey] = useState(0);
  const handleFlightStart = useCallback(() => setRevealWaveKey((k) => k + 1), []);

  // Smooth spring-damped scroll progress for choreographed hero motion
  const { scrollYProgress: rawHeroScroll } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end start'],
  });
  const heroScroll = useSpring(rawHeroScroll, {
    stiffness: 150,
    damping: 26,
    restDelta: 0.001,
  });

  // Layered quote, subtitle, highlighter & CTA scroll transforms
  const headlineY = useTransform(heroScroll, [0, 1], [0, 90]);
  const headlineScale = useTransform(heroScroll, [0, 0.9], [1, 0.91]);
  const headlineOpacity = useTransform(heroScroll, [0, 0.72], [1, 0.2]);
  const highlightX = useTransform(heroScroll, [0, 1], [0, -24]);
  const ctaY = useTransform(heroScroll, [0, 1], [0, 56]);
  const ctaOpacity = useTransform(heroScroll, [0, 0.65], [1, 0.12]);
  const keepCueOpacity = useTransform(heroScroll, [0, 0.2], [1, 0]);

  // Subtle cursor parallax layered only on desktop fine pointers
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springPX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const springPY = useSpring(pointerY, { stiffness: 120, damping: 24 });
  const negSpringPX = useTransform(springPX, (v) => -v);
  const negSpringPY = useTransform(springPY, (v) => -v);

  const handleHeroPointerMove = (e) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rect = heroStageRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerX.set(((e.clientX - rect.left) / rect.width - 0.5) * 14);
    pointerY.set(((e.clientY - rect.top) / rect.height - 0.5) * 10);
  };

  const handleHeroPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const handleCardAction = (card) => {
    if (card.disableLink) return;
    if (card.isRoute) {
      onNavigate(card.wingId);
    } else {
      onJumpToTeamWing(card.wingId);
    }
  };

  const scrollToShowcase = () => {
    document.getElementById('home-showcase')?.scrollIntoView({ behavior: 'smooth' });
  };

  const homePhoto1 = JOURNEY_PHOTOS.spark.src;
  const homePhoto3 = JOURNEY_PHOTOS.craft.src;
  const homePhoto5 = JOURNEY_PHOTOS.today.src;

  const mobileFanCards = [
    HERO_CARDS_LEFT[0],
    HERO_CARDS_LEFT[1],
    HERO_CARDS_RIGHT[0],
    HERO_CARDS_LEFT[2],
    HERO_CARDS_RIGHT[1],
    HERO_CARDS_RIGHT[2],
  ];

  return (
    <section id="page-home" className="page-view-enter">
      {/* =========================================================
          ACT 1 — MATCHED COLLAGE HERO (White Cotton-Paper + Tilted Photos + Highlighter Sweep)
          ========================================================= */}
      <div
        ref={heroStageRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="grid-paper relative pt-22 sm:pt-26 pb-8 lg:min-h-[calc(100svh-8px)] flex flex-col justify-between overflow-x-clip"
      >
        <div className="max-w-[1440px] w-full min-w-0 mx-auto px-4 sm:px-6 relative flex-1 flex flex-col justify-center lg:min-h-[720px] xl:min-h-[780px]">
          {/* DESKTOP 6 TILTED POLAROID CARDS — start BEHIND quote (z-10), burst outward on refresh, pop to front on hover (z-40)! */}
          <div className="hidden lg:block pointer-events-none">
            {HERO_CARDS_LEFT.map((card) => (
              <div key={card.id}>
                <BurstCollageCard
                  card={card}
                  src={card.defaultImg}
                  onOpen={card.disableLink ? undefined : () => handleCardAction(card)}
                  scrollProgress={heroScroll}
                  cursorX={springPX}
                  cursorY={springPY}
                  introReady={introReady}
                />
                <CurvedNote
                  note={card.note}
                  arrowDir={card.arrowDir}
                  scrollProgress={heroScroll}
                  introReady={introReady}
                  className={`hidden xl:flex absolute ${card.noteClass}`}
                />
              </div>
            ))}
            <span data-glider-wake className="hidden xl:block absolute top-[62%] left-4 z-10">
              <DoodleSparkle className="w-7 h-7 opacity-80" delay={0.6} />
            </span>

            {HERO_CARDS_RIGHT.map((card) => (
              <div key={card.id}>
                <BurstCollageCard
                  card={card}
                  src={card.defaultImg}
                  onOpen={() => handleCardAction(card)}
                  scrollProgress={heroScroll}
                  cursorX={negSpringPX}
                  cursorY={negSpringPY}
                  introReady={introReady}
                />
                <CurvedNote
                  note={card.note}
                  arrowDir={card.arrowDir}
                  scrollProgress={heroScroll}
                  introReady={introReady}
                  className={`hidden xl:flex absolute ${card.noteClass}`}
                />
              </div>
            ))}
            <span data-glider-wake className="hidden xl:block absolute top-[72%] right-3 z-10">
              <DoodleSparkle className="w-7 h-7 opacity-80" delay={1.2} />
            </span>
          </div>

          {/* CENTERED EDITORIAL QUOTE STACK (sits at z-20 so cards literally burst out from BEHIND the quote!) */}
          <div className="relative z-20 w-full min-w-0 max-w-[560px] xl:max-w-[600px] mx-auto text-center pt-1 pb-4 lg:pt-2 lg:pb-8">
            {/* Launched Paper-Airplane Glider SVG — full-page bottom-left → top-right sweep, then perches on top of quote */}
            <PaperGliderLaunch
              introReady={introReady}
              onFlightStart={handleFlightStart}
            />

            {/* Centered Quote Headline + Animated Lime Highlighter Brush Sweep (lit up by the glider wake!) */}
            <motion.div
              key={`hero-wipe-${revealWaveKey}`}
              style={{ y: headlineY, scale: headlineScale, opacity: headlineOpacity }}
              className="origin-center"
            >
              <h1
                className="relative font-sans font-extrabold text-[clamp(1.36rem,5.7vw,2.28rem)] sm:text-[clamp(1.56rem,6vw,3.15rem)] leading-[1.1] sm:leading-[1.07] tracking-[-0.04em] sm:tracking-[-0.045em] text-ink"
              >
                <span data-glider-wake className="hidden sm:block absolute -top-5 left-2">
                  <DoodleSparkle className="w-6 h-6 opacity-80" delay={0.2} />
                </span>
                <svg
                  data-glider-wake
                  viewBox="0 0 28 24"
                  fill="none"
                  className="hidden sm:block w-6 h-5 absolute -top-5 right-3 text-ink/80 pointer-events-none select-none"
                  aria-hidden="true"
                >
                  <path d="M5 19 L 11 5 M13 20 L 20 8 M17 21 L 25 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>

                {/* Mobile-balanced 4-line pyramid (zero orphan wraps on 320px–430px phones) */}
                <span data-glider-wake className="sm:hidden block">&ldquo;Why build someone</span>
                <span data-glider-wake className="sm:hidden block">else&rsquo;s dream when</span>
                <span data-glider-wake className="sm:hidden block">you can turn your</span>

                {/* Exact desktop 3-line quote (preserved 100%) */}
                <span data-glider-wake className="hidden sm:block">&ldquo;Why build someone else&rsquo;s dream</span>
                <span data-glider-wake className="hidden sm:block">when you can turn your</span>

                <span data-glider-wake className="relative inline-block whitespace-nowrap mt-1 sm:mt-0.5 px-1.5 sm:px-1">
                  {/* Animated Highlighter Brush Swoosh (stays centered cleanly on mobile!) */}
                  <motion.span
                    aria-hidden="true"
                    style={{ x: highlightX }}
                    initial={{ scaleX: 0 }}
                    animate={introReady ? { scaleX: 1 } : { scaleX: 0 }}
                    transition={{ duration: 0.44, delay: revealWaveKey === 0 ? 0.62 : 0.46, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none hidden sm:block absolute -left-2 -right-2 bottom-[0.04em] h-[0.38em] origin-left rounded-[999px] bg-[#D4FF3F] -rotate-[0.7deg] shadow-[0_2px_0_rgba(14,14,16,0.04)]"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={introReady ? { scaleX: 1 } : { scaleX: 0 }}
                    transition={{ duration: 0.44, delay: revealWaveKey === 0 ? 0.62 : 0.46, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none sm:hidden absolute -left-1 -right-1 bottom-[0.04em] h-[0.4em] origin-left rounded-[999px] bg-[#D4FF3F] -rotate-[0.6deg]"
                  />
                  <span className="relative z-10">passion into profits?&rdquo;</span>
                </span>
              </h1>

              {/* Clean Subtitle */}
              <p
                data-glider-wake
                className="text-sm sm:text-base text-ink-muted mt-5 sm:mt-6 max-w-md mx-auto leading-relaxed"
              >
                In Association With Department of Computer Science and Business Systems
              </p>
            </motion.div>

            {/* 3 Crisp Pill CTA Buttons (each illuminated individually in the glider's wake!) */}
            <motion.div
              key={`cta-wipe-${revealWaveKey}`}
              style={{ y: ctaY, opacity: ctaOpacity }}
            >
              <div
                className="mt-7 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3"
              >
                <motion.button
                  type="button"
                  data-glider-wake
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                  onClick={() => onNavigate('portfolios')}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-ink text-white text-[13px] sm:text-sm font-semibold shadow-[0_14px_30px_rgba(14,14,16,0.18)] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <span>Explore portfolios</span>
                  <span aria-hidden="true">&#8599;</span>
                </motion.button>

                <div className="flex items-center justify-center gap-2.5 sm:gap-3 w-full sm:w-auto">
                  <motion.button
                    type="button"
                    data-glider-wake
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                    onClick={(e) => {
                      spawnSparks(e.clientX, e.clientY);
                      onOpenApply();
                    }}
                    className="flex-1 min-w-0 sm:flex-none px-3.5 sm:px-6 py-3.5 rounded-full bg-white text-ink border border-ink/12 shadow-[0_8px_22px_rgba(14,14,16,0.06)] hover:border-ink/35 text-[12.5px] sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>Updates</span>
                    <span aria-hidden="true">&#8599;</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    data-glider-wake
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                    onClick={() => onNavigate('team')}
                    className="flex-1 min-w-0 sm:flex-none px-3.5 sm:px-6 py-3.5 rounded-full bg-white text-ink border border-ink/12 shadow-[0_8px_22px_rgba(14,14,16,0.06)] hover:border-ink/35 text-[12.5px] sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>Meet the team</span>
                    <span aria-hidden="true">&#8599;</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>

            {/* Mobile-only Fanned 6-Card Arc (opens image preview window on tap!) */}
            <MobileHeroFan
              cards={mobileFanCards}
              onOpenCard={setSelectedMobileCard}
              introReady={introReady}
            />
          </div>
        </div>

        {/* Centered "Keep exploring ↓" Scroll Cue (fades smoothly on scroll!) */}
        <motion.div style={{ opacity: keepCueOpacity }} className="relative z-20 mx-auto mt-6 lg:mt-2">
          <motion.button
            type="button"
            data-glider-wake
            onClick={scrollToShowcase}
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <span>Keep exploring</span>
            <span aria-hidden="true">&darr;</span>
          </motion.button>
        </motion.div>
      </div>

      {/* =========================================================
          DARK "WHAT IS AARNA" + MISSION & VISION
          ========================================================= */}
      <div
        id="home-showcase"
        className="grid-ink text-paper pt-12 sm:pt-16 pb-16 sm:pb-20 rounded-t-[30px] sm:rounded-t-[40px] -mt-3 relative z-20 overflow-x-clip shadow-[0_-20px_50px_rgba(14,14,16,0.14)]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Interactive What is AARNA, Mission & Vision Panel (clicks redirect to vbithyd.ac.in/aarna/) */}
          <div className="space-y-4">
            <InkReveal>
              <motion.a
                href={AARNA_VBIT_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.99 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="group relative block rounded-[26px] border border-white/12 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/25 p-6 sm:p-9 lg:p-10 transition-colors overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-vermilion/14 blur-3xl transition-opacity duration-500 group-hover:opacity-100 opacity-70"
                />
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
                  <div className="max-w-2xl">
                    <div className="mb-3">
                      <span className="font-hand text-xl text-ochre leading-none">
                        &ldquo;Turning Passions into Profits&rdquo;
                      </span>
                    </div>
                    <h2 className="font-sans font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-[-0.04em] leading-[1.0] text-paper">
                      What is{' '}
                      <span className="font-serif italic font-normal text-[1.12em]">
                        AARNA?
                      </span>
                    </h2>
                    <p className="text-sm sm:text-[15px] text-paper/78 mt-4 leading-relaxed">
                      Aarna is more than just a college club&mdash;it&apos;s a dynamic platform for ambitious students to transform their skills into opportunities and their passions into profit. Whether you&apos;re a coder, writer, designer, marketer, or eager to uncover hidden talents, Aarna empowers you to refine your craft and build real income while pursuing your studies.
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center lg:flex-col lg:items-end justify-between gap-3">
                    <span className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-paper text-ink group-hover:bg-vermilion group-hover:text-white font-semibold text-xs sm:text-sm whitespace-nowrap transition-colors shadow-lg">
                      <span>Visit Official Page</span>
                      <span className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true">
                        &#8599;
                      </span>
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-paper/45">
                      vbithyd.ac.in/aarna
                    </span>
                  </div>
                </div>
              </motion.a>
            </InkReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CLUB_IDENTITY_PILLARS.map((pillar, idx) => (
                <InkReveal key={pillar.id} delay={0.08 + idx * 0.08}>
                  <motion.a
                    href={AARNA_VBIT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="group relative flex flex-col justify-between h-full rounded-[24px] border border-white/12 bg-white/[0.025] hover:bg-white/[0.06] hover:border-white/25 p-6 sm:p-7 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className={`inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] ${pillar.accentClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${pillar.dotClass}`} />
                          {pillar.num} &bull; {pillar.label}
                        </span>
                        <span className="text-paper/40 group-hover:text-paper group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-sm">
                          &#8599;
                        </span>
                      </div>
                      <h3 className="font-serif italic text-2xl sm:text-[28px] text-paper leading-[1.08]">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-paper/72 mt-3 leading-relaxed">
                        {pillar.body}
                      </p>
                    </div>
                  </motion.a>
                </InkReveal>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          ACT 2 — THE NARRATIVE SHIFT (Living Ink Thread + Scroll-Reactive Typography + 3-Stage Morph)
          ========================================================= */}
      <HowWeWorkSection />

      {/* =========================================================
          ACT 3 — INTERACTIVE STUDIO PLAYGROUND (Paper White)
          ========================================================= */}
      <div className="grid-paper pt-20 sm:pt-24 pb-16 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <PassionDeckSection
            homePhoto1={homePhoto1}
            homePhoto3={homePhoto3}
            homePhoto5={homePhoto5}
          />

          {/* Playful "Experiences, together." blushing button */}
          <InkReveal className="mt-16 sm:mt-20 py-12 sm:py-14 px-5 sm:px-8 rounded-[28px] bg-paper-soft border border-ink/9 text-center">
            <h2 className="font-sans font-extrabold text-3xl sm:text-5xl tracking-[-0.04em] text-ink">
              Experiences,{' '}
              <span className="font-serif italic font-normal text-[1.08em]">
                together.
              </span>
            </h2>
            <p className="max-w-lg mx-auto text-sm sm:text-base text-ink-muted mt-3 leading-relaxed">
              Explore AARNA&apos;s documentation for project records, club processes, and the work created across every wing.
            </p>

            <div className="mt-8 flex flex-col md:flex-row items-center justify-center gap-4 md:gap-5">
              <a
                id="blush-exp-btn"
                href="https://drive.google.com/file/d/1UwvtN_xbwqY7AMCDnxgJ56OtwBRfX-2H/view?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => spawnSparks(e.clientX, e.clientY)}
                className="blush-btn px-8 py-3.5 rounded-full bg-ink text-paper font-semibold text-sm sm:text-base shadow-lg cursor-pointer"
              >
                AARNA DOC &rarr;
              </a>

              <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3">
                <svg
                  className="w-9 h-9 md:w-14 md:h-9 text-ink/75 rotate-90 md:rotate-0 shrink-0"
                  viewBox="0 0 64 36"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M58 26 C 44 10, 24 8, 8 15" />
                  <path d="M16 9 L 6 15 L 15 22" />
                </svg>
                <p id="blush-note" className="font-hand text-xl sm:text-2xl text-ink leading-snug max-w-[230px] md:text-left">
                  AARNA&apos;s documentation keeps every project, process, and wing in one place.
                </p>
              </div>
            </div>
          </InkReveal>
        </div>

        {/* Diagonal Scroll-Velocity Marquee */}
        <MarqueeStrip marqueeRef={marqueeRef} />

        {/* Achievements & Animated Impact Numbers */}
        <AchievementsSection />

        {/* Gallery Teaser Strip */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="font-hand text-xl text-cobalt leading-none mb-1">visual culture</p>
              <h2 className="font-sans font-bold text-2xl sm:text-3xl tracking-[-0.03em] text-ink">
                Inside the Archive
              </h2>
            </div>
            <a
              href="/gallery"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('gallery');
              }}
              className="text-xs font-bold uppercase tracking-[0.14em] text-cobalt hover:text-vermilion transition-colors"
            >
              Explore Full Gallery &rarr;
            </a>
          </div>
          {/* Mobile: Scroll-Driven Asymmetric Vertical Shutter Stream */}
          <div className="md:hidden space-y-4">
            <ArchiveShutterCard
              item={ARCHIVE_PHOTOS[0]}
              onNavigate={onNavigate}
              tiltFrom={-1.8}
              className="aspect-[16/11] w-full"
            />
            <div className="grid grid-cols-12 gap-3.5 items-start">
              <ArchiveShutterCard
                item={ARCHIVE_PHOTOS[1]}
                onNavigate={onNavigate}
                tiltFrom={-2.4}
                className="col-span-7 aspect-[4/5]"
              />
              <ArchiveShutterCard
                item={ARCHIVE_PHOTOS[2]}
                onNavigate={onNavigate}
                tiltFrom={2.8}
                className="col-span-5 aspect-[3/4] mt-8"
              />
            </div>
            <ArchiveShutterCard
              item={ARCHIVE_PHOTOS[3]}
              onNavigate={onNavigate}
              tiltFrom={1.6}
              className="aspect-[16/10] w-full"
            />
          </div>

          {/* Desktop/Tablet: Horizontal Gallery Teaser Strip (from src/data/homePhotos.js) */}
          <div className="hidden md:flex gap-4 overflow-x-auto no-scrollbar pb-2 snap-x">
            {ARCHIVE_PHOTOS.map((item) => (
              <a
                key={item.id}
                href="/gallery"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('gallery');
                }}
                className="tactile relative shrink-0 w-60 sm:w-72 aspect-[4/3] rounded-2xl overflow-hidden border border-ink/10 bg-paper-soft snap-start group"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  onError={handlePhotoFallback(item.fallback)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <span className="pointer-events-none absolute bottom-2.5 left-3 text-[11px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {item.alt}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================
          ACT 4 — AARNA CLUB FROM VBIT + FOUNDER BACKING 4-GRID MATRIX
          ========================================================= */}
      <div className="grid-ink text-paper pt-20 sm:pt-28 pb-20 sm:pb-24 relative overflow-x-clip">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
          {/* VBIT Overview + Campus Photo + Official College Redirect */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-12 sm:mb-14">
            <InkReveal className="lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-vermilion mb-2.5">
                04 // AARNA Club from VBIT
              </p>
              <img
                src="/vbit-logo.webp"
                alt="Vignana Bharathi Institute of Technology"
                className="w-full max-w-[680px] h-auto object-contain mb-6"
              />
              <h2 className="font-sans font-extrabold text-3xl sm:text-5xl lg:text-[54px] tracking-[-0.04em] leading-[0.97] text-paper">
                Built at{' '}
                <span className="font-serif italic font-normal text-[1.12em]">
                  VBIT Hyderabad.
                </span>
              </h2>
              <p className="text-sm sm:text-[15px] text-paper/76 mt-4 max-w-2xl leading-relaxed">
                <strong className="text-paper">Vignana Bharathi Institute of Technology (VBIT)</strong>, Ghatkesar, is a UGC-Autonomous institution accredited by <strong className="text-paper">NAAC &lsquo;A&rsquo; Grade</strong> and <strong className="text-paper">NBA</strong>, approved by AICTE and affiliated to JNTUH. Emerging as a hub for engineering excellence, VBIT bridges industry-ready education with student-led innovation&mdash;where AARNA thrives under the CSBS &amp; MBA collaboration.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/70">
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/12">UGC Autonomous</span>
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/12">NAAC &lsquo;A&rsquo; Grade</span>
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/12">NBA Accredited</span>
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/12">CSBS &times; MBA</span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <motion.a
                  href={VBIT_OFFICIAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-vermilion hover:bg-paper hover:text-ink text-white text-xs sm:text-sm font-semibold transition-colors shadow-[0_14px_30px_rgba(224,62,45,0.28)] whitespace-nowrap"
                >
                  <span>Visit VBIT Official Site</span>
                  <span aria-hidden="true">&#8599;</span>
                </motion.a>
              </div>
            </InkReveal>

            <InkReveal delay={0.1} className="lg:col-span-5">
              <div className="relative p-2.5 bg-white/[0.05] rounded-[24px] border border-white/14 shadow-[0_24px_54px_rgba(0,0,0,0.42)]">
                <div className="relative aspect-[16/11] rounded-[16px] overflow-hidden bg-black">
                  <img
                    src={VBIT_CAMPUS_PHOTO.src}
                    alt={VBIT_CAMPUS_PHOTO.alt}
                    loading="lazy"
                    onError={handlePhotoFallback(VBIT_CAMPUS_PHOTO.fallback)}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
                  <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#D4FF3F]">
                        Ghatkesar &middot; Hyderabad
                      </p>
                      <p className="font-sans font-bold text-sm text-white leading-tight">
                        VBIT Campus
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </InkReveal>
          </div>
        </div>
      </div>
      {/* Instagram & LinkedIn Showcase */}
      <SocialCircleSection />

      {/* Creative VBIT Campus Google Map — right before the AARNA. footer wordmark */}
      <CampusMapSection />

      {/* Mobile Hero Photo Preview Window */}
      <MobileHeroImageWindow
        card={selectedMobileCard}
        onClose={() => setSelectedMobileCard(null)}
      />
    </section>
  );
}
