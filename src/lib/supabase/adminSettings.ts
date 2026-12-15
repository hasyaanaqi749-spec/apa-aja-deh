import { requireAdminSession } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export interface AdminSiteSettingRecord {
  id: string;
  settingKey: string;
  valueEn: string;
  valueId: string;
  isPublic: boolean;
  updatedAt: string;
}

export async function getAdminSiteSettings(): Promise<{
  items: AdminSiteSettingRecord[];
  error: string | null;
}> {
  await requireAdminSession();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .order('setting_key', { ascending: true });

  if (error) {
    return { items: [], error: error.message };
  }

  const items: AdminSiteSettingRecord[] = (data ?? []).map((row) => ({
    id: row.id,
    settingKey: row.setting_key ?? '',
    valueEn: row.value_en ?? '',
    valueId: row.value_id ?? '',
    isPublic: Boolean(row.is_public),
    updatedAt: row.updated_at ?? '',
  }));

  return { items, error: null };
}