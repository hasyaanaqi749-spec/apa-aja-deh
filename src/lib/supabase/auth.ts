import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export interface AdminSessionResult {
  userId: string;
  email: string;
  isAdmin: boolean;
}

/**
 * Memeriksa sesi login di server menggunakan supabase.auth.getUser()
 * lalu memverifikasi hak akses administrator melalui fungsi RPC public.is_admin().
 */
export async function getAdminSession(): Promise<{
  session: AdminSessionResult | null;
  error: string | null;
}> {
  // Beritahu Next.js 16 (cacheComponents) agar pengecekan sesi hanya berjalan saat request
  await connection();

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { session: null, error: null };
    }

    const { data: isAdminData, error: adminError } = await supabase.rpc('is_admin');

    if (adminError) {
      return {
        session: null,
        error: 'Gagal memverifikasi hak akses administrator.',
      };
    }

    return {
      session: {
        userId: user.id,
        email: user.email ?? '',
        isAdmin: Boolean(isAdminData),
      },
      error: null,
    };
  } catch {
    return {
      session: null,
      error: 'Terjadi kesalahan saat memeriksa sesi administrator.',
    };
  }
}

/**
 * Wajib dipakai oleh halaman dan operasi server admin.
 * Jika belum login atau bukan admin, otomatis redirect ke /admin/login.
 */
export async function requireAdminSession(): Promise<AdminSessionResult> {
  const { session } = await getAdminSession();

  if (!session) {
    redirect('/admin/login?reason=unauthorized');
  }

  if (!session.isAdmin) {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect('/admin/login?reason=unauthorized');
  }

  return session;
}