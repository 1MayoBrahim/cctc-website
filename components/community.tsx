/** A decorative print in the three brand colours. */
export function Community() {
  return (
    <svg aria-hidden="true" viewBox="0 0 480 520" className="mx-auto w-full max-w-[30rem]">
      <defs>
        <clipPath id="arch">
          <path d="M0 520V240a240 240 0 0 1 480 0v280Z" />
        </clipPath>
        <pattern id="weave" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 16 16 0 32 16 16 32Z" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="m10 16 6-6 6 6-6 6Z" fill="currentColor" />
        </pattern>
      </defs>
      <g clipPath="url(#arch)">
        <rect width="480" height="520" className="fill-paper-200" />
        <circle cx="240" cy="196" r="154" className="fill-saffron-500" />
        <path d="M0 250Q100 160 260 270T480 165V520H0Z" className="fill-ember-600" />
        <path d="M0 190Q170 378 320 273T480 228V520H0Z" className="fill-ink-700" />
        <circle cx="240" cy="190" r="58" className="fill-ink-950" />
        <path d="M125 520V375a115 115 0 0 1 230 0v145" className="fill-paper-50" />
        <circle cx="90" cy="274" r="46" className="fill-paper-50" />
        <circle cx="390" cy="274" r="46" className="fill-saffron-500" />
        <path d="M-28 520V333Q190 305 270 520" className="fill-ember-600" />
        <path d="M508 520V333Q290 305 210 520" className="fill-saffron-500" />
        <path d="M0 386Q125 378 192 520H0Z" fill="url(#weave)" className="text-paper-50" />
        <path d="M480 386Q355 378 288 520H480Z" fill="url(#weave)" className="text-ink-950" />
      </g>
    </svg>
  );
}
