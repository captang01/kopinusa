import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, Coffee, Eye, Menu, X } from 'lucide-react';
import { CustomersView } from './components/CustomersView';
import { InventoryView } from './components/InventoryView';
import { LoginView } from './components/LoginView';
import { MenuView } from './components/MenuView';
import { OrdersPosView } from './components/OrdersPosView';
import { OverviewView } from './components/OverviewView';
import { SettingsView } from './components/SettingsView';
import { SchemaApiView } from './components/SchemaApiView';
import { ActiveTab, Sidebar } from './components/Sidebar';
import { PRESENCE_BADGE, TeamPresenceView } from './components/TeamPresenceView';
import { useCoffeeDatabase } from './hooks/useCoffeeDatabase';
import { AuthUser, EmployeeAccount, PresenceStatus, ShopSettings } from './types/database';
import { formatOfflineDuration } from './utils/format';

const SETTINGS_STORAGE_KEY = 'kopinusa_settings_v1';
const AUTH_STORAGE_KEY = 'kopinusa_auth_v1';
const EMPLOYEES_STORAGE_KEY = 'kopinusa_employees_v1';

const DEFAULT_EMPLOYEES: EmployeeAccount[] = [
  {
    id: 'emp_01',
    name: 'Kasir Shift',
    username: 'kasir',
    password: 'kasir123',
    jobTitle: 'Kasir',
    accessLevel: 'kasir',
    active: true,
    presenceStatus: 'online',
    lastActiveAt: new Date().toISOString(),
    createdAt: '2026-12-01',
  },
  {
    id: 'emp_02',
    name: 'Budi Santoso',
    username: 'budi.barista',
    password: 'budi123',
    jobTitle: 'Barista',
    accessLevel: 'barista',
    active: true,
    presenceStatus: 'idle',
    lastActiveAt: new Date(Date.now() - 12 * 60000).toISOString(),
    createdAt: '2026-12-01',
  },
  {
    id: 'emp_03',
    name: 'Sari Dewi',
    username: 'sari.kasir',
    password: 'sari123',
    jobTitle: 'Kasir Malam',
    accessLevel: 'kasir',
    active: true,
    presenceStatus: 'offline',
    lastActiveAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    createdAt: '2026-11-28',
  },
];

function loadEmployees(): EmployeeAccount[] {
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_EMPLOYEES;
}

const DEFAULT_SETTINGS: ShopSettings = {
  shopName: 'KopiNusa DB',
  tagline: 'Full-Stack Roastery Console',
  websiteUrl: '',
  logoUrl: '',
};

function loadSettings(): ShopSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

function loadAuthUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AuthUser;
  } catch {
    // ignore
  }
  return null;
}

