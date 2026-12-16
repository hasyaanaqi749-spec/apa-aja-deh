'use client';

import Link from 'next/link';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#FAF5F7] px-4 py-10 text-[#51454D] antialiased">
        <div className="w-full max-w-md rounded-3xl border border-[#EBDCE2] bg-[#FFFCFA] p-8 text-center shadow-sm">
          <p className="inline-block rounded-xl bg-[#F8E8EE] px-3 py-1 text-xs font-semibold text-[#806B70]">
            Oniel&apos;s Diary
          </p>
          <h1 className="mt-4 font-serif text-2xl font-bold text-[#51454D]">
            Something went gently wrong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#806B70]">
            Maaf, terjadi gangguan sementara saat membuka halaman ini. Coba muat
            ulang atau kembali ke halaman utama.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="min-h-11 cursor-pointer rounded-2xl bg-[#C98FA6] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B87D95]"
            >
              Muat Ulang
            </button>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-[#E9DDF5] bg-white px-5 py-2 text-sm font-semibold text-[#51454D] transition-colors hover:bg-[#FFF2D9]/60"
            >
              Ke Beranda
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}