export function LogoMark({ size = 50 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size * (72 / 56)} height={size} viewBox="0 0 72 56" aria-hidden="true">
      <path d="M3 45 C 19 31, 43 15, 63 9 C 45 19, 25 33, 11 49 Z" fill="#0c6e74" />
      <path d="M6 12 H34 V19 H24 V46 H16 V19 H6 Z" fill="#ffffff" />
      <path d="M52 22 A14 14 0 1 0 52 42" fill="none" stroke="#1aa7a8" strokeWidth="7" strokeLinecap="round" />
      <path d="M44 30 C 48 24, 51 20, 54 17" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="56" cy="13" r="3.4" fill="#ffffff" />
      <path d="M65 1.5 l1.6 3.3 3.6 .5 -2.6 2.5 .6 3.6 -3.2 -1.7 -3.2 1.7 .6 -3.6 -2.6 -2.5 3.6 -.5 z" fill="#5ee0d8" />
    </svg>
  );
}

export function Logo({ tagline = true }: { tagline?: boolean }) {
  return (
    <>
      <LogoMark />
      <span className="logo-divider" aria-hidden="true" />
      <span className="logo-words">
        <strong>Talent</strong>
        <em>Crafters</em>
        {tagline ? <small>Connecting Potential with Opportunity.</small> : null}
      </span>
    </>
  );
}