const TAB_TITLES: Record<ActiveTab, string> = {
  overview: 'Ringkasan',
  pos: 'POS & Pesanan',
  menu: 'Menu & Resep',
  inventory: 'Inventori & Biji',
  customers: 'Pelanggan',
  team: 'Status Tim',
  settings: 'Pengaturan Toko',
  schema: 'Skema & API',
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(loadAuthUser);
  const [settings, setSettings] = useState<ShopSettings>(loadSettings);
  const [employees, setEmployees] = useState<EmployeeAccount[]>(loadEmployees);
  const [ownerPresence, setOwnerPresence] = useState<{ status: PresenceStatus; lastActiveAt: string }>({
    status: 'offline',
    lastActiveAt: new Date(Date.now() - 15 * 60000).toISOString(),
  });
  const [isTeamMenuOpen, setIsTeamMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>(() =>
    loadAuthUser()?.role === 'kasir' ? 'pos' : 'overview',
  );
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const updateEmployeePresence = (empId: string, status: PresenceStatus) => {
    setEmployees((prev) => {
      const next = prev.map((e) =>
        e.id === empId ? { ...e, presenceStatus: status, lastActiveAt: new Date().toISOString() } : e,
      );
      try {
        localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    if (!currentUser || currentUser.impersonatedByOwner) return;
    const isOwner = currentUser.role === 'owner' && !currentUser.id;
    const empId = currentUser.id;
    let lastPing = Date.now();

    const setStatus = (status: PresenceStatus) => {
      if (isOwner) {
        setOwnerPresence({ status, lastActiveAt: new Date().toISOString() });
      } else if (empId) {
        updateEmployeePresence(empId, status);
      }
    };

    const markOnline = () => {
      const now = Date.now();
      if (now - lastPing > 10000) {
        lastPing = now;
        setStatus('online');
      }
    };

    const idleInterval = setInterval(() => {
      const elapsed = Date.now() - lastPing;
      if (elapsed > 60000) {
        // Lebih dari 1 menit tidak aktif -> tercatat offline
        setStatus('offline');
      } else if (elapsed > 30000) {
        // Masih dalam range 1 menit -> status diam (idle)
        setStatus('idle');
      }
    }, 10000);

    window.addEventListener('mousemove', markOnline);
    window.addEventListener('keydown', markOnline);
    window.addEventListener('click', markOnline);
    return () => {
      clearInterval(idleInterval);
      window.removeEventListener('mousemove', markOnline);
      window.removeEventListener('keydown', markOnline);
      window.removeEventListener('click', markOnline);
    };
  }, [currentUser?.username, currentUser?.id, currentUser?.impersonatedByOwner]);

  const handleLogin = (user: AuthUser) => {
    setCurrentUser(user);
    setActiveTab(user.role === 'kasir' ? 'pos' : 'overview');
    if (user.role === 'owner' && !user.id) {
      setOwnerPresence({ status: 'online', lastActiveAt: new Date().toISOString() });
    } else if (user.id && !user.impersonatedByOwner) {
      updateEmployeePresence(user.id, 'online');
    }
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    if (currentUser?.role === 'owner' && !currentUser.id) {
      setOwnerPresence({ status: 'offline', lastActiveAt: new Date().toISOString() });
    } else if (currentUser?.id && !currentUser.impersonatedByOwner) {
      updateEmployeePresence(currentUser.id, 'offline');
    }
    setCurrentUser(null);
    setIsMobileSidebarOpen(false);
    setIsTeamMenuOpen(false);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleImpersonateEmployee = (emp: EmployeeAccount) => {
    const impUser: AuthUser = {
      id: emp.id,
      username: emp.username,
      role: emp.accessLevel === 'full' ? 'owner' : 'kasir',
      displayName: emp.name,
      jobTitle: emp.jobTitle,
      accessLevel: emp.accessLevel,
      impersonatedByOwner: true,
    };
    setCurrentUser(impUser);
    setActiveTab('pos');
  };

  const handleReturnToOwner = () => {
    setCurrentUser({
      username: 'owner',
      role: 'owner',
      displayName: 'Owner',
      jobTitle: 'Owner',
      accessLevel: 'full',
    });
    setActiveTab('settings');
  };

  const handleSaveSettings = (next: ShopSettings) => {
    setSettings(next);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const persistEmployees = (next: EmployeeAccount[]) => {
    setEmployees(next);
    try {
      localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAddEmployee = (
    emp: Omit<EmployeeAccount, 'id' | 'createdAt' | 'presenceStatus' | 'lastActiveAt'>,
  ) => {
    const created: EmployeeAccount = {
      ...emp,
      id: `emp_${Date.now().toString().slice(-4)}`,
      presenceStatus: 'offline',
      lastActiveAt: new Date().toISOString(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persistEmployees([created, ...employees]);
  };

  const handleToggleEmployeeActive = (id: string) => {
    persistEmployees(employees.map((e) => (e.id === id ? { ...e, active: !e.active } : e)));
  };

  const handleDeleteEmployee = (id: string) => {
    persistEmployees(employees.filter((e) => e.id !== id));
  };
  const {
    db,
    apiLogs,
    upsertMenuItem,
    toggleMenuAvailability,
    deleteMenuItem,
    upsertInventoryItem,
    adjustInventoryStock,
    upsertCustomer,
    createOrder,
    updateOrderStatus,
    resetDatabase,
  } = useCoffeeDatabase();

  const activeOrdersCount = db.orders.filter(
    (o) => o.status === 'pending' || o.status === 'brewing' || o.status === 'ready',
  ).length;

  if (!currentUser) {
    return <LoginView settings={settings} employees={employees} onLogin={handleLogin} />;
  }

  const isFullAccess = currentUser.role === 'owner' || currentUser.accessLevel === 'full';
  const allowedEmployeeTabs: ActiveTab[] =
    currentUser.accessLevel === 'inventory'
      ? ['pos', 'inventory']
      : ['pos', 'menu', 'customers'];
  const effectiveTab: ActiveTab = isFullAccess
    ? activeTab
    : allowedEmployeeTabs.includes(activeTab)
      ? activeTab
      : 'pos';

  const allTeamMembers = [
    {
      id: 'owner_main',
      name: 'Owner',
      jobTitle: 'Owner',
      presenceStatus: ownerPresence.status,
      lastActiveAt: ownerPresence.lastActiveAt,
    },
    ...employees,
  ];
  const onlineTeamCount = allTeamMembers.filter((m) => m.presenceStatus === 'online').length;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF7F2] text-[#1F1916]">
      <Sidebar
        activeTab={effectiveTab}
        onSelectTab={setActiveTab}
        db={db}
        onReset={resetDatabase}
        isDesktopOpen={isDesktopSidebarOpen}
        onToggleDesktop={() => setIsDesktopSidebarOpen((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        currentUser={currentUser}
        onLogout={handleLogout}
        settings={settings}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#1F1916] text-[#F5EFE6] px-4 py-3 flex items-center justify-between border-b border-[#332924]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              className="p-2 -ml-1 rounded-xl bg-[#2C2420] text-[#F5EFE6] hover:bg-[#3B302A] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 shrink-0 rounded-lg bg-[#C26D3A] flex items-center justify-center text-white overflow-hidden">
                {settings.logoUrl ? (
                  <img src={settings.logoUrl} alt={settings.shopName} className="w-full h-full object-cover" />
                ) : (
                  <Coffee className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-white leading-tight truncate">
                  {settings.shopName}
                </div>
                <div className="text-[11px] font-mono text-[#B7A99E] truncate">
                  {TAB_TITLES[effectiveTab]}
                </div>
              </div>
            </div>
          </div>
          {activeOrdersCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('pos')}
              className="px-2.5 py-1 rounded-full bg-[#C26D3A]/25 text-[#F4B692] text-xs font-mono font-medium shrink-0"
            >
              {activeOrdersCount} aktif
            </button>
          )}
        </header>

        {/* Top-Left Team Status Bar (Owner & Karyawan) */}
        <div className="relative px-4 sm:px-6 lg:px-10 pt-4 pb-1 flex items-center justify-between gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsTeamMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E8DFD5] hover:border-[#C26D3A] text-xs font-medium text-[#1F1916] shadow-xs transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Status Tim ({onlineTeamCount} Online)</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#8C7E74] transition-transform ${
                  isTeamMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isTeamMenuOpen && (
              <div className="absolute left-0 mt-2 w-80 max-w-[calc(100vw-2rem)] z-40 bg-white rounded-2xl border border-[#E8DFD5] shadow-xl p-3 space-y-2">
                <div className="flex items-center justify-between px-1 pb-1.5 border-b border-[#F0E8DF]">
                  <span className="text-xs font-semibold text-[#1F1916]">Daftar Status Karyawan & Owner</span>
                  <button
                    type="button"
                    onClick={() => setIsTeamMenuOpen(false)}
                    className="p-1 rounded-lg hover:bg-[#FAF7F2] text-[#8C7E74]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-[#F5EFE6]">
                  {allTeamMembers.map((member) => {
                    const badge = PRESENCE_BADGE[member.presenceStatus];
                    return (
                      <div key={member.id} className="py-2 px-1 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#1F1916] truncate">{member.name}</div>
                          <div className="text-[11px] text-[#8C7E74] truncate">
                            {member.jobTitle} ·{' '}
                            {member.presenceStatus === 'online'
                              ? 'Online'
                              : member.presenceStatus === 'idle'
                                ? 'Diam'
                                : formatOfflineDuration(member.lastActiveAt)}
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border shrink-0 ${badge.pill}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          {badge.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {currentUser.impersonatedByOwner && (
          <div className="bg-[#1F1916] text-[#F5EFE6] px-4 sm:px-6 py-2.5 border-b border-[#332924] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Eye className="w-4 h-4 text-[#F4B692] shrink-0" />
              <span>
                Mode Pratinjau Owner — melihat akun{' '}
                <strong className="text-white">{currentUser.displayName}</strong> ({currentUser.jobTitle})
              </span>
            </div>
            <button
              type="button"
              onClick={handleReturnToOwner}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#C26D3A] hover:bg-[#A95B2D] text-white text-xs font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Akun Owner
            </button>
          </div>
        )}

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
          {effectiveTab === 'overview' && isFullAccess && (
            <OverviewView
              db={db}
              onNavigate={setActiveTab}
              onUpdateOrderStatus={updateOrderStatus}
            />
          )}
          {effectiveTab === 'pos' && (
            <OrdersPosView
              db={db}
              onCreateOrder={createOrder}
              onUpdateOrderStatus={updateOrderStatus}
            />
          )}
          {effectiveTab === 'menu' && (isFullAccess || allowedEmployeeTabs.includes('menu')) && (
            <MenuView
              db={db}
              onUpsertMenu={upsertMenuItem}
              onToggleAvailability={toggleMenuAvailability}
              onDeleteMenu={deleteMenuItem}
            />
          )}
          {effectiveTab === 'inventory' && (isFullAccess || currentUser.accessLevel === 'inventory') && (
            <InventoryView
              db={db}
              onAdjustStock={adjustInventoryStock}
              onUpsertInventory={upsertInventoryItem}
            />
          )}
          {effectiveTab === 'customers' && (isFullAccess || allowedEmployeeTabs.includes('customers')) && (
            <CustomersView db={db} onUpsertCustomer={upsertCustomer} onUpdateOrderStatus={updateOrderStatus} />
          )}
          {effectiveTab === 'team' && isFullAccess && (
            <TeamPresenceView
              employees={employees}
              ownerPresence={ownerPresence}
              currentUser={currentUser}
              onChangeMyStatus={(st) => {
                if (currentUser.role === 'owner' && !currentUser.id) {
                  setOwnerPresence({ status: st, lastActiveAt: new Date().toISOString() });
                } else if (currentUser.id) {
                  updateEmployeePresence(currentUser.id, st);
                }
              }}
            />
          )}
          {effectiveTab === 'settings' && isFullAccess && (
            <SettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
              employees={employees}
              onAddEmployee={handleAddEmployee}
              onToggleEmployeeActive={handleToggleEmployeeActive}
              onDeleteEmployee={handleDeleteEmployee}
              onImpersonateEmployee={handleImpersonateEmployee}
            />
          )}
          {effectiveTab === 'schema' && isFullAccess && <SchemaApiView db={db} apiLogs={apiLogs} />}
          </div>
        </main>
      </div>
    </div>
  );
}
