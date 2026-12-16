'use client';

import Image from 'next/image';
import {
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  ImagePlus,
  Loader2,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { saveHomeSettingsAction } from '@/app/admin/(dashboard)/home/actions';
import {
  AdminNotice,
  AdminPageHeader,
} from '@/components/admin/AdminUiPrimitives';
import type {
  BilingualField,
  HomeSettingsPayload,
} from '@/lib/supabase/adminHome';
import {
  compressAndUploadDiaryImage,
  formatFileSizeLabel,
} from '@/lib/utils/uploadAdminImage';

interface HomeEditorFormProps {
  initialSettings: HomeSettingsPayload;
  loadError: string | null;
}

export function HomeEditorForm({
  initialSettings,
  loadError,
}: HomeEditorFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<HomeSettingsPayload>(initialSettings);
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const updateBilingual = (
    field: Exclude<keyof HomeSettingsPayload, 'polaroidImageUrl'>,
    lang: keyof BilingualField,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        [lang]: value,
      },
    }));
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setFeedback(null);
    setIsUploading(true);

    const result = await compressAndUploadDiaryImage(file, 'profile');
    setIsUploading(false);

    if (!result.ok) {
      setFeedback({
        variant: 'error',
        message: result.error,
      });
      return;
    }

    setForm((prev) => ({ ...prev, polaroidImageUrl: result.publicUrl }));
    const sizeInfo = result.wasCompressed
      ? ` (Dioptimalkan otomatis ${formatFileSizeLabel(result.originalBytes)} → ${formatFileSizeLabel(result.uploadedBytes)})`
      : '';
    setFeedback({
      variant: 'success',
      message: `Foto berhasil diunggah${sizeInfo}! Tekan Simpan Perubahan untuk menerapkan.`,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await saveHomeSettingsAction(form);
      setFeedback({
        variant: res.success ? 'success' : 'error',
        message: res.message,
      });
      if (res.success) {
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <AdminPageHeader
        eyebrow="Admin • Beranda (Home)"
        title="Edit Tampilan Beranda"
        description="Ubah teks utama, tombol, dan foto Polaroid Beranda dari HP, tablet, atau laptop. Kolom yang dikosongkan otomatis memakai teks bawaan website."
        action={
          <button
            type="submit"
            disabled={isPending || isUploading}
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#C98FA6] px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#B87D95] disabled:opacity-60 cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{isPending ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </button>
        }
      />

      {loadError ? (
        <AdminNotice
          variant="error"
          title="Gagal memuat pengaturan Beranda"
          message={loadError}
        />
      ) : null}

      {feedback ? (
        <AdminNotice variant={feedback.variant} message={feedback.message} />
      ) : null}

      {/* 1. Foto Polaroid Beranda */}
      <section className="rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#C98FA6]" />
          <h2 className="font-serif text-lg font-semibold text-[#51454D]">
            Polaroid Sampul Beranda
          </h2>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="mx-auto w-44 shrink-0 overflow-hidden rounded-2xl border border-[#E9DDF5] bg-[#F8E8EE]/40 p-2 sm:mx-0">
            {form.polaroidImageUrl ? (
              <Image
                src={form.polaroidImageUrl}
                alt="Preview Polaroid Beranda"
                width={320}
                height={240}
                unoptimized
                className="aspect-4/3 w-full rounded-xl object-cover"
              />
            ) : (
              <div className="flex aspect-4/3 w-full items-center justify-center rounded-xl bg-white/80 px-3 text-center text-xs text-[#806B70]">
                Memakai foto profil / ilustrasi diary bawaan
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap gap-2">
              <div
                className={`relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-xs font-semibold text-[#51454D] hover:bg-[#FFF2D9]/60 ${
                  isUploading ? 'opacity-60' : ''
                }`}
              >
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#C98FA6]" />
                ) : (
                  <ImagePlus className="h-4 w-4 text-[#C98FA6]" />
                )}
                <span>
                  {isUploading
                    ? 'Mengompres & mengunggah...'
                    : 'Unggah Foto dari Perangkat'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Unggah Foto dari Perangkat"
                  disabled={isUploading}
                  onChange={handlePhotoUpload}
                  className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 file:h-full file:w-full file:cursor-pointer disabled:cursor-not-allowed"
                />
              </div>

              {form.polaroidImageUrl ? (
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, polaroidImageUrl: '' }))
                  }
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-[#F8E8EE] bg-white px-3.5 py-2 text-xs font-semibold text-[#B85C7E] hover:bg-[#F8E8EE] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Hapus Foto</span>
                </button>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="home-polaroid-url"
                className="mb-1 block text-xs font-medium text-[#51454D]"
              >
                Atau tempel URL Foto Polaroid (Opsional)
              </label>
              <input
                id="home-polaroid-url"
                type="url"
                value={form.polaroidImageUrl}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    polaroidImageUrl: e.target.value,
                  }))
                }
                placeholder="https://..."
                className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Caption Polaroid (EN)
                </label>
                <input
                  type="text"
                  value={form.polaroidCaption.en}
                  onChange={(e) =>
                    updateBilingual('polaroidCaption', 'en', e.target.value)
                  }
                  placeholder="Oniel's Diary"
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Caption Polaroid (ID)
                </label>
                <input
                  type="text"
                  value={form.polaroidCaption.id}
                  onChange={(e) =>
                    updateBilingual('polaroidCaption', 'id', e.target.value)
                  }
                  placeholder="Buku Harian Oniel"
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Subcaption Polaroid (EN)
                </label>
                <input
                  type="text"
                  value={form.polaroidSubcaption.en}
                  onChange={(e) =>
                    updateBilingual('polaroidSubcaption', 'en', e.target.value)
                  }
                  placeholder="Ohyul Kwon · Soft moments"
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Subcaption Polaroid (ID)
                </label>
                <input
                  type="text"
                  value={form.polaroidSubcaption.id}
                  onChange={(e) =>
                    updateBilingual('polaroidSubcaption', 'id', e.target.value)
                  }
                  placeholder="Ohyul Kwon · Momen hangat"
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Teks Hero Beranda */}
      <section className="rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow space-y-4">
        <h2 className="font-serif text-lg font-semibold text-[#51454D]">
          Bagian Pembuka Beranda (Hero)
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Badge Sapaan (EN)
            </label>
            <input
              type="text"
              value={form.greetingBadge.en}
              onChange={(e) =>
                updateBilingual('greetingBadge', 'en', e.target.value)
              }
              placeholder="Welcome to my diary"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Badge Sapaan (ID)
            </label>
            <input
              type="text"
              value={form.greetingBadge.id}
              onChange={(e) =>
                updateBilingual('greetingBadge', 'id', e.target.value)
              }
              placeholder="Selamat datang di diary-ku"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Judul / Nama Utama (EN)
            </label>
            <input
              type="text"
              value={form.characterName.en}
              onChange={(e) =>
                updateBilingual('characterName', 'en', e.target.value)
              }
              placeholder="Ohyul Kwon"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Judul / Nama Utama (ID)
            </label>
            <input
              type="text"
              value={form.characterName.id}
              onChange={(e) =>
                updateBilingual('characterName', 'id', e.target.value)
              }
              placeholder="Ohyul Kwon"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Baris Panggilan / Subjudul (EN)
            </label>
            <input
              type="text"
              value={form.nicknameLine.en}
              onChange={(e) =>
                updateBilingual('nicknameLine', 'en', e.target.value)
              }
              placeholder="warmly known as Oniel"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Baris Panggilan / Subjudul (ID)
            </label>
            <input
              type="text"
              value={form.nicknameLine.id}
              onChange={(e) =>
                updateBilingual('nicknameLine', 'id', e.target.value)
              }
              placeholder="akrab dipanggil Oniel"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Tagline / Kutipan Utama (EN)
            </label>
            <input
              type="text"
              value={form.tagline.en}
              onChange={(e) => updateBilingual('tagline', 'en', e.target.value)}
              placeholder="A little scrapbook of everything that makes me, me."
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Tagline / Kutipan Utama (ID)
            </label>
            <input
              type="text"
              value={form.tagline.id}
              onChange={(e) => updateBilingual('tagline', 'id', e.target.value)}
              placeholder="Catatan kecil berisi segala hal yang membentuk diriku."
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Paragraf Perkenalan (EN)
            </label>
            <textarea
              rows={3}
              value={form.intro.en}
              onChange={(e) => updateBilingual('intro', 'en', e.target.value)}
              className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Paragraf Perkenalan (ID)
            </label>
            <textarea
              rows={3}
              value={form.intro.id}
              onChange={(e) => updateBilingual('intro', 'id', e.target.value)}
              className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3 text-base text-[#51454D] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Tombol Utama (EN)
            </label>
            <input
              type="text"
              value={form.ctaPrimary.en}
              onChange={(e) =>
                updateBilingual('ctaPrimary', 'en', e.target.value)
              }
              placeholder="Read About Oniel"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Tombol Utama (ID)
            </label>
            <input
              type="text"
              value={form.ctaPrimary.id}
              onChange={(e) =>
                updateBilingual('ctaPrimary', 'id', e.target.value)
              }
              placeholder="Kenali Oniel"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Tombol Kedua (EN)
            </label>
            <input
              type="text"
              value={form.ctaSecondary.en}
              onChange={(e) =>
                updateBilingual('ctaSecondary', 'en', e.target.value)
              }
              placeholder="Write a Letter"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Tombol Kedua (ID)
            </label>
            <input
              type="text"
              value={form.ctaSecondary.id}
              onChange={(e) =>
                updateBilingual('ctaSecondary', 'id', e.target.value)
              }
              placeholder="Tulis Surat"
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
        </div>
      </section>

      {/* 3. Judul Bagian Jelajah & Cuplikan */}
      <section className="rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow space-y-4">
        <h2 className="font-serif text-lg font-semibold text-[#51454D]">
          Judul Bagian Jelajah &amp; Cuplikan
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Judul Jelajah Bab (EN)
            </label>
            <input
              type="text"
              value={form.exploreTitle.en}
              onChange={(e) =>
                updateBilingual('exploreTitle', 'en', e.target.value)
              }
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Judul Jelajah Bab (ID)
            </label>
            <input
              type="text"
              value={form.exploreTitle.id}
              onChange={(e) =>
                updateBilingual('exploreTitle', 'id', e.target.value)
              }
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Subjudul Jelajah Bab (EN)
            </label>
            <input
              type="text"
              value={form.exploreSubtitle.en}
              onChange={(e) =>
                updateBilingual('exploreSubtitle', 'en', e.target.value)
              }
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Subjudul Jelajah Bab (ID)
            </label>
            <input
              type="text"
              value={form.exploreSubtitle.id}
              onChange={(e) =>
                updateBilingual('exploreSubtitle', 'id', e.target.value)
              }
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Judul Cuplikan Isi (EN)
            </label>
            <input
              type="text"
              value={form.previewTitle.en}
              onChange={(e) =>
                updateBilingual('previewTitle', 'en', e.target.value)
              }
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Judul Cuplikan Isi (ID)
            </label>
            <input
              type="text"
              value={form.previewTitle.id}
              onChange={(e) =>
                updateBilingual('previewTitle', 'id', e.target.value)
              }
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Subjudul Cuplikan Isi (EN)
            </label>
            <input
              type="text"
              value={form.previewSubtitle.en}
              onChange={(e) =>
                updateBilingual('previewSubtitle', 'en', e.target.value)
              }
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#51454D]">
              Subjudul Cuplikan Isi (ID)
            </label>
            <input
              type="text"
              value={form.previewSubtitle.id}
              onChange={(e) =>
                updateBilingual('previewSubtitle', 'id', e.target.value)
              }
              className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] sm:text-sm"
            />
          </div>
        </div>
      </section>

      {/* Tombol Simpan Bawah agar nyaman ditekan di HP */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending || isUploading}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#C98FA6] px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#B87D95] disabled:opacity-60 cursor-pointer sm:w-auto"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{isPending ? 'Menyimpan...' : 'Simpan Pengaturan Beranda'}</span>
        </button>
      </div>
    </form>
  );
}