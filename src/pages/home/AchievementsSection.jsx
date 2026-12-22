import { useEffect, useRef, useState } from 'react';
import { animate, useInView } from 'framer-motion';
import InkReveal from '../../components/motion/InkReveal';

const ACHIEVEMENT_PILLARS = [
  {
    id: 'interests',
    num: '01',
    tag: 'Community Impact',
    accentClass: 'text-emerald',
    dotClass: 'bg-emerald',
    title: 'Connecting People with Their Interests',
    body: 'Brought together students across technical and non-technical backgrounds around shared passions, creative sprints, and collaborative peer circles.',
  },
  {
    id: 'skill-quest',
    num: '02',
    tag: 'Flagship Event',
    accentClass: 'text-cobalt',
    dotClass: 'bg-cobalt',
    title: 'Skill Quest',
    body: 'Organized a high-energy campus challenge blending problem-solving, speed, and team collaboration across VBIT.',
  },
  {
    id: 'ishanya',
    num: '03',
    tag: 'Flagship Event',
    accentClass: 'text-vermilion',
    dotClass: 'bg-vermilion',
    title: 'Ishanya',
    body: 'Delivered our signature showcase uniting creators, live stage energy, and entrepreneurial student talent.',
  },
];

const ACHIEVEMENT_METRICS = [
  {
    id: 'attendance',
    label: 'Total Event Attendance',
    note: '1,200+ attendees across Skill Quest & Ishanya.',
    colorClass: 'text-ink',
    format: (p) => {
      if (p <= 0.01) return '0+';
      const val = Math.round(p * 1200).toLocaleString();
      return `${val}+`;
    },
    finalText: '1,200+',
  },
  {
    id: 'funding',
    label: 'EA Event Funding',
    note: 'Secured ₹50K+ from EA across our events.',
    colorClass: 'text-cobalt',
    format: (p) => {
      if (p <= 0.01) return '₹0K+';
      const val = Math.round(p * 50);
      return `₹${val}K+`;
    },
    finalText: '₹50K+',
  },
  {
    id: 'benchmark',
    label: 'Learning Benchmark',
    note: 'Achieved a strong learning benchmark with 4-star feedback.',
    colorClass: 'text-vermilion',
    format: (p) => {
      if (p <= 0.01) return '0.0 ★';
      return `${(p * 4).toFixed(1)} ★`;
    },
    finalText: '4.0 ★',
  },
  {
    id: 'reach',
    label: 'Social Media Reach',
    note: 'Reached 185,645+ across our tenure campaigns.',
    colorClass: 'text-emerald',
    format: (p) => {
      if (p <= 0.01) return '0+';
      const val = Math.round(p * 185645).toLocaleString();
      return `${val}+`;
    },
    finalText: '185,645+',
  },
];

function AnimatedStatValue({ metric, isInView, delay = 0 }) {
  const [display, setDisplay] = useState(() => metric.format(0));

  useEffect(() => {
    if (!isInView) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => {
        setDisplay(metric.finalText);
      });
      return () => window.cancelAnimationFrame(id);
    }

    const controls = animate(0, 1, {
      duration: 1.45,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplay(latest >= 0.995 ? metric.finalText : metric.format(latest));
      },
      onComplete: () => {
        setDisplay(metric.finalText);
      },
    });

    return () => controls.stop();
  }, [isInView, delay, metric]);

  return (
    <p
      className={`font-serif italic font-normal text-[38px] sm:text-[44px] lg:text-[46px] leading-none tracking-[-0.02em] tabular-nums whitespace-nowrap ${metric.colorClass}`}
    >
      {display}
    </p>
  );
}

export default function AchievementsSection() {
  const matrixRef = useRef(null);
  const isMatrixInView = useInView(matrixRef, { once: true, amount: 0.25 });

  return (
    <div id="home-achievements" className="max-w-6xl mx-auto px-4 sm:px-6 mb-16 sm:mb-20">
      <InkReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <p className="font-hand text-xl text-cobalt leading-none mb-1">
              milestones &amp; impact
            </p>
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl tracking-[-0.04em] leading-[1.02] text-ink">
              Our{' '}
              <span className="font-serif italic font-normal text-[1.12em]">
                Achievements.
              </span>
            </h2>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Connecting People &bull; Skill Quest &bull; Ishanya
          </p>
        </div>
      </InkReveal>

      {/* Highlight Cards: Interest Connections + Skill Quest + Ishanya */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {ACHIEVEMENT_PILLARS.map((item, idx) => (
          <InkReveal key={item.id} delay={0.05 * idx}>
            <div className="h-full rounded-[22px] border border-ink/10 bg-paper-soft p-5 sm:p-6 flex flex-col justify-between shadow-[0_12px_30px_rgba(14,14,16,0.04)]">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] ${item.accentClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${item.dotClass}`} />
                    {item.num} &bull; {item.tag}
                  </span>
                </div>
                <h3 className="font-serif italic font-normal text-2xl sm:text-[26px] tracking-[-0.015em] text-ink leading-[1.12]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-[13.5px] text-ink-muted mt-2.5 leading-relaxed">
                  {item.body}
                </p>
              </div>
            </div>
          </InkReveal>
        ))}
      </div>

      {/* Transparent 4-Grid Stats Matrix with Scroll-Triggered Incremental Animation */}
      <InkReveal delay={0.08}>
        <div
          ref={matrixRef}
          className="rounded-2xl bg-transparent overflow-hidden"
        >
          <div
            id="home-achievements-matrix"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-ink/12 rounded-2xl overflow-hidden bg-transparent"
          >
            {ACHIEVEMENT_METRICS.map((metric, idx) => (
              <div
                key={metric.id}
                className={`p-6 sm:p-7 text-left hover:bg-ink/[0.03] transition-colors ${
                  idx < 2
                    ? 'border-b lg:border-b-0 border-ink/12'
                    : idx === 2
                      ? 'border-b sm:border-b-0 border-ink/12'
                      : ''
                } ${idx === 0 || idx === 2 ? 'sm:border-r border-ink/12' : ''} ${
                  idx === 1 ? 'lg:border-r border-ink/12' : ''
                }`}
              >
                <AnimatedStatValue
                  metric={metric}
                  isInView={isMatrixInView}
                  delay={idx * 0.08}
                />
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-ink/80 mt-4">
                  {metric.label}
                </p>
                <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
                  {metric.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </InkReveal>
    </div>
  );
}
