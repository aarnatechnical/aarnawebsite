import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  freelanceIdeasData,
  pastEventsData,
  upcomingEventsData,
  wingsData,
} from '../data/aarnaData';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function sendToInbox(payload) {
  try {
    await fetch(`${API_BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Backend may be offline in static preview; keep UX smooth
  }
}

function ModalShell({ isOpen, onClose, maxWidth = 'sm:max-w-lg', dark = true, children, id }) {
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key={id}
          id={id}
          onClick={handleBackdropClick}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] bg-ink/72 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <motion.div
            initial={{ y: 42, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className={`w-full ${maxWidth} rounded-t-[28px] sm:rounded-[28px] max-h-[90vh] overflow-y-auto shadow-2xl border ${
              dark
                ? 'bg-ink text-paper border-white/14'
                : 'bg-paper text-ink border-ink/10'
            }`}
          >
            {/* Mobile bottom-sheet visual grab handle */}
            <div className="sm:hidden flex justify-center pt-3 pb-1" aria-hidden="true">
              <span
                className={`w-10 h-1 rounded-full ${dark ? 'bg-white/25' : 'bg-ink/15'}`}
              />
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Modals({
  activeModal,
  onClose,
  onShowToast,
  onJumpToPortfolioWing,
  onJumpToTeamWing,
  onOpenConnect,
  galleryItems,
  onChangeLightboxIndex,
}) {
  const [applySubmitted, setApplySubmitted] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySubmitting, setApplySubmitting] = useState(false);
  const [connectSubmitted, setConnectSubmitted] = useState(false);

  const isApplyOpen = activeModal?.type === 'apply';
  const isMemberOpen = activeModal?.type === 'member';
  const isWingOpen = activeModal?.type === 'wing';
  const isFreelanceOpen = activeModal?.type === 'freelance';
  const isConnectOpen = activeModal?.type === 'connect';
  const isEventOpen = activeModal?.type === 'event';
  const isRecapOpen = activeModal?.type === 'recap';
  const isLightboxOpen = activeModal?.type === 'lightbox';

  const handleClose = () => {
    setApplySubmitted(false);
    setApplyError('');
    setApplySubmitting(false);
    setConnectSubmitted(false);
    onClose();
  };

  useEffect(() => {
    if (!activeModal) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setApplySubmitted(false);
        setApplyError('');
        setApplySubmitting(false);
        setConnectSubmitted(false);
        onClose();
        return;
      }
      if (isLightboxOpen) {
        if (e.key === 'ArrowLeft') onChangeLightboxIndex(-1);
        if (e.key === 'ArrowRight') onChangeLightboxIndex(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, isLightboxOpen, onClose, onChangeLightboxIndex]);

  const memberWing = isMemberOpen
    ? wingsData.find((w) => w.id === activeModal.wingId)
    : null;
  const memberPerson = memberWing
    ? activeModal.pos === 'lead'
      ? memberWing.lead
      : memberWing.coLead
    : null;
  const memberPhoto =
    memberWing && memberPerson ? memberPerson.img : '';

  const detailWing = isWingOpen
    ? wingsData.find((w) => w.id === activeModal.wingId)
    : null;

  const detailIdea = isFreelanceOpen
    ? freelanceIdeasData.find((item) => item.id === activeModal.ideaId)
    : null;

  const detailEvent = isEventOpen
    ? upcomingEventsData.find((ev) => ev.id === activeModal.eventId)
    : null;

  const recapEvent = isRecapOpen ? pastEventsData[activeModal.idx] : null;
  const recapPhoto =
    isRecapOpen && recapEvent ? recapEvent.img : '';

  const lbItem =
    isLightboxOpen && galleryItems.length > 0
      ? galleryItems[
          ((activeModal.idx % galleryItems.length) + galleryItems.length) % galleryItems.length
        ]
      : null;

  const handleShareEvent = async (ev) => {
    const shareText = `AARNA — ${ev.title}\n${ev.month} ${ev.day} · ${ev.time}\n${ev.venue}\n${ev.fullDesc}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `AARNA — ${ev.title}`, text: shareText });
        return;
      }
    } catch {
      // user cancelled or share unavailable — fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(shareText);
      onShowToast('Event details copied ✓');
    } catch {
      onShowToast('Could not copy automatically');
    }
  };

  return (
    <>
      {/* 1. Updates Registration Modal (replaces Join AARNA) */}
      <ModalShell id="updates-modal" isOpen={isApplyOpen} onClose={handleClose} dark>
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ochre">
                Stay In The Loop
              </span>
              <h3 className="font-serif italic text-3xl text-paper leading-tight mt-0.5">
                Updates.
              </h3>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-lg cursor-pointer"
            >
              &times;
            </button>
          </div>

          {!applySubmitted ? (
            <form
              id="updates-form"
              onSubmit={async (e) => {
                e.preventDefault();
                setApplyError('');
                const form = e.currentTarget;
                const name = form.elements.name?.value?.trim() || '';
                const email = form.elements.email?.value?.trim() || '';
                const rollNumber = form.elements.rollNumber?.value?.trim() || '';
                const yearSelect = form.elements.year;
                const yearValue = yearSelect?.value || '';
                const yearLabel = yearSelect?.options?.[yearSelect.selectedIndex]?.text || '';

                if (!name || !email || !rollNumber || !['1', '2', '3', '4'].includes(yearValue)) {
                  setApplyError('Please enter your name, email, roll number, and studying year (1–4).');
                  return;
                }

                setApplySubmitting(true);
                try {
                  const res = await fetch(`${API_BASE}/api/contact`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      name,
                      email,
                      subject: 'Updates Registration',
                      message: `Roll Number: ${rollNumber}\nStudying Year: ${yearLabel} (${yearValue})`,
                      source: 'updates',
                    }),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) {
                    setApplyError(data.error || 'Could not save your details. Please try again.');
                    return;
                  }
                  setApplySubmitted(true);
                  onShowToast('Subscribed to updates ✓');
                } catch {
                  setApplyError('Cannot connect to server. Please make sure the backend is running.');
                } finally {
                  setApplySubmitting(false);
                }
              }}
              className="space-y-3.5"
            >
              <input
                name="name"
                type="text"
                required
                autoComplete="name"
                placeholder="Full Name"
                className="w-full px-4 py-3 rounded-xl bg-white/6 border border-white/14 text-sm text-white placeholder-white/40 focus:outline-none focus:border-vermilion"
              />
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="College Email"
                className="w-full px-4 py-3 rounded-xl bg-white/6 border border-white/14 text-sm text-white placeholder-white/40 focus:outline-none focus:border-vermilion"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  name="rollNumber"
                  type="text"
                  required
                  placeholder="Roll Number"
                  className="w-full px-4 py-3 rounded-xl bg-white/6 border border-white/14 text-sm text-white placeholder-white/40 focus:outline-none focus:border-vermilion"
                />
                <select
                  name="year"
                  required
                  defaultValue=""
                  aria-label="Studying Year (1–4)"
                  className="w-full px-3.5 py-3 rounded-xl bg-[#18181C] border border-white/14 text-sm text-white focus:outline-none focus:border-vermilion"
                >
                  <option value="" disabled>
                    Studying Year (1–4)
                  </option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>
              </div>
              {applyError && (
                <p role="alert" className="text-xs text-red-300 bg-red-500/10 border border-red-500/25 rounded-xl px-3.5 py-2.5">
                  {applyError}
                </p>
              )}
              <button
                type="submit"
                disabled={applySubmitting}
                className="w-full py-3.5 rounded-full bg-vermilion hover:bg-paper hover:text-ink text-white font-semibold text-sm transition-colors active:scale-[0.98] cursor-pointer disabled:opacity-60"
              >
                {applySubmitting ? 'Submitting...' : 'Get Updates →'}
              </button>
            </form>
          ) : (
            <div id="updates-success" className="text-center py-8 space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald text-ink font-bold text-xl flex items-center justify-center mx-auto">
                &#10003;
              </div>
              <h4 className="font-serif italic text-3xl text-paper">You&apos;re on the list.</h4>
              <p className="text-sm text-ink-dark-muted max-w-xs mx-auto">
                We received your details and will keep you posted with AARNA updates.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2 rounded-full border border-white/20 text-xs font-semibold cursor-pointer hover:bg-white/10"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </ModalShell>

      {/* 2. Member ID Bio Modal */}
      <ModalShell id="member-modal" isOpen={isMemberOpen} onClose={handleClose} maxWidth="sm:max-w-md" dark>
        {memberWing && memberPerson && (
          <div className="p-6 sm:p-7">
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-3.5">
                <img
                  id="mem-img"
                  src={memberPhoto}
                  alt={memberPerson.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-white/15"
                />
                <div>
                  <span id="mem-id" className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ochre tabular-nums">
                    {memberPerson.id}
                  </span>
                  <h3 id="mem-name" className="font-sans font-bold text-xl text-paper leading-tight">
                    {memberPerson.name}
                  </h3>
                  <p id="mem-role" className="text-xs font-medium text-vermilion mt-0.5">
                    {memberPerson.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <p id="mem-bio" className="text-sm text-ink-dark-muted leading-relaxed mb-5">
              {memberPerson.bio}
            </p>
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
              <span id="mem-wing" className="text-xs font-semibold text-paper/75">
                {memberWing.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToPortfolioWing(memberWing.id);
                }}
                className="px-4 py-2 rounded-full bg-cobalt hover:bg-vermilion text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Wing Portfolio &rarr;
              </button>
            </div>
          </div>
        )}
      </ModalShell>

      {/* 3. Portfolio Wing Detail Modal */}
      <ModalShell id="wing-modal" isOpen={isWingOpen} onClose={handleClose} dark>
        {detailWing && (
          <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-4">
              <span id="wm-num" className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre tabular-nums">
                {detailWing.num} // Portfolio Wing
              </span>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <h3 id="wm-title" className="font-serif italic text-3xl sm:text-4xl text-paper">
              {detailWing.name}
            </h3>
            <p id="wm-sub" className="text-xs font-semibold uppercase tracking-[0.12em] text-vermilion mt-1">
              {detailWing.subtitle}
            </p>
            <p id="wm-desc" className="text-sm text-ink-dark-muted leading-relaxed mt-4">
              {detailWing.desc}
            </p>
            <div id="wm-deliv" className="flex flex-wrap gap-2 mt-5">
              {detailWing.deliverables.map((d) => (
                <span key={d} className="px-3 py-1 rounded-full border border-white/12 bg-white/6 text-xs text-paper/85">
                  {d}
                </span>
              ))}
            </div>
            <div className="pt-5 mt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <span id="wm-leads" className="text-xs text-paper/75">
                Leads: {detailWing.lead.name} &amp; {detailWing.coLead.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToTeamWing(detailWing.id);
                }}
                className="px-5 py-2.5 rounded-full bg-vermilion hover:bg-paper hover:text-ink text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Meet Leads &amp; Team &#8599;
              </button>
            </div>
          </div>
        )}
      </ModalShell>

      {/* 3b. Freelancing Idea Detail Modal */}
      <ModalShell id="freelance-modal" isOpen={isFreelanceOpen} onClose={handleClose} dark>
        {detailIdea && (
          <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre tabular-nums">
                {detailIdea.num} // {detailIdea.group}
              </span>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <h3 className="font-sans font-extrabold text-2xl sm:text-3xl tracking-[-0.03em] text-paper">
              {detailIdea.title}
            </h3>
            <p className="font-serif italic text-lg text-ochre mt-1">
              {detailIdea.subtitle}
            </p>
            <p className="text-sm text-ink-dark-muted leading-relaxed mt-4">
              {detailIdea.fullDesc}
            </p>

            <div className="mt-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-paper/50 mb-2">
                What You Can Work On
              </p>
              <div className="flex flex-wrap gap-2">
                {detailIdea.deliverables.map((d) => (
                  <span
                    key={d}
                    className="px-3 py-1 rounded-full border border-white/12 bg-white/6 text-xs text-paper/85"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {detailIdea.examples && (
              <div className="mt-5 pt-4 border-t border-white/10">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-paper/50 mb-2">
                  Sample Gigs &amp; Ideas
                </p>
                <ul className="space-y-1.5">
                  {detailIdea.examples.map((ex, i) => (
                    <li key={ex} className="flex items-center gap-2 text-xs sm:text-sm text-paper/80">
                      <span className="text-[10px] font-bold text-vermilion tabular-nums">
                        0{i + 1}
                      </span>
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-5 mt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-paper/65">
                {detailIdea.format} &bull; {detailIdea.turnaround}
              </span>
              <button
                type="button"
                onClick={() => onOpenConnect(detailIdea.id)}
                className="px-5 py-2.5 rounded-full bg-vermilion hover:bg-paper hover:text-ink text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                {detailIdea.ctaLabel} &rarr;
              </button>
            </div>
          </div>
        )}
      </ModalShell>

      {/* 3c. Freelancing Connect / Pitch Interest Modal */}
      <ModalShell id="connect-modal" isOpen={isConnectOpen} onClose={handleClose} dark>
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ochre">
                Freelance Collaboration
              </span>
              <h3 className="font-serif italic text-3xl text-paper leading-tight mt-0.5">
                Connect With Us.
              </h3>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-lg cursor-pointer"
            >
              &times;
            </button>
          </div>

          {!connectSubmitted ? (
            <form
              id="connect-form"
              onSubmit={(e) => {
                e.preventDefault();
                const fields = e.currentTarget.elements;
                const name = fields[0]?.value?.trim() || 'Visitor';
                const email = fields[1]?.value?.trim() || '';
                const phone = fields[2]?.value?.trim() || '';
                const track = fields[3]?.value || '';
                const body = fields[4]?.value?.trim() || '';
                const link = fields[5]?.value?.trim() || '';
                sendToInbox({
                  name,
                  email,
                  subject: `Contact / Pitch: ${track || 'General Inquiry'}`,
                  message: `${body}${phone ? `\n\nPhone/IG: ${phone}` : ''}${link ? `\nSample Link: ${link}` : ''}`,
                  source: 'connect',
                });
                setConnectSubmitted(true);
                onShowToast('Request sent! We will connect soon ✓');
              }}
              className="space-y-3.5"
            >
              <input
                type="text"
                required
                placeholder="Your Full Name"
                className="w-full px-4 py-3 rounded-xl bg-white/6 border border-white/14 text-sm text-white placeholder-white/40 focus:outline-none focus:border-vermilion"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  className="w-full px-4 py-3 rounded-xl bg-white/6 border border-white/14 text-sm text-white placeholder-white/40 focus:outline-none focus:border-vermilion"
                />
                <input
                  type="text"
                  placeholder="Phone / Instagram (Optional)"
                  className="w-full px-4 py-3 rounded-xl bg-white/6 border border-white/14 text-sm text-white placeholder-white/40 focus:outline-none focus:border-vermilion"
                />
              </div>
              <select
                key={activeModal?.ideaId || 'custom-idea'}
                name="freelanceTrack"
                defaultValue={activeModal?.ideaId || 'custom-idea'}
                className="w-full px-4 py-3 rounded-xl bg-[#18181C] border border-white/14 text-sm text-white focus:outline-none focus:border-vermilion"
              >
                {freelanceIdeasData.map((idea) => (
                  <option key={idea.id} value={idea.id}>
                    {idea.num} — {idea.id === 'custom-idea' ? 'Other / Custom Freelancing Idea' : idea.title}
                  </option>
                ))}
              </select>
              <textarea
                rows={3}
                required
                placeholder="Tell us about your interest or freelancing idea (e.g. I edit reels in CapCut/Premiere, or I want to pitch a new idea)..."
                className="w-full px-4 py-3 rounded-xl bg-white/6 border border-white/14 text-sm text-white placeholder-white/40 focus:outline-none focus:border-vermilion resize-none"
              />
              <input
                type="url"
                placeholder="Sample Work / Portfolio / Drive Link (Optional)"
                className="w-full px-4 py-3 rounded-xl bg-white/6 border border-white/14 text-sm text-white placeholder-white/40 focus:outline-none focus:border-vermilion"
              />
              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-vermilion hover:bg-paper hover:text-ink text-white font-semibold text-sm transition-colors active:scale-[0.98] cursor-pointer"
              >
                Send &amp; Connect &rarr;
              </button>
            </form>
          ) : (
            <div id="connect-success" className="text-center py-8 space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald text-ink font-bold text-xl flex items-center justify-center mx-auto">
                &#10003;
              </div>
              <h4 className="font-serif italic text-3xl text-paper">We&apos;ll Be in Touch.</h4>
              <p className="text-sm text-ink-dark-muted max-w-xs mx-auto leading-relaxed">
                Thanks for reaching out to AARNA! We received your freelancing interest and will connect with you shortly.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2 rounded-full border border-white/20 text-xs font-semibold cursor-pointer hover:bg-white/10"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </ModalShell>

      {/* 4. Upcoming Event Details Bottom-Sheet Modal (NO RSVP) */}
      <ModalShell id="event-detail-modal" isOpen={isEventOpen} onClose={handleClose} dark={false}>
        {detailEvent && (
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-ink/10">
              <div className="flex items-baseline gap-3">
                <span
                  className={`font-serif italic text-5xl leading-none tabular-nums ${
                    detailEvent.accent === 'cobalt'
                      ? 'text-cobalt'
                      : detailEvent.accent === 'ochre'
                        ? 'text-ochre'
                        : 'text-vermilion'
                  }`}
                >
                  {detailEvent.day}
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted">
                    {detailEvent.month} &middot; {detailEvent.format}
                  </p>
                  <h3 className="font-sans font-extrabold text-xl sm:text-2xl tracking-[-0.03em] text-ink leading-tight mt-0.5">
                    {detailEvent.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="w-9 h-9 shrink-0 rounded-full border border-ink/12 bg-paper-soft text-ink hover:bg-ink hover:text-paper flex items-center justify-center text-lg transition-colors cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-5 border-b border-ink/10 text-sm">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Time</p>
                <p className="font-semibold text-ink mt-0.5">{detailEvent.time}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Venue</p>
                <p className="font-semibold text-ink mt-0.5">{detailEvent.venue}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Hosted By</p>
                <p className="font-semibold text-ink mt-0.5">{detailEvent.wing}</p>
              </div>
            </div>

            <p className="text-sm text-ink-muted leading-relaxed mt-5">
              {detailEvent.fullDesc}
            </p>

            <div className="flex flex-wrap gap-2 mt-4">
              {detailEvent.highlights.map((h) => (
                <span
                  key={h}
                  className="px-3 py-1 rounded-full bg-paper-soft border border-ink/10 text-xs font-medium text-ink"
                >
                  {h}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 pt-6 mt-6 border-t border-ink/10">
              <span className="font-hand text-xl text-cobalt leading-none">
                open to all campus creators
              </span>
              <button
                type="button"
                onClick={() => handleShareEvent(detailEvent)}
                className="px-5 py-2.5 rounded-full bg-ink text-paper hover:bg-vermilion font-semibold text-xs transition-colors active:scale-95 cursor-pointer"
              >
                Copy / Share Info
              </button>
            </div>
          </div>
        )}
      </ModalShell>

      {/* 5. Past Event Recap Modal */}
      <ModalShell id="recap-modal" isOpen={isRecapOpen} onClose={handleClose} dark>
        {recapEvent && (
          <div>
            <div className="relative h-52 sm:h-60 bg-black">
              <img
                id="recap-img"
                src={recapPhoto}
                alt={recapEvent.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-ink/80 text-white flex items-center justify-center text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-6 sm:p-7 space-y-3">
              <span id="recap-meta" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ochre">
                {recapEvent.meta}
              </span>
              <h3 id="recap-title" className="font-serif italic text-3xl text-paper leading-tight">
                {recapEvent.title}
              </h3>
              <p id="recap-summary" className="text-sm text-ink-dark-muted leading-relaxed">
                {recapEvent.summary}
              </p>
              <div id="recap-stats" className="flex flex-wrap gap-2 pt-2">
                {recapEvent.stats.map((s) => (
                  <span key={s} className="px-3 py-1 rounded-full border border-white/14 bg-white/8 text-xs text-paper/85">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </ModalShell>

      {/* 6. Full-Screen Animated Gallery Lightbox */}
      <AnimatePresence>
        {isLightboxOpen && lbItem && (
          <motion.div
            key="lightbox-modal"
            id="lightbox-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
            className="fixed inset-0 z-[110] bg-ink/94 backdrop-blur-xl flex flex-col items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close lightbox"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xl z-20 cursor-pointer"
            >
              &times;
            </button>
            <div className="relative max-w-4xl w-full flex items-center justify-center">
              <button
                type="button"
                id="lb-prev"
                aria-label="Previous photo"
                onClick={() => onChangeLightboxIndex(-1)}
                className="hidden sm:flex w-11 h-11 rounded-full bg-white/10 hover:bg-vermilion text-white items-center justify-center mr-4 shrink-0 transition-colors cursor-pointer"
              >
                &larr;
              </button>
              <div className="w-full">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`${lbItem.title}-${activeModal.idx}`}
                    id="lb-img"
                    src={lbItem.img}
                    alt={lbItem.title}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.25 }}
                    className="w-full max-h-[68vh] object-contain rounded-2xl border border-white/14 shadow-2xl mx-auto"
                  />
                </AnimatePresence>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
                  <div>
                    <h4 id="lb-title" className="font-sans font-bold text-lg text-paper">
                      {lbItem.title}
                    </h4>
                    <p id="lb-cat" className="text-xs text-ink-dark-muted">
                      {lbItem.cat}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      id="lb-prev-mob"
                      onClick={() => onChangeLightboxIndex(-1)}
                      className="sm:hidden px-3.5 py-2 rounded-full bg-white/10 text-white text-xs font-semibold"
                    >
                      &larr;
                    </button>
                    <button
                      type="button"
                      id="lb-next-mob"
                      onClick={() => onChangeLightboxIndex(1)}
                      className="sm:hidden px-3.5 py-2 rounded-full bg-white/10 text-white text-xs font-semibold"
                    >
                      &rarr;
                    </button>
                    <button
                      type="button"
                      id="lb-wing-btn"
                      onClick={() => {
                        onClose();
                        onJumpToPortfolioWing(lbItem.wingId);
                      }}
                      className="px-4 py-2 rounded-full bg-vermilion hover:bg-paper hover:text-ink text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {lbItem.wingName} &#8599;
                    </button>
                  </div>
                </div>
              </div>
              <button
                type="button"
                id="lb-next"
                aria-label="Next photo"
                onClick={() => onChangeLightboxIndex(1)}
                className="hidden sm:flex w-11 h-11 rounded-full bg-white/10 hover:bg-vermilion text-white items-center justify-center ml-4 shrink-0 transition-colors cursor-pointer"
              >
                &rarr;
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
