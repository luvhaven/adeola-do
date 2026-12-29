/** A Lagos danfo in profile, driving right. Wheels turn through the --roll custom property. */
export default function Danfo() {
  const heads = [96, 142, 212, 262, 330, 378];
  return (
    <svg className="danfo" viewBox="0 0 700 330" aria-hidden="true">
      <defs>
        <clipPath id="danfo-body"><path d="M34 262V92q0-34 34-36l400-4q26 0 42 20l62 78 46 12q26 8 28 34l4 66z" /></clipPath>
        <linearGradient id="danfo-beam" x1="0" x2="1"><stop offset="0" stopColor="#FFE7A8" stopOpacity=".75" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></linearGradient>
      </defs>

      <g className="danfo-sway">
        {/* roof rack and luggage */}
        <g fill="#0B2B27">
          <rect x="84" y="40" width="336" height="6" rx="3" />
          {[96, 172, 248, 324, 400].map((x) => <rect key={x} x={x} y="42" width="6" height="16" />)}
        </g>
        <rect x="112" y="8" width="92" height="33" rx="5" fill="#F2431B" />
        <rect x="150" y="2" width="16" height="8" rx="3" fill="#0B2B27" />
        <rect x="212" y="16" width="70" height="25" rx="4" fill="#BFE4DA" />
        <path d="M296 41q-6-30 24-31 34-1 30 31z" fill="#FFF1D0" />
        <path d="M312 11q10-9 20 0" fill="none" stroke="#0B2B27" strokeWidth="4" />

        {/* shell */}
        <g clipPath="url(#danfo-body)">
          <rect width="700" height="330" fill="#FFB41F" />
          <rect y="215" width="700" height="11" fill="#0B2B27" />
          <rect y="233" width="700" height="11" fill="#0B2B27" />
          <rect y="52" width="700" height="10" fill="#FFD36B" />
        </g>

        {/* windows, lit from inside */}
        <g>
          <g fill="#FFE9B0">
            <rect x="60" y="84" width="106" height="66" rx="9" />
            <rect x="178" y="84" width="112" height="66" rx="9" />
            <rect x="302" y="84" width="112" height="66" rx="9" />
            <path d="M430 84h52q9 0 14 7l44 59h-110z" />
          </g>
          <g fill="#0B2B27">
            {heads.map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={116 + (i % 3) * 3} r={12 - (i % 2)} />
                <path d={`M${x - 21} 150q3-20 21-20t21 20z`} />
              </g>
            ))}
            <circle cx="462" cy="112" r="12" />
            <path d="M440 150q2-22 22-22 14 0 19 12l16 4v6z" />
            <path d="M505 128l-10 22" stroke="#0B2B27" strokeWidth="5" strokeLinecap="round" />
          </g>
          <g fill="none" stroke="#0B2B27" strokeWidth="4">
            <path d="M296 70v84M422 70v84M296 214v46M422 214v46" opacity=".5" />
          </g>
        </g>
        <text x="48" y="203" className="danfo-slogan" textLength="548" lengthAdjust="spacingAndGlyphs">No condition is permanent</text>

        {/* lights and bumpers */}
        <rect x="30" y="172" width="10" height="34" rx="3" fill="#F2431B" />
        <circle cx="634" cy="204" r="13" fill="#FFF1D0" stroke="#0B2B27" strokeWidth="5" />
        <rect x="20" y="252" width="44" height="12" rx="5" fill="#0B2B27" />
        <rect x="610" y="252" width="50" height="12" rx="5" fill="#0B2B27" />
        <path d="M644 192L700 172V262L644 210Z" fill="url(#danfo-beam)" />
      </g>

      {[158, 536].map((x) => (
        <g key={x}>
          <circle cx={x} cy="264" r="50" fill="#0B2B27" />
          <g className="danfo-wheel" style={{ transformOrigin: `${x}px 268px` }}>
            <circle cx={x} cy="268" r="44" fill="#04110F" />
            <circle cx={x} cy="268" r="23" fill="#D9CDAF" />
            {[0, 60, 120].map((a) => <rect key={a} x={x - 3} y="247" width="6" height="42" fill="#04110F" transform={`rotate(${a} ${x} 268)`} />)}
            <circle cx={x} cy="268" r="7" fill="#F2431B" />
          </g>
        </g>
      ))}
    </svg>
  );
}
