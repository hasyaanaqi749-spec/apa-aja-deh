import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  Clock,
  Coffee,
  FileEdit,
  Globe,
  Heart,
  HelpCircle,
  Images,
  Mail,
  Music,
  Settings,
  Sparkles,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import type { AdminOverviewStats } from '@/lib/supabase/adminOverview';
import { AdminNotice, AdminPageHeader } from '@/components/admin/AdminUiPrimitives';

interface AdminOverviewViewProps {
  stats: AdminOverviewStats;
}

interface ModuleCardConfig {
  title: string;
  href: string;
  icon: LucideIcon;
  accentBg: string;
  accentText: string;
  summaryText: string;
  badgeText: string;
  isDraftOnly?: boolean;
}

export function AdminOverviewView({ stats }: AdminOverviewViewProps) {
  const modules: ModuleCardConfig[] = [
    {
      title: 'Profile Management',
      href: '/admin/profile',
      icon: UserRound,
      accentBg: 'bg-[#F8E8EE]',
      accentText: 'text-[#B56E8B]',
      summaryText: stats.profile.exists
        ? `${stats.profile.fullName ?? 'Ohyul Kwon'} (${stats.profile.nickname ?? 'Oniel'})`
        : 'Profil belum diisi di database.',
      badgeText: !stats.profile.exists
        ? 'Kosong'
        : stats.profile.isPublished
          ? 'Published'
          : 'Draft',
      isDraftOnly: stats.profile.exists && !stats.profile.isPublished,
    },
    {
      title: 'Favorites Management',
      href: '/admin/favorites',
      icon: Heart,
      accentBg: 'bg-[#F8E8EE]',
      accentText: 'text-[#C98FA6]',
      summaryText: `${stats.favorites.published} published • ${stats.favorites.draft} draft`,
      badgeText: `${stats.favorites.total} item`,
    },
    {
      title: 'Moodboard Management',
      href: '/admin/moodboard',
      icon: Images,
      accentBg: 'bg-[#E9DDF5]',
      accentText: 'text-[#7B6296]',
      summaryText: `${stats.moodboard.published} published • ${stats.moodboard.draft} draft`,
      badgeText: `${stats.moodboard.total} item`,
    },
    {
      title: 'Music Management',
      href: '/admin/music',
      icon: Music,
      accentBg: 'bg-[#DCEAF5]',
      accentText: 'text-[#527B9E]',
      summaryText: `${stats.music.published} published • ${stats.music.draft} draft`,
      badgeText: `${stats.music.total} lagu`,
    },
    {
      title: 'Memories Management',
      href: '/admin/memories',
      icon: Camera,
      accentBg: 'bg-[#FFF2D9]',
      accentText: 'text-[#9D7840]',
      summaryText: `${stats.memories.published} published • ${stats.memories.draft} draft`,
      badgeText: `${stats.memories.total} kenangan`,
    },
    {
      title: 'Fun Facts Management',
      href: '/admin/fun-facts',
      icon: Sparkles,
      accentBg: 'bg-[#E3EEDC]',
      accentText: 'text-[#4F7846]',
      summaryText: `${stats.funFacts.published} published • ${stats.funFacts.draft} draft`,
      badgeText: `${stats.funFacts.total} fakta`,
    },
    {
      title: 'Currently Management',
      href: '/admin/currently',
      icon: Coffee,
      accentBg: 'bg-[#FFF2D9]',
      accentText: 'text-[#8E6A38]',
      summaryText: `${stats.currently.published} published • ${stats.currently.draft} draft`,
      badgeText: `${stats.currently.total} item`,
    },
    {
      title: 'Timeline Management',
      href: '/admin/timeline',
      icon: Clock,
      accentBg: 'bg-[#DCEAF5]',
      accentText: 'text-[#4B7090]',
      summaryText: `${stats.timeline.published} published • ${stats.timeline.draft} draft`,
      badgeText: `${stats.timeline.total} momen`,
    },
    {
      title: 'Quiz Management',
      href: '/admin/quiz',
      icon: HelpCircle,
      accentBg: 'bg-[#E9DDF5]',
      accentText: 'text-[#735A8C]',
      summaryText: 'Kelola pertanyaan dan pilihan jawaban kuis.',
      badgeText: `${stats.quizTotal} soal`,
    },
    {
      title: 'Guestbook Management',
      href: '/admin/guestbook',
      icon: Mail,
      accentBg: 'bg-[#F8E8EE]',
      accentText: 'text-[#B56E8B]',
      summaryText: 'Moderasi surat pengunjung untuk Oniel.',
      badgeText: `${stats.guestbookTotal} surat`,
    },
    {
      title: 'Website Settings',
      href: '/admin/settings',
      icon: Settings,
      accentBg: 'bg-[#E3EEDC]',
      accentText: 'text-[#4F7846]',
      summaryText: 'Pengaturan judul website & bahasa default.',
      badgeText: `${stats.settingsTotal} entri`,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Admin Dashboard • Overview"
        title="Ringkasan Oniel's Diary"
        description="Pantau status publikasi, draft, dan kelola seluruh halaman diary dari satu tempat."
      />

      {stats.warnings.length > 0 ? (
        <AdminNotice
          variant="warning"
          title="Sebagian statistik tidak dapat dimuat"
          message={stats.warnings.join(' ')}
        />
      ) : null}

      {/* Kartu Statistik Utama */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-[#C8DEC0] bg-[#FFFCFA] p-5 paper-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#806B70]">
              Konten Published
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E3EEDC] text-[#4F7846]">
              <Globe className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#51454D]">
            {stats.totals.publishedContent}
          </p>
          <p className="mt-1 text-xs text-[#806B70]">
            Tampil untuk pengunjung publik
          </p>
        </div>

        <div className="rounded-3xl border border-[#F2D3A0] bg-[#FFFCFA] p-5 paper-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#806B70]">
              Konten Draft
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF2D9] text-[#9D7840]">
              <FileEdit className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#51454D]">
            {stats.totals.draftContent}
          </p>
          <p className="mt-1 text-xs text-[#806B70]">
            Disembunyikan dari pengunjung
          </p>
        </div>

        <div className="rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 paper-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#806B70]">
              Soal Quiz
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9DDF5] text-[#735A8C]">
              <HelpCircle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#51454D]">
            {stats.quizTotal}
          </p>
          <p className="mt-1 text-xs text-[#806B70]">
            Total pertanyaan di database
          </p>
        </div>

        <div className="rounded-3xl border border-[#F8E8EE] bg-[#FFFCFA] p-5 paper-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#806B70]">
              Letters to Oniel
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8E8EE] text-[#B56E8B]">
              <Mail className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#51454D]">
            {stats.guestbookTotal}
          </p>
          <p className="mt-1 text-xs text-[#806B70]">
            Total surat di guestbook
          </p>
        </div>
      </div>

      {/* Info Tahap Pengembangan */}
      <AdminNotice
        variant="info"
        title="Struktur Dashboard Siap"
        message="Layout sidebar, mobile navigation, dan statistik Overview sudah aktif. Halaman pengelolaan masing-masing modul (Profile, Favorites, Moodboard, Music, dst.) akan kita bangun bertahap mulai langkah berikutnya."
      />

      {/* Daftar 11 Bagian Pengelolaan Konten */}
      <div>
        <h2 className="mb-3 font-serif text-xl font-semibold text-[#51454D]">
          Modul Pengelolaan Konten
        </h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group flex flex-col justify-between rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 transition-all hover:-translate-y-0.5 hover:border-[#C98FA6] paper-shadow"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-2xl ${mod.accentBg} ${mod.accentText}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className={`rounded-xl px-2.5 py-1 text-xs font-medium ${
                        mod.isDraftOnly
                          ? 'bg-[#FFF2D9] text-[#8E6A38]'
                          : 'bg-[#F8E8EE]/80 text-[#51454D]'
                      }`}
                    >
                      {mod.badgeText}
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-lg font-semibold text-[#51454D]">
                    {mod.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#806B70]">{mod.summaryText}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F8E8EE] pt-3 text-xs font-medium text-[#806B70] group-hover:text-[#51454D]">
                  <span>Buka modul</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}