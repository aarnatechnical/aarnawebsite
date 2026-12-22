import { useState } from 'react';

const BARCODE_PATTERNS = [
  [3, 1.5, 4, 2, 3.5, 2, 4.5, 1.5, 3, 4, 2, 3, 4, 2, 3.5, 2, 4, 2, 3, 4],
  [2, 3, 1.5, 4, 2, 3, 4, 2, 2.5, 1.5, 4, 3, 2, 4.5, 2, 3, 1.5, 4, 2, 3],
  [4, 2, 2.5, 3, 1.5, 4, 2, 3.5, 2, 4, 1.5, 3, 3.5, 2, 4, 1.5, 2.5, 3, 2, 4],
  [3, 2, 3.5, 1.5, 4, 2, 3, 4, 1.5, 2.5, 3, 2, 4, 2, 1.5, 3.5, 4, 2, 3, 2],
].map((widths) => {
  const bars = [];
  let cursor = 0;
  for (let i = 0; i < widths.length; i += 1) {
    const w = widths[i];
    bars.push({ x: cursor, w });
    cursor += w + (i < widths.length - 1 ? (i % 3 === 0 ? 2.4 : 2.1) : 0);
  }
  return { bars, totalWidth: cursor };
});

function BarcodeGraphic({ seed }) {
  const { bars, totalWidth } = BARCODE_PATTERNS[seed % BARCODE_PATTERNS.length];

  return (
    <svg
      className="w-full h-[18px] mt-2.5"
      viewBox={`0 0 ${totalWidth} 20`}
      fill="#0e0e10"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bars.map((bar, i) => (
        <rect key={i} x={bar.x} y="0" width={bar.w} height="20" />
      ))}
    </svg>
  );
}

function PortraitPlaceholder() {
  return (
    <div
      className="w-full h-full flex items-center justify-center bg-[#f1f5f9] text-[#94a3b8]"
      aria-hidden="true"
    >
      <svg className="w-[62%] h-[62%]" viewBox="0 0 64 64" fill="currentColor">
        <circle cx="32" cy="24" r="12" />
        <path d="M12 56c0-11 9-18 20-18s20 7 20 18v2H12v-2z" />
      </svg>
    </div>
  );
}

export default function LanyardBadge({
  member,
  index,
  photoSrc,
  photoId,
  onSelect,
  badgeRef,
  onHoverChange,
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  // Red, Blue, Red pattern across cards (0: red, 1: blue, 2: red, ...)
  const isBlue = index % 3 === 1;
  const strapClass = isBlue ? 'tp-strap tp-strap-blue' : 'tp-strap tp-strap-red';
  const showImage = Boolean(photoSrc) && failedSrc !== photoSrc;
  const displayName = member.name || 'Name TBA';
  const gradId = `tpMetal-${member.id.replace(/\W+/g, '')}-${index}`;

  return (
    <div
      ref={badgeRef}
      className="tp-lanyard-wrap"
      data-card-index={index}
      onMouseEnter={() => onHoverChange?.(index, true)}
      onMouseLeave={() => onHoverChange?.(index, false)}
    >
      {/* Woven fabric lanyard strap with central stitch & folded clasp loop */}
      <div className={strapClass} aria-hidden="true">
        <span className="tp-strap-fold" />
      </div>

      {/* Realistic brushed metallic swivel clasp / D-ring connector */}
      <svg
        className="tp-metal-clasp"
        viewBox="0 0 40 44"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${gradId}-body`} x1="6" y1="2" x2="34" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="32%" stopColor="#cbd5e1" />
            <stop offset="65%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id={`${gradId}-inner`} x1="12" y1="14" x2="28" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>
        {/* Upper D-ring / buckle loop holding the lanyard strap */}
        <rect
          x="8"
          y="2"
          width="24"
          height="13"
          rx="3.5"
          fill="none"
          stroke={`url(#${gradId}-body)`}
          strokeWidth="3.2"
        />
        <rect
          x="10.5"
          y="5.5"
          width="19"
          height="5.5"
          rx="2"
          fill="rgba(15,23,42,0.16)"
        />
        {/* Swivel neck */}
        <rect
          x="15.5"
          y="13"
          width="9"
          height="6"
          rx="1.5"
          fill={`url(#${gradId}-body)`}
          stroke="#475569"
          strokeWidth="0.9"
        />
        {/* Stamped clasp plate + concentric rivet */}
        <rect
          x="12"
          y="17.5"
          width="16"
          height="22"
          rx="3.2"
          fill={`url(#${gradId}-body)`}
          stroke="#475569"
          strokeWidth="1"
        />
        <circle
          cx="20"
          cy="25"
          r="4.2"
          fill={`url(#${gradId}-inner)`}
          stroke="#334155"
          strokeWidth="0.9"
        />
        <circle cx="20" cy="25" r="1.7" fill="#f8fafc" />
        {/* Lower tongue gripping into the ID card slot */}
        <rect
          x="14.5"
          y="33.5"
          width="11"
          height="8"
          rx="2"
          fill={`url(#${gradId}-inner)`}
          stroke="#334155"
          strokeWidth="0.8"
        />
        <line x1="15" y1="20" x2="25" y2="20" stroke="rgba(255,255,255,0.65)" strokeWidth="1" strokeLinecap="round" />
      </svg>

      {/* White rounded plastic badge holder */}
      <div className="tp-badge-shell relative w-full">
        <button
          type="button"
          onClick={() => onSelect(member, photoSrc)}
          onFocus={() => onHoverChange?.(index, true)}
          onBlur={() => onHoverChange?.(index, false)}
          className="tp-badge-holder group"
          aria-label={`View ${displayName}, ${member.role}, ${member.id}`}
        >
          {/* Punch holes & horizontal slot */}
          <div className="tp-punch-row" aria-hidden="true">
            <span className="tp-punch-dot" />
            <span className="tp-punch-slot" />
            <span className="tp-punch-dot" />
          </div>

          {/* Exact Inner Badge Stack */}
          <div className="tp-badge-inner">
            {/* 1. Small bold AARNA wordmark */}
            <p className="font-sans font-extrabold text-[15px] tracking-[-0.045em] text-[#0e0e10] leading-none">
              AARNA
            </p>

            {/* 2. Tiny uppercase label MEMBER #001 – #045 */}
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#6b7280] mt-1 mb-2.5 tabular-nums">
              {member.id}
            </p>

            {/* 3. Square portrait photo (or clean silhouette placeholder) */}
            <div className="tp-portrait-box">
              {showImage ? (
                <img
                  id={photoId}
                  src={photoSrc}
                  alt={displayName}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                  onError={() => setFailedSrc(photoSrc)}
                />
              ) : (
                <PortraitPlaceholder />
              )}

              {/* Subtle View Profile interaction pill revealed on hover/focus */}
              <span className="tp-view-profile" aria-hidden="true">
                View Profile &#8599;
              </span>
            </div>

            {/* 4. Bold member name */}
            <h3
              className={`font-sans font-bold text-[13px] leading-tight truncate ${
                member.name ? 'text-[#0e0e10]' : 'text-[#6b7280]'
              }`}
            >
              {displayName}
            </h3>

            {/* 5. Crisp role subtitle */}
            <p className="text-[10.5px] font-semibold text-[#4b5563] mt-0.5 leading-snug truncate">
              {member.role}
            </p>

            {/* 6. Crisp horizontal black barcode graphic */}
            <BarcodeGraphic seed={index} />
          </div>
        </button>
      </div>
    </div>
  );
}
