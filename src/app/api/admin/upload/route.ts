import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/supabase/auth';
import { uploadDiaryImage, type MediaFolder } from '@/lib/supabase/storage';

const ALLOWED_FOLDERS: MediaFolder[] = [
  'profile',
  'moodboard',
  'music',
  'memories',
  'favorites',
];

export async function POST(request: Request) {
  const { session } = await getAdminSession();
  if (!session || !session.isAdmin) {
    return NextResponse.json(
      { error: 'Akses ditolak. Hanya administrator yang dapat mengunggah media.' },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folderRaw = formData.get('folder');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'File gambar tidak ditemukan.' },
        { status: 400 }
      );
    }

    const folder =
      typeof folderRaw === 'string' &&
      ALLOWED_FOLDERS.includes(folderRaw as MediaFolder)
        ? (folderRaw as MediaFolder)
        : null;

    if (!folder) {
      return NextResponse.json(
        { error: 'Folder tujuan upload tidak valid.' },
        { status: 400 }
      );
    }

    const result = await uploadDiaryImage(file, folder);
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      { publicUrl: result.publicUrl, path: result.path },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses unggahan gambar.' },
      { status: 500 }
    );
  }
}