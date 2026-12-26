import type { CSSProperties } from 'react';

export function FloatingProps() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
    >
      {/* Top-left: Crimson wax seal charm */}
      <div
        className="anim-prop-pop prop-shadow absolute left-[12%] top-[19%] hidden w-[calc(92*var(--u))] md:block"
        style={
          {
            '--prop-rot': '-14deg',
            '--prop-delay': '0.55s',
          } as CSSProperties
        }
      >
        <svg viewBox="0 0 120 120" className="h-auto w-full">
          <path
            d="M60 8 C74 4, 84 14, 96 20 C108 26, 114 40, 112 56 C110 72, 116 86, 102 98 C88 110, 74 108, 58 112 C42 116, 26 108, 16 94 C6 80, 10 64, 10 48 C10 32, 22 18, 36 14 C46 11, 52 10, 60 8 Z"
            fill="#A62044"
          />
          <circle cx="60" cy="60" r="37" fill="#C22F57" stroke="#851736" strokeWidth="4" />
          <path
            d="M60 77 C43 63, 39 46, 51 40 C56 37, 60 42, 60 46 C60 42, 64 37, 69 40 C81 46, 77 63, 60 77 Z"
            fill="#F4C77B"
          />
          <ellipse cx="42" cy="36" rx="10" ry="5" transform="rotate(-32 42 36)" fill="rgba(255,255,255,0.28)" />
        </svg>
      </div>

      {/* Bottom-left: Vintage airmail postage stamp */}
      <div
        className="anim-prop-pop prop-shadow absolute bottom-[22%] left-[19%] hidden w-[calc(94*var(--u))] md:block"
        style={
          {
            '--prop-rot': '-11deg',
            '--prop-delay': '0.68s',
          } as CSSProperties
        }
      >
        <svg viewBox="0 0 110 130" className="h-auto w-full">
          <rect
            x="6"
            y="6"
            width="98"
            height="118"
            rx="4"
            fill="#FFF9F5"
            stroke="#FFF9F5"
            strokeWidth="6"
            strokeDasharray="6 7"
          />
          <rect x="14" y="14" width="82" height="102" fill="#F8DCE4" />
          <rect x="19" y="19" width="72" height="92" fill="none" stroke="#C9476E" strokeWidth="2.5" />
          <path
            d="M55 72 C36 58, 34 39, 46 34 C51 32, 55 37, 55 41 C55 37, 59 32, 64 34 C76 39, 74 58, 55 72 Z"
            fill="#C9476E"
          />
          <text x="55" y="92" textAnchor="middle" fill="#4A1B2C" fontSize="11" fontWeight="700" fontFamily="DM Sans, sans-serif">
            12:00 AM
          </text>
          <text x="55" y="104" textAnchor="middle" fill="#9A2E52" fontSize="8" fontWeight="700" fontFamily="DM Sans, sans-serif">
            YEAR ONE
          </text>
        </svg>
      </div>

      {/* Top-right: Cherry blossom / rose sprig */}
      <div
        className="anim-prop-pop prop-shadow absolute right-[25%] top-[15%] hidden w-[calc(98*var(--u))] md:block"
        style={
          {
            '--prop-rot': '16deg',
            '--prop-delay': '0.62s',
          } as CSSProperties
        }
      >
        <svg viewBox="0 0 120 120" className="h-auto w-full">
          <path d="M18 104 Q52 72 94 26" stroke="#6E3B42" strokeWidth="5" strokeLinecap="round" fill="none" />
          <ellipse cx="42" cy="80" rx="14" ry="7" transform="rotate(-35 42 80)" fill="#5E8C6A" />
          <ellipse cx="72" cy="48" rx="12" ry="6" transform="rotate(28 72 48)" fill="#6FA17C" />
          {/* Blossom */}
          <g transform="translate(80, 38)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-14"
                rx="9"
                ry="13"
                transform={`rotate(${deg})`}
                fill="#FFE4EC"
                stroke="#E58AA4"
                strokeWidth="1.2"
              />
            ))}
            <circle cx="0" cy="0" r="6" fill="#E8B872" />
          </g>
          {/* Second smaller bud */}
          <g transform="translate(52, 64) scale(0.72)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-14"
                rx="9"
                ry="13"
                transform={`rotate(${deg})`}
                fill="#FFF1F5"
                stroke="#DF7E9B"
                strokeWidth="1.2"
              />
            ))}
            <circle cx="0" cy="0" r="6" fill="#E8B872" />
          </g>
        </svg>
      </div>

      {/* Bottom-right: Folded paper heart */}
      <div
        className="anim-prop-pop prop-shadow absolute bottom-[24%] right-[16%] hidden w-[calc(88*var(--u))] md:block"
        style={
          {
            '--prop-rot': '12deg',
            '--prop-delay': '0.78s',
          } as CSSProperties
        }
      >
        <svg viewBox="0 0 110 104" className="h-auto w-full">
          <path
            d="M55 96 L12 52 C2 38, 6 16, 24 12 C37 9, 49 18, 55 29 C61 18, 73 9, 86 12 C104 16, 108 38, 98 52 Z"
            fill="#FFF7F2"
            stroke="#C9476E"
            strokeWidth="3"
          />
          <path d="M55 29 L55 96" stroke="#F0CCD6" strokeWidth="2.5" />
          <path d="M55 29 L98 52 L55 96 Z" fill="#FBE6EC" opacity="0.7" />
          <path d="M12 52 L55 29 L36 68 Z" fill="#FFFFFF" opacity="0.55" />
        </svg>
      </div>
    </div>
  );
}
