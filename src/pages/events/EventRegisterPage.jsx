import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { eventsApi } from '../../api/eventsApi';
import { downloadEventPass } from '../../utils/eventPassGenerator';

const YEAR_LABELS = {
  '1': '1st Year',
  '2': '2nd Year',
  '3': '3rd Year',
  '4': '4th Year',
};

function createEmptyMember() {
  return {
    name: '',
    roll_no: '',
    department: '',
    sec: '',
    year: '',
    email: '',
    phone: '',
  };
}

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readString(key) {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      resolve(res.includes(',') ? res.split(',')[1] : res);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-paper border border-ink/15 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-cobalt transition-colors';
const labelCls = 'block text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted mb-1.5';

function MemberFields({ title, badge, values, onChange, allowedYears, isLeader = false }) {
  return (
    <div className="rounded-2xl bg-white border border-ink/10 p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-ink/8">
        <h3 className="font-sans font-extrabold text-base sm:text-lg tracking-[-0.02em] text-ink">
          {title}
        </h3>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] ${
            isLeader
              ? 'bg-vermilion/10 text-vermilion border border-vermilion/25'
              : 'bg-cobalt/10 text-cobalt border border-cobalt/25'
          }`}
        >
          {badge}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className={labelCls}>Full Name *</label>
          <input
            type="text"
            required
            className={inputCls}
            placeholder="Full name"
            value={values.name}
            onChange={(e) => onChange('name', e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>Roll Number *</label>
          <input
            type="text"
            required
            className={inputCls}
            placeholder="e.g. 23P61A0501"
            value={values.roll_no}
            onChange={(e) => onChange('roll_no', e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>Department *</label>
          <input
            type="text"
            required
            className={inputCls}
            placeholder="e.g. CSE / CSB / IT / ECE"
            value={values.department}
            onChange={(e) => onChange('department', e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Section *</label>
            <input
              type="text"
              required
              className={inputCls}
              placeholder="A / B / C"
              value={values.sec}
              onChange={(e) => onChange('sec', e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Year *</label>
            <select
              required
              className={inputCls}
              value={values.year}
              onChange={(e) => onChange('year', e.target.value)}
            >
              <option value="" disabled>
                Select
              </option>
              {allowedYears.map((yr) => (
                <option key={yr} value={yr}>
                  {YEAR_LABELS[yr] || `Year ${yr}`}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>Email *</label>
          <input
            type="email"
            required
            className={inputCls}
            placeholder="name@vbithyd.ac.in"
            value={values.email}
            onChange={(e) => onChange('email', e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>Phone Number *</label>
          <input
            type="tel"
            required
            className={inputCls}
            placeholder="10-digit mobile number"
            value={values.phone}
            onChange={(e) => onChange('phone', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

export default function EventRegisterPage({ event, onBackToEvents, onOpenOverview, onShowToast }) {
  const reg = event.registration || {};
  const isOpen = Boolean(reg.isOpen);
  const teamSize = Math.max(1, Number(reg.teamSize || 3));
  const extraCount = teamSize - 1;
  const feePerMember = Math.max(0, Number(reg.feePerMember || 0));
  const totalFee = teamSize * feePerMember;
  const allowedYears = Array.isArray(reg.allowedYears) && reg.allowedYears.length > 0
    ? reg.allowedYears
    : ['2', '3', '4'];
  const coordinators = Array.isArray(reg.coordinators) ? reg.coordinators : [];

  const draftKey = `aarna_reg_draft_${event.id}`;
  const codeKey = `aarna_reg_code_${event.id}`;

  const [initialUrlId] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('id')?.trim().toUpperCase() || '';
  });
  const [initialDraft] = useState(() => readJson(draftKey));
  const [activeTab, setActiveTab] = useState(() => (initialUrlId ? 'status' : 'register'));

  // Registration form state
  const [teamName, setTeamName] = useState(() => initialDraft?.teamName || '');
  const [leader, setLeader] = useState(() => initialDraft?.leader || createEmptyMember());
  const [members, setMembers] = useState(() => {
    if (Array.isArray(initialDraft?.members) && initialDraft.members.length === extraCount) {
      return initialDraft.members;
    }
    return Array.from({ length: extraCount }, createEmptyMember);
  });
  const [draftRestored, setDraftRestored] = useState(() =>
    Boolean(
      initialDraft &&
        (initialDraft.teamName || initialDraft.leader?.name || initialDraft.leader?.email || initialDraft.registrationId)
    )
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Modal / payment state
  const [showModal, setShowModal] = useState(() => Boolean(initialDraft?.showModal && initialDraft?.registrationId));
  const [modalStep, setModalStep] = useState(() => initialDraft?.modalStep || 'qr'); // 'qr' | 'utr' | 'done'
  const [registrationId, setRegistrationId] = useState(() => initialDraft?.registrationId || '');
  const [utrNumber, setUtrNumber] = useState(() => initialDraft?.utrNumber || '');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloadingPass, setDownloadingPass] = useState(false);

  // Status tab state
  const [savedCode, setSavedCode] = useState(() => initialUrlId || readString(codeKey));
  const [statusId, setStatusId] = useState(() => initialUrlId || readString(codeKey));
  const [statusData, setStatusData] = useState(null);
  const [statusLoading, setStatusLoading] = useState(() => Boolean(initialUrlId));
  const [statusError, setStatusError] = useState('');
  const [editingMembers, setEditingMembers] = useState(false);
  const [editMembers, setEditMembers] = useState([]);
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [event.id]);

  // Auto-save form draft to localStorage
  useEffect(() => {
    if (!isOpen) return;
    const hasProgress =
      teamName ||
      leader.name ||
      leader.roll_no ||
      leader.email ||
      leader.phone ||
      members.some((m) => m.name || m.roll_no || m.phone) ||
      registrationId;
    if (!hasProgress) return;
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          teamName,
          leader,
          members,
          registrationId,
          showModal,
          modalStep,
          utrNumber,
          savedAt: Date.now(),
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [isOpen, draftKey, teamName, leader, members, registrationId, showModal, modalStep, utrNumber]);

  const fetchStatusById = useCallback(
    async (idToQuery) => {
      const cleanId = String(idToQuery || '').trim().toUpperCase();
      if (!cleanId) {
        setStatusError('Please enter your registration ID.');
        return;
      }
      setStatusError('');
      setStatusData(null);
      setEditingMembers(false);
      setStatusLoading(true);
      try {
        const data = await eventsApi.getStatus(cleanId);
        setStatusData(data);
        setSavedCode(cleanId);
        try {
          localStorage.setItem(codeKey, cleanId);
        } catch {
          // ignore
        }
      } catch (err) {
        setStatusError(err.message || 'Could not find a team with that ID.');
      } finally {
        setStatusLoading(false);
      }
    },
    [codeKey]
  );

  // Auto-lookup if URL has ?id=CODE
  useEffect(() => {
    if (!initialUrlId) return;
    let cancelled = false;
    eventsApi
      .getStatus(initialUrlId)
      .then((data) => {
        if (!cancelled) {
          setStatusData(data);
          setSavedCode(initialUrlId);
          try {
            localStorage.setItem(codeKey, initialUrlId);
          } catch {
            // ignore
          }
        }
      })
      .catch((err) => {
        if (!cancelled) setStatusError(err.message || 'Could not find that registration ID.');
      })
      .finally(() => {
        if (!cancelled) setStatusLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialUrlId, codeKey]);

  const resetFormAndDraft = () => {
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
    setDraftRestored(false);
    setTeamName('');
    setLeader(createEmptyMember());
    setMembers(Array.from({ length: extraCount }, createEmptyMember));
    setRegistrationId('');
    setUtrNumber('');
    setScreenshotFile(null);
    setPaymentError('');
    setFormError('');
    setShowModal(false);
    setModalStep('qr');
  };

  const handleCopyId = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onShowToast?.('Registration ID copied ✓');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onShowToast?.('Could not copy automatically');
    }
  };

  const handleDownloadPass = async (teamOverride = null) => {
    setDownloadingPass(true);
    try {
      const payload = teamOverride || {
        event_id: event.id,
        event_title: event.title,
        event_date: event.dateDisplay,
        event_venue: event.venue,
        team_size: teamSize,
        registration_id: registrationId || savedCode,
        team_name: teamName,
        leader_name: leader.name,
        leader_roll_no: leader.roll_no,
        leader_dept: leader.department,
        leader_sec: leader.sec,
        leader_year: leader.year,
        leader_email: leader.email,
        leader_phone: leader.phone,
        members: members.map((m) => ({ ...m, section: m.sec })),
        amount: totalFee,
        utr_number: utrNumber,
        status: 'pending',
      };
      await downloadEventPass(payload, event);
      onShowToast?.('Pass image downloaded ✓');
    } catch (err) {
      onShowToast?.(`Pass download failed: ${err.message}`);
    } finally {
      setDownloadingPass(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const data = await eventsApi.register({
        event_id: event.id,
        event_title: event.title,
        event_date: event.dateDisplay || '',
        event_time: event.time || '',
        event_venue: event.venue || '',
        whatsapp_link: reg.whatsappLink || '',
        id_prefix: reg.idPrefix || 'EV',
        team_size: teamSize,
        max_teams: reg.maxTeams || undefined,
        amount: totalFee,
        team_name: teamName.trim(),
        leader_name: leader.name.trim(),
        leader_roll_no: leader.roll_no.trim(),
        leader_dept: leader.department.trim(),
        leader_sec: leader.sec.trim(),
        leader_year: leader.year,
        leader_email: leader.email.trim(),
        leader_phone: leader.phone.trim(),
        members: members.map((m) => ({
          name: m.name.trim(),
          roll_no: m.roll_no.trim(),
          department: m.department.trim(),
          sec: m.sec.trim(),
          year: m.year,
          email: m.email.trim(),
          phone: m.phone.trim(),
        })),
      });

      const code = data.registration_id;
      setRegistrationId(code);
      setSavedCode(code);
      setStatusId(code);
      try {
        localStorage.setItem(codeKey, code);
      } catch {
        // ignore
      }
      setModalStep(totalFee > 0 ? 'qr' : 'done');
      setShowModal(true);
    } catch (err) {
      setFormError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSubmit = async () => {
    setPaymentError('');
    if (!utrNumber.trim()) {
      setPaymentError('Please enter your UTR / transaction number.');
      return;
    }
    setPaymentSubmitting(true);
    try {
      let screenshot_base64 = null;
      if (screenshotFile) {
        screenshot_base64 = await fileToBase64(screenshotFile);
      }
      await eventsApi.submitPayment({
        registration_id: registrationId,
        utr_number: utrNumber.trim(),
        screenshot_base64,
      });
      setModalStep('done');
    } catch (err) {
      setPaymentError(err.message || 'Could not submit payment details.');
    } finally {
      setPaymentSubmitting(false);
    }
  };

  const startEditMembers = () => {
    setEditMembers(
      (statusData?.members || []).map((m) => ({
        name: m.name || '',
        roll_no: m.roll_no || '',
        department: m.department || '',
        sec: m.section || m.sec || '',
        year: m.year || '',
        email: m.email || '',
        phone: m.phone || '',
      }))
    );
    setEditingMembers(true);
  };

  const saveEditedMembers = async () => {
    setEditSaving(true);
    setStatusError('');
    try {
      await eventsApi.updateMembers(statusData.registration_id, {
        members: editMembers.map((m) => ({
          name: m.name.trim(),
          roll_no: m.roll_no.trim(),
          department: m.department.trim(),
          sec: m.sec.trim(),
          year: m.year,
          email: m.email.trim(),
          phone: m.phone.trim(),
        })),
      });
      const updated = await eventsApi.getStatus(statusData.registration_id);
      setStatusData(updated);
      setEditingMembers(false);
      onShowToast?.('Team members updated ✓');
    } catch (err) {
      setStatusError(err.message || 'Failed to update members.');
    } finally {
      setEditSaving(false);
    }
  };

  const statusBadgeClass = (st) => {
    if (st === 'accepted') return 'bg-emerald/12 text-emerald border-emerald/25';
    if (st === 'rejected') return 'bg-vermilion/12 text-vermilion border-vermilion/25';
    return 'bg-ochre/16 text-ink border-ochre/35';
  };

  return (
    <div className="ep-canvas pt-24 md:pt-28 pb-20 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-ink/10">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToEvents}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-ink/15 hover:bg-ink hover:text-white hover:border-ink text-ink text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <span aria-hidden="true">&larr;</span>
              <span>Events</span>
            </button>
            <button
              type="button"
              onClick={onOpenOverview}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-paper-soft border border-ink/12 hover:border-cobalt hover:text-cobalt text-ink text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Event Overview</span>
            </button>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-[0.16em] border ${
              isOpen
                ? 'bg-emerald/12 text-emerald border-emerald/25'
                : 'bg-paper-soft text-ink-muted border-ink/15'
            }`}
          >
            {isOpen ? 'Registrations Open' : 'Coming Soon'}
          </span>
        </div>

        {/* Hero Header */}
        <header className="space-y-2.5 mb-8">
          <p className="font-hand italic text-xl sm:text-2xl text-cobalt leading-none">
            event registration portal
          </p>
          <h1 className="font-sans font-extrabold text-[clamp(2rem,5.5vw,3.4rem)] leading-[0.98] tracking-[-0.04em] text-ink">
            {event.title}{' '}
            <span className="font-serif italic font-normal text-[1.06em] text-vermilion">
              Register.
            </span>
          </h1>
          <p className="text-sm text-ink-muted flex flex-wrap items-center gap-x-3 gap-y-1">
            {event.dateDisplay && <span>{event.dateDisplay}</span>}
            {event.venue && (
              <>
                <span aria-hidden="true">&middot;</span>
                <span>{event.venue}</span>
              </>
            )}
            <span aria-hidden="true">&middot;</span>
            <span>
              {teamSize} Member{teamSize === 1 ? '' : 's'} per Team
            </span>
            <span aria-hidden="true">&middot;</span>
            <span className="font-semibold text-ink">
              {totalFee > 0 ? `₹${totalFee} / team` : 'Free Entry'}
            </span>
          </p>
        </header>

        {/* Segmented Tab Bar */}
        <div className="inline-flex p-1 rounded-full bg-paper-soft border border-ink/10 mb-7">
          {[
            { id: 'register', label: 'Register Team' },
            { id: 'status', label: 'Check Status' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-ink text-paper shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ==================== REGISTER TAB ==================== */}
        {activeTab === 'register' && (
          <div className="space-y-5">
            {!isOpen ? (
              <div className="rounded-3xl bg-white border border-ink/10 p-7 sm:p-10 text-center space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cobalt">
                  Not Open Yet
                </p>
                <h2 className="font-serif italic text-3xl sm:text-4xl text-ink">
                  Registrations open soon.
                </h2>
                <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
                  Team registration for <strong>{event.title}</strong> ({teamSize} members per team
                  {reg.maxTeams ? ` · ${reg.maxTeams} team slots` : ''}) will go live here once
                  announced. Already have a registration ID? Switch to Check Status.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onOpenOverview}
                    className="px-5 py-2.5 rounded-full bg-ink text-paper hover:bg-cobalt text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    View Event Details &rarr;
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('status')}
                    className="px-5 py-2.5 rounded-full bg-paper-soft border border-ink/15 hover:border-ink text-ink text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Check Existing Status
                  </button>
                </div>
              </div>
            ) : (
              <>
                {draftRestored && (
                  <div className="rounded-2xl bg-cobalt/8 border border-cobalt/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs sm:text-sm font-medium text-ink">
                      Saved draft restored from your browser.
                    </p>
                    <button
                      type="button"
                      onClick={resetFormAndDraft}
                      className="px-3.5 py-1.5 rounded-full bg-white border border-ink/15 hover:border-vermilion hover:text-vermilion text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Clear Draft
                    </button>
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="space-y-5">
                  {/* Team Details + Automatic Fee Summary */}
                  <div className="rounded-2xl bg-white border border-ink/10 p-5 sm:p-6 space-y-4">
                    <h2 className="font-sans font-extrabold text-lg tracking-[-0.02em] text-ink">
                      Team Details
                    </h2>
                    <div>
                      <label className={labelCls}>Team Name *</label>
                      <input
                        type="text"
                        required
                        className={inputCls}
                        placeholder="Enter a unique team name"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                      />
                    </div>

                    <div className="rounded-xl bg-paper-soft border border-ink/10 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                          Team Size &amp; Fee
                        </p>
                        <p className="text-xs text-ink-muted">
                          {teamSize} Member{teamSize === 1 ? '' : 's'} fixed
                          {feePerMember > 0 ? ` × ₹${feePerMember} per member` : ' · No registration fee'}
                        </p>
                      </div>
                      <p className="font-serif italic text-3xl text-ink tabular-nums">
                        {totalFee > 0 ? `₹${totalFee}` : 'Free'}
                      </p>
                    </div>
                  </div>

                  {/* Leader */}
                  <MemberFields
                    title="Member 1 (Team Leader)"
                    badge="Leader"
                    isLeader
                    values={leader}
                    allowedYears={allowedYears}
                    onChange={(field, val) => setLeader((prev) => ({ ...prev, [field]: val }))}
                  />

                  {/* Additional Members */}
                  {members.map((member, idx) => (
                    <MemberFields
                      key={idx}
                      title={`Member ${idx + 2}`}
                      badge="Member"
                      values={member}
                      allowedYears={allowedYears}
                      onChange={(field, val) =>
                        setMembers((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
                        )
                      }
                    />
                  ))}

                  {formError && (
                    <p
                      role="alert"
                      className="rounded-xl bg-vermilion/10 border border-vermilion/25 px-4 py-3 text-sm font-medium text-vermilion"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-full bg-ink hover:bg-vermilion text-paper font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
                  >
                    {submitting
                      ? 'Submitting Registration...'
                      : totalFee > 0
                        ? `Register Team & Continue to Payment (₹${totalFee}) →`
                        : 'Register Team →'}
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {/* ==================== CHECK STATUS TAB ==================== */}
        {activeTab === 'status' && (
          <div className="space-y-5">
            {savedCode && (
              <div className="rounded-2xl bg-paper-soft border border-ink/12 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-ink">
                  Saved Registration ID:{' '}
                  <strong className="font-mono text-cobalt">{savedCode}</strong>
                </p>
                <button
                  type="button"
                  disabled={statusLoading}
                  onClick={() => {
                    setStatusId(savedCode);
                    fetchStatusById(savedCode);
                  }}
                  className="px-4 py-1.5 rounded-full bg-ink text-paper hover:bg-cobalt text-xs font-semibold transition-colors cursor-pointer"
                >
                  Check Saved ID &rarr;
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchStatusById(statusId);
              }}
              className="rounded-2xl bg-white border border-ink/10 p-5 sm:p-6 space-y-4"
            >
              <h2 className="font-sans font-extrabold text-lg tracking-[-0.02em] text-ink">
                Check Registration Status
              </h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  className={inputCls}
                  placeholder={`e.g. ${reg.idPrefix || 'ANV'}-A3B7`}
                  value={statusId}
                  onChange={(e) => setStatusId(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={statusLoading}
                  className="px-6 py-2.5 rounded-full bg-ink hover:bg-cobalt text-paper text-sm font-semibold transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                >
                  {statusLoading ? 'Checking...' : 'Check Status'}
                </button>
              </div>
            </form>

            {statusError && (
              <p
                role="alert"
                className="rounded-xl bg-vermilion/10 border border-vermilion/25 px-4 py-3 text-sm font-medium text-vermilion"
              >
                {statusError}
              </p>
            )}

            {statusData && (
              <div className="rounded-2xl bg-white border border-ink/10 p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-ink/10">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                      Team
                    </p>
                    <h3 className="font-sans font-extrabold text-2xl tracking-[-0.03em] text-ink">
                      {statusData.team_name}
                    </h3>
                    <p className="text-xs font-mono font-bold text-cobalt mt-1">
                      {statusData.registration_id}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={downloadingPass}
                      onClick={() => handleDownloadPass(statusData)}
                      className="px-4 py-2 rounded-full bg-paper-soft border border-ink/15 hover:border-ink text-ink text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {downloadingPass ? 'Generating...' : 'Download Pass PNG'}
                    </button>
                    <span
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] border ${statusBadgeClass(statusData.status)}`}
                    >
                      {statusData.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div className="rounded-xl bg-paper-soft p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">Fee</p>
                    <p className="font-bold text-ink mt-0.5">
                      {Number(statusData.amount || 0) > 0 ? `₹${statusData.amount}` : 'Free'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-paper-soft p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">UTR</p>
                    <p className="font-mono font-semibold text-ink mt-0.5">
                      {statusData.utr_number || (Number(statusData.amount || 0) > 0 ? 'Not submitted' : 'N/A')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-paper-soft p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">Event</p>
                    <p className="font-bold text-ink mt-0.5">
                      {statusData.event_title || event.title}
                    </p>
                  </div>
                </div>

                {/* Leader Card */}
                <div className="rounded-xl border border-ink/10 p-4">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-vermilion mb-2">
                    Member 1 · Team Leader
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-ink/85">
                    <p><strong className="text-ink">Name:</strong> {statusData.leader_name}</p>
                    <p><strong className="text-ink">Roll No:</strong> {statusData.leader_roll_no || 'N/A'}</p>
                    <p>
                      <strong className="text-ink">Dept / Sec:</strong>{' '}
                      {statusData.leader_dept || 'N/A'}
                      {statusData.leader_sec ? `-${statusData.leader_sec}` : ''}
                      {statusData.leader_year ? ` (Yr ${statusData.leader_year})` : ''}
                    </p>
                    <p><strong className="text-ink">Phone:</strong> {statusData.leader_phone}</p>
                    <p className="sm:col-span-2"><strong className="text-ink">Email:</strong> {statusData.leader_email}</p>
                  </div>
                </div>

                {/* Additional Members */}
                {statusData.members?.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-sans font-bold text-sm text-ink">Other Members</h4>
                      {statusData.status === 'pending' && !editingMembers && (
                        <button
                          type="button"
                          onClick={startEditMembers}
                          className="px-3.5 py-1.5 rounded-full border border-ink/15 hover:border-cobalt hover:text-cobalt text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Edit Members
                        </button>
                      )}
                    </div>

                    {!editingMembers ? (
                      <div className="space-y-2.5">
                        {statusData.members.map((m, i) => (
                          <div key={i} className="rounded-xl border border-ink/10 p-4 text-sm text-ink/85">
                            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-cobalt mb-1.5">
                              Member {i + 2}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              <p><strong className="text-ink">Name:</strong> {m.name}</p>
                              <p><strong className="text-ink">Roll No:</strong> {m.roll_no || 'N/A'}</p>
                              <p>
                                <strong className="text-ink">Dept / Sec:</strong>{' '}
                                {m.department || 'N/A'}
                                {m.section ? `-${m.section}` : ''}
                                {m.year ? ` (Yr ${m.year})` : ''}
                              </p>
                              <p><strong className="text-ink">Phone:</strong> {m.phone}</p>
                              {m.email && (
                                <p className="sm:col-span-2"><strong className="text-ink">Email:</strong> {m.email}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {editMembers.map((m, i) => (
                          <MemberFields
                            key={i}
                            title={`Member ${i + 2}`}
                            badge="Editing"
                            values={m}
                            allowedYears={allowedYears}
                            onChange={(field, val) =>
                              setEditMembers((prev) =>
                                prev.map((item, idx) => (idx === i ? { ...item, [field]: val } : item))
                              )
                            }
                          />
                        ))}
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            disabled={editSaving}
                            onClick={saveEditedMembers}
                            className="px-5 py-2.5 rounded-full bg-emerald text-ink text-xs font-bold hover:opacity-90 cursor-pointer disabled:opacity-60"
                          >
                            {editSaving ? 'Saving...' : 'Save Changes'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMembers(false)}
                            className="px-5 py-2.5 rounded-full bg-paper-soft border border-ink/15 text-xs font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {statusData.status === 'accepted' && (
                  <div className="rounded-2xl bg-emerald/10 border border-emerald/30 p-5 text-center space-y-3">
                    <p className="font-sans font-extrabold text-lg text-emerald">
                      Registration Confirmed
                    </p>
                    <p className="text-sm text-ink/80 max-w-md mx-auto">
                      Keep your pass ID <strong className="font-mono">{statusData.registration_id}</strong>{' '}
                      or downloaded pass image ready at entry.
                    </p>
                    {statusData.whatsapp_link && (
                      <a
                        href={statusData.whatsapp_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-emerald text-white font-semibold text-sm hover:opacity-90 transition"
                      >
                        Join Official WhatsApp Group &rarr;
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}

            {coordinators.length > 0 && (
              <div className="rounded-2xl bg-white border border-ink/10 p-5 sm:p-6">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted mb-3">
                  Need Help? Event Coordinators
                </h3>
                <div className="flex flex-wrap gap-3">
                  {coordinators.map((c) => (
                    <a
                      key={c.phone}
                      href={`tel:${c.phone}`}
                      className="px-4 py-2 rounded-full bg-paper-soft border border-ink/12 hover:border-cobalt text-sm font-semibold text-ink transition-colors"
                    >
                      {c.name}: <span className="font-mono text-cobalt">{c.phone}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ==================== PAYMENT & COMPLETION MODAL ==================== */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (modalStep === 'done') {
                resetFormAndDraft();
              }
            }}
            className="fixed inset-0 z-[105] bg-ink/72 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 36, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg rounded-t-[28px] sm:rounded-[28px] bg-paper text-ink border border-ink/12 max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5"
            >
              {modalStep === 'qr' && (
                <>
                  <div className="space-y-1">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-cobalt">
                      Step 2 of 3
                    </p>
                    <h2 className="font-serif italic text-3xl text-ink">Complete Payment.</h2>
                  </div>

                  <div className="rounded-2xl bg-paper-soft border border-ink/12 p-4 space-y-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                      Your Registration ID (saved in browser)
                    </p>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono font-extrabold text-2xl text-ink tracking-wider">
                        {registrationId}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyId(registrationId)}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-ink/15 text-xs font-semibold cursor-pointer hover:border-ink"
                      >
                        {copied ? 'Copied ✓' : 'Copy'}
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={downloadingPass}
                      onClick={() => handleDownloadPass()}
                      className="w-full py-2 rounded-full bg-white border border-ink/15 hover:border-cobalt hover:text-cobalt text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {downloadingPass ? 'Generating Pass...' : 'Download Pass Image (PNG)'}
                    </button>
                  </div>

                  <div className="rounded-2xl border border-ink/12 p-4 text-center space-y-3">
                    <p className="text-xs font-semibold text-ink-muted uppercase tracking-[0.14em]">
                      Payable Amount
                    </p>
                    <p className="font-serif italic text-4xl text-ink tabular-nums">₹{totalFee}</p>
                    {reg.qrImageUrl ? (
                      <img
                        src={reg.qrImageUrl}
                        alt={`${event.title} payment QR code`}
                        className="w-56 h-56 mx-auto rounded-2xl border border-ink/10 object-contain bg-white p-2"
                      />
                    ) : (
                      <p className="text-xs text-ink-muted bg-paper-soft rounded-xl p-3">
                        Add your UPI QR image path to <code className="font-mono">qrImageUrl</code> in{' '}
                        <code className="font-mono">eventsData.js</code>.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalStep('utr')}
                    className="w-full py-3.5 rounded-full bg-ink hover:bg-vermilion text-paper font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Done — Enter UTR Number &rarr;
                  </button>
                </>
              )}

              {modalStep === 'utr' && (
                <>
                  <div className="space-y-1">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-cobalt">
                      Step 3 of 3
                    </p>
                    <h2 className="font-serif italic text-3xl text-ink">Submit Payment Proof.</h2>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl bg-paper-soft border border-ink/10 px-4 py-2.5 text-xs">
                    <span>
                      ID: <strong className="font-mono text-cobalt">{registrationId}</strong> · ₹{totalFee}
                    </span>
                    <button
                      type="button"
                      onClick={() => setModalStep('qr')}
                      className="text-ink-muted hover:text-ink underline cursor-pointer"
                    >
                      View QR
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    <div>
                      <label className={labelCls}>UTR / Transaction Number *</label>
                      <input
                        type="text"
                        className={inputCls}
                        placeholder="Enter 12-digit UTR number"
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Payment Screenshot (Optional)</label>
                      <input
                        type="file"
                        accept="image/*"
                        className={`${inputCls} file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1 file:text-xs file:font-semibold file:text-paper`}
                        onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>

                  {paymentError && (
                    <p role="alert" className="text-xs font-medium text-vermilion bg-vermilion/10 border border-vermilion/25 rounded-xl px-3.5 py-2.5">
                      {paymentError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={paymentSubmitting}
                    onClick={handlePaymentSubmit}
                    className="w-full py-3.5 rounded-full bg-emerald text-white font-semibold text-sm hover:opacity-90 transition cursor-pointer disabled:opacity-60"
                  >
                    {paymentSubmitting ? 'Submitting...' : 'Submit Payment Details'}
                  </button>
                </>
              )}

              {modalStep === 'done' && (
                <div className="text-center space-y-4 py-2">
                  <div className="w-12 h-12 rounded-full bg-emerald text-white font-bold text-xl flex items-center justify-center mx-auto">
                    &#10003;
                  </div>
                  <h2 className="font-serif italic text-3xl text-ink">Registration Complete.</h2>
                  <p className="text-sm text-ink-muted">
                    Save your Registration ID to track verification status anytime.
                  </p>

                  <div className="rounded-2xl bg-paper-soft border border-ink/12 p-4 flex items-center justify-between gap-3">
                    <span className="font-mono font-extrabold text-2xl text-ink tracking-wider">
                      {registrationId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyId(registrationId)}
                      className="px-3.5 py-1.5 rounded-full bg-white border border-ink/15 text-xs font-semibold cursor-pointer"
                    >
                      {copied ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      disabled={downloadingPass}
                      onClick={() => handleDownloadPass()}
                      className="w-full py-3 rounded-full bg-paper-soft border border-ink/15 hover:border-ink text-ink font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                    >
                      {downloadingPass ? 'Generating Pass...' : 'Download Entry Pass (PNG)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const code = registrationId;
                        resetFormAndDraft();
                        setActiveTab('status');
                        setStatusId(code);
                        fetchStatusById(code);
                      }}
                      className="w-full py-3 rounded-full bg-cobalt text-white font-semibold text-xs sm:text-sm hover:opacity-90 transition cursor-pointer"
                    >
                      Check Status Now &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={resetFormAndDraft}
                      className="w-full py-2.5 rounded-full bg-ink text-paper font-semibold text-xs sm:text-sm cursor-pointer hover:bg-vermilion transition-colors"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
