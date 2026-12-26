import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  conductedEventsData,
  eventsFilterOptions,
  getEventById,
  totalConfirmedEvents,
  upcomingEventsConfig,
} from '../../data/eventsData';
import { artAssetSlots } from '../../data/artAssets';
import FloatingArtStage from '../../components/motion/FloatingArtStage';
import ScrollInkThread from '../../components/motion/ScrollInkThread';
import EventShowcaseCard from './EventShowcaseCard';
import EventDetailView from './EventDetailView';
import EventRegisterPage from './EventRegisterPage';
import './EventsPage.css';

function getEventRouteFromLocation() {
  if (typeof window === 'undefined') return { eventId: null, mode: null };
  const pathname = window.location.pathname.replace(/\/+$/, '');
  if (pathname.startsWith('/events/')) {
    const parts = pathname.slice('/events/'.length).split('/').filter(Boolean);
    const id = parts[0] || '';
    if (getEventById(id)) {
      return { eventId: id, mode: parts[1] === 'register' ? 'register' : 'detail' };
    }
    return { eventId: null, mode: null };
  }
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (raw.startsWith('events/')) {
    const parts = raw.slice('events/'.length).split('/').filter(Boolean);
    const id = parts[0] || '';
    if (getEventById(id)) {
      return { eventId: id, mode: parts[1] === 'register' ? 'register' : 'detail' };
    }
  }
  return { eventId: null, mode: null };
}

