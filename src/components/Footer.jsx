import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';

export default function Footer({ onNavigate, onOpenApply }) {
  const wordmarkRef = useRef(null);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVel = useSpring(scrollVelocity, { stiffness: 160, damping: 24 });

  // Continuous scroll-driven chromatic shadow (works on mobile & desktop!)
  const dynamicShadow = useTransform(smoothVel, [-1800, 0, 1800], [
    '-10px 6px 0px #1B49A8, 10px -6px 0px #E03E2D',
    '-4px 3px 0px #1B49A8, 4px -3px 0px #E03E2D',
    '-10px -4px 0px #1B49A8, 10px 4px 0px #E03E2D',
  ]);

  // Subtle pointer nudge layered on desktop fine pointers
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const onMove = (e) => {
      if (!wordmarkRef.current) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      wordmarkRef.current.style.textShadow = `${-5 - nx * 7}px 3px 0px #1B49A8, ${5 + nx * 7
        }px -3px 0px #E03E2D`;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const navLinks = [
    { num: '01', label: 'Home', route: 'home' },
    { num: '02', label: 'Team', route: 'team' },
    { num: '03', label: 'Events', route: 'events' },
    { num: '04', label: 'Portfolios', route: 'portfolios' },
    { num: '05', label: 'Gallery', route: 'gallery' },
  ];

  const connectLinks = [
    {
      label: 'Instagram',
      detail: '@aarna.vbit',
      href: 'https://www.instagram.com/aarna.vbit/',
      external: true,
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      label: 'LinkedIn',
      detail: 'AARNA VBIT',
      href: 'https://www.linkedin.com/company/aarna-vbit/',
      external: true,
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      ),
    },
    {
      label: 'Email',
      detail: 'aarna@vbithyd.ac.in',
      href: 'mailto:aarna@vbithyd.ac.in',
      external: false,
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="3" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      ),
    },
    {
      label: 'Official Site',
      detail: 'vbithyd.ac.in/aarna',
      href: 'https://vbithyd.ac.in/aarna/',
      external: true,
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      ),
    },
  ];

  return (
    <footer className="bg-ink text-paper pt-16 sm:pt-20 pb-12 border-t border-white/10 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-10 mb-10 border-b border-white/10 text-left">
          <div className="text-center sm:text-left">
            <p className="font-hand text-2xl text-ochre leading-none mb-1">
              want to stay in the loop?
            </p>
            <p className="text-sm text-paper/70">
              Get AARNA announcements and event updates straight to your inbox.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenApply}
            className="shrink-0 px-6 py-2.5 rounded-full bg-paper text-ink font-semibold text-xs sm:text-sm hover:bg-vermilion hover:text-white active:scale-95 transition-all cursor-pointer"
          >
            Get Updates &rarr;
          </button>
        </div>

        <div className="relative py-2 select-none overflow-hidden flex items-center justify-center">
          <div className="inline-flex items-center justify-center gap-3 sm:gap-5 md:gap-7 max-w-full">
            <img
              src="/aarna-logo.webp"
              alt="AARNA logo"
              draggable={false}
              className="w-[clamp(2.8rem,12vw,9.2rem)] h-[clamp(2.8rem,12vw,9.2rem)] object-contain shrink-0 drop-shadow-[0_10px_28px_rgba(224,62,45,0.28)]"
            />
            <motion.div
              id="footer-aarna"
              ref={wordmarkRef}
              style={{ textShadow: dynamicShadow }}
              className="font-sans font-extrabold uppercase text-[clamp(3rem,14.2vw,11.5rem)] leading-[0.86] tracking-[-0.06em] text-paper whitespace-nowrap will-change-transform"
            >
              AARNA<span className="text-vermilion">.</span>
            </motion.div>
          </div>
        </div>

        {/* Organized Footer Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 py-9 mt-8 border-y border-white/10 text-left">
          {/* 1. Studio Summary & Social Icon Row */}
          <div className="sm:col-span-2 lg:col-span-5 flex flex-col justify-between gap-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ochre mb-2">
                Creative Collective &bull; VBIT
              </p>
              <p className="text-sm text-paper/75 leading-relaxed max-w-sm">
                A student-led creative studio and freelancing platform at VBIT Hyderabad, empowering builders, designers, and storytellers to turn passion into profits.
              </p>
            </div>

            <div className="flex items-center gap-2.5" aria-label="Social and contact shortcuts">
              {connectLinks.map((item) => (
                <a
                  key={`icon-${item.label}`}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  aria-label={`${item.label}: ${item.detail}`}
                  className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.05] text-paper/85 hover:bg-vermilion hover:border-vermilion hover:text-white flex items-center justify-center transition-colors"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* 2. Ordered Navigation Links */}
          <nav className="lg:col-span-3" aria-label="Footer">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-paper/45 mb-3.5">
              Navigation
            </p>
            <ul className="space-y-2.5">
              {navLinks.map((item) => (
                <li key={item.route}>
                  <a
                    href={item.route === 'home' ? '/' : `/${item.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.route);
                    }}
                    className="group inline-flex items-center gap-2.5 text-sm font-medium text-paper/75 hover:text-paper transition-colors"
                  >
                    <span className="text-[10px] font-bold text-paper/35 group-hover:text-vermilion tabular-nums transition-colors">
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* 3. Connect & Technical Contact */}
          <div className="lg:col-span-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-paper/45 mb-3.5">
              Connect &amp; Reach
            </p>
            <ul className="space-y-3">
              {connectLinks.map((item) => (
                <li key={`link-${item.label}`}>
                  <a
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="group flex items-center gap-3 text-sm text-paper/75 hover:text-paper transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 text-paper/80 group-hover:text-vermilion group-hover:border-vermilion/40 flex items-center justify-center shrink-0 transition-colors">
                      {item.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-paper/45">
                        {item.label}
                      </span>
                      <span className="block text-xs sm:text-sm font-medium text-paper/85 group-hover:text-vermilion truncate transition-colors">
                        {item.detail}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Location Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/45">
          <p>
            AARNA College Creative Studio &copy; 2026 &mdash; Turning Passion into Profits
          </p>
          <p>
            VBIT &bull; Ghatkesar, Hyderabad
          </p>
        </div>
      </div>
    </footer>
  );
}
