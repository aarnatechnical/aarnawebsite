import { useCallback, useEffect, useRef, useState } from 'react';

const SLIDE_DURATION_MS = 4000;

function getInitialReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getInitialIsMobile() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 768px)').matches;
}

/**
 * Dynamic, array-driven event showcase card.
 * Plays the event's highlight video FIRST; as soon as the video completes,
 * it automatically transitions to the auto-scrolling image gallery.
 * Clicking the title/header or "View Details" opens the event's full native overview.
 */
export default function EventShowcaseCard({ event, onOpenDetail, autoStartVideo = true }) {
  const images = event.images || [];
  const totalImages = images.length;
  const hasVideo = Boolean(event.videoSrc);
  const hasImages = totalImages > 0;

  const [reducedMotion, setReducedMotion] = useState(getInitialReducedMotion);
  const [isMobile, setIsMobile] = useState(getInitialIsMobile);

  // Start on video when available, otherwise directly on gallery
  const [phase, setPhase] = useState(() => (hasVideo ? 'video' : 'gallery'));
  const [galleryMode, setGalleryMode] = useState('slideshow'); // 'slideshow' | 'reel'
  const [activeIndex, setActiveIndex] = useState(0);

  // Video state
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoCompletedOnce, setVideoCompletedOnce] = useState(false);

  // Gallery state
  const [isGalleryPlaying, setIsGalleryPlaying] = useState(() => !getInitialReducedMotion());
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const activeFillRef = useRef(null);
  const elapsedRef = useRef(0);
  const lastTsRef = useRef(0);
  const pointerStartXRef = useRef(null);
  const hasAutoPlayedRef = useRef(false);

  useEffect(() => {
    const motionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMql = window.matchMedia('(max-width: 768px)');
    const onMotionChange = (e) => {
      setReducedMotion(e.matches);
      if (e.matches) setIsGalleryPlaying(false);
    };
    const onMobileChange = (e) => setIsMobile(e.matches);

    motionMql.addEventListener('change', onMotionChange);
    mobileMql.addEventListener('change', onMobileChange);
    return () => {
      motionMql.removeEventListener('change', onMotionChange);
      mobileMql.removeEventListener('change', onMobileChange);
    };
  }, []);

  // Sync browser fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      setIsFullscreen(Boolean(fsEl && (fsEl === cardRef.current || fsEl === videoRef.current)));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // Muted autoplay when card scrolls into view (so video finishes and auto-scrolls images!)
  useEffect(() => {
    if (!hasVideo || !autoStartVideo || reducedMotion || phase !== 'video' || hasAutoPlayedRef.current) {
      return undefined;
    }
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !hasAutoPlayedRef.current) {
          hasAutoPlayedRef.current = true;
          const v = videoRef.current;
          if (v) {
            v.muted = true;
            setIsMuted(true);
            v.play().catch(() => setIsVideoPlaying(false));
          }
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoStartVideo, hasVideo, phase, reducedMotion]);

  const resetProgressVisual = useCallback(() => {
    elapsedRef.current = 0;
    lastTsRef.current = 0;
    if (activeFillRef.current) {
      activeFillRef.current.style.transform = 'scaleX(0)';
    }
  }, []);

  const switchToGallery = useCallback(() => {
    const v = videoRef.current;
    if (v && !v.paused) v.pause();
    setPhase('gallery');
    setActiveIndex(0);
    resetProgressVisual();
    if (!reducedMotion) setIsGalleryPlaying(true);
  }, [reducedMotion, resetProgressVisual]);

  const switchToVideo = useCallback(() => {
    setPhase('video');
    setVideoProgress(0);
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => setIsVideoPlaying(false));
    }
  }, []);

  const handleVideoEnded = useCallback(() => {
    setIsVideoPlaying(false);
    setVideoCompletedOnce(true);
    if (hasImages) {
      switchToGallery();
    } else if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, [hasImages, switchToGallery]);

  const toggleVideoPlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) {
      if (v.ended) v.currentTime = 0;
      v.play().catch(() => setIsVideoPlaying(false));
    } else {
      v.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setIsMuted(next);
  }, []);

  const handleScrub = useCallback((e) => {
    const pct = Number(e.target.value);
    setVideoProgress(pct);
    const v = videoRef.current;
    if (v && Number.isFinite(v.duration) && v.duration > 0) {
      v.currentTime = (pct / 100) * v.duration;
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      return;
    }
    const card = cardRef.current;
    if (card?.requestFullscreen) card.requestFullscreen().catch(() => {});
    else if (card?.webkitRequestFullscreen) card.webkitRequestFullscreen();
  }, []);

  const goToSlide = useCallback(
    (nextIdx) => {
      if (!hasImages) return;
      const wrapped = ((nextIdx % totalImages) + totalImages) % totalImages;
      resetProgressVisual();
      setActiveIndex(wrapped);
    },
    [hasImages, resetProgressVisual, totalImages]
  );

  const handleStep = useCallback(
    (delta) => {
      if (galleryMode === 'reel') setGalleryMode('slideshow');
      goToSlide(activeIndex + delta);
    },
    [activeIndex, galleryMode, goToSlide]
  );

  const isGalleryTimerActive =
    phase === 'gallery' &&
    galleryMode === 'slideshow' &&
    isGalleryPlaying &&
    !reducedMotion &&
    !isHovered &&
    !isFocused &&
    !isDragging &&
    totalImages > 1;

  // rAF-synced auto-scroller progress bar
  useEffect(() => {
    if (!isGalleryTimerActive) {
      lastTsRef.current = 0;
      return undefined;
    }

    let rafId = 0;
    const tick = (ts) => {
      if (!lastTsRef.current) lastTsRef.current = ts;
      const delta = ts - lastTsRef.current;
      lastTsRef.current = ts;
      elapsedRef.current += delta;

      const ratio = Math.min(1, elapsedRef.current / SLIDE_DURATION_MS);
      if (activeFillRef.current) {
        activeFillRef.current.style.transform = `scaleX(${ratio})`;
      }

      if (elapsedRef.current >= SLIDE_DURATION_MS) {
        elapsedRef.current = 0;
        lastTsRef.current = ts;
        if (activeFillRef.current) {
          activeFillRef.current.style.transform = 'scaleX(0)';
        }
        setActiveIndex((prev) => (prev + 1) % totalImages);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeIndex, isGalleryTimerActive, totalImages]);

  const handleKeyDown = (e) => {
    if (phase !== 'gallery') return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(1);
    }
  };

  const handlePointerDown = (e) => {
    if (phase !== 'gallery' || galleryMode !== 'slideshow') return;
    if (e.target.closest('button, a, input')) return;
    pointerStartXRef.current = e.clientX;
    setIsDragging(true);
  };

  const handlePointerUp = (e) => {
    if (pointerStartXRef.current === null) {
      setIsDragging(false);
      return;
    }
    const dx = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    setIsDragging(false);
    if (Math.abs(dx) > 42) handleStep(dx < 0 ? 1 : -1);
  };

  const reelPaused = !isGalleryPlaying || reducedMotion || isHovered || isFocused;
  const trackTransform = isMobile
    ? `translate3d(calc(-${activeIndex * 92}% - ${activeIndex * 10}px), 0, 0)`
    : `translate3d(-${activeIndex * 100}%, 0, 0)`;

  const topKeywords = (event.highlightedWords || []).slice(0, 5);

  return (
    <article
      ref={cardRef}
      id={`event-${event.id}`}
      tabIndex={0}
      aria-label={`${event.title} event showcase`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={(e) => {
        if (e.currentTarget.contains(e.target)) setIsFocused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsFocused(false);
      }}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStartXRef.current = null;
        setIsDragging(false);
      }}
      className="ep-showcase-card select-none"
      style={{ touchAction: 'pan-y' }}
    >
      {/* ==================== MEDIA LAYER: VIDEO FIRST ==================== */}
      {hasVideo && (
        <div
          onClick={phase === 'video' ? toggleVideoPlay : undefined}
          className={`absolute inset-0 transition-opacity duration-500 ${
            phase === 'video'
              ? 'opacity-100 z-[2] cursor-pointer'
              : 'opacity-0 pointer-events-none z-0'
          }`}
        >
          <video
            ref={videoRef}
            src={event.videoSrc}
            poster={event.posterSrc || undefined}
            playsInline
            muted={isMuted}
            preload="metadata"
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
            onEnded={handleVideoEnded}
            onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration > 0) setVideoProgress((v.currentTime / v.duration) * 100);
            }}
            className="w-full h-full object-cover"
          />

          {/* Center play icon only when paused on video phase */}
          {phase === 'video' && (
            <div
              className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-300 ${
                isVideoPlaying ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
              }`}
              aria-hidden={isVideoPlaying}
            >
              <button
                type="button"
                tabIndex={isVideoPlaying ? -1 : 0}
                aria-label={`Play ${event.title} highlight film`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleVideoPlay();
                }}
                className={`ep-glass-btn w-18 h-18 sm:w-20 sm:h-20 shadow-2xl ${
                  isVideoPlaying ? 'pointer-events-none' : 'pointer-events-auto'
                }`}
              >
                <svg className="w-7 h-7 sm:w-8 sm:h-8 ml-1" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6 4.2l14 7.8-14 7.8z" />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== MEDIA LAYER: AUTO-SCROLLING IMAGE GALLERY ==================== */}
      {hasImages && (
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            phase === 'gallery'
              ? 'opacity-100 z-[2]'
              : 'opacity-0 pointer-events-none z-0'
          }`}
        >
          {galleryMode === 'slideshow' ? (
            <div
              className={`ep-slide-track ${isMobile ? 'has-mobile-peek' : ''}`}
              style={{ transform: trackTransform }}
            >
              {images.map((image, idx) => (
                <div key={`${image.src}-${idx}`} className="ep-slide-item">
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    draggable={false}
                    className={`w-full h-full object-cover ep-ken-burns ${
                      idx === activeIndex && isGalleryTimerActive ? 'is-animating' : ''
                    }`}
                  />
                </div>
              ))}
              {isMobile && images[0] && (
                <div className="ep-slide-item" aria-hidden="true">
                  <img
                    src={images[0].src}
                    alt=""
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-full overflow-hidden flex items-center bg-[#0b0b0e]">
              <div className={`ep-reel-track ${reelPaused ? 'is-paused' : ''}`}>
                {[...images, ...images].map((image, idx) => (
                  <div
                    key={`reel-${idx}`}
                    className="ep-reel-card rounded-xl my-0"
                    aria-hidden={idx >= totalImages}
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading="lazy"
                      draggable={false}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle top & bottom dark gradients */}
      <div className="ep-overlay-top" aria-hidden="true" />
      <div className="ep-overlay-bottom" aria-hidden="true" />

      {/* ==================== TOP OVERLAY: CLICKABLE HEADER + PHASE SWITCHER ==================== */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 sm:p-8 flex flex-col lg:flex-row lg:flex-nowrap lg:items-start lg:justify-between gap-3 pointer-events-none">
        {/* Clicking the title block opens the full native event PDF / details view */}
        <div className="min-w-0 flex-1 pointer-events-auto">
          <div className="flex flex-wrap items-center gap-2">
            <span className="ep-glass-pill">
              <span className="tabular-nums text-[#D4FF3F]">{event.num}</span>
              <span>{event.status}</span>
            </span>
            {event.dateDisplay && (
              <span className="ep-glass-pill !normal-case !tracking-[0.04em] !font-semibold !text-white/90">
                {event.dateDisplay}
              </span>
            )}
            {phase === 'video' && (
              <span className="ep-glass-pill">
                <span className="ep-live-dot" aria-hidden="true" />
                <span>FILM FIRST</span>
              </span>
            )}
            {phase === 'gallery' && videoCompletedOnce && (
              <span className="ep-glass-pill !border-[#D4FF3F]/40 !text-[#D4FF3F]">
                Gallery Auto-Scroll
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail?.(event.id);
            }}
            className="text-left group cursor-pointer mt-2.5 block focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg"
          >
            <h2 className="font-sans font-extrabold text-[clamp(1.75rem,4.2vw,3.3rem)] leading-[1.02] tracking-[-0.035em] text-white drop-shadow-sm group-hover:text-[#D4FF3F] transition-colors inline-flex items-baseline gap-2.5 flex-wrap">
              <span>{event.title}</span>
              <span className="text-[0.45em] font-semibold opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" aria-hidden="true">
                &#8599;
              </span>
            </h2>
          </button>

          {event.tagline && (
            <p className="font-serif italic text-lg sm:text-xl text-white/90 mt-1 leading-tight">
              {event.tagline}
            </p>
          )}

          {/* Highlighted words associated with this event */}
          {topKeywords.length > 0 && (
            <div className="hidden sm:flex flex-wrap gap-1.5 mt-2.5 max-w-2xl">
              {topKeywords.map((word) => (
                <span
                  key={word}
                  className="px-2.5 py-0.5 rounded-full bg-white/14 border border-white/20 backdrop-blur-md text-[10.5px] font-semibold text-white/92"
                >
                  {word}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions: Film / Gallery Switcher + View Details CTA */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 pointer-events-auto">
          {hasVideo && hasImages && (
            <div
              className="inline-flex items-center p-1 rounded-full bg-[#0e0e12]/58 border border-white/20 backdrop-blur-md"
              role="group"
              aria-label="Media view switcher"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  switchToVideo();
                }}
                aria-pressed={phase === 'video'}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold leading-none whitespace-nowrap transition-colors cursor-pointer ${
                  phase === 'video' ? 'bg-white text-[#0e0e10]' : 'text-white/75 hover:text-white'
                }`}
              >
                Film
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  switchToGallery();
                }}
                aria-pressed={phase === 'gallery'}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold leading-none whitespace-nowrap transition-colors cursor-pointer ${
                  phase === 'gallery' ? 'bg-white text-[#0e0e10]' : 'text-white/75 hover:text-white'
                }`}
              >
                Photos ({totalImages})
              </button>
            </div>
          )}

          {phase === 'gallery' && (
            <div
              className="hidden sm:inline-flex items-center p-1 rounded-full bg-[#0e0e12]/58 border border-white/20 backdrop-blur-md"
              role="group"
              aria-label="Gallery display mode"
            >
              {[
                { id: 'slideshow', label: 'Slide' },
                { id: 'reel', label: 'Reel' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    resetProgressVisual();
                    setGalleryMode(m.id);
                  }}
                  aria-pressed={galleryMode === m.id}
                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold leading-none whitespace-nowrap transition-colors cursor-pointer ${
                    galleryMode === m.id ? 'bg-[#D4FF3F] text-[#0e0e10]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {onOpenDetail && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetail(event.id);
              }}
              className="px-3.5 py-2 rounded-full bg-white text-[#0e0e10] hover:bg-[#D4FF3F] text-[11.5px] font-bold leading-none whitespace-nowrap inline-flex items-center gap-1.5 shadow-lg transition-colors cursor-pointer"
            >
              <span>{event.pdfUrl ? 'Details & PDF' : 'Event Details'}</span>
              <span aria-hidden="true">&#8599;</span>
            </button>
          )}
        </div>
      </div>

      {/* ==================== BOTTOM CONTROLS ==================== */}
      {phase === 'video' ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-0 left-0 right-0 z-20 p-4 sm:p-7 cursor-default"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-full bg-[#0e0e12]/60 border border-white/18 backdrop-blur-md">
            <button
              type="button"
              onClick={toggleVideoPlay}
              aria-label={isVideoPlaying ? `Pause ${event.title} film` : `Play ${event.title} film`}
              className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-white hover:bg-white/18 transition-colors cursor-pointer"
            >
              {isVideoPlaying ? (
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <rect x="3" y="2.5" width="3.5" height="11" rx="1" />
                  <rect x="9.5" y="2.5" width="3.5" height="11" rx="1" />
                </svg>
              ) : (
                <svg className="w-4 h-4 ml-0.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M4 2.5l9.5 5.5L4 13.5z" />
                </svg>
              )}
            </button>

            <div className="relative flex-1 flex items-center h-6">
              <div className="absolute left-0 right-0 h-[3.5px] rounded-full bg-white/28 overflow-hidden pointer-events-none">
                <div className="h-full bg-white rounded-full" style={{ width: `${videoProgress}%` }} />
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="0.1"
                value={videoProgress}
                onChange={handleScrub}
                aria-label={`Seek ${event.title} highlight film`}
                className="ep-scrubber relative z-10"
              />
            </div>

            {hasImages && (
              <button
                type="button"
                onClick={switchToGallery}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-white/12 hover:bg-white/22 text-[10.5px] font-semibold text-white whitespace-nowrap transition-colors cursor-pointer"
              >
                <span>Skip to photos</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              aria-pressed={isMuted}
              className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-white hover:bg-white/18 transition-colors cursor-pointer"
            >
              {isMuted ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              aria-pressed={isFullscreen}
              className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-white hover:bg-white/18 transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                  <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                  <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                  <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                  <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                </svg>
              )}
            </button>
          </div>
          {hasImages && (
            <p className="text-[10.5px] font-medium text-white/75 text-center mt-2">
              Photos auto-scroll automatically once the film finishes
            </p>
          )}
        </div>
      ) : (
        <div className="absolute bottom-0 left-0 right-0 z-10 p-5 sm:p-8 flex flex-col gap-3.5">
          {/* Segmented progress bar */}
          <div
            className="grid gap-1.5 w-full"
            style={{ gridTemplateColumns: `repeat(${totalImages}, minmax(0, 1fr))` }}
            role="tablist"
            aria-label={`${event.title} slides`}
          >
            {images.map((img, idx) => {
              const isPast = galleryMode === 'slideshow' && idx < activeIndex;
              const isCurrent = galleryMode === 'slideshow' && idx === activeIndex;
              return (
                <button
                  key={`seg-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`View ${img.alt}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (galleryMode === 'reel') setGalleryMode('slideshow');
                    goToSlide(idx);
                  }}
                  className="relative h-4 -my-1.5 flex items-center cursor-pointer group"
                >
                  <span className="relative block w-full h-[3px] rounded-full bg-white/30 overflow-hidden group-hover:bg-white/45 transition-colors">
                    {isPast && <span className="absolute inset-0 bg-white rounded-full" />}
                    {isCurrent && (
                      <span
                        ref={activeFillRef}
                        className="absolute inset-0 bg-white rounded-full origin-left"
                        style={{ transform: isGalleryTimerActive ? 'scaleX(0)' : 'scaleX(1)' }}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsGalleryPlaying((prev) => !prev);
                }}
                aria-pressed={isGalleryPlaying}
                className="ep-glass-btn h-9 px-3.5 gap-2 text-[11.5px] font-semibold tracking-[0.02em] shrink-0"
              >
                {isGalleryPlaying && !reducedMotion ? (
                  <svg className="w-3 h-3 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <rect x="3" y="2.5" width="3.5" height="11" rx="1" />
                    <rect x="9.5" y="2.5" width="3.5" height="11" rx="1" />
                  </svg>
                ) : (
                  <svg className="w-3 h-3 shrink-0" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M4 2.5l9.5 5.5L4 13.5z" />
                  </svg>
                )}
                <span>{String(activeIndex + 1).padStart(2, '0')} / {String(totalImages).padStart(2, '0')}</span>
              </button>
              <span className="hidden md:block text-xs text-white/85 truncate max-w-md">
                {images[activeIndex]?.alt}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStep(-1);
                }}
                aria-label={`Previous ${event.title} photo`}
                className="ep-glass-btn w-9 h-9 text-xl leading-none"
              >
                &#8249;
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStep(1);
                }}
                aria-label={`Next ${event.title} photo`}
                className="ep-glass-btn w-9 h-9 text-xl leading-none"
              >
                &#8250;
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
