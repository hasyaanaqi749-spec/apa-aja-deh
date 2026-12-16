'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Camera,
  Clock,
  Coffee,
  ExternalLink,
  Heart,
  HelpCircle,
  Home,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import { logoutAdminAction } from '@/app/admin/login/actions';

interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

interface AdminNavGroup {
  groupLabel: string;
  items: AdminNavItem[];
}

const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    groupLabel: 'Ringkasan',
    items: [{ label: 'Overview', href: '/admin', icon: LayoutDashboard }],
  },
  {
    groupLabel: 'Konten Personal',
    items: [
      { label: 'Home / Beranda', href: '/admin/home', icon: Home },
      { label: 'Profile', href: '/admin/profile', icon: UserRound },
      { label: 'Favorites', href: '/admin/favorites', icon: Heart },
      { label: 'Moodboard', href: '/admin/moodboard', icon: Images },
      { label: 'Music Corner', href: '/admin/music', icon: Music },
      { label: 'Memories', href: '/admin/memories', icon: Camera },
      { label: 'Fun Facts', href: '/admin/fun-facts', icon: Sparkles },
      { label: 'Currently', href: '/admin/currently', icon: Coffee },
      { label: 'Timeline', href: '/admin/timeline', icon: Clock },
    ],
  },
  {
    groupLabel: 'Interaksi & Sistem',
    items: [
      { label: 'Quiz', href: '/admin/quiz', icon: HelpCircle },
      { label: 'Guestbook', href: '/admin/guestbook', icon: Mail },
      { label: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

const MOBILE_QUICK_ITEMS: AdminNavItem[] = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Home', href: '/admin/home', icon: Home },
  { label: 'Profile', href: '/admin/profile', icon: UserRound },
  { label: 'Surat', href: '/admin/guestbook', icon: Mail },
];

interface AdminShellProps {
  adminEmail: string;
  children: ReactNode;
}

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isItemActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavLinks = (collapsed: boolean, closeMobileOnClick: boolean) => (
    <nav
      aria-label="Navigasi Admin"
      className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
    >
      {ADMIN_NAV_GROUPS.map((group) => (
        <div key={group.groupLabel}>
          {!collapsed ? (
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#806B70]/80">
              {group.groupLabel}
            </p>
          ) : (
            <div className="mx-3 mb-2 border-t border-[#F8E8EE]" />
          )}

          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? 'page' : undefined}
                    onClick={
                      closeMobileOnClick
                        ? () => setIsMobileOpen(false)
                        : undefined
                    }
                    className={`flex min-h-11 items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#F8E8EE] text-[#51454D] shadow-xs'
                        : 'text-[#806B70] hover:bg-[#FFF2D9]/70 hover:text-[#51454D]'
                    } ${collapsed ? 'justify-center px-2' : ''}`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-[#C98FA6]' : 'text-[#806B70]'
                      }`}
                    />
                    {!collapsed ? (
                      <span className="truncate">{item.label}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#FAF5F7] text-[#51454D]">
      <div className="mx-auto flex min-h-screen max-w-360">
        <aside
          className={`hidden shrink-0 flex-col border-r border-[#E9DDF5] bg-[#FFFCFA] transition-all duration-200 lg:flex ${
            isCollapsed ? 'w-20' : 'w-64'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-[#F8E8EE] px-4">
            {!isCollapsed ? (
              <Link href="/admin" className="flex items-center gap-2.5 truncate">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F8E8EE] text-[#C98FA6]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="truncate font-serif text-base font-semibold text-[#51454D]">
                  Oniel Admin
                </span>
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              aria-label={isCollapsed ? 'Perlebar sidebar' : 'Ciutkan sidebar'}
              title={isCollapsed ? 'Perlebar sidebar' : 'Ciutkan sidebar'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl text-[#806B70] transition-colors hover:bg-[#F8E8EE]/70 hover:text-[#51454D] ${
                isCollapsed ? 'mx-auto' : ''
              }`}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          {renderNavLinks(isCollapsed, false)}

          <div className="space-y-2 border-t border-[#F8E8EE] p-3">
            {!isCollapsed ? (
              <div className="rounded-2xl bg-[#F8E8EE]/50 px-3 py-2 text-xs text-[#806B70]">
                <p className="font-medium text-[#51454D]">Admin Aktif</p>
                <p className="truncate">{adminEmail}</p>
              </div>
            ) : null}

            <Link
              href="/"
              title="Lihat Website Publik"
              className={`flex min-h-10 items-center gap-2.5 rounded-2xl border border-[#E9DDF5] bg-white px-3 py-2 text-xs font-medium text-[#51454D] transition-colors hover:bg-[#FFF2D9]/60 ${
                isCollapsed ? 'justify-center px-2' : ''
              }`}
            >
              <ExternalLink className="h-4 w-4 shrink-0 text-[#806B70]" />
              {!isCollapsed ? <span>Lihat Website</span> : null}
            </Link>

            <form action={logoutAdminAction}>
              <button
                type="submit"
                title="Logout"
                className={`flex min-h-10 w-full items-center gap-2.5 rounded-2xl bg-[#C98FA6] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B87D95] ${
                  isCollapsed ? 'justify-center px-2' : ''
                }`}
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {!isCollapsed ? <span>Logout</span> : null}
              </button>
            </form>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E9DDF5] bg-[#FFFCFA]/95 px-4 backdrop-blur-xs sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileOpen(true)}
                aria-label="Buka menu admin"
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E9DDF5] bg-white text-[#51454D] transition-colors hover:bg-[#F8E8EE]/60 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2">
                <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#7BB672]" />
                <span className="text-sm font-medium text-[#51454D]">
                  Dashboard Pengelola
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden text-xs text-[#806B70] sm:inline">
                {adminEmail}
              </span>
              <Link
                href="/"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#E9DDF5] bg-white px-3 py-1.5 text-xs font-medium text-[#51454D] transition-colors hover:bg-[#FFF2D9]/60 lg:hidden"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Website</span>
              </Link>
              <form action={logoutAdminAction} className="lg:hidden">
                <button
                  type="submit"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#C98FA6] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#B87D95]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </form>
            </div>
          </header>

          <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8">
            {children}
          </main>
        </div>
      </div>

      {/* Quick Navigation Bar khusus HP & Tablet */}
      <nav
        aria-label="Navigasi Cepat Admin Mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E9DDF5] bg-[#FFFCFA]/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_-10px_rgba(81,69,77,0.18)] backdrop-blur-xs lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {MOBILE_QUICK_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-[#F8E8EE] text-[#51454D]'
                    : 'text-[#806B70] hover:bg-[#FFF2D9]/70 hover:text-[#51454D]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-[#C98FA6]' : 'text-[#806B70]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[11px] font-medium text-[#806B70] transition-colors hover:bg-[#FFF2D9]/70 hover:text-[#51454D]"
          >
            <Menu className="h-4 w-4 text-[#806B70]" />
            <span className="truncate">Semua</span>
          </button>
        </div>
      </nav>

      {isMobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-[#51454D]/40 backdrop-blur-xs"
          />

          <aside
            aria-label="Menu Admin Mobile"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[#E9DDF5] bg-[#FFFCFA] shadow-xl"
          >
            <div className="flex h-16 items-center justify-between border-b border-[#F8E8EE] px-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F8E8EE] text-[#C98FA6]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="font-serif text-base font-semibold text-[#51454D]">
                  Oniel Admin
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                aria-label="Tutup menu admin"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#806B70] hover:bg-[#F8E8EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderNavLinks(false, true)}

            <div className="space-y-2.5 border-t border-[#F8E8EE] p-4">
              <div className="rounded-2xl bg-[#F8E8EE]/50 px-3 py-2 text-xs text-[#806B70]">
                <p className="font-medium text-[#51454D]">Login sebagai</p>
                <p className="truncate">{adminEmail}</p>
              </div>
              <form action={logoutAdminAction}>
                <button
                  type="submit"
                  className="flex min-h-10 w-full items-center justify-center gap-2 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B87D95]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout Admin</span>
                </button>
              </form>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}