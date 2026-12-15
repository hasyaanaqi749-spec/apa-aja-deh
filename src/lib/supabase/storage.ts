import { createClient } from '@/lib/supabase/server';

export const DIARY_MEDIA_BUCKET = 'diary-media';
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export type MediaFolder =
  | 'profile'
  | 'moodboard'
  | 'music'
  | 'memories'
  | 'favorites';

export function validateDiaryImageFile(
  file: File
): { valid: true } | { valid: false; error: string } {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return {
      valid: false,
      error: 'Format gambar harus JPEG, PNG, WebP, atau GIF.',
    };
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Ukuran gambar maksimal 5 MB.',
    };
  }

  return { valid: true };
}

function sanitizeFileName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, '-')
    .replace(/-+/g, '-');
  return base || 'image.png';
}

export async function uploadDiaryImage(
  file: File,
  folder: MediaFolder
): Promise<{ publicUrl: string; path: string } | { error: string }> {
  const validation = validateDiaryImageFile(file);
  if (!validation.valid) {
    return { error: validation.error };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Hanya admin yang login yang dapat mengunggah gambar.' };
  }

  const filePath = `${folder}/${Date.now()}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(DIARY_MEDIA_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    return { error: uploadError.message };
  }

  const { data: urlData } = supabase.storage
    .from(DIARY_MEDIA_BUCKET)
    .getPublicUrl(filePath);

  return {
    publicUrl: urlData.publicUrl,
    path: filePath,
  };
}

export async function deleteDiaryImage(
  filePath: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.storage
    .from(DIARY_MEDIA_BUCKET)
    .remove([filePath]);

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}