export default function EventsPage({ onEventChange, onShowToast }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [eventRoute, setEventRoute] = useState(getEventRouteFromLocation);
  const selectedEventId = eventRoute.eventId;
  const selectedMode = eventRoute.mode;

  // Remember exact previous Events page state so "Back to Events" restores it cleanly
  const savedStateRef = useRef({ filter: 'all', scrollY: 0 });

  useEffect(() => {
    onEventChange?.(selectedEventId, selectedMode);
  }, [selectedEventId, selectedMode, onEventChange]);

  useEffect(() => {
    const syncFromLocation = () => {
      setEventRoute(getEventRouteFromLocation());
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  const openEventDetail = useCallback(
    (eventId) => {
      savedStateRef.current = {
        filter: activeFilter,
        scrollY: window.scrollY,
      };
      setEventRoute({ eventId, mode: 'detail' });
      const nextPath = `/events/${eventId}`;
      if (window.location.pathname !== nextPath) {
        window.history.pushState({ eventId, mode: 'detail' }, '', nextPath);
      }
    },
    [activeFilter]
  );

  const openEventRegister = useCallback(
    (eventId) => {
      savedStateRef.current = {
        filter: activeFilter,
        scrollY: window.scrollY,
      };
      setEventRoute({ eventId, mode: 'register' });
      const nextPath = `/events/${eventId}/register`;
      if (window.location.pathname !== nextPath) {
        window.history.pushState({ eventId, mode: 'register' }, '', nextPath);
      }
    },
    [activeFilter]
  );

  const handleBackToEvents = useCallback(() => {
    const prev = savedStateRef.current;
    setActiveFilter(prev.filter || 'all');
    setEventRoute({ eventId: null, mode: null });
    if (window.location.pathname !== '/events') {
      window.history.pushState(null, '', '/events');
    }
    requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: prev.scrollY || 0, behavior: 'auto' });
      });
    });
  }, []);

  const selectedEvent = getEventById(selectedEventId);

  if (selectedEvent && selectedMode === 'register') {
    return (
      <section id="page-events">
        <EventRegisterPage
          event={selectedEvent}
          onBackToEvents={handleBackToEvents}
          onOpenOverview={() => openEventDetail(selectedEvent.id)}
          onShowToast={onShowToast}
        />
      </section>
    );
  }

  if (selectedEvent) {
    return (
      <section id="page-events">
        <EventDetailView
          event={selectedEvent}
          onBack={handleBackToEvents}
          onRegister={selectedEvent.registration?.isOpen ? () => openEventRegister(selectedEvent.id) : undefined}
        />
      </section>
    );
  }

  const showUpcoming = activeFilter === 'all' || activeFilter === 'upcoming';
  const showConducted = activeFilter === 'all' || activeFilter === 'conducted';

  const scrollToCard = (elementId) => {
    const el = document.getElementById(elementId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="page-events">
      <div className="ep-canvas pt-24 md:pt-32 pb-20 sm:pb-24 min-h-screen">
        {/* HERO SECTION */}
        <header className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-4">
          <div className="flex items-start justify-between gap-4 sm:gap-6">
            <div className="min-w-0">
              <p className="font-hand italic text-xl sm:text-2xl text-[#2563eb] leading-none mb-2.5">
                03 / club events &amp; showcases
              </p>

              <h1 className="font-sans font-extrabold uppercase text-[clamp(2.5rem,9vw,5.4rem)] leading-[0.92] tracking-[-0.045em] text-[#0e0e10]">
                <span className="ep-figma-box">
                  <span className="ep-figma-handle -top-1 -left-1" aria-hidden="true" />
                  <span className="ep-figma-handle -top-1 -right-1" aria-hidden="true" />
                  <span className="ep-figma-handle -bottom-1 -left-1" aria-hidden="true" />
                  <span className="ep-figma-handle -bottom-1 -right-1" aria-hidden="true" />
                  EVENTS
                  <span className="hidden md:inline-flex absolute -bottom-6 right-0 items-center gap-1 pointer-events-none">
                    <svg className="w-3 h-3 text-[#2563eb]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M4 2l16 9-7 2-3 8z" />
                    </svg>
                    <span className="px-2 py-0.5 rounded-full bg-[#2563eb] text-white text-[10px] font-semibold tracking-normal normal-case whitespace-nowrap">
                      {totalConfirmedEvents} Events
                    </span>
                  </span>
                </span>
              </h1>

              <p className="font-serif italic text-[clamp(1.75rem,5.4vw,3.35rem)] leading-[1.06] text-[#0e0e10] mt-4 md:mt-8">
                a place where talent exposes.
              </p>
            </div>

            {/* Tilted red rounded-rectangle stamp icon with minimalist check mark */}
            <div className="w-20 sm:w-28 md:w-32 shrink-0 pt-3 sm:pt-4">
              <FloatingArtStage slot={artAssetSlots.eventsStamp} parallaxRange={14} />
            </div>
          </div>

          {/* FILTER PILL BAR + DESKTOP ANCHOR JUMP PILLS */}
          <div className="mt-8 sm:mt-10 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="ep-filter-bar" role="tablist" aria-label="Filter events">
              {eventsFilterOptions.map((pill) => {
                const isAct = activeFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    role="tab"
                    aria-selected={isAct}
                    onClick={() => setActiveFilter(pill.id)}
                    className={`ep-filter-pill ${isAct ? 'is-active' : ''}`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {showConducted && (
              <div className="hidden md:flex items-center gap-2 shrink-0">
                {conductedEventsData.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => scrollToCard(`event-${ev.id}`)}
                    className="ep-jump-pill tabular-nums"
                  >
                    {ev.num} {ev.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* 1. UPCOMING EVENTS ON TOP (easily visible, with boolean live toggle + editable timings + PDF docs) */}
        <AnimatePresence mode="wait">
          {showUpcoming && (
            <motion.section
              key="ep-upcoming-section"
              id="upcoming-events-section"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-5xl mx-auto px-4 sm:px-6 mt-10 sm:mt-14"
            >
              <div className="pb-6 sm:pb-7 border-b border-[#e5e7eb] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold italic uppercase tracking-[0.18em] text-[#2563eb] mb-1.5">
                    NEXT ON CALENDAR
                  </p>
                  <h2 className="font-sans font-extrabold uppercase text-[clamp(1.9rem,5.5vw,3.2rem)] leading-[0.96] tracking-[-0.04em] text-[#0e0e10]">
                    UPCOMING{' '}
                    <span className="font-serif italic font-normal normal-case tracking-[-0.015em] text-[1.12em]">
                      Events.
                    </span>
                  </h2>
                </div>
                <p className="font-hand italic text-lg sm:text-xl text-[#2563eb] leading-none">
                  tap any event for overview &amp; docs
                </p>
              </div>

              {/* Timeline rows with delicate thin wavy vertical red line along left date column */}
              <div className="relative pl-6 sm:pl-12">
                <ScrollInkThread
                  strokeColor="#d93025"
                  strokeWidth={1.6}
                  className="absolute left-0 sm:left-1 top-5 bottom-5 w-4 sm:w-6"
                />

                <div className="divide-y divide-[#e5e7eb]">
                  {upcomingEventsConfig.map((ev) => {
                    const isTerracotta = ev.accent === 'terracotta';
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => openEventDetail(ev.id)}
                        className="w-full text-left py-6 sm:py-8 px-1 sm:px-3 -mx-1 sm:-mx-3 rounded-2xl grid grid-cols-[64px_1fr_40px] sm:grid-cols-[112px_1fr_52px] items-center gap-3 sm:gap-8 hover:bg-white/85 active:bg-white transition-colors group cursor-pointer"
                      >
                        {/* Date badge column */}
                        <div className="flex flex-col items-start shrink-0">
                          <span
                            className={`font-serif italic text-[1.75rem] sm:text-[2.7rem] leading-[0.9] whitespace-nowrap ${
                              isTerracotta ? 'text-[#c2553a]' : 'text-[#4f6d9a]'
                            }`}
                          >
                            {ev.datePrimary}
                          </span>
                          {ev.dateSecondary && (
                            <span className="text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.16em] text-[#6b7280] mt-1 tabular-nums">
                              {ev.dateSecondary}
                            </span>
                          )}
                        </div>

                        {/* Title + Live Toggle + Time + Subtitle + Doc Pill */}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-sans font-extrabold text-[1.15rem] sm:text-3xl tracking-[-0.03em] text-[#0e0e10] leading-tight group-hover:text-[#2563eb] transition-colors">
                              {ev.title}
                            </h3>
                            {ev.isLive && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fef2f2] border border-[#fecaca] text-[#dc2626] text-[10px] font-extrabold uppercase tracking-[0.14em] shrink-0">
                                <span className="ep-live-dot" aria-hidden="true" />
                                <span>{ev.liveLabel || 'LIVE NOW'}</span>
                              </span>
                            )}
                            {ev.registration?.isOpen && (
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEventRegister(ev.id);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    openEventRegister(ev.id);
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0e0e10] text-white hover:bg-[#E03E2D] text-[9.5px] font-bold uppercase tracking-[0.12em] shrink-0 transition-colors cursor-pointer"
                              >
                                Register &rarr;
                              </span>
                            )}
                            {ev.pdfUrl && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#eff6ff] border border-[#bfdbfe] text-[#1d4ed8] text-[9.5px] font-bold uppercase tracking-[0.12em] shrink-0">
                                PDF Overview
                              </span>
                            )}
                          </div>

                          <p className="text-xs sm:text-sm text-[#4b5563] mt-1 leading-snug">
                            {ev.subtitle}
                          </p>

                          {(ev.time || ev.venue) && (
                            <p className="text-[11px] sm:text-xs font-semibold text-[#6b7280] mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                              {ev.time && <span>{ev.time}</span>}
                              {ev.time && ev.venue && <span aria-hidden="true">&middot;</span>}
                              {ev.venue && <span>{ev.venue}</span>}
                            </p>
                          )}
                        </div>

                        {/* Circular outlined ↗ button column */}
                        <span
                          aria-hidden="true"
                          className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-[#d1d5db] bg-white group-hover:bg-[#0e0e10] group-hover:text-white group-hover:border-[#0e0e10] flex items-center justify-center text-base sm:text-lg text-[#0e0e10] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 justify-self-end"
                        >
                          &#8599;
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Bottom Caption Strip */}
                <div className="pt-4 border-t border-[#e5e7eb] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6b7280]">
                    OPEN TO ALL CAMPUS CREATORS
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
                    Click an event to inspect overview &amp; download documents
                  </span>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* 2. CONDUCTED EVENTS BELOW — DYNAMIC ARRAY-DRIVEN (Video first → Auto-scrolling Photos) */}
        <AnimatePresence mode="wait">
          {showConducted && (
            <motion.section
              key="ep-conducted-section"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className={showUpcoming ? 'mt-16 sm:mt-24' : 'mt-10 sm:mt-14'}
            >
              <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-4 mb-6 sm:mb-8">
                <p className="text-[11px] font-bold italic uppercase tracking-[0.18em] text-[#2563eb] mb-1.5">
                  COMPLETED SHOWCASES
                </p>
                <h2 className="font-sans font-extrabold uppercase text-[clamp(1.8rem,5vw,3rem)] leading-[0.96] tracking-[-0.04em] text-[#0e0e10]">
                  CONDUCTED{' '}
                  <span className="font-serif italic font-normal normal-case tracking-[-0.015em] text-[1.12em]">
                    Archive.
                  </span>
                </h2>
              </div>

              <div className="ep-showcase-stack">
                {conductedEventsData.map((ev) => (
                  <EventShowcaseCard
                    key={ev.id}
                    event={ev}
                    onOpenDetail={openEventDetail}
                  />
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
