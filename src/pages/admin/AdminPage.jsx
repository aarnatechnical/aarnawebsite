import { useCallback, useEffect, useMemo, useState } from 'react';
import { ADMIN_TOKEN_KEY, API_BASE, eventsApi } from '../../api/eventsApi';
import { getEventById, upcomingEventsConfig } from '../../data/eventsData';

function formatDate(val) {
  if (!val) return '';
  try {
    const d = typeof val === 'number' || /^\d+$/.test(String(val)) ? new Date(Number(val)) : new Date(val);
    return d.toLocaleString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(val);
  }
}

function escapeCsvCell(val) {
  return `"${String(val ?? '').replaceAll('"', '""')}"`;
}

export default function AdminPage({ onExit }) {
  const [token, setToken] = useState(() => localStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [rollnumber, setRollnumber] = useState('');
  const [password, setPassword] = useState('');
  const [adminUser, setAdminUser] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [section, setSection] = useState('registrations'); // 'registrations' | 'inbox'

  // Inbox state
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({ total: 0, unread: 0, read: 0 });
  const [todayCount, setTodayCount] = useState(0);
  const [inboxFilter, setInboxFilter] = useState('all');
  const [inboxSearch, setInboxSearch] = useState('');
  const [selectedMsgId, setSelectedMsgId] = useState(null);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState('');

  // Event Registrations state
  const [teams, setTeams] = useState([]);
  const [knownEventIds, setKnownEventIds] = useState([]);
  const [eventFilter, setEventFilter] = useState('all');
  const [regStatusFilter, setRegStatusFilter] = useState('all');
  const [regSearch, setRegSearch] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [screenshotModal, setScreenshotModal] = useState({ open: false, data: '', title: '' });

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const handleSessionExpired = useCallback(() => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setAdminUser('');
    setAuthError('Session expired. Please sign in again.');
  }, []);

  const fetchInbox = useCallback(async () => {
    if (!token) return;
    setInboxLoading(true);
    setInboxError('');
    try {
      const qs = new URLSearchParams({ filter: inboxFilter, q: inboxSearch.trim() });
      const [msgRes, statsRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/messages?${qs.toString()}`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/admin/stats`, { headers: authHeaders() }),
      ]);
      if (msgRes.status === 401 || statsRes.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!msgRes.ok) throw new Error('Failed to load inbox messages.');
      const msgData = await msgRes.json();
      setMessages(msgData.messages || []);
      setStats(msgData.stats || { total: 0, unread: 0, read: 0 });
      if (statsRes.ok) {
        const sData = await statsRes.json();
        setTodayCount(sData.today_messages || 0);
      }
    } catch (err) {
      setInboxError(err.message || 'Could not reach backend server.');
    } finally {
      setInboxLoading(false);
    }
  }, [token, inboxFilter, inboxSearch, authHeaders, handleSessionExpired]);

  const fetchTeams = useCallback(async () => {
    if (!token) return;
    setRegLoading(true);
    setRegError('');
    try {
      const data = await eventsApi.getTeams(eventFilter);
      setTeams(data.teams || []);
      setKnownEventIds(data.event_ids || []);
    } catch (err) {
      if (err.status === 401) {
        handleSessionExpired();
      } else {
        setRegError(err.message || 'Failed to load event registrations.');
      }
    } finally {
      setRegLoading(false);
    }
  }, [token, eventFilter, handleSessionExpired]);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE}/admin/me`, { headers: authHeaders() })
      .then((res) => {
        if (!res.ok) throw new Error('Invalid session');
        return res.json();
      })
      .then((data) => {
        setAdminUser(data.admin?.rollnumber || data.username || 'ADMIN');
      })
      .catch(() => {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        setToken('');
        setAdminUser('');
      });
  }, [token, authHeaders]);

  useEffect(() => {
    if (!token) return undefined;
    const t = window.setTimeout(() => {
      fetchInbox();
      fetchTeams();
    }, 0);
    return () => window.clearTimeout(t);
  }, [token, fetchInbox, fetchTeams]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rollnumber: rollnumber.trim().toUpperCase(),
          password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.detail || data.error || 'Invalid credentials.');
        return;
      }
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setToken(data.token);
      setAdminUser(data.admin?.rollnumber || rollnumber.trim().toUpperCase());
      setPassword('');
    } catch {
      setAuthError('Cannot connect to backend. Check VITE_API_URL and make sure the FastAPI server is running.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setAdminUser('');
    setMessages([]);
    setTeams([]);
    setSelectedMsgId(null);
    setSelectedTeam(null);
  };

  // Inbox handlers
  const toggleRead = async (msg, nextRead) => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/messages/${msg.id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ is_read: nextRead }),
      });
      if (!res.ok) throw new Error('Update failed');
      fetchInbox();
    } catch {
      setInboxError('Failed to update message status.');
    }
  };

  const deleteMessage = async (msgId) => {
    if (!window.confirm('Delete this message permanently?')) return;
    try {
      const res = await fetch(`${API_BASE}/api/admin/messages/${msgId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Delete failed');
      if (selectedMsgId === msgId) setSelectedMsgId(null);
      fetchInbox();
    } catch {
      setInboxError('Failed to delete message.');
    }
  };

  // Registration handlers
  const handleStatusChange = async (team, nextStatus, notesOverride) => {
    setActionBusy(true);
    setRegError('');
    try {
      const eventCfg = getEventById(team.event_id);
      const payload = {
        status: nextStatus,
        notes: notesOverride !== undefined ? notesOverride : team.admin_notes || undefined,
        event_title: team.event_title || eventCfg?.title || undefined,
        event_date: team.event_date || eventCfg?.dateDisplay || undefined,
        event_time: team.event_time || eventCfg?.time || undefined,
        event_venue: team.event_venue || eventCfg?.venue || undefined,
        whatsapp_link: eventCfg?.registration?.whatsappLink || undefined,
      };
      const res = await eventsApi.updateTeamStatus(team.registration_id, payload);
      await fetchTeams();
      if (selectedTeam?.registration_id === team.registration_id) {
        setSelectedTeam(res.team || { ...team, status: nextStatus, admin_notes: payload.notes });
      }
    } catch (err) {
      setRegError(err.message || 'Failed to update registration status.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleViewScreenshot = async (team) => {
    try {
      const res = await eventsApi.getScreenshot(team.registration_id);
      if (!res.screenshot) {
        setRegError(`No payment screenshot uploaded for ${team.team_name}.`);
        return;
      }
      const src = res.screenshot.startsWith('data:')
        ? res.screenshot
        : `data:image/jpeg;base64,${res.screenshot}`;
      setScreenshotModal({
        open: true,
        data: src,
        title: `${team.team_name} (${team.registration_id})`,
      });
    } catch (err) {
      setRegError(err.message || 'Failed to fetch screenshot.');
    }
  };

  const handleTrash = async (team) => {
    if (!window.confirm(`Move "${team.team_name}" (${team.registration_id}) to trash?`)) return;
    setActionBusy(true);
    try {
      await eventsApi.deleteTeam(team.registration_id);
      if (selectedTeam?.registration_id === team.registration_id) setSelectedTeam(null);
      await fetchTeams();
    } catch (err) {
      setRegError(err.message || 'Failed to move team to trash.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleRestore = async (team) => {
    setActionBusy(true);
    try {
      await eventsApi.restoreTeam(team.registration_id);
      if (selectedTeam?.registration_id === team.registration_id) setSelectedTeam(null);
      await fetchTeams();
    } catch (err) {
      setRegError(err.message || 'Failed to restore team.');
    } finally {
      setActionBusy(false);
    }
  };

  const handlePermanentDelete = async (team) => {
    if (!window.confirm(`Permanently delete "${team.team_name}" (${team.registration_id})? This cannot be undone.`)) {
      return;
    }
    setActionBusy(true);
    try {
      await eventsApi.permanentDeleteTeam(team.registration_id);
      if (selectedTeam?.registration_id === team.registration_id) setSelectedTeam(null);
      await fetchTeams();
    } catch (err) {
      setRegError(err.message || 'Failed to permanently delete team.');
    } finally {
      setActionBusy(false);
    }
  };

  const allEventOptions = useMemo(() => {
    const ids = new Set([
      ...upcomingEventsConfig.map((e) => e.id),
      ...knownEventIds,
    ]);
    return Array.from(ids);
  }, [knownEventIds]);

  const filteredTeams = useMemo(() => {
    const term = regSearch.trim().toLowerCase();
    return teams.filter((t) => {
      const statusOk =
        regStatusFilter === 'all'
          ? t.status !== 'deleted'
          : regStatusFilter === 'trash'
            ? t.status === 'deleted'
            : t.status === regStatusFilter;
      if (!statusOk) return false;
      if (!term) return true;
      return (
        t.registration_id?.toLowerCase().includes(term) ||
        t.event_id?.toLowerCase().includes(term) ||
        t.team_name?.toLowerCase().includes(term) ||
        t.leader_name?.toLowerCase().includes(term) ||
        t.leader_roll_no?.toLowerCase().includes(term) ||
        t.leader_email?.toLowerCase().includes(term) ||
        t.leader_phone?.toLowerCase().includes(term) ||
        t.utr_number?.toLowerCase().includes(term) ||
        t.members?.some(
          (m) =>
            m.name?.toLowerCase().includes(term) ||
            m.roll_no?.toLowerCase().includes(term) ||
            m.email?.toLowerCase().includes(term) ||
            m.phone?.toLowerCase().includes(term)
        )
      );
    });
  }, [teams, regStatusFilter, regSearch]);

  const regStats = useMemo(
    () => ({
      total: teams.filter((t) => t.status !== 'deleted').length,
      pending: teams.filter((t) => t.status === 'pending').length,
      accepted: teams.filter((t) => t.status === 'accepted').length,
      rejected: teams.filter((t) => t.status === 'rejected').length,
      trash: teams.filter((t) => t.status === 'deleted').length,
    }),
    [teams]
  );

  const handleExportCsv = () => {
    const rowsToExport = teams.filter((t) => t.status !== 'deleted');
    if (rowsToExport.length === 0) {
      setRegError('No registrations to export.');
      return;
    }
    const maxExtra = Math.max(0, ...rowsToExport.map((t) => (t.members || []).length));
    const memberHeaders = [];
    for (let i = 0; i < maxExtra; i += 1) {
      const n = i + 2;
      memberHeaders.push(
        `Member ${n} Name`,
        `Member ${n} Roll No`,
        `Member ${n} Dept`,
        `Member ${n} Sec`,
        `Member ${n} Year`,
        `Member ${n} Email`,
        `Member ${n} Phone`
      );
    }
    const headers = [
      'Registration ID',
      'Event ID',
      'Team Name',
      'Status',
      'Amount',
      'UTR Number',
      'Leader Name',
      'Leader Roll No',
      'Leader Dept',
      'Leader Sec',
      'Leader Year',
      'Leader Email',
      'Leader Phone',
      ...memberHeaders,
      'Admin Notes',
      'Created At',
    ];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...rowsToExport.map((t) => {
        const extraCells = [];
        for (let i = 0; i < maxExtra; i += 1) {
          const m = t.members?.[i] || {};
          extraCells.push(
            m.name || '',
            m.roll_no || '',
            m.department || '',
            m.section || '',
            m.year || '',
            m.email || '',
            m.phone || ''
          );
        }
        return [
          t.registration_id,
          t.event_id,
          t.team_name,
          t.status,
          t.amount ?? 0,
          t.utr_number || '',
          t.leader_name,
          t.leader_roll_no || '',
          t.leader_dept || '',
          t.leader_sec || '',
          t.leader_year || '',
          t.leader_email,
          t.leader_phone,
          ...extraCells,
          t.admin_notes || '',
          formatDate(t.created_at),
        ]
          .map(escapeCsvCell)
          .join(',');
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aarna_registrations_${eventFilter}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const selectedMessage = messages.find((m) => m.id === selectedMsgId) || null;

  if (!token) {
    return (
      <div className="min-h-screen bg-ink text-paper flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-[#161614] border border-white/10 p-7 sm:p-8 shadow-2xl">
          <div className="mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre mb-2">
              Restricted Access
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              AARNA Admin<span className="text-vermilion">.</span>
            </h1>
            <p className="text-sm text-paper/60 mt-1">
              Sign in with your admin roll number to manage registrations and inbox messages.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-paper/60 mb-1.5">
                Roll Number
              </label>
              <input
                type="text"
                value={rollnumber}
                onChange={(e) => setRollnumber(e.target.value)}
                required
                autoFocus
                placeholder="ADMIN001"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-paper placeholder:text-paper/30 focus:outline-none focus:border-vermilion"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-paper/60 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-paper placeholder:text-paper/30 focus:outline-none focus:border-vermilion"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl bg-vermilion text-white font-semibold text-sm hover:opacity-90 active:scale-[0.99] transition cursor-pointer disabled:opacity-60"
            >
              {authLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <button
            type="button"
            onClick={onExit}
            className="mt-5 w-full text-center text-xs text-paper/50 hover:text-paper transition cursor-pointer"
          >
            &larr; Return to website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F0E] text-paper">
      <header className="sticky top-0 z-20 bg-[#141412]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-extrabold text-lg tracking-tight whitespace-nowrap">
              AARNA<span className="text-vermilion">.</span> Admin
            </span>
            <div className="hidden sm:flex items-center gap-1 p-1 rounded-full bg-white/5 border border-white/10">
              <button
                type="button"
                onClick={() => setSection('registrations')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  section === 'registrations' ? 'bg-paper text-ink' : 'text-paper/65 hover:text-paper'
                }`}
              >
                Registrations ({regStats.pending} pending)
              </button>
              <button
                type="button"
                onClick={() => setSection('inbox')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  section === 'inbox' ? 'bg-paper text-ink' : 'text-paper/65 hover:text-paper'
                }`}
              >
                Inbox ({stats.unread} unread)
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden lg:inline text-xs text-paper/50">
              <strong className="text-paper/80">{adminUser}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                fetchInbox();
                fetchTeams();
              }}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium cursor-pointer"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium cursor-pointer"
            >
              View Site
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-vermilion/15 hover:bg-vermilion/25 border border-vermilion/30 text-vermilion text-xs font-semibold cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
        {/* Mobile section switcher */}
        <div className="sm:hidden px-4 pb-3 flex gap-2">
          <button
            type="button"
            onClick={() => setSection('registrations')}
            className={`flex-1 py-1.5 rounded-full text-xs font-semibold ${
              section === 'registrations' ? 'bg-paper text-ink' : 'bg-white/5 text-paper/70'
            }`}
          >
            Registrations ({regStats.pending})
          </button>
          <button
            type="button"
            onClick={() => setSection('inbox')}
            className={`flex-1 py-1.5 rounded-full text-xs font-semibold ${
              section === 'inbox' ? 'bg-paper text-ink' : 'bg-white/5 text-paper/70'
            }`}
          >
            Inbox ({stats.unread})
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ==================== EVENT REGISTRATIONS ==================== */}
        {section === 'registrations' && (
          <>
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Teams', value: regStats.total },
                { label: 'Pending Review', value: regStats.pending, color: 'text-ochre' },
                { label: 'Accepted', value: regStats.accepted, color: 'text-emerald' },
                { label: 'Rejected', value: regStats.rejected, color: 'text-vermilion' },
              ].map((card) => (
                <div key={card.label} className="rounded-xl bg-[#161614] border border-white/10 p-4">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-paper/50 font-semibold">
                    {card.label}
                  </p>
                  <p className={`text-2xl font-extrabold mt-1 ${card.color || 'text-paper'}`}>
                    {card.value}
                  </p>
                </div>
              ))}
            </section>

            {regError && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm px-4 py-3 flex items-center justify-between gap-2">
                <span>{regError}</span>
                <button type="button" onClick={() => setRegError('')} className="text-xs underline cursor-pointer">
                  Dismiss
                </button>
              </div>
            )}

            <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {['all', 'pending', 'accepted', 'rejected', 'trash'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setRegStatusFilter(f)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
                      regStatusFilter === f
                        ? f === 'trash'
                          ? 'bg-red-500 text-white'
                          : 'bg-paper text-ink'
                        : 'bg-white/5 text-paper/70 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    {f === 'trash' ? `Trash (${regStats.trash})` : f}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={eventFilter}
                  onChange={(e) => setEventFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#161614] border border-white/10 text-xs text-paper focus:outline-none focus:border-vermilion"
                >
                  <option value="all">All Events</option>
                  {allEventOptions.map((id) => (
                    <option key={id} value={id}>
                      {getEventById(id)?.title || id}
                    </option>
                  ))}
                </select>
                <input
                  type="search"
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                  placeholder="Search ID, team, leader, UTR..."
                  className="w-full sm:w-64 px-3.5 py-2 rounded-xl bg-[#161614] border border-white/10 text-xs text-paper placeholder:text-paper/35 focus:outline-none focus:border-vermilion"
                />
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-3.5 py-2 rounded-xl bg-cobalt text-white text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
                >
                  Export CSV
                </button>
              </div>
            </section>

            <section className="rounded-2xl bg-[#161614] border border-white/10 overflow-x-auto">
              {regLoading ? (
                <div className="p-10 text-center text-sm text-paper/50">Loading registrations...</div>
              ) : filteredTeams.length === 0 ? (
                <div className="p-10 text-center text-sm text-paper/45">
                  No registrations found matching the current filters.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-paper/50 uppercase tracking-[0.12em]">
                      <th className="py-3 px-4 font-bold">ID</th>
                      <th className="py-3 px-4 font-bold">Event</th>
                      <th className="py-3 px-4 font-bold">Team</th>
                      <th className="py-3 px-4 font-bold">Leader</th>
                      <th className="py-3 px-4 font-bold">UTR / Proof</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold">Date</th>
                      <th className="py-3 px-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredTeams.map((team) => (
                      <tr key={team.registration_id} className="hover:bg-white/[0.03]">
                        <td className="py-3 px-4 font-mono font-bold text-ochre whitespace-nowrap">
                          {team.registration_id}
                        </td>
                        <td className="py-3 px-4 text-paper/75 whitespace-nowrap">
                          {team.event_title || getEventById(team.event_id)?.title || team.event_id}
                        </td>
                        <td className="py-3 px-4 font-semibold text-paper">
                          {team.team_name}
                          <span className="block text-[10.5px] font-normal text-paper/45">
                            {team.team_size || (team.members?.length || 0) + 1} members · ₹{team.amount ?? 0}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-paper/80">
                          <span className="font-medium text-paper">{team.leader_name}</span>
                          <span className="block text-[10.5px] text-paper/45">{team.leader_email}</span>
                          <span className="block text-[10.5px] text-paper/45">{team.leader_phone}</span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {team.utr_number ? (
                            <div className="space-y-1">
                              <span className="font-mono text-paper/90 block">{team.utr_number}</span>
                              {team.has_screenshot && (
                                <button
                                  type="button"
                                  onClick={() => handleViewScreenshot(team)}
                                  className="text-[10.5px] text-ochre hover:underline cursor-pointer"
                                >
                                  View Screenshot
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-paper/40 italic">
                              {Number(team.amount || 0) > 0 ? 'Unpaid' : 'Free'}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] ${
                              team.status === 'accepted'
                                ? 'bg-emerald/20 text-emerald'
                                : team.status === 'rejected'
                                  ? 'bg-red-500/20 text-red-300'
                                  : team.status === 'deleted'
                                    ? 'bg-white/10 text-paper/55'
                                    : 'bg-ochre/20 text-ochre'
                            }`}
                          >
                            {team.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-paper/45 whitespace-nowrap">
                          {formatDate(team.created_at)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {team.status === 'deleted' ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={actionBusy}
                                onClick={() => handleRestore(team)}
                                className="px-2.5 py-1 rounded-lg bg-cobalt text-white font-semibold cursor-pointer"
                              >
                                Restore
                              </button>
                              <button
                                type="button"
                                disabled={actionBusy}
                                onClick={() => handlePermanentDelete(team)}
                                className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTeam(team);
                                  setAdminNotes(team.admin_notes || '');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 cursor-pointer"
                              >
                                Details
                              </button>
                              {team.status !== 'accepted' && (
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() => handleStatusChange(team, 'accepted')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald/20 hover:bg-emerald/30 text-emerald font-semibold cursor-pointer"
                                >
                                  Accept
                                </button>
                              )}
                              {team.status !== 'rejected' && (
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() => handleStatusChange(team, 'rejected')}
                                  className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 font-semibold cursor-pointer"
                                >
                                  Reject
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={actionBusy}
                                onClick={() => handleTrash(team)}
                                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-red-500/20 text-paper/60 hover:text-red-300 cursor-pointer"
                              >
                                Trash
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </>
        )}

        {/* ==================== WEBSITE INBOX ==================== */}
        {section === 'inbox' && (
          <>
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Messages', value: stats.total },
                { label: 'Unread', value: stats.unread, accent: true },
                { label: 'Read', value: stats.read },
                { label: 'Today', value: todayCount },
              ].map((card) => (
                <div key={card.label} className="rounded-xl bg-[#161614] border border-white/10 p-4">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-paper/50 font-semibold">
                    {card.label}
                  </p>
                  <p className={`text-2xl font-extrabold mt-1 ${card.accent ? 'text-vermilion' : 'text-paper'}`}>
                    {card.value}
                  </p>
                </div>
              ))}
            </section>

            {inboxError && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm px-4 py-3">
                {inboxError}
              </div>
            )}

            <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {['all', 'unread', 'read'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setInboxFilter(f)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
                      inboxFilter === f
                        ? 'bg-paper text-ink'
                        : 'bg-white/5 text-paper/70 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={inboxSearch}
                onChange={(e) => setInboxSearch(e.target.value)}
                placeholder="Search sender, email, subject..."
                className="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-[#161614] border border-white/10 text-xs text-paper placeholder:text-paper/35 focus:outline-none focus:border-vermilion"
              />
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[480px]">
              <div className="lg:col-span-5 rounded-2xl bg-[#161614] border border-white/10 overflow-hidden flex flex-col">
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-paper/70">
                    Inbox
                  </h2>
                  <span className="text-[11px] text-paper/45">
                    {inboxLoading ? 'Loading...' : `${messages.length} item${messages.length === 1 ? '' : 's'}`}
                  </span>
                </div>

                <div className="divide-y divide-white/5 overflow-y-auto max-h-[560px]">
                  {messages.length === 0 && !inboxLoading && (
                    <div className="p-8 text-center text-sm text-paper/45">No messages found.</div>
                  )}
                  {messages.map((msg) => {
                    const active = msg.id === selectedMsgId;
                    return (
                      <button
                        key={msg.id}
                        type="button"
                        onClick={() => {
                          setSelectedMsgId(msg.id);
                          if (!msg.is_read) toggleRead(msg, true);
                        }}
                        className={`w-full text-left px-4 py-3.5 transition cursor-pointer ${
                          active
                            ? 'bg-vermilion/15 border-l-2 border-vermilion'
                            : 'hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm truncate ${
                              !msg.is_read ? 'font-bold text-paper' : 'font-medium text-paper/75'
                            }`}
                          >
                            {!msg.is_read && (
                              <span className="inline-block w-2 h-2 rounded-full bg-vermilion mr-2 align-middle" />
                            )}
                            {msg.name}
                          </span>
                          <span className="text-[10px] text-paper/40 shrink-0">
                            {formatDate(msg.created_at)}
                          </span>
                        </div>
                        <p className="text-xs text-paper/70 truncate mt-0.5">{msg.subject}</p>
                        <p className="text-[11px] text-paper/45 truncate mt-0.5">{msg.message}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl bg-[#161614] border border-white/10 p-5 sm:p-6 flex flex-col">
                {!selectedMessage ? (
                  <div className="flex-1 flex items-center justify-center text-center text-sm text-paper/40">
                    Select a message from the inbox to read and reply.
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-paper">
                          {selectedMessage.subject}
                        </h3>
                        <p className="text-xs text-paper/60 mt-1">
                          From <strong className="text-paper">{selectedMessage.name}</strong> &lt;
                          <a href={`mailto:${selectedMessage.email}`} className="text-ochre hover:underline">
                            {selectedMessage.email}
                          </a>
                          &gt;
                        </p>
                        <p className="text-[11px] text-paper/40 mt-0.5">
                          {formatDate(selectedMessage.created_at)} &bull; Source: {selectedMessage.source}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject}`)}`}
                          className="px-3 py-1.5 rounded-lg bg-vermilion text-white text-xs font-semibold hover:opacity-90"
                        >
                          Reply
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleRead(selectedMessage, !selectedMessage.is_read)}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium cursor-pointer"
                        >
                          Mark {selectedMessage.is_read ? 'Unread' : 'Read'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMessage(selectedMessage.id)}
                          className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 text-xs font-medium cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="py-5 text-sm text-paper/85 leading-relaxed whitespace-pre-wrap flex-1">
                      {selectedMessage.message}
                    </div>
                  </>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {/* Team Details & Admin Notes Modal */}
      {selectedTeam && (
        <div
          onClick={() => setSelectedTeam(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#161614] border border-white/15 p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <p className="font-mono text-xs font-bold text-ochre">{selectedTeam.registration_id}</p>
                <h2 className="text-xl font-extrabold text-paper mt-0.5">{selectedTeam.team_name}</h2>
                <p className="text-xs text-paper/55">
                  {selectedTeam.event_title || selectedTeam.event_id} · ₹{selectedTeam.amount ?? 0}
                  {selectedTeam.utr_number ? ` · UTR: ${selectedTeam.utr_number}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTeam(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-black/30 border border-white/10 p-3.5 space-y-1">
                <p className="font-bold uppercase tracking-[0.12em] text-vermilion">Leader</p>
                <p className="text-sm font-semibold text-paper">
                  {selectedTeam.leader_name} {selectedTeam.leader_roll_no ? `(${selectedTeam.leader_roll_no})` : ''}
                </p>
                <p className="text-paper/65">
                  {selectedTeam.leader_dept}-{selectedTeam.leader_sec}
                  {selectedTeam.leader_year ? ` · Year ${selectedTeam.leader_year}` : ''} · {selectedTeam.leader_email} · {selectedTeam.leader_phone}
                </p>
              </div>

              {(selectedTeam.members || []).map((m, i) => (
                <div key={i} className="rounded-xl bg-black/30 border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold uppercase tracking-[0.12em] text-cobalt">Member {i + 2}</p>
                  <p className="text-sm font-semibold text-paper">
                    {m.name} {m.roll_no ? `(${m.roll_no})` : ''}
                  </p>
                  <p className="text-paper/65">
                    {m.department}-{m.section}
                    {m.year ? ` · Year ${m.year}` : ''} · {m.email} · {m.phone}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-paper/60">
                Admin Notes
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Optional verification notes..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-xs text-paper focus:outline-none focus:border-vermilion"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                {selectedTeam.has_screenshot && (
                  <button
                    type="button"
                    onClick={() => handleViewScreenshot(selectedTeam)}
                    className="px-3.5 py-2 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer"
                  >
                    View Screenshot
                  </button>
                )}
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => handleStatusChange(selectedTeam, selectedTeam.status, adminNotes)}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                >
                  Save Notes
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => handleStatusChange(selectedTeam, 'accepted', adminNotes)}
                  className="px-4 py-2 rounded-xl bg-emerald text-white text-xs font-bold cursor-pointer"
                >
                  Accept &amp; Email
                </button>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => handleStatusChange(selectedTeam, 'rejected', adminNotes)}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Screenshot Modal */}
      {screenshotModal.open && (
        <div
          onClick={() => setScreenshotModal({ open: false, data: '', title: '' })}
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full rounded-2xl bg-[#161614] border border-white/15 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-paper">{screenshotModal.title}</p>
              <button
                type="button"
                onClick={() => setScreenshotModal({ open: false, data: '', title: '' })}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <img
              src={screenshotModal.data}
              alt={screenshotModal.title}
              className="w-full max-h-[75vh] object-contain rounded-xl bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
}
