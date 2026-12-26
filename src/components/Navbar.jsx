import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getDefaultRegisterEvent } from '../data/eventsData';

const NAV_ITEMS = [
  { route: 'home', num: '01', label: 'Home' },
  { route: 'team', num: '02', label: 'Team' },
  { route: 'events', num: '03', label: 'Events' },
  { route: 'portfolios', num: '04', label: 'Portfolios' },
  { route: 'gallery', num: '05', label: 'Gallery' },
];

export default function Navbar({
  activeRoute,
  activeEventMode,
  isDarkNav,
  mobileDrawerOpen,
  setMobileDrawerOpen,
  onNavigate,
  onOpenRegister,
  onOpenApply,
}) {
  const registerEvent = getDefaultRegisterEvent();
  const registerPath = registerEvent ? `/events/${registerEvent.id}/register` : '/events';
  const isRegisterActive = activeRoute === 'events' && activeEventMode === 'register';
  const [mobileHidden, setMobileHidden] = useState(false);
  const lastScrollYRef = useRef(0);

  // Auto-hide mobile top bar on scroll down, return immediately on scroll up
  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      if (mobileDrawerOpen) {
        setMobileHidden(false);
        lastScrollYRef.current = sy;
        return;
      }
      const delta = sy - lastScrollYRef.current;
      if (sy < 64) {
        setMobileHidden(false);
      } else if (delta > 8) {
        setMobileHidden(true);
      } else if (delta < -6) {
        setMobileHidden(false);
      }
      lastScrollYRef.current = sy;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileDrawerOpen]);

  return (
    <>
      {/* DESKTOP NAVBAR: Single Floating Cotton-Paper / Obsidian Frosted Capsule */}
      <header className="hidden md:block fixed top-4 left-0 right-0 z-50 px-5 pointer-events-none">
        <div
          id="desktop-nav-pod"
          className={`max-w-5xl mx-auto rounded-full px-6 h-14 flex items-center justify-between pointer-events-auto border backdrop-blur-xl transition-colors duration-300 ${
            isDarkNav
              ? 'bg-ink/82 border-white/14 text-paper shadow-[0_18px_42px_rgba(0,0,0,0.42)]'
              : 'bg-paper/82 border-ink/10 text-ink shadow-[0_12px_32px_rgba(14,14,16,0.06)]'
          }`}
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="inline-flex items-center gap-2 font-sans font-extrabold text-xl tracking-[-0.045em] leading-none shrink-0"
          >
            <img
              src="/aarna-logo.webp"
              alt="AARNA logo"
              className="w-7 h-7 object-contain shrink-0"
              draggable={false}
            />
            <span>
              AARNA<span className="text-vermilion">.</span>
            </span>
          </a>

          <nav className="flex items-center gap-0.5 h-full" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const isAct = activeRoute === item.route && !isRegisterActive;
              return (
                <a
                  key={item.route}
                  href={item.route === 'home' ? '/' : `/${item.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.route);
                  }}
                  className={`relative px-3.5 py-2 text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors ${
                    isAct
                      ? isDarkNav
                        ? 'text-paper'
                        : 'text-cobalt'
                      : isDarkNav
                        ? 'text-paper/65 hover:text-paper'
                        : 'text-ink/65 hover:text-ink'
                  }`}
                >
                  {item.label}
                  {isAct && (
                    <motion.span
                      layoutId="nav-ink-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`absolute left-3.5 right-3.5 bottom-0.5 h-[2px] rounded-full ${
                        isDarkNav ? 'bg-vermilion' : 'bg-cobalt'
                      }`}
                    />
                  )}
                </a>
              );
            })}
            <a
              href={registerPath}
              onClick={(e) => {
                e.preventDefault();
                onOpenRegister?.();
              }}
              className={`relative px-3.5 py-2 text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors ${
                isRegisterActive
                  ? isDarkNav
                    ? 'text-paper'
                    : 'text-vermilion'
                  : isDarkNav
                    ? 'text-paper/75 hover:text-paper'
                    : 'text-vermilion hover:text-ink'
              }`}
            >
              Register
              {isRegisterActive && (
                <motion.span
                  layoutId="nav-ink-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute left-3.5 right-3.5 bottom-0.5 h-[2px] rounded-full bg-vermilion"
                />
              )}
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenApply}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-[-0.01em] transition-colors cursor-pointer ${
              isDarkNav
                ? 'bg-paper text-ink hover:bg-vermilion hover:text-white'
                : 'bg-ink text-paper hover:bg-vermilion'
            }`}
          >
            Updates &rarr;
          </button>
        </div>
      </header>

      {/* MOBILE NAVBAR: Single Slim Auto-Hiding Top Bar (No Bottom Dock!) */}
      <motion.header
        animate={{ y: mobileHidden ? -78 : 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        className="md:hidden fixed top-3 left-3 right-3 z-50"
      >
        <div
          id="mobile-top-bar"
          className={`rounded-full px-4 h-12 flex items-center justify-between border backdrop-blur-xl transition-colors duration-300 ${
            isDarkNav
              ? 'bg-ink/86 border-white/14 text-paper shadow-[0_12px_30px_rgba(0,0,0,0.38)]'
              : 'bg-paper/88 border-ink/10 text-ink shadow-[0_10px_28px_rgba(14,14,16,0.08)]'
          }`}
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="inline-flex items-center gap-1.5 font-sans font-extrabold text-[17px] tracking-[-0.045em] leading-none shrink-0"
          >
            <img
              src="/aarna-logo.webp"
              alt="AARNA logo"
              className="w-6 h-6 object-contain shrink-0"
              draggable={false}
            />
            <span>
              AARNA<span className="text-vermilion">.</span>
            </span>
          </a>

          <button
            type="button"
            id="mobile-menu-btn"
            aria-label="Open navigation menu"
            aria-expanded={mobileDrawerOpen}
            onClick={() => setMobileDrawerOpen(true)}
            className={`inline-flex items-center gap-2 pl-3 pr-2.5 h-8 rounded-full border text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
              isDarkNav
                ? 'border-white/15 bg-white/10 text-paper'
                : 'border-ink/12 bg-paper-soft text-ink'
            }`}
          >
            <span>Menu</span>
            <span className="flex flex-col gap-[3.5px]" aria-hidden="true">
              <span className={`block w-3.5 h-[1.5px] rounded-full ${isDarkNav ? 'bg-paper' : 'bg-ink'}`} />
              <span className={`block w-3.5 h-[1.5px] rounded-full ${isDarkNav ? 'bg-paper' : 'bg-ink'}`} />
            </span>
          </button>
        </div>
      </motion.header>

      {/* MOBILE FULL-SCREEN WHITE COTTON-PAPER MENU DRAWER */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <motion.aside
            key="mobile-paper-drawer"
            id="mobile-drawer"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden fixed inset-0 z-[90] bg-paper text-ink p-5 flex flex-col justify-between overflow-y-auto"
          >
            {/* Top row */}
            <div className="flex items-center justify-between pb-4 border-b border-ink/10">
              <span className="inline-flex items-center gap-2 font-sans font-extrabold text-xl tracking-[-0.045em]">
                <img
                  src="/aarna-logo.webp"
                  alt="AARNA logo"
                  className="w-7 h-7 object-contain shrink-0"
                  draggable={false}
                />
                <span>
                  AARNA<span className="text-vermilion">.</span>
                </span>
              </span>
              <button
                type="button"
                id="mobile-drawer-close"
                aria-label="Close navigation menu"
                onClick={() => setMobileDrawerOpen(false)}
                className="w-10 h-10 rounded-full border border-ink/15 bg-paper-soft text-ink text-xl flex items-center justify-center active:scale-95 transition-transform"
              >
                &times;
              </button>
            </div>

            {/* Editorial serif links */}
            <nav className="flex flex-col my-auto py-6 divide-y divide-ink/10" aria-label="Mobile menu">
              {NAV_ITEMS.map((item, idx) => {
                const isAct = activeRoute === item.route;
                return (
                  <motion.a
                    key={item.route}
                    href={item.route === 'home' ? '/' : `/${item.route}`}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + idx * 0.055, duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.route);
                    }}
                    className="py-4 flex items-baseline justify-between group active:scale-[0.98] transition-transform"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="text-[11px] font-semibold tracking-[0.16em] text-ink-muted tabular-nums">
                        {item.num}
                      </span>
                      <span
                        className={`font-serif italic text-[44px] leading-none tracking-[-0.02em] ${
                          isAct ? 'text-vermilion' : 'text-ink'
                        }`}
                      >
                        {item.label}
                      </span>
                    </span>
                    <span className={`text-lg ${isAct ? 'text-vermilion' : 'text-ink/35'}`}>
                      {isAct ? '●' : '↗'}
                    </span>
                  </motion.a>
                );
              })}
            </nav>

            {/* Drawer bottom CTA */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32, duration: 0.4 }}
              className="pt-4 border-t border-ink/10 space-y-2.5"
            >
              <a
                href={registerPath}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileDrawerOpen(false);
                  onOpenRegister?.();
                }}
                className="block text-center w-full py-3.5 rounded-full bg-vermilion text-white font-semibold text-sm active:scale-[0.98] transition-transform shadow-[0_14px_28px_rgba(224,62,45,0.22)]"
              >
                Event Registration &rarr;
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onOpenApply();
                }}
                className="w-full py-3 rounded-full bg-paper-soft border border-ink/12 text-ink font-semibold text-sm active:scale-[0.98] transition-transform"
              >
                Get Updates
              </button>
              <p className="text-center font-hand text-xl text-ink-muted leading-none">
                turning passion into profits — campus studio 2026
              </p>
            </motion.div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
