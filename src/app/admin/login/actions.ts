'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export interface AdminLoginActionState {
  status: 'idle' | 'error';
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function loginAdminAction(
  _prevState: AdminLoginActionState,
  formData: FormData
): Promise<AdminLoginActionState> {
  const rawEmail = formData.get('email');
  const rawPassword = formData.get('password');

  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  const password = typeof rawPassword === 'string' ? rawPassword : '';

  // 1. Validasi input di server
  if (!email || !EMAIL_REGEX.test(email)) {
    return {
      status: 'error',
      message: 'Masukkan alamat email administrator yang valid.',
    };
  }

  if (!password || password.length < 6) {
    return {
      status: 'error',
      message: 'Password wajib diisi (minimal 6 karakter).',
    };
  }

  const supabase = await createClient();

  // 2. Autentikasi via Supabase Auth
  const { data: signInData, error: signInError } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (signInError || !signInData.user) {
    return {
      status: 'error',
      message: 'Email atau password tidak sesuai.',
    };
  }

  // 3. Pastikan user benar-benar ada di daftar admin_users
  const { data: isAdminData, error: adminCheckError } =
    await supabase.rpc('is_admin');

  if (adminCheckError || !isAdminData) {
    await supabase.auth.signOut();
    return {
      status: 'error',
      message: 'Akun ini tidak memiliki akses administrator.',
    };
  }

  // 4. Login sukses -> arahkan ke halaman admin
  redirect('/admin');
}

export async function logoutAdminAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/admin/login?reason=logged-out');
}