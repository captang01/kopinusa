import { useEffect, useState } from 'react';
import { AuthUser, EmployeeAccount, PresenceStatus } from '../types/database';
import { formatOfflineDuration, formatTimeAgo } from '../utils/format';

interface TeamPresenceViewProps {
  employees: EmployeeAccount[];
  ownerPresence: { status: PresenceStatus; lastActiveAt: string };
  currentUser: AuthUser;
  onChangeMyStatus: (status: PresenceStatus) => void;
}

export const PRESENCE_BADGE: Record<PresenceStatus, { label: string; dot: string; pill: string }> = {
  online: {
    label: 'Online',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  idle: {
    label: 'Diam',
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  offline: {
    label: 'Offline',
    dot: 'bg-stone-400',
    pill: 'bg-stone-100 text-stone-600 border-stone-200',
  },
};

export function TeamPresenceView({
  employees,
  ownerPresence,
  currentUser,
  onChangeMyStatus,
}: TeamPresenceViewProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(timer);
  }, []);

  const allMembers = [
    {
      id: 'owner_main',
      name: 'Owner',
      username: 'owner',
      jobTitle: 'Owner',
      presenceStatus: ownerPresence.status,
      lastActiveAt: ownerPresence.lastActiveAt,
    },
    ...employees,
  ];

  const onlineCount = allMembers.filter((e) => e.presenceStatus === 'online').length;
  const idleCount = allMembers.filter((e) => e.presenceStatus === 'idle').length;
  const offlineCount = allMembers.filter((e) => e.presenceStatus === 'offline').length;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#C26D3A] font-semibold">
            Aktivitas & Kehadiran Shift
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1916] mt-0.5">
            Riwayat Status Karyawan
          </h2>
        </div>

        {currentUser.id && (
          <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-[#E8DFD5]">
            <span className="text-[11px] font-medium text-[#6B5E55] px-2">Status Saya:</span>
            {(['online', 'idle', 'offline'] as PresenceStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => onChangeMyStatus(st)}
                className="px-2.5 py-1 rounded-lg text-xs font-medium capitalize hover:bg-[#FAF7F2] text-[#1F1916] border border-transparent hover:border-[#E8DFD5]"
              >
                {PRESENCE_BADGE[st].label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-[#E8DFD5] p-4">
          <div className="text-xs text-[#6B5E55]">Online</div>
          <div className="font-mono text-2xl font-semibold text-emerald-700 mt-1">{onlineCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8DFD5] p-4">
          <div className="text-xs text-[#6B5E55]">Diam (Idle)</div>
          <div className="font-mono text-2xl font-semibold text-amber-700 mt-1">{idleCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8DFD5] p-4">
          <div className="text-xs text-[#6B5E55]">Offline</div>
          <div className="font-mono text-2xl font-semibold text-stone-700 mt-1">{offlineCount}</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8DFD5] divide-y divide-[#F0E8DF] overflow-hidden shadow-xs">
        {allMembers.map((emp) => {
          const badge = PRESENCE_BADGE[emp.presenceStatus];
          const isMe = currentUser.username.toLowerCase() === emp.username.toLowerCase();
          return (
            <div key={emp.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-10 h-10 rounded-full bg-[#F3ECE4] flex items-center justify-center font-display font-semibold text-[#1F1916] shrink-0">
                  {emp.name.slice(0, 1).toUpperCase()}
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${badge.dot}`}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-[#1F1916]">{emp.name}</span>
                    {isMe && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1F1916] text-white">
                        Anda
                      </span>
                    )}
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E8DFD5] text-[#6B5E55]">
                      {emp.jobTitle}
                    </span>
                  </div>
                  <div className="text-xs text-[#8C7E74] mt-0.5">
                    @{emp.username} ·{' '}
                    {emp.presenceStatus === 'online'
                      ? 'Sedang aktif sekarang'
                      : emp.presenceStatus === 'idle'
                        ? `Diam · aktif ${formatTimeAgo(emp.lastActiveAt)}`
                        : formatOfflineDuration(emp.lastActiveAt)}
                  </div>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border self-start sm:self-center shrink-0 ${badge.pill}`}
              >
                <span className={`w-2 h-2 rounded-full ${badge.dot}`} />
                {badge.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
