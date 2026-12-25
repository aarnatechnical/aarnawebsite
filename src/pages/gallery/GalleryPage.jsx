import { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import InkReveal from '../../components/motion/InkReveal';

/* Subtle scroll-linked zoom tile — works smoothly on both phone & desktop */
function ScrollZoomTile({ item, aspectClass, onOpen }) {
  const tileRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: tileRef,
    offset: ['start end', 'end start'],
  });

  // Smooth spring-damped slow zoom as the user scrolls past the photo
  const rawScale = useTransform(scrollYProgress, [0, 0.55, 1], [1.0, 1.09, 1.17]);
  const scale = useSpring(rawScale, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const rawY = useTransform(scrollYProgress, [0, 1], ['-2%', '2%']);

  return (
    <motion.button
      ref={tileRef}
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative block w-full ${aspectClass} rounded-2xl overflow-hidden bg-[#141418] border border-white/[0.08] cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ochre`}
      aria-label={`View ${item.title}`}
    >
      <motion.img
        src={item.img}
        alt={item.title}
        loading="lazy"
        style={{ scale, y: rawY }}
        className="w-full h-full object-cover object-[center_20%] will-change-transform"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300 pointer-events-none" />
      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between gap-2 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 group-active:opacity-100 group-active:translate-y-0 transition-all duration-300 pointer-events-none">
        <div className="min-w-0">
          <p className="font-sans font-semibold text-xs text-white truncate leading-tight">
            {item.title}
          </p>
          <p className="text-[10px] text-white/70 truncate">{item.cat}</p>
        </div>
      </div>
    </motion.button>
  );
}

/* Split items cleanly across N columns while preserving original index */
function splitIntoColumns(items, colCount) {
  const cols = Array.from({ length: colCount }, () => []);
  items.forEach((item, i) => {
    cols[i % colCount].push(item);
  });
  return cols;
}

const ASPECT_CYCLE = [
  'aspect-[4/3]',
  'aspect-[5/4]',
  'aspect-[16/10]',
  'aspect-[4/3]',
  'aspect-[5/4]',
];

export default function GalleryPage({
  galleryItems,
  wallItems = galleryItems,
  allItems,
  onOpenLightbox,
  onNavigate,
}) {
  const lightboxList = useMemo(
    () => allItems || galleryItems,
    [allItems, galleryItems]
  );

  const indexByImg = useMemo(() => {
    const map = new Map();
    lightboxList.forEach((item, idx) => {
      if (!map.has(item.img)) map.set(item.img, idx);
    });
    return map;
  }, [lightboxList]);

  const indexedStripItems = useMemo(
    () =>
      galleryItems.map((item, idx) => ({
        ...item,
        origIdx: indexByImg.get(item.img) ?? idx,
      })),
    [galleryItems, indexByImg]
  );

  const indexedWallItems = useMemo(
    () =>
      wallItems.map((item, idx) => ({
        ...item,
        origIdx: indexByImg.get(item.img) ?? idx,
      })),
    [wallItems, indexByImg]
  );

  const [hoveredCard, setHoveredCard] = useState(null);

  // Split filmstrip rows evenly
  const mid = Math.ceil(indexedStripItems.length / 2);
  const row1Base = indexedStripItems.slice(0, mid);
  const row2Base = indexedStripItems.slice(mid).length > 0 ? indexedStripItems.slice(mid) : row1Base;

  // Columns for responsive staggered grid (2 mobile, 5 desktop)
  const desktopCols = useMemo(() => splitIntoColumns(indexedWallItems, 5), [indexedWallItems]);
  const mobileCols = useMemo(() => splitIntoColumns(indexedWallItems, 2), [indexedWallItems]);

  const renderStripItem = (item, keySuffix, rowId) => {
    const cardKey = `${rowId}-${item.origIdx}-${keySuffix}`;
    const isRowHovered = hoveredCard?.rowId === rowId;
    const isActive = hoveredCard?.cardKey === cardKey;

    return (
      <button
        key={`${item.title}-${item.origIdx}-${keySuffix}`}
        type="button"
        onClick={() => onOpenLightbox(item.origIdx)}
        onMouseEnter={() => setHoveredCard({ rowId, cardKey })}
        onFocus={() => setHoveredCard({ rowId, cardKey })}
        onBlur={() => setHoveredCard(null)}
        className={`shrink-0 w-[62vw] sm:w-64 lg:w-72 aspect-[16/10] rounded-2xl overflow-hidden border bg-[#141418] relative group cursor-pointer active:scale-[0.98] transition-all duration-300 ease-out will-change-transform ${
          isActive
            ? 'scale-[1.06] -translate-y-2 border-white/40 shadow-[0_18px_36px_rgba(0,0,0,0.5)] z-10'
            : isRowHovered
              ? 'opacity-65 scale-[0.98] border-white/10'
              : 'border-white/12'
        }`}
      >
        <img
          src={item.img}
          alt={item.title}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 ${
            isActive ? 'scale-105' : 'group-hover:scale-105'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent pointer-events-none" />
        <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-ink/75 backdrop-blur-sm text-[10px] font-semibold text-paper max-w-[85%] truncate">
          {item.title}
        </span>
      </button>
    );
  };

  return (
    <section id="page-gallery" className="page-view-enter">
      {/* Upper White Cotton-Paper Header */}
      <div className="grid-paper pt-24 md:pt-32 pb-10 sm:pb-12 overflow-x-clip relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
          <p className="font-hand text-xl sm:text-2xl text-cobalt leading-none mb-2">
            05 / visual archive
          </p>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <h1 className="font-sans font-extrabold uppercase text-[clamp(2.5rem,10vw,5.4rem)] leading-[0.9] tracking-[-0.045em] text-ink">
              Captured in
              <br />
              <span className="relative inline-block px-3 sm:px-4 py-0.5 border-[1.5px] border-cobalt bg-cobalt/[0.035] mt-2 font-serif italic font-normal normal-case tracking-[-0.02em] text-[1.08em]">
                <span className="bbox-handle -top-1.5 -left-1.5" />
                <span className="bbox-handle -top-1.5 -right-1.5" />
                <span className="bbox-handle -bottom-1.5 -left-1.5" />
                <span className="bbox-handle -bottom-1.5 -right-1.5" />
                Motion.
              </span>
            </h1>
          </div>
        </div>
      </div>

      {/* CONTINUOUS AUTONOMOUS DUAL FILMSTRIP (MOVES CONSTANTLY — NO SCROLL NEEDED!) */}
      <div className="filmstrip-lane grid-ink text-paper py-12 sm:py-16 overflow-hidden border-y border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-5 flex items-center justify-between gap-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-paper/65 inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-vermilion animate-pulse" />
            Live Dual Filmstrip
          </span>
          <span className="font-hand text-lg text-ochre leading-none">
            tap any photo to expand &#8600;
          </span>
        </div>

        {/* Row 1 — continuously glides left */}
        <div
          className="overflow-x-clip py-2.5 mb-1.5 sm:mb-2"
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div id="filmstrip-1" className="filmstrip-track-left">
            <div className="flex gap-3.5 sm:gap-4 pr-3.5 sm:pr-4">
              {row1Base.map((it) => renderStripItem(it, 'r1a', 1))}
            </div>
            <div className="flex gap-3.5 sm:gap-4 pr-3.5 sm:pr-4" aria-hidden="true">
              {row1Base.map((it) => renderStripItem(it, 'r1b', 1))}
            </div>
          </div>
        </div>

        {/* Row 2 — continuously glides right */}
        <div
          className="overflow-x-clip py-2.5"
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div id="filmstrip-2" className="filmstrip-track-right">
            <div className="flex gap-3.5 sm:gap-4 pr-3.5 sm:pr-4">
              {row2Base.map((it) => renderStripItem(it, 'r2a', 2))}
            </div>
            <div className="flex gap-3.5 sm:gap-4 pr-3.5 sm:pr-4" aria-hidden="true">
              {row2Base.map((it) => renderStripItem(it, 'r2b', 2))}
            </div>
          </div>
        </div>
      </div>

      {/* 5-COLUMN STAGGERED DARK PHOTO WALL WITH SCROLL-DRIVEN SLOW ZOOM */}
      <div className="bg-[#070709] text-paper pt-16 sm:pt-24 pb-20 sm:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6">
          <InkReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10 sm:mb-14">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-ochre mb-2">
                Community Wall &bull; {String(indexedWallItems.length).padStart(2, '0')} Photos
              </p>
              <h2 className="font-sans font-extrabold text-3xl sm:text-5xl tracking-[-0.035em] text-paper leading-[1.02]">
                Moments worth{' '}
                <span className="font-serif italic font-normal text-paper/90">keeping.</span>
              </h2>
            </div>
            <p className="font-hand text-xl sm:text-2xl text-paper/65 leading-none">
              scroll slowly to zoom in &#8600;
            </p>
          </InkReveal>

          {indexedWallItems.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] py-16 text-center">
              <p className="text-sm text-paper/65">No photos available yet.</p>
            </div>
          ) : (
            <>
              {/* Desktop 5-Column Staggered Wall (exact visual rhythm of reference) */}
              <div
                id="gallery-masonry-desktop"
                className="hidden lg:grid lg:grid-cols-5 gap-4 items-start"
              >
                {desktopCols.map((colItems, colIdx) => {
                  const isOffset = colIdx === 1 || colIdx === 3;
                  return (
                    <div
                      key={`dcol-${colIdx}`}
                      className={`flex flex-col gap-4 ${isOffset ? 'mt-16' : ''}`}
                    >
                      {colItems.map((item, rowIdx) => (
                        <ScrollZoomTile
                          key={`${item.title}-${item.origIdx}-d`}
                          item={item}
                          aspectClass={item.aspect || ASPECT_CYCLE[(colIdx + rowIdx) % ASPECT_CYCLE.length]}
                          onOpen={() => onOpenLightbox(item.origIdx)}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* Mobile / Tablet 2-Column Staggered Wall (smooth touch scroll zoom!) */}
              <div
                id="gallery-masonry-mobile"
                className="grid grid-cols-2 gap-3 sm:gap-4 items-start lg:hidden"
              >
                {mobileCols.map((colItems, colIdx) => (
                  <div
                    key={`mcol-${colIdx}`}
                    className={`flex flex-col gap-3 sm:gap-4 ${colIdx === 1 ? 'mt-8 sm:mt-12' : ''}`}
                  >
                    {colItems.map((item, rowIdx) => (
                      <ScrollZoomTile
                        key={`${item.title}-${item.origIdx}-m`}
                        item={item}
                        aspectClass={item.aspect || ((colIdx + rowIdx) % 2 === 0 ? 'aspect-[4/3]' : 'aspect-[5/4]')}
                        onOpen={() => onOpenLightbox(item.origIdx)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Clean transition to Team (Team section itself is untouched) */}
          <InkReveal className="mt-20 sm:mt-24 pt-12 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-paper/50 mb-1">
                Next Up
              </p>
              <h3 className="font-sans font-extrabold text-2xl sm:text-3xl tracking-[-0.03em] text-paper">
                Meet the people behind these moments.
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('team')}
              className="tactile self-start sm:self-auto shrink-0 px-7 py-3.5 rounded-full bg-paper text-ink hover:bg-vermilion hover:text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Meet the Team &rarr;
            </button>
          </InkReveal>
        </div>
      </div>
    </section>
  );
}
