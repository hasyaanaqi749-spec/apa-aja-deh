export function PaperclipAccent({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 56"
      fill="none"
      className={`pointer-events-none h-9 w-6 text-warm-brown/75 ${className}`}
    >
      <path
        d="M12 18v22a8 8 0 0 0 16 0V14a6 6 0 0 0-12 0v23a3.5 3.5 0 0 0 7 0V19"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StitchDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-3 py-2 ${className}`}
    >
      <span className="h-px flex-1 border-t-2 border-dashed border-line-soft" />
      <span className="inline-flex items-center gap-1.5 rounded-full border border-line-soft bg-soft-white px-2.5 py-0.5 text-[11px] font-medium text-dusty-rose">
        ✦ ✿ ✦
      </span>
      <span className="h-px flex-1 border-t-2 border-dashed border-line-soft" />
    </div>
  );
}

export function DiaryCoverDoodle({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 260 170"
      fill="none"
      className={`w-full max-w-57.5  ${className}`}
    >
      {/* Alas meja lembut */}
      <ellipse cx="130" cy="148" rx="92" ry="12" fill="#E9DDF5" fillOpacity="0.65" />

      {/* Buku harian terbuka */}
      <rect
        x="42"
        y="34"
        width="132"
        height="100"
        rx="12"
        fill="#FFFCFA"
        stroke="#C98FA6"
        strokeWidth="2.5"
      />
      <line x1="108" y1="36" x2="108" y2="132" stroke="#EBDCE2" strokeWidth="2.5" />
      {/* Garis tulisan kiri */}
      <line x1="56" y1="56" x2="94" y2="56" stroke="#EBDCE2" strokeWidth="3" strokeLinecap="round" />
      <line x1="56" y1="68" x2="88" y2="68" stroke="#EBDCE2" strokeWidth="3" strokeLinecap="round" />
      <line x1="56" y1="80" x2="92" y2="80" stroke="#EBDCE2" strokeWidth="3" strokeLinecap="round" />
      {/* Foto mini & hati kanan */}
      <rect
        x="120"
        y="50"
        width="40"
        height="34"
        rx="5"
        fill="#F8E8EE"
        stroke="#EBDCE2"
        strokeWidth="2"
      />
      <path
        d="M140 62c-1.5-2-4.4-1.7-5.6.4-1.2-2.1-4.1-2.4-5.6-.4-1.8 2.2-1.1 5.3 1.3 7.3l4.3 3.7 4.3-3.7c2.4-2 3.1-5.1 1.3-7.3z"
        transform="translate(5.5 1)"
        fill="#C98FA6"
      />
      <line x1="120" y1="96" x2="158" y2="96" stroke="#EBDCE2" strokeWidth="3" strokeLinecap="round" />
      <line x1="120" y1="108" x2="148" y2="108" stroke="#EBDCE2" strokeWidth="3" strokeLinecap="round" />

      {/* Pembatas pita */}
      <path d="M132 134v18l6-5 6 5v-18" fill="#DCEAF5" stroke="#806B70" strokeWidth="1.8" strokeLinejoin="round" />

      {/* Cangkir teh pastel */}
      <path
        d="M188 94h34v19a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14V94z"
        fill="#FFF2D9"
        stroke="#806B70"
        strokeWidth="2.2"
      />
      <path
        d="M222 99h5.5a5.5 5.5 0 0 1 0 11H222"
        stroke="#806B70"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M198 84c0-4 4-5 4-9" stroke="#C98FA6" strokeWidth="2" strokeLinecap="round" />
      <path d="M210 84c0-4 4-5 4-9" stroke="#C98FA6" strokeWidth="2" strokeLinecap="round" />

      {/* Bintang kecil */}
      <path
        d="M28 52l2.5 5.5 5.5 2.5-5.5 2.5L28 68l-2.5-5.5L20 60l5.5-2.5L28 52z"
        fill="#FFF2D9"
        stroke="#C98FA6"
        strokeWidth="1.5"
      />
      <path
        d="M220 42l2 4.5 4.5 2-4.5 2L220 55l-2-4.5-4.5-2 4.5-2L220 42z"
        fill="#E3EEDC"
        stroke="#806B70"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function TeaCupDoodle({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 72"
      fill="none"
      className={`h-14 w-16 ${className}`}
    >
      <ellipse cx="38" cy="58" rx="24" ry="5" fill="#EBDCE2" />
      <path
        d="M20 30h34v15a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14V30z"
        fill="#FFF2D9"
        stroke="#806B70"
        strokeWidth="2.2"
      />
      <path
        d="M54 34h6a5.5 5.5 0 0 1 0 11h-6"
        stroke="#806B70"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M31 20c0-4 4-5 4-9" stroke="#C98FA6" strokeWidth="2" strokeLinecap="round" />
      <path d="M43 20c0-4 4-5 4-9" stroke="#C98FA6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EnvelopeDoodle({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 72"
      fill="none"
      className={`h-16 w-20 ${className}`}
    >
      <rect
        x="10"
        y="16"
        width="76"
        height="46"
        rx="10"
        fill="#FFFCFA"
        stroke="#C98FA6"
        strokeWidth="2.2"
      />
      <path
        d="M12 20l36 24 36-24"
        stroke="#C98FA6"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="48" cy="41" r="7.5" fill="#F8E8EE" stroke="#C98FA6" strokeWidth="1.8" />
      <path
        d="M51 39.2c-1-1.2-2.8-1-3.5.3-.7-1.3-2.5-1.5-3.5-.3-1.1 1.3-.7 3.2.8 4.4l2.7 2.2 2.7-2.2c1.5-1.2 1.9-3.1.8-4.4z"
        fill="#C98FA6"
      />
    </svg>
  );
}

export function CassetteDoodle({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 72"
      fill="none"
      className={`h-14 w-20 ${className}`}
    >
      <rect
        x="10"
        y="14"
        width="76"
        height="44"
        rx="9"
        fill="#E9DDF5"
        stroke="#806B70"
        strokeWidth="2.2"
      />
      <rect
        x="19"
        y="22"
        width="58"
        height="21"
        rx="4"
        fill="#FFFCFA"
        stroke="#EBDCE2"
        strokeWidth="1.6"
      />
      <circle cx="34" cy="32.5" r="5" fill="#F8E8EE" stroke="#806B70" strokeWidth="1.8" />
      <circle cx="62" cy="32.5" r="5" fill="#F8E8EE" stroke="#806B70" strokeWidth="1.8" />
      <line x1="39" y1="32.5" x2="57" y2="32.5" stroke="#C98FA6" strokeWidth="2" />
      <path d="M24 58l4-8h40l4 8" fill="#FFF2D9" stroke="#806B70" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}