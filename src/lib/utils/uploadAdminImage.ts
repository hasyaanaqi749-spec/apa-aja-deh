export type UploadMediaFolder =
  | 'profile'
  | 'moodboard'
  | 'music'
  | 'memories'
  | 'favorites';

export type UploadDiaryImageResult =
  | {
      ok: true;
      publicUrl: string;
      path: string;
      originalBytes: number;
      uploadedBytes: number;
      wasCompressed: boolean;
    }
  | {
      ok: false;
      error: string;
    };

const MAX_DIMENSION_PX = 1600;
const SKIP_COMPRESS_THRESHOLD_BYTES = 450 * 1024; // 450 KB
const TARGET_MAX_UPLOAD_BYTES = 3.8 * 1024 * 1024; // Aman di bawah batas Vercel 4.5 MB & Supabase 5 MB
const PASSTHROUGH_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export function formatFileSizeLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('Format gambar tidak dapat dibaca oleh browser.'));
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function buildConvertedFileName(originalName: string, mimeType: string): string {
  const dotIdx = originalName.lastIndexOf('.');
  const baseName =
    dotIdx > 0 ? originalName.slice(0, dotIdx) : originalName || 'photo';
  const ext = mimeType === 'image/webp' ? 'webp' : 'jpg';
  return `${baseName}.${ext}`;
}

async function prepareImageForUpload(
  file: File
): Promise<{ file: File; wasCompressed: boolean } | { error: string }> {
  if (!file.type.startsWith('image/')) {
    return { error: 'File yang dipilih harus berupa gambar.' };
  }

  // Biarkan GIF tetap utuh supaya animasinya tidak hilang
  if (file.type === 'image/gif') {
    if (file.size > TARGET_MAX_UPLOAD_BYTES) {
      return {
        error:
          'Ukuran GIF terlalu besar (maksimal sekitar 3,8 MB). Gunakan GIF lebih kecil atau gambar JPG/PNG/WebP.',
      };
    }
    return { file, wasCompressed: false };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;

    if (naturalWidth <= 0 || naturalHeight <= 0) {
      return { error: 'Dimensi gambar tidak valid.' };
    }

    const largestSide = Math.max(naturalWidth, naturalHeight);
    const isAlreadySmall =
      file.size <= SKIP_COMPRESS_THRESHOLD_BYTES &&
      largestSide <= MAX_DIMENSION_PX &&
      PASSTHROUGH_MIME_TYPES.has(file.type);

    if (isAlreadySmall) {
      return { file, wasCompressed: false };
    }

    const scale =
      largestSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / largestSide : 1;
    const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { error: 'Browser tidak mendukung pemrosesan gambar.' };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let outputType = 'image/webp';
    let blob = await canvasToBlob(canvas, outputType, 0.85);

    if (!blob) {
      outputType = 'image/jpeg';
      blob = await canvasToBlob(canvas, outputType, 0.85);
    }

    if (blob && blob.size > 1.5 * 1024 * 1024) {
      const tighterBlob = await canvasToBlob(canvas, outputType, 0.72);
      if (tighterBlob && tighterBlob.size < blob.size) {
        blob = tighterBlob;
      }
    }

    if (!blob) {
      if (
        file.size <= TARGET_MAX_UPLOAD_BYTES &&
        PASSTHROUGH_MIME_TYPES.has(file.type)
      ) {
        return { file, wasCompressed: false };
      }
      return { error: 'Gagal mengompres gambar sebelum diunggah.' };
    }

    // Jika file asli sudah kompatibel & kebetulan lebih kecil dari hasil kompresi
    if (
      PASSTHROUGH_MIME_TYPES.has(file.type) &&
      largestSide <= MAX_DIMENSION_PX &&
      file.size <= blob.size
    ) {
      return { file, wasCompressed: false };
    }

    const compressedFile = new File(
      [blob],
      buildConvertedFileName(file.name, blob.type || outputType),
      {
        type: blob.type || outputType,
        lastModified: Date.now(),
      }
    );

    if (compressedFile.size > TARGET_MAX_UPLOAD_BYTES) {
      return {
        error:
          'Ukuran foto setelah kompresi masih terlalu besar. Coba pilih foto lain yang lebih ringan.',
      };
    }

    return {
      file: compressedFile,
      wasCompressed: compressedFile.size < file.size,
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : 'Gagal membaca file gambar yang dipilih.',
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function compressAndUploadDiaryImage(
  rawFile: File,
  folder: UploadMediaFolder
): Promise<UploadDiaryImageResult> {
  const originalBytes = rawFile.size;
  const prepared = await prepareImageForUpload(rawFile);

  if ('error' in prepared) {
    return { ok: false, error: prepared.error };
  }

  const body = new FormData();
  body.append('file', prepared.file);
  body.append('folder', folder);

  try {
    const response = await fetch('/api/admin/upload', {
      method: 'POST',
      body,
    });

    const data = (await response.json()) as {
      publicUrl?: string;
      path?: string;
      error?: string;
    };

    if (!response.ok || !data.publicUrl) {
      return {
        ok: false,
        error: data.error ?? 'Gagal mengunggah foto ke penyimpanan.',
      };
    }

    return {
      ok: true,
      publicUrl: data.publicUrl,
      path: data.path ?? '',
      originalBytes,
      uploadedBytes: prepared.file.size,
      wasCompressed: prepared.wasCompressed,
    };
  } catch {
    return {
      ok: false,
      error: 'Koneksi bermasalah saat mengunggah foto. Coba lagi.',
    };
  }
}