import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LanyardBadge from './LanyardBadge';

gsap.registerPlugin(ScrollTrigger);

const MOBILE_QUERY = '(max-width: 768px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const REST_ANGLES = [-2.1, 1.5, -1.35, 1.95, -1.65, 1.25];
const INERTIA_VALS = [1.0, 1.22, 0.88, 1.15, 0.94, 1.28];
const STIFFNESS_VALS = [0.068, 0.084, 0.074, 0.092, 0.064, 0.079];
const DAMPING_VALS = [0.87, 0.84, 0.89, 0.85, 0.88, 0.86];
const SWING_AMPS = [0.75, 0.95, 0.65, 0.88, 0.7, 0.92];
const SWING_FREQS = [1.25, 1.48, 1.12, 1.36, 1.54, 1.18];

export default function TeamSectionCard({
  section,
  isHighlighted,
  onSelectMember,
  onRightLinkClick,
}) {
  const outerRef = useRef(null);
  const cardRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const badgeRefs = useRef([]);
  const hoveredIndexRef = useRef(-1);
  const landedRef = useRef(false);
  const metricsRef = useRef({
    isMobile: false,
    reducedMotion: false,
    stickyTop: 86,
    maxScrollX: 0,
    scrollDistance: 0,
    scrollable: false,
    visibleCount: section.members.length,
    totalSteps: Math.max(1, section.members.length - 1),
  });

  const memberCount = section.members.length;
  const isSingle = memberCount <= 1;

  const [uiState, setUiState] = useState({
    isMobile: false,
    reducedMotion: false,
    scrollable: false,
    outerHeight: 'auto',
    currentMember: 1,
    filledSegments: isSingle ? 1 : Math.min(memberCount, 3),
    canPrev: false,
    canNext: memberCount > 1,
  });

  const handleHoverChange = useCallback((idx, isHovering) => {
    const el = badgeRefs.current[idx];
    if (!el) return;
    hoveredIndexRef.current = isHovering ? idx : hoveredIndexRef.current === idx ? -1 : hoveredIndexRef.current;

    if (metricsRef.current.reducedMotion) return;

    if (isHovering) {
      gsap.to(el, {
        scale: 1.045,
        y: -6,
        duration: 0.34,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    } else {
      gsap.to(el, {
        scale: 1,
        y: 0,
        duration: 0.42,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, []);

  const applyProgress = useCallback(() => {
    const m = metricsRef.current;
    const outer = outerRef.current;
    const track = trackRef.current;
    if (!outer || !track || isSingle) return;

    if (m.isMobile || !m.scrollable) {
      if (!m.reducedMotion) {
        track.style.transform = 'translate3d(0, 0, 0)';
      }
      return;
    }

    const rect = outer.getBoundingClientRect();
    const raw = (m.stickyTop - rect.top) / m.scrollDistance;
    const progress = Math.min(1, Math.max(0, raw));

    const tx = progress * m.maxScrollX;
    track.style.transform = `translate3d(-${tx}px, 0, 0)`;
    const filled = Math.min(
      memberCount,
      Math.max(m.visibleCount, Math.round(m.visibleCount + progress * (memberCount - m.visibleCount)))
    );
    const currentIdx = Math.min(memberCount - 1, Math.max(0, Math.round(progress * m.totalSteps)));
    setUiState((prev) =>
      prev.currentMember === currentIdx + 1 &&
      prev.filledSegments === filled &&
      prev.canPrev === (progress > 0.02) &&
      prev.canNext === (progress < 0.98)
        ? prev
        : {
            ...prev,
            currentMember: currentIdx + 1,
            filledSegments: filled,
            canPrev: progress > 0.02,
            canNext: progress < 0.98,
          }
    );
  }, [isSingle, memberCount]);

  // GSAP + ScrollTrigger: Entrance drop/bounce + Pendulum + Scroll-Velocity Damped Spring Physics
  useEffect(() => {
    const outer = outerRef.current;
    const badges = badgeRefs.current.slice(0, memberCount).filter(Boolean);
    if (!outer || badges.length === 0) return undefined;

    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    if (prefersReduced) {
      gsap.set(badges, { y: 0, opacity: 1, rotation: 0, scale: 1 });
      landedRef.current = true;
      return undefined;
    }

    landedRef.current = false;

    const states = badges.map((el, i) => ({
      el,
      setRot: gsap.quickSetter(el, 'rotation', 'deg'),
      angle: REST_ANGLES[i % REST_ANGLES.length] * 1.8,
      vel: 0,
      rest: REST_ANGLES[i % REST_ANGLES.length],
      inertia: INERTIA_VALS[i % INERTIA_VALS.length],
      stiffness: STIFFNESS_VALS[i % STIFFNESS_VALS.length],
      damping: DAMPING_VALS[i % DAMPING_VALS.length],
      swingAmp: SWING_AMPS[i % SWING_AMPS.length],
      swingFreq: SWING_FREQS[i % SWING_FREQS.length],
      phase: i * 1.35 + (section.id.charCodeAt(0) || 0) * 0.25,
      dirSign: i % 2 === 0 ? 1 : -0.88,
    }));

    let isVisibleInViewport = false;
    let clockTime = 0;

    const ctx = gsap.context(() => {
      // Set initial elevated position above the card top
      badges.forEach((el, i) => {
        gsap.set(el, {
          y: -85,
          opacity: 0,
          rotation: REST_ANGLES[i % REST_ANGLES.length] * 2,
          transformOrigin: 'top center',
        });
      });

      // Entrance animation: descend from above with stagger + natural landing bounce
      ScrollTrigger.create({
        trigger: outer,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.to(badges, {
            y: 0,
            opacity: 1,
            duration: 0.95,
            stagger: 0.11,
            ease: 'bounce.out',
            onComplete: () => {
              landedRef.current = true;
            },
          });
        },
      });

      // Scroll-velocity impulse orchestrator via GSAP ScrollTrigger (zero React re-renders)
      ScrollTrigger.create({
        trigger: outer,
        start: 'top bottom',
        end: 'bottom top',
        onEnter: () => {
          isVisibleInViewport = true;
        },
        onEnterBack: () => {
          isVisibleInViewport = true;
        },
        onLeave: () => {
          isVisibleInViewport = false;
        },
        onLeaveBack: () => {
          isVisibleInViewport = false;
        },
        onUpdate: (self) => {
          if (!landedRef.current) return;
          const rawVel = self.getVelocity(); // px/sec, signed by scroll direction
          const clampedVel = Math.max(-2200, Math.min(2200, rawVel));
          const impulse = clampedVel * 0.00055;
          for (let i = 0; i < states.length; i += 1) {
            const s = states[i];
            if (hoveredIndexRef.current === i) continue;
            s.vel += (impulse * s.dirSign) / s.inertia;
          }
        },
      });
    }, outer);

    const onTick = (_time, deltaMs) => {
      if (!landedRef.current || !isVisibleInViewport) return;
      const dt = Math.min(deltaMs, 34) / 16.6667; // normalize to 60fps steps
      clockTime += dt * 0.016667;

      for (let i = 0; i < states.length; i += 1) {
        const s = states[i];
        const isHovered = hoveredIndexRef.current === i;
        const pendulumTarget = isHovered
          ? s.rest * 0.2
          : s.rest + Math.sin(clockTime * s.swingFreq + s.phase) * s.swingAmp;

        const springForce = (pendulumTarget - s.angle) * s.stiffness * dt;
        const dampingFactor = Math.pow(isHovered ? 0.78 : s.damping, dt);
        s.vel = (s.vel + springForce) * dampingFactor;
        s.angle = Math.max(-18, Math.min(18, s.angle + s.vel * dt));
        s.setRot(s.angle);
      }
    };

    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      ctx.revert();
    };
  }, [memberCount, section.id]);

  useEffect(() => {
    if (isSingle) return undefined;

    let rafId = 0;

    const measure = () => {
      const card = cardRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!card || !viewport || !track) return;

      const isMobile = window.matchMedia(MOBILE_QUERY).matches;
      const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      const stickyTop = 86;
      const vh = window.innerHeight;
      const viewportWidth = viewport.clientWidth;
      const cardHeight = card.offsetHeight;

      if (isMobile) {
        // Mobile uses a natural vertical stack with ZERO sticky pinning
        metricsRef.current = {
          isMobile: true,
          reducedMotion,
          stickyTop,
          maxScrollX: 0,
          scrollDistance: 0,
          scrollable: false,
          visibleCount: memberCount,
          totalSteps: 1,
        };

        setUiState((prev) => {
          if (
            prev.isMobile === true &&
            prev.reducedMotion === reducedMotion &&
            prev.scrollable === false &&
            prev.outerHeight === 'auto'
          ) {
            return prev;
          }
          return {
            ...prev,
            isMobile: true,
            reducedMotion,
            scrollable: false,
            outerHeight: 'auto',
            currentMember: memberCount,
            filledSegments: memberCount,
            canPrev: false,
            canNext: false,
          };
        });
      } else {
        // Reset transform temporarily to measure true intrinsic scroll width
        const prevTransform = track.style.transform;
        track.style.transform = 'translate3d(0, 0, 0)';
        const rawOverflow = Math.max(0, track.scrollWidth - viewportWidth);
        track.style.transform = prevTransform;

        const approxSlotWidth = section.id === 'core' ? 270 : 288;
        const visibleCount = Math.min(memberCount, Math.max(1, Math.floor((viewportWidth + 8) / approxSlotWidth)));
        const scrollable = !reducedMotion && rawOverflow > 10;
        const totalSteps = Math.max(1, memberCount - visibleCount);
        const scrollDistance = scrollable
          ? Math.max(Math.round(vh * 0.48), Math.round(rawOverflow * 1.15))
          : 0;
        const nextOuterHeight = scrollable ? `${cardHeight + scrollDistance}px` : 'auto';

        metricsRef.current = {
          isMobile: false,
          reducedMotion,
          stickyTop,
          maxScrollX: rawOverflow,
          scrollDistance,
          scrollable,
          visibleCount,
          totalSteps,
        };

        setUiState((prev) => {
          if (
            prev.isMobile === false &&
            prev.reducedMotion === reducedMotion &&
            prev.scrollable === scrollable &&
            prev.outerHeight === nextOuterHeight &&
            prev.filledSegments >= (scrollable ? visibleCount : memberCount)
          ) {
            return prev;
          }
          return {
            ...prev,
            isMobile: false,
            reducedMotion,
            scrollable,
            outerHeight: nextOuterHeight,
            filledSegments: scrollable ? visibleCount : memberCount,
            canPrev: false,
            canNext: scrollable,
          };
        });
      }

      applyProgress();
      ScrollTrigger.refresh();
    };

    const scheduleProgress = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        applyProgress();
      });
    };

    const initTimer = window.setTimeout(measure, 60);
    const viewport = viewportRef.current;
    const ro = typeof ResizeObserver !== 'undefined' && viewport
      ? new ResizeObserver(() => {
          measure();
        })
      : null;
    if (ro && viewport) ro.observe(viewport);

    window.addEventListener('scroll', scheduleProgress, { passive: true });
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('scroll', scheduleProgress);
      window.removeEventListener('resize', measure);
    };
  }, [applyProgress, isSingle, memberCount, section.id]);

  const handleStep = (delta) => {
    const m = metricsRef.current;
    const outer = outerRef.current;
    const viewport = viewportRef.current;
    if (!outer || !viewport) return;

    if (m.reducedMotion) {
      viewport.scrollBy({ left: delta * 288, behavior: 'auto' });
      return;
    }

    if (!m.scrollable) return;

    const rect = outer.getBoundingClientRect();
    const wrapperTop = window.scrollY + rect.top - m.stickyTop;
    const curProgress = Math.min(1, Math.max(0, (m.stickyTop - rect.top) / m.scrollDistance));
    const curStep = Math.round(curProgress * m.totalSteps);
    const targetStep = Math.min(m.totalSteps, Math.max(0, curStep + delta));
    const targetY = wrapperTop + (targetStep / m.totalSteps) * m.scrollDistance;

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const showFooter = !isSingle;
  const showDesktopStepBtns = !isSingle && (uiState.scrollable || (uiState.reducedMotion && memberCount > 3));
  const useNativeScroll = uiState.reducedMotion && !isSingle && !uiState.isMobile;
  const isCenteredTrack = isSingle || (!uiState.isMobile && !uiState.scrollable && !useNativeScroll);

  return (
    <div
      ref={outerRef}
      id={`rack-${section.id}`}
      className="tp-section-outer"
      style={{ height: uiState.scrollable && !uiState.isMobile ? uiState.outerHeight : 'auto' }}
    >
      <div
        ref={cardRef}
        className={`tp-section-card ${uiState.scrollable && !uiState.isMobile ? 'is-sticky' : ''} ${
          isHighlighted ? 'is-highlighted' : ''
        }`}
      >
        {/* Full-Width Card Header Row (always cleanly above badge viewport!) */}
        <div className="tp-card-header">
          <div className="min-w-0">
            <p className="tp-eyebrow tabular-nums">{section.eyebrow}</p>
            <h2 className="tp-card-title">{section.title}</h2>
            {section.subtitle && (
              <p className="tp-card-subtitle">{section.subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 pt-0.5">
            {showDesktopStepBtns && !uiState.isMobile && (
              <div className="hidden md:flex items-center gap-1.5 mr-1">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  disabled={!uiState.canPrev}
                  aria-label={`Previous ${section.title} member`}
                  className="tp-step-btn"
                >
                  &larr;
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  disabled={!uiState.canNext}
                  aria-label={`Next ${section.title} member`}
                  className="tp-step-btn"
                >
                  &rarr;
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => onRightLinkClick(section)}
              className="tp-right-link"
            >
              <span>{section.rightLinkLabel}</span>
              <span aria-hidden="true">&#8250;</span>
            </button>
          </div>
        </div>

        {/* Clipped Badge Viewport (horizontal scroll on desktop, natural vertical stack on mobile) */}
        <div
          ref={viewportRef}
          className={`tp-viewport ${useNativeScroll ? 'is-native-scroll' : ''}`}
        >
          <div
            ref={trackRef}
            className={`tp-track ${isCenteredTrack ? 'is-centered' : ''} ${
              section.id === 'core' ? 'is-core' : ''
            }`}
          >
            {section.members.map((member, idx) => {
              const photoId = member.legacyPhotoKey || `tp-photo-${section.id}-${member.id.replace(/\D+/g, '')}`;
              const photoSrc = member.photoUrl;

              return (
                <div
                  key={member.id}
                  className={`tp-slide ${isSingle ? 'is-single' : ''}`}
                >
                  <LanyardBadge
                    member={member}
                    index={idx}
                    photoId={photoId}
                    photoSrc={photoSrc}
                    badgeRef={(el) => {
                      badgeRefs.current[idx] = el;
                    }}
                    onHoverChange={handleHoverChange}
                    onSelect={(m, src) => onSelectMember(section, m, src)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Segmented Progress Bar + Dynamic Caption (omitted on Faculty Coordinator) */}
        {showFooter && (
          <div className="tp-card-footer">
            <div
              className="tp-segments"
              style={{ gridTemplateColumns: `repeat(${memberCount}, minmax(0, 1fr))` }}
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={memberCount}
              aria-valuenow={uiState.isMobile ? memberCount : uiState.filledSegments}
              aria-label={`${section.title} member progress`}
            >
              {section.members.map((m, i) => (
                <span
                  key={m.id}
                  className={`tp-segment ${i < uiState.filledSegments ? 'is-filled' : ''}`}
                />
              ))}
            </div>

            {/* Mobile natural vertical footer label */}
            <p className="mt-2.5 md:hidden text-[11px] font-semibold text-[#6b7280] text-center leading-tight tabular-nums">
              {memberCount} Members &bull; Tap any card to view profile
            </p>

            {/* Desktop caption */}
            <p className="hidden md:block mt-2.5 text-[11px] font-semibold text-[#6b7280] text-center leading-tight">
              {uiState.scrollable
                ? `← Scroll horizontally to reveal all ${memberCount} members →`
                : `Showing all ${memberCount} members`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
