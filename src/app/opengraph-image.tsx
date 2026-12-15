import { ImageResponse } from 'next/og';

export const alt = "Oniel's Diary — Ohyul Kwon Digital Scrapbook";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F8E8EE',
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #E9DDF5 0%, transparent 45%), radial-gradient(circle at 82% 80%, #DCEAF5 0%, transparent 45%)',
          padding: '48px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            backgroundColor: '#FFFCFA',
            border: '3px solid #EBDCE2',
            borderRadius: '34px',
            padding: '44px 54px',
            boxShadow: '0 20px 50px rgba(81, 69, 77, 0.14)',
          }}
        >
          {/* Top bar: Washi tape & chapter label */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#FFF2D9',
                border: '2px solid #EBDCE2',
                borderRadius: '14px',
                padding: '10px 20px',
                fontSize: '20px',
                fontWeight: 600,
                color: '#806B70',
              }}
            >
              Ohyul Kwon · Pastel Digital Scrapbook
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <div
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '999px',
                  backgroundColor: '#F8E8EE',
                  border: '2px solid #EBDCE2',
                }}
              />
              <div
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '999px',
                  backgroundColor: '#E9DDF5',
                  border: '2px solid #EBDCE2',
                }}
              />
              <div
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '999px',
                  backgroundColor: '#DCEAF5',
                  border: '2px solid #EBDCE2',
                }}
              />
              <div
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '999px',
                  backgroundColor: '#E3EEDC',
                  border: '2px solid #EBDCE2',
                }}
              />
            </div>
          </div>

          {/* Center hero content */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '44px',
            }}
          >
            {/* Mini Polaroid badge */}
            <div
              style={{
                width: '220px',
                height: '240px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FFFFFF',
                border: '3px solid #EBDCE2',
                borderRadius: '24px',
                padding: '18px',
                transform: 'rotate(-3deg)',
                boxShadow: '0 10px 25px rgba(81, 69, 77, 0.1)',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '152px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '14px',
                  backgroundColor: '#F8E8EE',
                  border: '2px solid #EBDCE2',
                  fontSize: '58px',
                  color: '#C98FA6',
                }}
              >
                ♥
              </div>
              <div
                style={{
                  marginTop: '14px',
                  fontSize: '20px',
                  fontWeight: 700,
                  color: '#51454D',
                  fontFamily: 'Georgia, serif',
                }}
              >
                Oniel ♥
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                gap: '14px',
              }}
            >
              <div
                style={{
                  fontSize: '68px',
                  fontWeight: 700,
                  color: '#51454D',
                  lineHeight: 1.05,
                  fontFamily: 'Georgia, serif',
                }}
              >
                Oniel&apos;s Diary
              </div>
              <div
                style={{
                  fontSize: '28px',
                  color: '#806B70',
                  lineHeight: 1.4,
                }}
              >
                “A little scrapbook of everything that makes me, me.”
              </div>
            </div>
          </div>

          {/* Bottom strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '2px dashed #EBDCE2',
              paddingTop: '20px',
              fontSize: '20px',
              fontWeight: 600,
              color: '#806B70',
            }}
          >
            <div style={{ display: 'flex', gap: '16px' }}>
              <span>Memories</span>
              <span>·</span>
              <span>Music</span>
              <span>·</span>
              <span>Moodboard</span>
              <span>·</span>
              <span>Quiz</span>
              <span>·</span>
              <span>Letters</span>
            </div>
            <div style={{ color: '#C98FA6' }}>EN / ID Bilingual</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}