import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import EventShowcaseCard from './EventShowcaseCard';

function SectionBlock({ eyebrow, title, children }) {
  return (
    <section className="pt-8 sm:pt-10 border-t border-ink/10">
      {eyebrow && (
        <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-cobalt mb-1.5">
          {eyebrow}
        </p>
      )}
      <h2 className="font-sans font-extrabold text-2xl sm:text-3xl tracking-[-0.035em] text-ink leading-tight mb-5">
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * Full-page native Event Overview & Document Viewer.
 * Renders structured overview content matching each event's PDF/documents,
 * with Download PDF, inline PDF preview toggle, and explicit Back navigation
 * that restores the user's previous Events page filter and scroll state.
 */
export default function EventDetailView({ event, onBack, onRegister }) {
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [showFullTeam, setShowFullTeam] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [event.id, onBack]);

  const ov = event.overview || {};
  const hasPdf = Boolean(event.pdfUrl);
  const isUpcoming = event.category === 'upcoming';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      className="ep-canvas pt-24 md:pt-28 pb-20 min-h-screen"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Explicit Back Navigation + Quick Document Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-ink/10">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-ink/15 hover:bg-ink hover:text-white hover:border-ink text-ink text-xs sm:text-sm font-semibold transition-colors shadow-sm cursor-pointer"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Back to Events</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {onRegister && (
              <button
                type="button"
                onClick={onRegister}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-vermilion hover:bg-ink text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer"
              >
                <span>Register Team</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            )}
            {hasPdf && (
              <>
                <button
                  type="button"
                  onClick={() => setShowPdfPreview((p) => !p)}
                  className="px-4 py-2 rounded-full bg-white border border-ink/15 hover:border-cobalt hover:text-cobalt text-ink text-xs font-semibold transition-colors cursor-pointer"
                >
                  {showPdfPreview ? 'Hide PDF Viewer' : 'Preview Original PDF'}
                </button>
                <a
                  href={event.pdfUrl}
                  download={event.pdfFilename || true}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-ink text-white hover:bg-vermilion text-xs font-semibold transition-colors shadow-sm"
                >
                  <span>{event.pdfLabel || 'Download PDF'}</span>
                  <span aria-hidden="true">&darr;</span>
                </a>
              </>
            )}
          </div>
        </div>

        {/* Event Hero Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.16em] ${
                isUpcoming
                  ? 'bg-cobalt/10 text-cobalt border border-cobalt/20'
                  : 'bg-emerald/12 text-emerald border border-emerald/25'
              }`}
            >
              {isUpcoming ? 'Upcoming Event' : 'Conducted Event'}
            </span>

            {event.isLive && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fef2f2] border border-[#fecaca] text-[#dc2626] text-[10.5px] font-extrabold uppercase tracking-[0.16em]">
                <span className="ep-live-dot" aria-hidden="true" />
                <span>{event.liveLabel || 'LIVE NOW'}</span>
              </span>
            )}

            {event.dateDisplay && (
              <span className="px-3 py-1 rounded-full bg-white border border-ink/12 text-[11px] font-semibold text-ink/80">
                {event.dateDisplay}
              </span>
            )}
          </div>

          <h1 className="font-sans font-extrabold text-[clamp(2.2rem,6vw,4.2rem)] leading-[0.98] tracking-[-0.045em] text-ink">
            {event.title}
          </h1>

          {event.tagline && (
            <p className="font-serif italic text-2xl sm:text-3xl text-ink/85 leading-snug">
              &ldquo;{event.tagline}&rdquo;
            </p>
          )}

          {/* Key Metadata Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {event.dateDisplay && (
              <div className="rounded-2xl bg-white border border-ink/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Date</p>
                <p className="text-sm font-bold text-ink mt-1">{event.dateDisplay}</p>
              </div>
            )}
            {event.time && (
              <div className="rounded-2xl bg-white border border-ink/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Timings</p>
                <p className="text-sm font-bold text-ink mt-1">{event.time}</p>
              </div>
            )}
            {event.venue && (
              <div className="rounded-2xl bg-white border border-ink/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Venue</p>
                <p className="text-sm font-bold text-ink mt-1">{event.venue}</p>
              </div>
            )}
          </div>

          {/* Highlighted Keywords */}
          {event.highlightedWords?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {event.highlightedWords.map((word) => (
                <span
                  key={word}
                  className="px-3 py-1 rounded-full bg-paper-soft border border-ink/12 text-xs font-semibold text-ink/85"
                >
                  {word}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Official Document Card (only shown when event has a PDF) */}
        {hasPdf && (
          <div className="mt-8 rounded-[22px] bg-ink text-paper p-5 sm:p-6 border border-white/12 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="w-11 h-11 rounded-xl bg-vermilion text-white font-extrabold text-[11px] flex items-center justify-center shrink-0 tracking-[0.06em]">
                  PDF
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4FF3F]">
                    Official Event Document
                  </p>
                  <p className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                    {event.pdfFilename}
                  </p>
                  <p className="text-xs text-paper/65 mt-0.5">
                    {`${event.pdfPages ? `${event.pdfPages} pages · ` : ''}Complete overview is displayed natively below, or download the original PDF.`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={event.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-full border border-white/25 text-white hover:bg-white/10 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Open PDF &#8599;
                </a>
                <a
                  href={event.pdfUrl}
                  download={event.pdfFilename || true}
                  className="px-4 py-2.5 rounded-full bg-[#D4FF3F] text-ink hover:bg-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Download PDF &darr;
                </a>
              </div>
            </div>

            {showPdfPreview && (
              <div className="mt-5 rounded-2xl overflow-hidden border border-white/15 bg-white">
                <iframe
                  src={event.pdfUrl}
                  title={`${event.title} PDF Preview`}
                  className="w-full h-[680px]"
                />
              </div>
            )}
          </div>
        )}

        {/* Media Showcase (Film + Photo Auto-Scroller) for Conducted Events */}
        {(event.videoSrc || event.images?.length > 0) && (
          <div className="mt-8">
            <EventShowcaseCard
              event={event}
              autoStartVideo={false}
              onOpenDetail={undefined}
            />
          </div>
        )}

        {/* ==================== NATIVE PDF OVERVIEW CONTENT ==================== */}
        <div className="mt-10 space-y-10">
          {/* Snapshot Table */}
          {ov.snapshot?.length > 0 && (
            <SectionBlock eyebrow="Overview" title="Event Snapshot">
              <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                <table className="w-full text-left border-collapse text-sm">
                  <tbody className="divide-y divide-ink/8">
                    {ov.snapshot.map((row) => (
                      <tr key={row.label} className="hover:bg-paper-soft/50 transition-colors">
                        <th className="py-3 px-4 font-bold text-ink w-40 sm:w-56 align-top bg-paper-soft/45">
                          {row.label}
                        </th>
                        <td className="py-3 px-4 text-ink/85 align-top">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionBlock>
          )}

          {/* Introduction / Executive Overview */}
          {ov.introParagraphs?.length > 0 && (
            <SectionBlock eyebrow="Introduction" title={ov.introHeading || 'About This Event'}>
              <div className="space-y-3.5 text-sm sm:text-[15.5px] text-ink/82 leading-relaxed max-w-3xl">
                {ov.introParagraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {ov.philosophyNote && (
                <div className="mt-6 rounded-2xl bg-paper-soft border border-ink/12 p-5 max-w-3xl">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-vermilion mb-1.5">
                    {ov.philosophyNote.title}
                  </p>
                  <p className="text-sm text-ink/85 leading-relaxed">{ov.philosophyNote.body}</p>
                </div>
              )}
            </SectionBlock>
          )}

          {/* Objectives (ANVAYA 2K27) */}
          {ov.objectives?.length > 0 && (
            <SectionBlock eyebrow="Goals" title="Event Objectives">
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ov.objectives.map((obj, idx) => (
                  <li
                    key={obj}
                    className="flex items-start gap-3 rounded-2xl bg-white border border-ink/10 p-4 text-sm text-ink/85"
                  >
                    <span className="font-serif italic text-xl text-vermilion leading-none shrink-0 mt-0.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ol>
            </SectionBlock>
          )}

          {/* 3-Day Structure (ANVAYA 2K27) */}
          {ov.stages?.length > 0 && (
            <SectionBlock eyebrow="Structure" title="Three-Day Event Journey">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ov.stages.map((st, idx) => (
                  <div
                    key={st.theme}
                    className={`rounded-2xl p-5 border ${
                      idx === 1
                        ? 'bg-cobalt text-white border-cobalt/40'
                        : idx === 2
                          ? 'bg-ink text-paper border-white/10'
                          : 'bg-white text-ink border-ink/10'
                    }`}
                  >
                    <p className={`text-[10px] font-bold uppercase tracking-[0.18em] ${idx === 0 ? 'text-cobalt' : 'text-[#D4FF3F]'}`}>
                      {st.phase}
                    </p>
                    <h3 className="font-sans font-extrabold text-2xl mt-1 tracking-[-0.03em]">
                      {st.theme}
                    </h3>
                    <p className={`text-sm mt-2 leading-relaxed ${idx === 0 ? 'text-ink-muted' : 'opacity-85'}`}>
                      {st.summary}
                    </p>
                  </div>
                ))}
              </div>
            </SectionBlock>
          )}

          {/* Tracks / Zones */}
          {ov.tracks?.length > 0 && (
            <SectionBlock eyebrow="Tracks & Zones" title="Detailed Track Structure">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ov.tracks.map((tr) => (
                  <div key={tr.name} className="rounded-2xl bg-white border border-ink/10 p-5 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cobalt">
                        {tr.domain}
                      </p>
                      <h3 className="font-sans font-extrabold text-lg text-ink mt-1 leading-snug">
                        {tr.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-ink/80 mt-2.5 leading-relaxed">
                        {tr.mechanics}
                      </p>
                    </div>
                    <p className="pt-3 border-t border-ink/10 text-[11px] font-semibold text-ink-muted">
                      <span className="text-ink font-bold">Focus:</span> {tr.focus}
                    </p>
                  </div>
                ))}
              </div>
            </SectionBlock>
          )}

          {/* Guidelines (Skill Quest) */}
          {ov.guidelines?.length > 0 && (
            <SectionBlock eyebrow="Rules" title="Participation Guidelines">
              <div className="flex flex-wrap gap-2.5">
                {ov.guidelines.map((g) => (
                  <span
                    key={g}
                    className="px-4 py-2 rounded-full bg-white border border-ink/12 text-sm font-semibold text-ink"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </SectionBlock>
          )}

          {/* Signature Event Steps (ANVAYA 2K27) */}
          {ov.signatureSteps?.length > 0 && (
            <SectionBlock eyebrow="Live Brand Challenge" title="How Teams Build a Brand">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {ov.signatureSteps.map((s) => (
                  <div key={s.step} className="rounded-2xl bg-white border border-ink/10 p-4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-ink text-[#D4FF3F] text-[10px] font-bold tabular-nums">
                        {s.step}
                      </span>
                      <span className="font-sans font-bold text-sm text-ink">{s.label}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">{s.text}</p>
                  </div>
                ))}
              </div>
            </SectionBlock>
          )}

          {/* Day-wise / Event Day Schedules */}
          {ov.dayWiseSchedules?.length > 0 && (
            <SectionBlock eyebrow="Schedule" title="Programme & Timings">
              <div className="space-y-6">
                {ov.dayWiseSchedules.map((day) => (
                  <div key={day.title}>
                    <h3 className="font-serif italic text-2xl text-ink mb-3">{day.title}</h3>
                    <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-ink text-paper text-[11px] uppercase tracking-[0.14em]">
                            <th className="py-3 px-4 font-bold whitespace-nowrap">Time</th>
                            <th className="py-3 px-4 font-bold">Activity</th>
                            <th className="py-3 px-4 font-bold">Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ink/8">
                          {day.rows.map((r) => (
                            <tr key={`${day.title}-${r.time}-${r.activity}`} className="hover:bg-paper-soft/50">
                              <td className="py-3 px-4 font-semibold text-cobalt whitespace-nowrap tabular-nums align-top">
                                {r.time}
                              </td>
                              <td className="py-3 px-4 font-bold text-ink align-top">{r.activity}</td>
                              <td className="py-3 px-4 text-ink/80 align-top">{r.details}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </SectionBlock>
          )}

          {/* Judging Criteria & Final Result Weightage (ANVAYA 2K27) */}
          {ov.judgingCriteria?.length > 0 && (
            <SectionBlock eyebrow="Evaluation" title="Judging Criteria & Weightage">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white border border-ink/10 p-5 space-y-4">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">
                    Panel Round &amp; Finals (100%)
                  </p>
                  {ov.judgingCriteria.map((c) => (
                    <div key={c.parameter}>
                      <div className="flex items-center justify-between text-sm font-bold text-ink gap-2">
                        <span>{c.parameter}</span>
                        <span className="text-cobalt tabular-nums">{c.weight}%</span>
                      </div>
                      <p className="text-xs text-ink-muted mt-0.5">{c.detail}</p>
                      <div className="h-2 rounded-full bg-paper-soft overflow-hidden mt-2">
                        <div className="h-full bg-cobalt rounded-full" style={{ width: `${c.weight * 3}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {ov.finalWeightage?.length > 0 && (
                  <div className="rounded-2xl bg-ink text-paper p-5 flex flex-col justify-between gap-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D4FF3F]">
                        Final Result Weightage
                      </p>
                      <p className="text-sm text-paper/75 mt-1.5">
                        The panel round shortlists the top 5 to 7 teams for the Shark Tank-style finals.
                      </p>
                      <div className="mt-6 space-y-4">
                        {ov.finalWeightage.map((fw, i) => (
                          <div key={fw.label}>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-sm font-semibold">{fw.label}</span>
                              <span className="font-serif italic text-3xl text-[#D4FF3F] tabular-nums">
                                {fw.weight}%
                              </span>
                            </div>
                            <div className="h-2.5 rounded-full bg-white/12 overflow-hidden mt-2">
                              <div
                                className={`h-full rounded-full ${i === 0 ? 'bg-vermilion' : 'bg-[#D4FF3F]'}`}
                                style={{ width: `${fw.weight}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-paper/60 pt-3 border-t border-white/12">
                      Audience vote is collected live during the finals, with one vote per audience member.
                    </p>
                  </div>
                )}
              </div>
            </SectionBlock>
          )}

          {/* Signature Experiences (ANVAYA 2K27) */}
          {ov.signatureExperiences?.length > 0 && (
            <SectionBlock eyebrow="Highlights" title="Signature Experiences">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {ov.signatureExperiences.map((exp) => (
                  <div key={exp.title} className="rounded-2xl bg-white border border-ink/10 p-4">
                    <h3 className="font-sans font-bold text-sm text-ink">{exp.title}</h3>
                    <p className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed">{exp.desc}</p>
                  </div>
                ))}
              </div>
            </SectionBlock>
          )}

          {/* Guests & Jury (Ishanya '26) */}
          {(ov.guests?.length > 0 || ov.jury?.length > 0) && (
            <SectionBlock eyebrow="Dignitaries" title="Esteemed Guests & Jury Members">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ov.guests?.length > 0 && (
                  <div className="rounded-2xl bg-white border border-ink/10 p-5">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-vermilion mb-3">
                      Guests
                    </p>
                    <ul className="space-y-1.5 text-sm font-semibold text-ink">
                      {ov.guests.map((g) => (
                        <li key={g} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-vermilion" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {ov.jury?.length > 0 && (
                  <div className="rounded-2xl bg-white border border-ink/10 p-5">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-cobalt mb-3">
                      Jury Members
                    </p>
                    <ul className="space-y-1.5 text-sm font-semibold text-ink">
                      {ov.jury.map((j) => (
                        <li key={j} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-cobalt" />
                          <span>{j}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </SectionBlock>
          )}

          {/* Event Kits & Goodies (Ishanya '26) */}
          {ov.goodies?.length > 0 && (
            <SectionBlock eyebrow="Distribution" title="Event Kits & Goodies">
              <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-paper-soft text-[11px] uppercase tracking-[0.14em] text-ink">
                      <th className="py-3 px-4 font-bold">Package</th>
                      <th className="py-3 px-4 font-bold">Audience</th>
                      <th className="py-3 px-4 font-bold">Kit Components &amp; Items</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/8">
                    {ov.goodies.map((g) => (
                      <tr key={g.pkg}>
                        <td className="py-3 px-4 font-bold text-ink align-top whitespace-nowrap">{g.pkg}</td>
                        <td className="py-3 px-4 text-ink/80 align-top">{g.audience}</td>
                        <td className="py-3 px-4 text-ink/80 align-top">{g.items}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {ov.goodiesPhotos?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  {ov.goodiesPhotos.map((gp) => (
                    <div key={gp.src} className="rounded-2xl overflow-hidden border border-ink/10 bg-white p-2">
                      <img
                        src={gp.src}
                        alt={gp.alt}
                        loading="lazy"
                        className="w-full aspect-[4/3] object-cover rounded-xl"
                      />
                      <p className="text-xs font-semibold text-ink-muted pt-2 px-1">{gp.alt}</p>
                    </div>
                  ))}
                </div>
              )}
            </SectionBlock>
          )}

          {/* Feedback Charts (Ishanya '26 — exact figures from report p. 11) */}
          {ov.feedback?.length > 0 && (
            <SectionBlock eyebrow="Post-Event Survey" title="Feedback & Participant Responses">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ov.feedback.map((fb) => (
                  <div key={fb.question} className="rounded-2xl bg-white border border-ink/10 p-5 space-y-3.5">
                    <h3 className="text-sm font-bold text-ink leading-snug">{fb.question}</h3>
                    <div className="space-y-2.5">
                      {fb.bars.map((b) => (
                        <div key={b.label}>
                          <div className="flex items-center justify-between text-xs gap-2 mb-1">
                            <span className="text-ink/80 font-medium">{b.label}</span>
                            <span className="font-bold text-ink tabular-nums shrink-0">{b.pct}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-paper-soft overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${b.pct}%`, backgroundColor: b.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </SectionBlock>
          )}

          {/* PO / PSO Mapping (Ishanya '26) */}
          {ov.poMapping?.length > 0 && (
            <SectionBlock eyebrow="Academic Mapping" title="POs & PSOs Mapping">
              <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-ink text-paper text-[11px] uppercase tracking-[0.14em]">
                      <th className="py-3 px-4 font-bold">Outcome</th>
                      <th className="py-3 px-4 font-bold whitespace-nowrap">Level</th>
                      <th className="py-3 px-4 font-bold">Practical Event Justification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/8">
                    {ov.poMapping.map((po) => (
                      <tr key={po.code} className="hover:bg-paper-soft/50">
                        <td className="py-3 px-4 align-top">
                          <span className="font-bold text-ink block">{po.code}</span>
                          <span className="text-xs text-ink-muted">{po.desc}</span>
                        </td>
                        <td className="py-3 px-4 align-top whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${po.level.includes('Substantial') ? 'bg-emerald/12 text-emerald' : 'bg-ochre/16 text-ink'}`}>
                            {po.level}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-ink/80 align-top">{po.justification}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionBlock>
          )}

          {/* Organisational Responsibilities (ANVAYA 2K27) */}
          {ov.responsibilities?.length > 0 && (
            <SectionBlock eyebrow="Coordination" title="Organisational Responsibilities">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ov.responsibilities.map((r) => (
                  <div key={r.team} className="rounded-2xl bg-white border border-ink/10 p-4">
                    <p className="font-sans font-bold text-sm text-ink">{r.team}</p>
                    <p className="text-xs sm:text-sm text-ink-muted mt-0.5">{r.task}</p>
                  </div>
                ))}
              </div>
            </SectionBlock>
          )}

          {/* Faculty, Leadership & Team Roster (Ishanya '26) */}
          {(ov.leadership?.length > 0 || ov.coreBoard?.length > 0) && (
            <SectionBlock eyebrow="Team" title="Faculty & AARNA Club Team (2026–2027)">
              {ov.leadership?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                  {ov.leadership.map((l) => (
                    <div key={l.name} className="rounded-2xl bg-white border border-ink/10 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cobalt">{l.designation}</p>
                      <p className="font-sans font-bold text-sm text-ink mt-1">{l.name}</p>
                    </div>
                  ))}
                </div>
              )}

              {ov.coreBoard?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                  {ov.coreBoard.map((m) => (
                    <div key={m.name} className="rounded-2xl bg-ink text-paper p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#D4FF3F]">{m.role}</p>
                      <p className="font-sans font-bold text-sm mt-1">{m.name}</p>
                      <p className="text-[11px] text-paper/60 mt-0.5">Dept. of {m.dept}</p>
                    </div>
                  ))}
                </div>
              )}

              {(ov.portfolioLeads?.length > 0 || ov.ocMembers?.length > 0) && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowFullTeam((v) => !v)}
                    className="px-4 py-2 rounded-full bg-white border border-ink/15 hover:border-cobalt hover:text-cobalt text-xs font-semibold text-ink transition-colors cursor-pointer"
                  >
                    {showFullTeam
                      ? 'Hide Full Organizing Roster'
                      : `Show All ${(ov.portfolioLeads?.length || 0) + (ov.ocMembers?.length || 0)} Leads & OC Members`}
                  </button>

                  {showFullTeam && (
                    <div className="mt-4 space-y-4">
                      {ov.portfolioLeads?.length > 0 && (
                        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                          <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                              <tr className="bg-paper-soft text-[10.5px] uppercase tracking-[0.14em] text-ink">
                                <th className="py-2.5 px-4 font-bold">Portfolio Lead / Co-Lead</th>
                                <th className="py-2.5 px-4 font-bold">Role</th>
                                <th className="py-2.5 px-4 font-bold">Dept</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-ink/8">
                              {ov.portfolioLeads.map((m) => (
                                <tr key={`${m.name}-${m.role}`}>
                                  <td className="py-2 px-4 font-semibold text-ink">{m.name}</td>
                                  <td className="py-2 px-4 text-ink/80">{m.role}</td>
                                  <td className="py-2 px-4 text-ink-muted">{m.dept}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {ov.ocMembers?.length > 0 && (
                        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                          <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                              <tr className="bg-paper-soft text-[10.5px] uppercase tracking-[0.14em] text-ink">
                                <th className="py-2.5 px-4 font-bold">Organizing Committee</th>
                                <th className="py-2.5 px-4 font-bold">Team</th>
                                <th className="py-2.5 px-4 font-bold">Dept</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-ink/8">
                              {ov.ocMembers.map((m) => (
                                <tr key={`${m.name}-${m.team}`}>
                                  <td className="py-2 px-4 font-semibold text-ink">{m.name}</td>
                                  <td className="py-2 px-4 text-ink/80">{m.team}</td>
                                  <td className="py-2 px-4 text-ink-muted">{m.dept}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </SectionBlock>
          )}

          {/* Conclusion */}
          {ov.conclusion && (
            <SectionBlock eyebrow="Summary" title="Conclusion">
              <div className="rounded-2xl bg-paper-soft border border-ink/12 p-5 sm:p-6">
                <p className="text-sm sm:text-[15.5px] text-ink/85 leading-relaxed">{ov.conclusion}</p>
              </div>
            </SectionBlock>
          )}
        </div>

        {/* Bottom Back Button */}
        <div className="mt-12 pt-6 border-t border-ink/10 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-white hover:bg-cobalt text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Back to Events</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {onRegister && (
              <button
                type="button"
                onClick={onRegister}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-vermilion hover:bg-ink text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Register Team</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            )}
            {hasPdf && (
              <a
                href={event.pdfUrl}
                download={event.pdfFilename || true}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border border-ink/15 hover:border-ink text-ink text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>{event.pdfLabel || 'Download PDF'}</span>
                <span aria-hidden="true">&darr;</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
