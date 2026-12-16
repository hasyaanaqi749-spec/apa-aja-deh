import { ImageResponse } from 'next/og';

export function renderPwaIcon(size: number, maskable = false) {
  const outerPadding = maskable ? Math.round(size * 0.16) : Math.round(size * 0.1);
  const cardRadius = Math.round(size * 0.2);
  const borderWidth = Math.max(2, Math.round(size * 0.02));
  const heartSize = Math.round(size * (maskable ? 0.3 : 0.36));
  const titleSize = Math.round(size * (maskable ? 0.12 : 0.14));

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: outerPadding,
          background:
            'linear-gradient(135deg, #F8E8EE 0%, #E9DDF5 55%, #DCEAF5 100%)',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: cardRadius,
            backgroundColor: '#FFFCFA',
            border: `${borderWidth}px solid #EBDCE2`,
            boxShadow: '0 8px 24px rgba(81, 69, 77, 0.12)',
          }}
        >
          <svg
            width={heartSize}
            height={heartSize}
            viewBox="0 0 24 24"
            fill="#C98FA6"
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <div
            style={{
              marginTop: Math.round(size * 0.03),
              fontSize: titleSize,
              fontWeight: 700,
              color: '#51454D',
              letterSpacing: '-0.02em',
              display: 'flex',
            }}
          >
            Oniel
          </div>
        </div>
      </div>
    ),
    {
      width: size,
      height: size,
    }
  );
}