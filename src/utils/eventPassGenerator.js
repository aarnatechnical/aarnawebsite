import QRCode from 'qrcode';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateText(ctx, text, maxWidth) {
  const str = String(text || '');
  if (ctx.measureText(str).width <= maxWidth) return str;
  let clipped = str;
  while (clipped.length > 0 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return `${clipped}…`;
}

export async function downloadEventPass(team, event) {
  if (!team) return '';

  const eventId = team.event_id || event?.id || 'anvaya-2k27';
  const eventTitle = team.event_title || event?.title || 'AARNA Event';
  const eventDate = team.event_date || event?.dateDisplay || '';
  const eventVenue = team.event_venue || event?.venue || '';
  const regId = team.registration_id || 'PENDING';
  const teamName = team.team_name || 'Unnamed Team';
  const status = String(team.status || 'pending').toLowerCase();
  const amount = Number(team.amount || 0);
  const members = Array.isArray(team.members) ? team.members : [];
  const totalCount = team.team_size || members.length + 1;

  const roster = [
    {
      label: 'LEADER',
      name: team.leader_name || 'Leader',
      roll: team.leader_roll_no || '',
      dept: team.leader_dept || '',
      sec: team.leader_sec || '',
      year: team.leader_year || '',
      phone: team.leader_phone || '',
    },
    ...members.map((m, idx) => ({
      label: `MEMBER ${idx + 2}`,
      name: m.name || `Member ${idx + 2}`,
      roll: m.roll_no || '',
      dept: m.department || '',
      sec: m.section || m.sec || '',
      year: m.year || '',
      phone: m.phone || '',
    })),
  ];

  const host = typeof window !== 'undefined' ? window.location.origin : 'https://aarnavbit.in';
  const qrUrl = `${host}/events/${encodeURIComponent(eventId)}/register?id=${encodeURIComponent(regId)}`;

  let qrImage = null;
  try {
    const qrDataUrl = await QRCode.toDataURL(qrUrl, {
      margin: 1,
      width: 360,
      errorCorrectionLevel: 'M',
      color: { dark: '#0E0E10', light: '#FFFFFF' },
    });
    qrImage = new Image();
    qrImage.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      qrImage.onload = resolve;
      qrImage.onerror = reject;
      qrImage.src = qrDataUrl;
    });
  } catch (err) {
    console.error('Could not generate QR code:', err);
  }

  const scale = 2;
  const width = 980;
  const memberRowH = 48;
  const rosterHeight = 64 + roster.length * memberRowH + 22;
  const height = Math.max(600, 290 + rosterHeight + 90);

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Paper canvas + subtle drafting grid
  ctx.fillStyle = '#FCFCFA';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(14, 14, 16, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Outer card frame
  ctx.strokeStyle = '#0E0E10';
  ctx.lineWidth = 2;
  roundRect(ctx, 20, 20, width - 40, height - 40, 20);
  ctx.stroke();

  // Dark editorial header strip
  ctx.save();
  roundRect(ctx, 20, 20, width - 40, 96, 20);
  ctx.clip();
  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(20, 20, width - 40, 96);
  ctx.restore();
  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(20, 92, width - 40, 24);

  // Brand + Event Title
  ctx.textAlign = 'left';
  ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#FCFCFA';
  ctx.fillText('AARNA', 46, 62);
  const aarnaW = ctx.measureText('AARNA').width;
  ctx.fillStyle = '#E03E2D';
  ctx.fillText('.', 46 + aarnaW, 62);

  ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#9B9892';
  const subLine = [eventTitle.toUpperCase(), eventDate, eventVenue].filter(Boolean).join('  ·  ');
  ctx.fillText(truncateText(ctx, subLine, 620), 46, 88);

  // Status pill
  const statusStyles = {
    accepted: { label: 'VERIFIED PASS', fg: '#0F9D72', bg: 'rgba(15, 157, 114, 0.16)' },
    rejected: { label: 'REJECTED', fg: '#E03E2D', bg: 'rgba(224, 62, 45, 0.16)' },
    pending: { label: 'PENDING REVIEW', fg: '#D4962A', bg: 'rgba(212, 150, 42, 0.18)' },
  };
  const st = statusStyles[status] || statusStyles.pending;
  ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
  const pillW = ctx.measureText(st.label).width + 28;
  const pillX = width - 46 - pillW;
  ctx.fillStyle = st.bg;
  ctx.strokeStyle = st.fg;
  ctx.lineWidth = 1.5;
  roundRect(ctx, pillX, 50, pillW, 34, 17);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = st.fg;
  ctx.textAlign = 'center';
  ctx.fillText(st.label, pillX + pillW / 2, 71);

  // Left column
  const leftX = 46;
  const leftW = 580;

  // Registration ID box
  ctx.fillStyle = '#F3F2EE';
  ctx.strokeStyle = '#0E0E10';
  ctx.lineWidth = 1.5;
  roundRect(ctx, leftX, 144, leftW, 108, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#E03E2D';
  ctx.fillText('REGISTRATION ID', leftX + 24, 172);

  ctx.font = '800 38px "SF Mono", Monaco, Consolas, monospace';
  ctx.fillStyle = '#0E0E10';
  ctx.fillText(regId, leftX + 24, 214);

  ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#5A5752';
  ctx.fillText('Present this pass ID or QR code at the event check-in desk.', leftX + 24, 236);

  // Team Roster card
  const rosterY = 272;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(14, 14, 16, 0.14)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, leftX, rosterY, leftW, rosterHeight, 16);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#0E0E10';
  ctx.fillText(truncateText(ctx, `TEAM: ${teamName}`, leftW - 48), leftX + 24, rosterY + 34);

  ctx.strokeStyle = 'rgba(14, 14, 16, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftX + 24, rosterY + 48);
  ctx.lineTo(leftX + leftW - 24, rosterY + 48);
  ctx.stroke();

  roster.forEach((m, idx) => {
    const ry = rosterY + 72 + idx * memberRowH;
    ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = idx === 0 ? '#E03E2D' : '#1B49A8';
    ctx.fillText(m.label, leftX + 24, ry);

    ctx.font = '700 13.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#0E0E10';
    const nameLine = m.roll ? `${m.name} (${m.roll})` : m.name;
    ctx.fillText(truncateText(ctx, nameLine, leftW - 140), leftX + 104, ry);

    ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#5A5752';
    const details = [
      m.dept ? `${m.dept}${m.sec ? `-${m.sec}` : ''}` : '',
      m.year ? `Year ${m.year}` : '',
      m.phone || '',
    ]
      .filter(Boolean)
      .join('  ·  ');
    ctx.fillText(truncateText(ctx, details, leftW - 140), leftX + 104, ry + 16);
  });

  // Right column — QR Code card
  const rightX = 650;
  const rightW = width - rightX - 46;
  const rightH = rosterY + rosterHeight - 144;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(14, 14, 16, 0.14)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, rightX, 144, rightW, rightH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#1B49A8';
  ctx.fillText('CHECK-IN QR CODE', rightX + rightW / 2, 178);

  const qrSize = 200;
  const qrX = rightX + (rightW - qrSize) / 2;
  const qrY = 198;
  if (qrImage) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(14, 14, 16, 0.1)';
    roundRect(ctx, qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 12);
    ctx.fill();
    ctx.stroke();
    ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);
  }

  ctx.font = '700 15px "SF Mono", Monaco, Consolas, monospace';
  ctx.fillStyle = '#0E0E10';
  ctx.fillText(regId, rightX + rightW / 2, qrY + qrSize + 36);

  ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#5A5752';
  ctx.fillText('Scan to check live status', rightX + rightW / 2, qrY + qrSize + 58);
  ctx.fillText(`${totalCount} Member${totalCount === 1 ? '' : 's'} · ${amount > 0 ? `₹${amount}` : 'Free'}`, rightX + rightW / 2, qrY + qrSize + 78);
  if (team.utr_number) {
    ctx.fillText(truncateText(ctx, `UTR: ${team.utr_number}`, rightW - 24), rightX + rightW / 2, qrY + qrSize + 98);
  }

  // Footer
  const footerY = height - 42;
  ctx.strokeStyle = 'rgba(14, 14, 16, 0.1)';
  ctx.beginPath();
  ctx.moveTo(46, footerY - 22);
  ctx.lineTo(width - 46, footerY - 22);
  ctx.stroke();

  const issued = team.created_at
    ? new Date(Number(team.created_at)).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : new Date().toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

  ctx.textAlign = 'left';
  ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#5A5752';
  ctx.fillText(`Issued: ${issued}`, 46, footerY);

  ctx.textAlign = 'right';
  ctx.fillText(`${eventTitle} · AARNA VBIT · aarnavbit.in`, width - 46, footerY);

  const safePrefix = String(eventId).replace(/[^a-z0-9-]/gi, '_');
  const filename = `${safePrefix}_Pass_${regId}.png`;
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return filename;
}
