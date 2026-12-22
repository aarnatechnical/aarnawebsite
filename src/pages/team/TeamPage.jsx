import { useEffect, useRef, useState } from 'react';
import { teamGroupPhotoDefault } from '../../data/aarnaData';
import {
  teamFilterOptions,
  teamSectionsData,
  totalTeamMembers,
} from '../../data/teamData';
import TeamSectionCard from './TeamSectionCard';
import InkReveal from '../../components/motion/InkReveal';
import './TeamPage.css';

function MemberDetailWindow({ selection, onClose, onJumpToPortfolioWing, onOpenApply }) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const [failedPhotoSrc, setFailedPhotoSrc] = useState(null);

  const member = selection?.member;
  const section = selection?.section;
  const photoSrc = selection?.photoSrc;
  const displayName = member?.name || 'Name TBA';
  const showPhoto = Boolean(photoSrc) && failedPhotoSrc !== photoSrc;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selection && member && section) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selection, member, section]);

  // Progressive enhancement fallback for browsers lacking <dialog closedby="any">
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
      aria-labelledby="tp-member-window-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="tp-member-dialog m-auto w-[min(94vw,540px)] h-[min(86dvh,740px)] max-w-none max-h-none p-0 rounded-[28px] bg-[#0e0e10] text-paper border border-white/15 shadow-[0_32px_80px_rgba(0,0,0,0.65)] overflow-hidden"
    >
      {selection && member && section && (
        <div className="relative w-full h-full overflow-hidden bg-[#121216]">
          {/* Full-bleed member photo filling the window */}
          {showPhoto ? (
            <img
              src={photoSrc}
              alt={displayName}
              onError={() => setFailedPhotoSrc(photoSrc)}
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
          ) : (
            <div
              className="absolute inset-0 w-full h-full flex items-center justify-center bg-gradient-to-b from-[#1e293b] to-[#0f172a] text-white/25"
              aria-hidden="true"
            >
              <svg className="w-40 h-40" viewBox="0 0 64 64" fill="currentColor">
                <circle cx="32" cy="24" r="12" />
                <path d="M12 56c0-11 9-18 20-18s20 7 20 18v2H12v-2z" />
              </svg>
            </div>
          )}

          {/* Top & bottom editorial gradient scrims for crisp readability over photo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/30 to-black/35"
          />

          {/* Top-right Close button on the image */}
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close member window"
            className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/55 hover:bg-vermilion text-white border border-white/25 backdrop-blur-md flex items-center justify-center text-xl leading-none transition-colors cursor-pointer"
          >
            &times;
          </button>

          {/* Top-left subtle member ID & Wing chip */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2 pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4FF3F] tabular-nums">
              {member.id}
            </span>
          </div>

          {/* Bottom overlay ON the image: Name, Role & 2 Action Buttons */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#60a5fa] mb-1">
              {section.title}
            </p>
            <h1
              id="tp-member-window-title"
              className="font-sans font-extrabold text-2xl sm:text-3xl tracking-[-0.03em] text-white leading-tight"
            >
              {displayName}
            </h1>
            <p className="font-serif italic text-xl sm:text-2xl text-white/95 mt-0.5 leading-snug">
              {member.role}
            </p>
            <p className="text-xs sm:text-sm text-white/78 mt-2 leading-relaxed line-clamp-2">
              {member.bio || `${member.role} in ${section.title}.`}
            </p>

            {/* 2 Buttons overlaid cleanly on the image */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToPortfolioWing(section.portfolioId || 'portfolios');
                }}
                className="px-4 py-3 rounded-full bg-white text-ink hover:bg-[#D4FF3F] font-semibold text-xs sm:text-sm text-center transition-colors cursor-pointer whitespace-nowrap"
              >
                {section.portfolioId ? 'Wing Portfolio' : 'All Portfolios'} &rarr;
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenApply();
                }}
                className="px-4 py-3 rounded-full bg-vermilion hover:bg-cobalt text-white font-semibold text-xs sm:text-sm text-center transition-colors cursor-pointer whitespace-nowrap"
              >
                Join AARNA &#8599;
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default function TeamPage({
  activeTeamFilter,
  setActiveTeamFilter,
  highlightedWingId,
  onJumpToPortfolioWing,
  onOpenApply,
}) {
  const [selectedMember, setSelectedMember] = useState(null);

  const hasValidFilter =
    activeTeamFilter === 'All' ||
    teamSectionsData.some((s) => s.id === activeTeamFilter);
  const effectiveFilter = hasValidFilter ? activeTeamFilter : 'All';

  const visibleSections =
    effectiveFilter === 'All'
      ? teamSectionsData
      : teamSectionsData.filter((s) => s.id === effectiveFilter);

  const handleFilterSelect = (filterId) => {
    setActiveTeamFilter(filterId);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectMember = (section, member, photoSrc) => {
    setSelectedMember({ section, member, photoSrc });
  };

  const handleRightLinkClick = (section) => {
    if (section.rightLinkType === 'faculty') {
      const m = section.members[0];
      setSelectedMember({
        section,
        member: m,
        photoSrc: m.photoUrl,
      });
      return;
    }

    if (section.portfolioId) {
      onJumpToPortfolioWing(section.portfolioId);
      return;
    }

    window.location.hash = 'portfolios';
  };

  const groupPhoto = teamGroupPhotoDefault;
  const wingCount = teamSectionsData.filter((s) => s.eyebrow.includes('PORTFOLIO WING')).length;

  return (
    <section id="page-team">
      {/* UPPER CRISP OFF-WHITE ARCHITECTURAL GRID CANVAS (#fcfcfd, 28px × 28px #e9edf2) */}
      <div className="tp-canvas pt-24 md:pt-32 pb-20 sm:pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Hero Section */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-4xl">
              <p className="font-hand italic text-xl sm:text-2xl text-[#2563eb] leading-none mb-2.5">
                02 / club team &amp; 8 wings
              </p>

              <h1 className="font-sans font-extrabold uppercase text-[clamp(2.3rem,8.4vw,5.25rem)] leading-[0.95] tracking-[-0.045em] text-[#0e0e10] flex flex-wrap items-center gap-x-3 gap-y-3">
                <span>THE</span>
                <span className="tp-figma-box">
                  <span className="tp-figma-handle -top-1 -left-1" aria-hidden="true" />
                  <span className="tp-figma-handle -top-1 -right-1" aria-hidden="true" />
                  <span className="tp-figma-handle -bottom-1 -left-1" aria-hidden="true" />
                  <span className="tp-figma-handle -bottom-1 -right-1" aria-hidden="true" />
                  CREATORS
                </span>
              </h1>

              <p className="font-serif italic text-[clamp(2.15rem,7.2vw,4.5rem)] leading-[1] text-[#0e0e10] mt-3 sm:mt-4">
                turning Passion into Profits.
              </p>
            </div>

            <div className="flex items-end gap-2 lg:pb-2 self-start lg:self-end">
              <p className="font-hand italic text-xl sm:text-2xl text-[#b84a39] leading-tight">
                1 Faculty Coordinator + 3 Core + 41 Wing Members
              </p>
              <svg
                className="w-6 h-6 text-[#b84a39] shrink-0 mb-0.5"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 5 C 16 7, 20 14, 19 22"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M14 18 L 19 23 L 23 17"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Filter Pill Bar (single horizontally scrollable row on mobile, wrapping on desktop) */}
          <div
            id="team-filter-dock"
            className="tp-filter-bar mt-8 sm:mt-10"
            role="tablist"
            aria-label="Filter team sections"
          >
            {teamFilterOptions.map((pill) => {
              const isAct = pill.id === effectiveFilter;
              return (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  onClick={() => handleFilterSelect(pill.id)}
                  className={`tp-filter-pill ${isAct ? 'is-active' : ''}`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* Full-Width Stacked Team Cards (10 Sections, 46 Members) */}
          <div
            id="team-racks-container"
            className="mt-8 sm:mt-10 flex flex-col gap-7 sm:gap-10"
          >
            {visibleSections.map((section) => (
              <TeamSectionCard
                key={section.id}
                section={section}
                isHighlighted={highlightedWingId === section.id}
                onSelectMember={handleSelectMember}
                onRightLinkClick={handleRightLinkClick}
              />
            ))}
          </div>
        </div>
      </div>

      {/* LOWER OBSIDIAN INK SECTION (preserves navbar dark-theme scroll trigger & group photo!) */}
      <div className="grid-ink text-paper pt-20 sm:pt-24 pb-20 relative overflow-x-clip">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
          <InkReveal className="mb-14 sm:mb-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ochre mb-1.5">
                  The Complete Crew &bull; Cohort 2026
                </p>
                <h2 className="font-sans font-extrabold text-3xl sm:text-5xl tracking-[-0.04em] leading-[0.95] text-paper">
                  One Frame.{' '}
                  <span className="font-serif italic font-normal text-[1.1em]">
                    All {wingCount} Wings.
                  </span>
                </h2>
              </div>
              <p className="font-hand text-2xl text-paper/75 leading-none">
                {totalTeamMembers} creators across {wingCount} wings
              </p>
            </div>

            <div className="photo-slot relative rounded-[24px] sm:rounded-[28px] overflow-hidden border border-white/14 bg-white/5 aspect-[16/10] sm:aspect-[21/9] group shadow-2xl">
              <img
                id="team-group-photo"
                src={groupPhoto}
                alt="Full AARNA Creative Collective Team"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-paper/70">
                    AARNA College Creative Studio
                  </p>
                  <p className="font-serif italic text-xl sm:text-3xl text-paper leading-tight">
                    {totalTeamMembers} creators building across campus.
                  </p>
                </div>
              </div>
            </div>
          </InkReveal>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-vermilion">
                Club Directory Matrix
              </p>
              <h3 className="font-sans font-bold text-2xl sm:text-4xl tracking-[-0.03em] text-paper mt-1">
                Find Your Wing at AARNA
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenApply}
              className="px-6 py-3 rounded-full bg-vermilion hover:bg-paper hover:text-ink text-white font-semibold text-sm self-start sm:self-auto transition-colors cursor-pointer"
            >
              Apply to Join a Wing &rarr;
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 border-t border-l border-white/12 rounded-2xl overflow-hidden">
            {[
              { val: String(teamSectionsData.length).padStart(2, '0'), label: 'Team Sections', color: 'text-paper' },
              { val: String(wingCount).padStart(2, '0'), label: 'Portfolio Wings', color: 'text-ochre' },
              { val: String(totalTeamMembers), label: 'Total Members', color: 'text-vermilion' },
              { val: '100%', label: 'Student-Led Studio', color: 'text-emerald' },
            ].map((s) => (
              <div key={s.label} className="p-6 border-r border-b border-white/12 bg-white/[0.02]">
                <p className={`font-serif italic text-4xl sm:text-5xl leading-none tabular-nums ${s.color}`}>
                  {s.val}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-dark-muted mt-2">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team-page-scoped full-window member showcase */}
      <MemberDetailWindow
        selection={selectedMember}
        onClose={() => setSelectedMember(null)}
        onJumpToPortfolioWing={onJumpToPortfolioWing}
        onOpenApply={onOpenApply}
      />
    </section>
  );
}
