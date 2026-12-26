import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { allGalleryPhotos, galleryPhotos, galleryWallPhotos } from './data/galleryPhotos';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/home/HomePage';
import TeamPage from './pages/team/TeamPage';
import EventsPage from './pages/events/EventsPage';
import PortfoliosPage from './pages/portfolios/PortfoliosPage';
import GalleryPage from './pages/gallery/GalleryPage';
import Modals from './components/Modals';
import AdminPage from './pages/admin/AdminPage';
import Preloader from './components/motion/Preloader';

import { getDefaultRegisterEvent, getEventById } from './data/eventsData';
import { useDocumentSeo } from './seo/useDocumentSeo';

const VALID_ROUTES = ['home', 'team', 'events', 'portfolios', 'gallery'];

function routeToPath(route) {
  return route === 'home' ? '/' : `/${route}`;
}

function parseLocationRoute() {
  if (typeof window === 'undefined') {
    return { admin: false, route: 'home', eventId: null, eventMode: null };
  }

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const hashRaw = window.location.hash.replace(/^#\/?/, '');
  const hashParts = hashRaw.split('/').filter(Boolean);

  if (pathname === '/admin' || hashParts[0] === 'admin') {
    return { admin: true, route: 'home', eventId: null, eventMode: null };
  }

  if (pathname.startsWith('/events/')) {
    const parts = pathname.slice('/events/'.length).split('/').filter(Boolean);
    const id = parts[0] || '';
    if (getEventById(id)) {
      return {
        admin: false,
        route: 'events',
        eventId: id,
        eventMode: parts[1] === 'register' ? 'register' : 'detail',
      };
    }
    return { admin: false, route: 'events', eventId: null, eventMode: null };
  }

  const pathSeg = pathname.slice(1);
  if (VALID_ROUTES.includes(pathSeg)) {
    return { admin: false, route: pathSeg, eventId: null, eventMode: null };
  }

  if (pathname === '/' && hashParts.length > 0) {
    if (hashParts[0] === 'events' && hashParts[1] && getEventById(hashParts[1])) {
      return {
        admin: false,
        route: 'events',
        eventId: hashParts[1],
        eventMode: hashParts[2] === 'register' ? 'register' : 'detail',
      };
    }
    if (VALID_ROUTES.includes(hashParts[0])) {
      return { admin: false, route: hashParts[0], eventId: null, eventMode: null };
    }
  }

  return { admin: false, route: 'home', eventId: null, eventMode: null };
}

export default function App() {
  const [showAdmin, setShowAdmin] = useState(() => parseLocationRoute().admin);
  const [activeRoute, setActiveRoute] = useState(() => parseLocationRoute().route);
  const [activeEventId, setActiveEventId] = useState(() => parseLocationRoute().eventId);
  const [activeEventMode, setActiveEventMode] = useState(() => parseLocationRoute().eventMode);
  const [isDarkNav, setIsDarkNav] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [activeTeamFilter, setActiveTeamFilter] = useState('All');
  const [activePortfolioFilter, setActivePortfolioFilter] = useState('All');
  const [highlightedWingId, setHighlightedWingId] = useState(null);

  const [activeModal, setActiveModal] = useState(null);
  const [introReady, setIntroReady] = useState(false);
  const [toast, setToast] = useState({ message: 'Updated ✓', visible: false });

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  const marqueeRef = useRef(null);
  const toastTimerRef = useRef(null);
  const marqueeStateRef = useRef({ x: 0, lastScrollY: 0, scrollVel: 0 });

  const showToast = useCallback((msg) => {
    setToast({ message: msg, visible: true });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2400);
  }, []);

  const updateNavbarTheme = useCallback((route) => {
    if (route === 'portfolios') {
      setIsDarkNav(true);
      return;
    }
    const darkEl = document.querySelector(`#page-${route} .grid-ink`);
    if (darkEl && darkEl.getBoundingClientRect().top < 96) {
      setIsDarkNav(true);
    } else {
      setIsDarkNav(false);
    }
  }, []);

  const seoKey = showAdmin
    ? 'admin'
    : activeRoute === 'events' && activeEventId
      ? activeEventMode === 'register'
        ? `events/${activeEventId}/register`
        : `events/${activeEventId}`
      : activeRoute;
  useDocumentSeo(seoKey);

  const navigateTo = useCallback(
    (route, pushHistory = true) => {
      const target = VALID_ROUTES.includes(route) ? route : 'home';
      const targetPath = routeToPath(target);
      setActiveRoute(target);
      if (target !== 'events') {
        setActiveEventId(null);
        setActiveEventMode(null);
      } else if (pushHistory) {
        setActiveEventId(null);
        setActiveEventMode(null);
      }
      setMobileDrawerOpen(false);
      setActiveModal(null);

      if (pushHistory && window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      } else if (pushHistory && window.location.hash) {
        window.history.replaceState(null, '', targetPath);
      }
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
        updateNavbarTheme(target);
      });
    },
    [updateNavbarTheme]
  );

  const openRegisterPage = useCallback(
    (eventId) => {
      const targetEvent = eventId ? getEventById(eventId) : getDefaultRegisterEvent();
      if (!targetEvent) {
        navigateTo('events');
        return;
      }
      const nextPath = `/events/${targetEvent.id}/register`;
      setActiveRoute('events');
      setActiveEventId(targetEvent.id);
      setActiveEventMode('register');
      setMobileDrawerOpen(false);
      setActiveModal(null);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({ eventId: targetEvent.id, mode: 'register' }, '', nextPath);
      }
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
        updateNavbarTheme('events');
      });
    },
    [navigateTo, updateNavbarTheme]
  );

  // Normalize legacy hash URLs & /home to clean canonical paths while preserving deep links
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const parsed = parseLocationRoute();
    const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
    if (parsed.admin && pathname !== '/admin') {
      window.history.replaceState(null, '', '/admin');
    } else if (!parsed.admin) {
      const canonicalPath = parsed.eventId
        ? parsed.eventMode === 'register'
          ? `/events/${parsed.eventId}/register`
          : `/events/${parsed.eventId}`
        : routeToPath(parsed.route);
      if (window.location.hash || pathname === '/home') {
        window.history.replaceState(null, '', canonicalPath);
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onUrlChange = () => {
      const parsed = parseLocationRoute();
      setShowAdmin(parsed.admin);
      if (!parsed.admin) {
        setActiveEventId(parsed.eventId);
        setActiveEventMode(parsed.eventMode);
        if (parsed.route !== activeRoute) navigateTo(parsed.route, false);
      }
    };
    window.addEventListener('hashchange', onUrlChange);
    window.addEventListener('popstate', onUrlChange);
    return () => {
      window.removeEventListener('hashchange', onUrlChange);
      window.removeEventListener('popstate', onUrlChange);
    };
  }, [activeRoute, navigateTo]);

  // Body scroll lock when modal or mobile drawer is open
  useEffect(() => {
    if (activeModal || mobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeModal, mobileDrawerOpen]);

  // Keep navbar light/dark ink state synced with scroll
  useEffect(() => {
    const handleScroll = () => updateNavbarTheme(activeRoute);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeRoute, updateNavbarTheme]);

  // Tactile tap/click ripple (works on mobile & desktop!)
  useEffect(() => {
    const onPointerDown = (e) => {
      if (reducedMotion || e.target.closest('input, textarea, select')) return;
      const r = document.createElement('span');
      r.className = 'tap-ripple';
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      r.style.borderColor = Math.random() > 0.5 ? '#1B49A8' : '#E03E2D';
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 500);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [reducedMotion]);

  // Smooth scroll-velocity driven marquee on Home (works on phones & desktop!)
  useEffect(() => {
    if (reducedMotion || activeRoute !== 'home') return undefined;

    let rafId = 0;
    const state = marqueeStateRef.current;
    state.lastScrollY = window.scrollY;

    const tick = () => {
      const sy = window.scrollY;
      const rawVel = sy - state.lastScrollY;
      state.lastScrollY = sy;
      state.scrollVel += (rawVel - state.scrollVel) * 0.14;

      if (marqueeRef.current) {
        state.x -= 0.72 + Math.min(Math.abs(state.scrollVel) * 0.18, 6);
        const halfW = marqueeRef.current.scrollWidth / 2;
        if (halfW > 0 && Math.abs(state.x) >= halfW) state.x = 0;
        marqueeRef.current.style.transform = `translate3d(${state.x}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeRoute, reducedMotion]);

  const spawnSparks = useCallback(
    (x, y) => {
      if (reducedMotion) return;
      for (let i = 0; i < 10; i += 1) {
        const sp = document.createElement('span');
        sp.className = 'spark-particle';
        sp.style.left = `${x}px`;
        sp.style.top = `${y}px`;
        sp.style.backgroundColor = i % 2 === 0 ? '#1B49A8' : '#E03E2D';
        document.body.appendChild(sp);
        const angle = (Math.PI * 2 * i) / 10;
        const dist = 34 + Math.random() * 28;
        sp.animate(
          [
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
            {
              transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist
                }px)) scale(0)`,
              opacity: 0,
            },
          ],
          { duration: 480, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
        ).onfinish = () => sp.remove();
      }
    },
    [reducedMotion]
  );

  const jumpToTeamWing = useCallback(
    (wingId) => {
      setActiveTeamFilter(wingId);
      navigateTo('team');
      setTimeout(() => {
        const rack = document.getElementById(`rack-${wingId}`);
        if (rack) {
          rack.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setHighlightedWingId(wingId);
          setTimeout(() => setHighlightedWingId(null), 2200);
        }
      }, 120);
    },
    [navigateTo]
  );

  const jumpToPortfolioWing = useCallback(
    (wingId) => {
      setActivePortfolioFilter('All');
      navigateTo('portfolios');
      setTimeout(() => {
        const card = document.getElementById(`pcard-${wingId}`);
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setHighlightedWingId(wingId);
          setTimeout(() => setHighlightedWingId(null), 2200);
        }
      }, 120);
    },
    [navigateTo]
  );

  const handleChangeLightboxIndex = useCallback(
    (delta) => {
      setActiveModal((prev) => {
        if (!prev || prev.type !== 'lightbox') return prev;
        const len = allGalleryPhotos.length;
        const nextIdx = (((prev.idx + delta) % len) + len) % len;
        return { type: 'lightbox', idx: nextIdx };
      });
    },
    []
  );

  const handleRevealStart = useCallback(() => {
    setIntroReady(true);
  }, []);

  if (showAdmin) {
    return (
      <AdminPage
        onExit={() => {
          window.history.pushState(null, '', '/');
          setShowAdmin(false);
          navigateTo('home', false);
        }}
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Subtle cotton-paper grain overlay */}
      <div className="paper-grain" aria-hidden="true" />

      {/* Studio Curtain Preloader — plays on every load & refresh, triggers Home burst as curtain opens */}
      <Preloader onRevealStart={handleRevealStart} />

      {/* Top Scroll Progress Hairline */}
      <motion.div id="scroll-beam" style={{ scaleX }} aria-hidden="true" />

      <Navbar
        activeRoute={activeRoute}
        activeEventMode={activeEventMode}
        isDarkNav={isDarkNav}
        mobileDrawerOpen={mobileDrawerOpen}
        setMobileDrawerOpen={setMobileDrawerOpen}
        onNavigate={navigateTo}
        onOpenRegister={() => openRegisterPage()}
        onOpenApply={() => setActiveModal({ type: 'apply' })}
      />

      <main id="app-pages">
        {activeRoute === 'home' && (
          <HomePage
            introReady={introReady}
            onNavigate={navigateTo}
            onOpenApply={() => setActiveModal({ type: 'apply' })}
            onJumpToTeamWing={jumpToTeamWing}
            marqueeRef={marqueeRef}
            spawnSparks={spawnSparks}
          />
        )}

        {activeRoute === 'team' && (
          <TeamPage
            activeTeamFilter={activeTeamFilter}
            setActiveTeamFilter={setActiveTeamFilter}
            highlightedWingId={highlightedWingId}
            onOpenMember={(wingId, pos) => setActiveModal({ type: 'member', wingId, pos })}
            onJumpToPortfolioWing={jumpToPortfolioWing}
            onOpenApply={() => setActiveModal({ type: 'apply' })}
          />
        )}

        {activeRoute === 'events' && (
          <EventsPage
            onOpenEvent={(eventId) => setActiveModal({ type: 'event', eventId })}
            onOpenRecap={(idx) => setActiveModal({ type: 'recap', idx })}
            onEventChange={(id, mode) => {
              setActiveEventId(id);
              setActiveEventMode(mode || null);
            }}
            onShowToast={showToast}
          />
        )}

        {activeRoute === 'portfolios' && (
          <PortfoliosPage
            activePortfolioFilter={activePortfolioFilter}
            setActivePortfolioFilter={setActivePortfolioFilter}
            onInspectIdea={(ideaId) => setActiveModal({ type: 'freelance', ideaId })}
            onOpenConnect={(ideaId) => setActiveModal({ type: 'connect', ideaId })}
          />
        )}

        {activeRoute === 'gallery' && (
          <GalleryPage
            galleryItems={galleryPhotos}
            wallItems={galleryWallPhotos}
            allItems={allGalleryPhotos}
            onOpenLightbox={(idx) => setActiveModal({ type: 'lightbox', idx })}
            onNavigate={navigateTo}
          />
        )}
      </main>

      <Footer
        onNavigate={navigateTo}
        onOpenApply={() => setActiveModal({ type: 'apply' })}
      />

      {/* Crisp Toast Notification */}
      <div
        id="toast-box"
        className={`fixed bottom-6 left-1/2 z-[120] px-5 py-2.5 rounded-full bg-ink text-paper border border-white/15 text-xs font-semibold tracking-[0.04em] shadow-2xl pointer-events-none whitespace-nowrap ${toast.visible ? 'show' : ''
          }`}
      >
        {toast.message}
      </div>

      <Modals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onShowToast={showToast}
        onJumpToPortfolioWing={jumpToPortfolioWing}
        onJumpToTeamWing={jumpToTeamWing}
        onOpenConnect={(ideaId) => setActiveModal({ type: 'connect', ideaId })}
        galleryItems={allGalleryPhotos}
        onChangeLightboxIndex={handleChangeLightboxIndex}
      />
    </MotionConfig>
  );
}
