import {
  Activity,
  Code2,
  Coffee,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  RotateCcw,
  Settings,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AuthUser, CoffeeDatabaseState, ShopSettings } from '../types/database';

export type ActiveTab = 'overview' | 'pos' | 'menu' | 'inventory' | 'customers' | 'team' | 'settings' | 'schema';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  db: CoffeeDatabaseState;
  onReset: () => void;
  isDesktopOpen: boolean;
  onToggleDesktop: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  currentUser: AuthUser;
  onLogout: () => void;
  settings: ShopSettings;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  db,
  onReset,
  isDesktopOpen,
  onToggleDesktop,
  isMobileOpen,
  onCloseMobile,
  currentUser,
  onLogout,
  settings,
}: SidebarProps) {
  const lowStockCount = db.inventoryItems.filter((i) => i.stock <= i.minStock).length;
  const activeOrdersCount = db.orders.filter(
    (o) => o.status === 'pending' || o.status === 'brewing' || o.status === 'ready',
  ).length;

  const navItems: {
    id: ActiveTab;
    label: string;
    sublabel: string;
    icon: typeof LayoutDashboard;
    badge?: string | number;
    badgeTone?: 'amber' | 'terracotta' | 'neutral';
  }[] = [
    {
      id: 'overview',
      label: 'Ringkasan',
      sublabel: 'Live Analytics',
      icon: LayoutDashboard,
    },
    {
      id: 'pos',
      label: 'POS & Pesanan',
      sublabel: 'orders · order_items',
      icon: Receipt,
      badge: activeOrdersCount > 0 ? activeOrdersCount : undefined,
      badgeTone: 'terracotta',
    },
    {
      id: 'menu',
      label: 'Menu & Resep',
      sublabel: 'menu_items · recipes',
      icon: UtensilsCrossed,
      badge: db.menuItems.length,
      badgeTone: 'neutral',
    },
    {
      id: 'inventory',
      label: 'Inventori & Biji',
      sublabel: 'inventory_items',
      icon: Package,
      badge: lowStockCount > 0 ? `${lowStockCount} low` : db.inventoryItems.length,
      badgeTone: lowStockCount > 0 ? 'amber' : 'neutral',
    },
    {
      id: 'customers',
      label: 'Pelanggan',
      sublabel: 'customers · loyalty',
      icon: Users,
      badge: db.customers.length,
      badgeTone: 'neutral',
    },
    {
      id: 'team',
      label: 'Status Tim',
      sublabel: 'online · diam · offline',
      icon: Activity,
    },
    {
      id: 'settings',
      label: 'Pengaturan Toko',
      sublabel: 'logo · website · akses',
      icon: Settings,
    },
    {
      id: 'schema',
      label: 'Skema & API',
      sublabel: 'database · inspector',
      icon: Code2,
    },
  ];

  const visibleNavItems =
    currentUser.role === 'owner' || currentUser.accessLevel === 'full'
      ? navItems
      : currentUser.accessLevel === 'inventory'
        ? navItems.filter((item) => item.id === 'pos' || item.id === 'inventory')
        : navItems.filter(
            (item) => item.id === 'pos' || item.id === 'menu' || item.id === 'customers',
          );

  const handleNavClick = (tab: ActiveTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#1F1916] text-[#F5EFE6] flex flex-col justify-between border-r border-[#332924] transition-all duration-300 ease-in-out lg:static lg:translate-x-0 lg:shrink-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isDesktopOpen ? 'lg:w-72' : 'lg:w-20'}`}
      >
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div
            className={`px-4 py-5 border-b border-[#332924] flex items-center gap-3 ${
              isDesktopOpen ? 'justify-between px-5' : 'lg:flex-col lg:justify-center lg:gap-3'
            }`}
          >
            <div className={`flex items-center gap-3 min-w-0 ${!isDesktopOpen ? 'lg:justify-center' : ''}`}>
              <div className="w-10 h-10 shrink-0 rounded-xl bg-[#C26D3A] flex items-center justify-center text-white shadow-sm overflow-hidden">
                {settings.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt={settings.shopName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Coffee className="w-5 h-5" />
                )}
              </div>
              <div className={`min-w-0 ${!isDesktopOpen ? 'lg:hidden' : ''}`}>
                <h1 className="font-display text-lg font-semibold tracking-tight text-white leading-tight truncate">
                  {settings.shopName}
                </h1>
                <p className="text-[11px] font-mono text-[#B7A99E] truncate">{settings.tagline}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu"
              className="lg:hidden p-2 rounded-lg text-[#C8BBB0] hover:text-white hover:bg-[#2C2420] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onToggleDesktop}
              aria-label={isDesktopOpen ? 'Perkecil sidebar' : 'Perluas sidebar'}
              title={isDesktopOpen ? 'Perkecil sidebar' : 'Perluas sidebar'}
              className="hidden lg:inline-flex p-2 rounded-lg text-[#C8BBB0] hover:text-white hover:bg-[#2C2420] transition-colors shrink-0"
            >
              {isDesktopOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="p-3 space-y-1.5">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  title={!isDesktopOpen ? item.label : undefined}
                  className={`relative w-full flex items-center rounded-xl text-left transition-colors ${
                    isDesktopOpen
                      ? 'justify-between px-3.5 py-2.5'
                      : 'justify-between px-3.5 py-2.5 lg:justify-center lg:px-0 lg:py-3'
                  } ${
                    isActive
                      ? 'bg-[#C26D3A] text-white'
                      : 'text-[#D6CCC2] hover:bg-[#2C2420] hover:text-white'
                  }`}
                >
                  <div className={`flex items-center gap-3 min-w-0 ${!isDesktopOpen ? 'lg:justify-center' : ''}`}>
                    <Icon className="w-5 h-5 lg:w-4 lg:h-4 shrink-0" />
                    <div className={`min-w-0 ${!isDesktopOpen ? 'lg:hidden' : ''}`}>
                      <div className="text-sm font-medium leading-tight truncate">{item.label}</div>
                      <div
                        className={`text-[10px] font-mono truncate ${
                          isActive ? 'text-white/80' : 'text-[#8C7E74]'
                        }`}
                      >
                        {item.sublabel}
                      </div>
                    </div>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`ml-2 px-2 py-0.5 rounded-full text-[11px] font-mono font-medium shrink-0 ${
                        !isDesktopOpen ? 'lg:hidden' : ''
                      } ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : item.badgeTone === 'amber'
                            ? 'bg-amber-500/20 text-amber-300'
                            : item.badgeTone === 'terracotta'
                              ? 'bg-[#C26D3A]/30 text-[#F4B692]'
                              : 'bg-[#332924] text-[#C8BBB0]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.badge !== undefined && !isDesktopOpen && (
                    <span
                      className={`hidden lg:block absolute top-1.5 right-2 w-2 h-2 rounded-full ${
                        item.badgeTone === 'amber'
                          ? 'bg-amber-400'
                          : item.badgeTone === 'terracotta'
                            ? 'bg-[#F4B692]'
                            : 'bg-[#8C7E74]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className={`p-4 border-t border-[#332924] space-y-2.5 ${!isDesktopOpen ? 'lg:p-3' : ''}`}>
          {settings.websiteUrl && (
            <a
              href={settings.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={!isDesktopOpen ? 'Kunjungi Website Coffee Shop' : undefined}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-[#C26D3A]/20 text-[#F4B692] hover:bg-[#C26D3A]/30 border border-[#C26D3A]/40 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className={`truncate ${!isDesktopOpen ? 'lg:hidden' : ''}`}>Website Resmi</span>
            </a>
          )}

          <div
            className={`rounded-xl bg-[#2A221E] p-3 border border-[#3B302A] ${
              !isDesktopOpen ? 'lg:flex lg:items-center lg:justify-center lg:p-2.5' : ''
            }`}
            title={!isDesktopOpen ? `${currentUser.displayName} (${currentUser.role})` : undefined}
          >
            <div className={`flex items-center justify-between text-xs text-[#C8BBB0] ${!isDesktopOpen ? 'lg:justify-center' : ''}`}>
              <span className={`font-medium truncate ${!isDesktopOpen ? 'lg:hidden' : ''}`}>
                {currentUser.displayName}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full ${
                  currentUser.role === 'owner'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                } ${!isDesktopOpen ? 'lg:px-1.5' : ''}`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                <span className={!isDesktopOpen ? 'lg:hidden' : ''}>
                  {currentUser.role === 'owner' ? 'Owner' : currentUser.jobTitle || 'Kasir'}
                </span>
              </span>
            </div>
            <p className={`text-[11px] text-[#8C7E74] mt-1 ${!isDesktopOpen ? 'lg:hidden' : ''}`}>
              {currentUser.role === 'owner' || currentUser.accessLevel === 'full'
                ? 'Akses penuh seluruh fitur & pengaturan'
                : currentUser.accessLevel === 'inventory'
                  ? 'Akses POS & manajemen inventori'
                  : 'Portal kasir: catat menu, client & status'}
            </p>
          </div>

          {currentUser.role === 'owner' && (
            <button
              onClick={onReset}
              title={!isDesktopOpen ? 'Reset Data Demo' : undefined}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#C8BBB0] hover:text-white hover:bg-[#2C2420] border border-[#3B302A] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className={!isDesktopOpen ? 'lg:hidden' : ''}>Reset Data Demo</span>
            </button>
          )}

          <button
            onClick={onLogout}
            title={!isDesktopOpen ? 'Keluar Akun' : undefined}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-300 hover:text-white hover:bg-red-500/20 border border-[#3B302A] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className={!isDesktopOpen ? 'lg:hidden' : ''}>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
