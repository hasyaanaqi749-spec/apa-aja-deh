'use client';

import {
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ExternalLink,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  UserRound,
} from 'lucide-react';
import type { AdminProfileFormData } from '@/lib/supabase/adminProfile';
import { saveProfileAction } from '@/app/admin/(dashboard)/profile/actions';
import {
  AdminNotice,
  AdminPageHeader,
} from '@/components/admin/AdminUiPrimitives';
import {
  compressAndUploadDiaryImage,
  formatFileSizeLabel,
} from '@/lib/utils/uploadAdminImage';

interface ProfileManagementFormProps {
  initialProfile: AdminProfileFormData;
  profileExists: boolean;
  loadError: string | null;
}

export function ProfileManagementForm({
  initialProfile,
  profileExists,
  loadError,
}: ProfileManagementFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<AdminProfileFormData>(initialProfile);
  const [existsInDb, setExistsInDb] = useState(profileExists);
  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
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

    setForm((prev) => ({ ...prev, avatarUrl: result.publicUrl }));
    const sizeInfo = result.wasCompressed
      ? ` (Dioptimalkan otomatis ${formatFileSizeLabel(result.originalBytes)} → ${formatFileSizeLabel(result.uploadedBytes)})`
      : '';
    setFeedback({
      variant: 'success',
      message: `Foto profil berhasil diunggah${sizeInfo}! Klik "Simpan Profil" untuk menyimpan perubahan.`,
    });
  };

  const handleAddTrait = () => {
    setForm((prev) => ({
      ...prev,
      personalityTraits: [
        ...prev.personalityTraits,
        {
          id: `trait-${crypto.randomUUID().slice(0, 8)}`,
          title: { en: '', id: '' },
          description: { en: '', id: '' },
        },
      ],
    }));
  };

  const handleRemoveTrait = (id: string) => {
    setForm((prev) => ({
      ...prev,
      personalityTraits: prev.personalityTraits.filter((t) => t.id !== id),
    }));
  };

  const handleAddExtraDetail = () => {
    setForm((prev) => ({
      ...prev,
      extraDetails: [
        ...prev.extraDetails,
        {
          id: `extra-${crypto.randomUUID().slice(0, 8)}`,
          label: { en: '', id: '' },
          value: { en: '', id: '' },
        },
      ],
    }));
  };

  const handleRemoveExtraDetail = (id: string) => {
    setForm((prev) => ({
      ...prev,
      extraDetails: prev.extraDetails.filter((d) => d.id !== id),
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await saveProfileAction(form);
      if (result.success) {
        setExistsInDb(true);
        setForm((prev) => ({
          ...prev,
          id: result.profileId ?? prev.id,
        }));
        setFeedback({
          variant: 'success',
          message: result.message,
        });
        router.refresh();
      } else {
        setFeedback({
          variant: 'error',
          message: result.message,
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Admin • Profile Management"
        title="Kelola Profil Oniel"
        description="Edit informasi halaman About Me, foto profil, fakta cepat, serta konten bilingual (EN & ID)."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/about"
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[#E9DDF5] bg-white px-4 py-2 text-xs font-medium text-[#51454D] transition-colors hover:bg-[#F8E8EE]/60"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Lihat About</span>
            </Link>
            <button
              type="submit"
              form="profile-management-form"
              disabled={isPending || isUploading}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl bg-[#C98FA6] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#B87D95] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{isPending ? 'Menyimpan...' : 'Simpan Profil'}</span>
            </button>
          </div>
        }
      />

      {loadError ? (
        <AdminNotice
          variant="error"
          title="Gagal memuat data profil"
          message={loadError}
        />
      ) : null}

      {!existsInDb && !loadError ? (
        <AdminNotice
          variant="info"
          title="Profil belum tersimpan di database"
          message="Isi form di bawah ini lalu klik Simpan Profil untuk membuat profil pertama Ohyul Kwon (Oniel)."
        />
      ) : null}

      {feedback ? (
        <AdminNotice variant={feedback.variant} message={feedback.message} />
      ) : null}

      <form
        id="profile-management-form"
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* 1. Status Publikasi & Foto Profil */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow">
            <h2 className="font-serif text-lg font-semibold text-[#51454D]">
              Foto Profil
            </h2>
            <p className="mt-1 text-xs text-[#806B70]">
              Foto besar dari galeri/kamera HP otomatis dikompres agar ringan.
            </p>

            <div className="mt-4 flex flex-col items-center gap-4">
              <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border-2 border-[#E9DDF5] bg-[#F8E8EE]/60">
                {form.avatarUrl ? (
                  <Image
                    src={form.avatarUrl}
                    alt="Preview foto profil Oniel"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <UserRound className="h-10 w-10 text-[#C98FA6]" />
                )}
              </div>

              <div className="flex w-full flex-col gap-2">
                <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E9DDF5] px-4 py-2 text-xs font-semibold text-[#51454D] transition-colors hover:bg-[#DECBF2]">
                  {isUploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ImagePlus className="h-4 w-4" />
                  )}
                  <span>
                    {isUploading
                      ? 'Mengompres & mengunggah...'
                      : 'Unggah Foto Baru'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={isUploading || isPending}
                    className="sr-only"
                  />
                </label>

                {form.avatarUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, avatarUrl: '' }))
                    }
                    disabled={isUploading || isPending}
                    className="min-h-10 rounded-xl border border-[#F8E8EE] bg-white px-3 py-1.5 text-xs font-medium text-[#806B70] transition-colors hover:bg-[#F8E8EE]/60 hover:text-[#7E3F57]"
                  >
                    Hapus Foto
                  </button>
                ) : null}
              </div>

              <div className="w-full">
                <label
                  htmlFor="avatar-url"
                  className="mb-1 block text-xs font-medium text-[#806B70]"
                >
                  Atau URL Gambar Manual
                </label>
                <input
                  id="avatar-url"
                  type="url"
                  value={form.avatarUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, avatarUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="min-h-11 w-full rounded-xl border border-[#E9DDF5] bg-white px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-xs"
                />
              </div>
            </div>
          </div>

          {/* Identitas Utama & Status Publikasi */}
          <div className="space-y-4 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F8E8EE] pb-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#51454D]">
                  Identitas &amp; Status Publikasi
                </h2>
                <p className="text-xs text-[#806B70]">
                  Atur apakah profil tampil di website publik atau disimpan sebagai draft.
                </p>
              </div>

              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-2xl border border-[#E9DDF5] bg-white px-3.5 py-2">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      isPublished: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#C98FA6]"
                />
                <span
                  className={`text-xs font-semibold ${
                    form.isPublished ? 'text-[#3F5E38]' : 'text-[#8E6A38]'
                  }`}
                >
                  {form.isPublished ? 'Published (Publik)' : 'Draft (Privat)'}
                </span>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  placeholder="Ohyul Kwon"
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Nickname *
                </label>
                <input
                  type="text"
                  required
                  value={form.nickname}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, nickname: e.target.value }))
                  }
                  placeholder="Oniel"
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Birthday Label
                </label>
                <input
                  type="text"
                  value={form.birthdayLabel}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      birthdayLabel: e.target.value,
                    }))
                  }
                  placeholder="contoh: 14 May"
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    MBTI
                  </label>
                  <input
                    type="text"
                    value={form.mbti}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, mbti: e.target.value }))
                    }
                    placeholder="INFP"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#51454D]">
                    Zodiac
                  </label>
                  <input
                    type="text"
                    value={form.zodiac}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, zodiac: e.target.value }))
                    }
                    placeholder="Taurus"
                    className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Role / Quick Note (EN)
                </label>
                <input
                  type="text"
                  value={form.roleNoteEn}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, roleNoteEn: e.target.value }))
                  }
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#51454D]">
                  Role / Quick Note (ID)
                </label>
                <input
                  type="text"
                  value={form.roleNoteId}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, roleNoteId: e.target.value }))
                  }
                  className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Teks Bilingual (English & Indonesia) */}
        <div className="space-y-5 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#51454D]">
              Cerita &amp; Deskripsi Bilingual (EN &amp; ID)
            </h2>
            <p className="text-xs text-[#806B70]">
              Isi versi Bahasa Inggris dan Bahasa Indonesia untuk pergantian bahasa otomatis.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Tagline (EN)
              </label>
              <input
                type="text"
                value={form.taglineEn}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, taglineEn: e.target.value }))
                }
                className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Tagline (ID)
              </label>
              <input
                type="text"
                value={form.taglineId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, taglineId: e.target.value }))
                }
                className="min-h-11 w-full rounded-2xl border border-[#E9DDF5] bg-white px-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Introduction (EN)
              </label>
              <textarea
                rows={3}
                value={form.introductionEn}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    introductionEn: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Introduction (ID)
              </label>
              <textarea
                rows={3}
                value={form.introductionId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    introductionId: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Personal Description / Bio (EN)
              </label>
              <textarea
                rows={4}
                value={form.bioEn}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bioEn: e.target.value }))
                }
                className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Personal Description / Bio (ID)
              </label>
              <textarea
                rows={4}
                value={form.bioId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bioId: e.target.value }))
                }
                className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Personality Summary (EN)
              </label>
              <textarea
                rows={3}
                value={form.personalitySummaryEn}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    personalitySummaryEn: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Personality Summary (ID)
              </label>
              <textarea
                rows={3}
                value={form.personalitySummaryId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    personalitySummaryId: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Personal Background (EN)
              </label>
              <textarea
                rows={3}
                value={form.personalBackgroundEn}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    personalBackgroundEn: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#51454D]">
                Personal Background (ID)
              </label>
              <textarea
                rows={3}
                value={form.personalBackgroundId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    personalBackgroundId: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-[#E9DDF5] bg-white p-3.5 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
              />
            </div>
          </div>
        </div>

        {/* 3. Personality Traits Builder */}
        <div className="space-y-4 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#51454D]">
                Personality Traits
              </h2>
              <p className="text-xs text-[#806B70]">
                Tambahkan sifat-sifat khas Oniel dalam Bahasa Inggris &amp; Indonesia.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddTrait}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-[#E9DDF5] px-4 py-2 text-xs font-semibold text-[#51454D] transition-colors hover:bg-[#DECBF2]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Trait</span>
            </button>
          </div>

          {form.personalityTraits.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#E9DDF5] bg-white p-4 text-center text-xs text-[#806B70]">
              Belum ada trait. Klik &quot;Tambah Trait&quot; untuk menambahkan.
            </p>
          ) : (
            <div className="space-y-4">
              {form.personalityTraits.map((trait, idx) => (
                <div
                  key={trait.id}
                  className="space-y-3 rounded-2xl border border-[#F8E8EE] bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#806B70]">
                      Trait #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTrait(trait.id)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium text-[#B85C7E] hover:bg-[#F8E8EE]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Title (EN)"
                      value={trait.title.en}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          personalityTraits: prev.personalityTraits.map((t) =>
                            t.id === trait.id
                              ? { ...t, title: { ...t.title, en: val } }
                              : t
                          ),
                        }));
                      }}
                      className="min-h-11 rounded-xl border border-[#E9DDF5] px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Judul (ID)"
                      value={trait.title.id}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          personalityTraits: prev.personalityTraits.map((t) =>
                            t.id === trait.id
                              ? { ...t, title: { ...t.title, id: val } }
                              : t
                          ),
                        }));
                      }}
                      className="min-h-11 rounded-xl border border-[#E9DDF5] px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    />
                    <textarea
                      rows={2}
                      placeholder="Description (EN)"
                      value={trait.description.en}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          personalityTraits: prev.personalityTraits.map((t) =>
                            t.id === trait.id
                              ? {
                                  ...t,
                                  description: { ...t.description, en: val },
                                }
                              : t
                          ),
                        }));
                      }}
                      className="rounded-xl border border-[#E9DDF5] p-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    />
                    <textarea
                      rows={2}
                      placeholder="Deskripsi (ID)"
                      value={trait.description.id}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          personalityTraits: prev.personalityTraits.map((t) =>
                            t.id === trait.id
                              ? {
                                  ...t,
                                  description: { ...t.description, id: val },
                                }
                              : t
                          ),
                        }));
                      }}
                      className="rounded-xl border border-[#E9DDF5] p-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. Extra Details Builder */}
        <div className="space-y-4 rounded-3xl border border-[#E9DDF5] bg-[#FFFCFA] p-5 sm:p-6 paper-shadow">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#51454D]">
                Extra Profile Details
              </h2>
              <p className="text-xs text-[#806B70]">
                Detail tambahan seperti Comfort Drink, Favorite Time, dll.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddExtraDetail}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-[#DCEAF5] px-4 py-2 text-xs font-semibold text-[#37546D] transition-colors hover:bg-[#CCE0F0]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Detail</span>
            </button>
          </div>

          {form.extraDetails.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#E9DDF5] bg-white p-4 text-center text-xs text-[#806B70]">
              Belum ada detail tambahan. Klik &quot;Tambah Detail&quot; jika diperlukan.
            </p>
          ) : (
            <div className="space-y-4">
              {form.extraDetails.map((detail, idx) => (
                <div
                  key={detail.id}
                  className="space-y-3 rounded-2xl border border-[#F8E8EE] bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#806B70]">
                      Detail #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExtraDetail(detail.id)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium text-[#B85C7E] hover:bg-[#F8E8EE]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Label (EN)"
                      value={detail.label.en}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          extraDetails: prev.extraDetails.map((d) =>
                            d.id === detail.id
                              ? { ...d, label: { ...d.label, en: val } }
                              : d
                          ),
                        }));
                      }}
                      className="min-h-11 rounded-xl border border-[#E9DDF5] px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Label (ID)"
                      value={detail.label.id}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          extraDetails: prev.extraDetails.map((d) =>
                            d.id === detail.id
                              ? { ...d, label: { ...d.label, id: val } }
                              : d
                          ),
                        }));
                      }}
                      className="min-h-11 rounded-xl border border-[#E9DDF5] px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Value (EN)"
                      value={detail.value.en}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          extraDetails: prev.extraDetails.map((d) =>
                            d.id === detail.id
                              ? { ...d, value: { ...d.value, en: val } }
                              : d
                          ),
                        }));
                      }}
                      className="min-h-11 rounded-xl border border-[#E9DDF5] px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Nilai (ID)"
                      value={detail.value.id}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          extraDetails: prev.extraDetails.map((d) =>
                            d.id === detail.id
                              ? { ...d, value: { ...d.value, id: val } }
                              : d
                          ),
                        }));
                      }}
                      className="min-h-11 rounded-xl border border-[#E9DDF5] px-3 text-base text-[#51454D] focus:border-[#C98FA6] focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tombol Simpan */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending || isUploading}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#C98FA6] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#B87D95] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{isPending ? 'Menyimpan...' : 'Simpan Profil'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}