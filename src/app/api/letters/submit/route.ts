import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/public';

const VALID_TONES = new Set([
  'blush',
  'lavender',
  'baby-blue',
  'sage',
  'cream',
]);

// Fallback rate limit di memori jika RPC sementara gagal
const WINDOW_MS = 10 * 60 * 1000;
const COOLDOWN_MS = 30 * 1000;
const MAX_REQUESTS_PER_WINDOW = 3;
const memoryRateLimitStore = new Map<string, number[]>();

function getClientHash(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip')?.trim();
  const vercelForwarded = request.headers
    .get('x-vercel-forwarded-for')
    ?.split(',')[0]
    ?.trim();
  const forwarded = request.headers
    .get('x-forwarded-for')
    ?.split(',')[0]
    ?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();

  const rawIdentifier =
    cfIp || vercelForwarded || forwarded || realIp || 'local-visitor';
  const salt = process.env.RATE_LIMIT_SALT?.trim() || 'oniels-diary-guestbook';

  return createHash('sha256')
    .update(`${salt}:${rawIdentifier}`)
    .digest('hex');
}

function checkMemoryRateLimit(
  clientHash: string,
  now: number
): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  if (memoryRateLimitStore.size > 500) {
    for (const [key, timestamps] of memoryRateLimitStore.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < WINDOW_MS);
      if (fresh.length === 0) {
        memoryRateLimitStore.delete(key);
      } else {
        memoryRateLimitStore.set(key, fresh);
      }
    }
  }

  const recent = (memoryRateLimitStore.get(clientHash) ?? []).filter(
    (ts) => now - ts < WINDOW_MS
  );

  const lastSubmit = recent[recent.length - 1];
  if (lastSubmit && now - lastSubmit < COOLDOWN_MS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((COOLDOWN_MS - (now - lastSubmit)) / 1000),
    };
  }

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0];
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((WINDOW_MS - (now - oldest)) / 1000),
    };
  }

  recent.push(now);
  memoryRateLimitStore.set(clientHash, recent);
  return { allowed: true };
}

function countUrls(text: string): number {
  const matches = text.match(/https?:\/\/|www\./gi);
  return matches ? matches.length : 0;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      isAnonymous?: unknown;
      senderName?: unknown;
      senderRelation?: unknown;
      message?: unknown;
      isPrivate?: unknown;
      stickerTone?: unknown;
      website?: unknown; // honeypot
      elapsedMs?: unknown;
    };

    // 1. Perlindungan Bot (Honeypot & Pengisian Terlalu Cepat)
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json(
        { error: 'Permintaan tidak valid.' },
        { status: 400 }
      );
    }

    if (typeof body.elapsedMs === 'number' && body.elapsedMs < 1500) {
      return NextResponse.json(
        { error: 'Mohon luangkan sejenak untuk menulis surat sebelum mengirim.' },
        { status: 429 }
      );
    }

    // 2. Validasi isi pesan & identitas
    const isAnonymous = Boolean(body.isAnonymous);
    const isPrivate = Boolean(body.isPrivate);
    const senderName =
      typeof body.senderName === 'string' ? body.senderName.trim() : '';
    const senderRelation =
      typeof body.senderRelation === 'string' ? body.senderRelation.trim() : '';
    const message =
      typeof body.message === 'string' ? body.message.trim() : '';
    const stickerTone =
      typeof body.stickerTone === 'string' && VALID_TONES.has(body.stickerTone)
        ? body.stickerTone
        : 'blush';

    if (!isAnonymous) {
      if (senderName.length < 2 || senderName.length > 60) {
        return NextResponse.json(
          { error: 'Nama/nickname harus antara 2 hingga 60 karakter.' },
          { status: 400 }
        );
      }
    }

    if (senderRelation.length > 40) {
      return NextResponse.json(
        { error: 'Keterangan pengirim maksimal 40 karakter.' },
        { status: 400 }
      );
    }

    if (message.length < 5 || message.length > 1000) {
      return NextResponse.json(
        { error: 'Pesan harus berisi antara 5 hingga 1000 karakter.' },
        { status: 400 }
      );
    }

    if (countUrls(message) > 2) {
      return NextResponse.json(
        { error: 'Pesan terdeteksi mengandung terlalu banyak tautan.' },
        { status: 400 }
      );
    }

    // 3. Rate Limiting Persisten di Supabase (dengan fallback memori)
    const supabase = createPublicClient();
    const clientHash = getClientHash(request);

    const { data: rateData, error: rateError } = await supabase.rpc(
      'check_and_record_guestbook_rate_limit',
      { p_client_hash: clientHash }
    );

    if (!rateError && rateData && typeof rateData === 'object') {
      const result = rateData as {
        allowed?: boolean;
        retry_after_seconds?: number;
      };
      if (result.allowed === false) {
        const retrySeconds =
          typeof result.retry_after_seconds === 'number' &&
          result.retry_after_seconds > 0
            ? result.retry_after_seconds
            : 30;
        return NextResponse.json(
          {
            error: `Terlalu banyak pengiriman dalam waktu singkat. Coba lagi dalam ${retrySeconds} detik.`,
          },
          {
            status: 429,
            headers: { 'Retry-After': String(retrySeconds) },
          }
        );
      }
    } else {
      const fallbackRate = checkMemoryRateLimit(clientHash, Date.now());
      if (!fallbackRate.allowed) {
        const retrySeconds = fallbackRate.retryAfterSeconds ?? 30;
        return NextResponse.json(
          {
            error: `Terlalu banyak pengiriman dalam waktu singkat. Coba lagi dalam ${retrySeconds} detik.`,
          },
          {
            status: 429,
            headers: { 'Retry-After': String(retrySeconds) },
          }
        );
      }
    }

    // 4. Simpan ke Supabase dengan status WAJIB pending
    const { error: dbError } = await supabase.from('guestbook_letters').insert({
      is_anonymous: isAnonymous,
      sender_name: isAnonymous ? null : senderName,
      sender_relation: isAnonymous ? null : senderRelation || null,
      message,
      sticker_tone: stickerTone,
      is_private: isPrivate,
      is_approved: false,
      moderation_status: 'pending',
    });

    if (dbError) {
      return NextResponse.json(
        { error: 'Gagal mengirim surat ke database. Silakan coba lagi.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, isPrivate }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Format pengiriman surat tidak valid.' },
      { status: 400 }
    );
  }
}