const BLUE = "#1a6fbf";
const DEEP = "#155a9c";
const NAVY = "#0f4478";
const SKY = "#5b9ad6";
const PALE = "#dbe9f6";
const LINEN = "#f5f0e8";
const RED = "#d91a2a";
const SKIN = "#e3b08a";

function Building({
  x,
  width,
  height,
  color,
  windows,
  columns,
}: {
  x: number;
  width: number;
  height: number;
  color: string;
  windows: string;
  columns: number;
}) {
  const top = 340 - height;
  const rows = Math.floor((height - 24) / 26);
  const gap = (width - columns * 9) / (columns + 1);
  return (
    <>
      <rect x={x} y={top} width={width} height={height} fill={color} />
      {Array.from({ length: rows * columns }, (_, index) => (
        <rect
          key={index}
          x={x + gap + (index % columns) * (9 + gap)}
          y={top + 16 + Math.floor(index / columns) * 26}
          width="9"
          height="13"
          fill={windows}
        />
      ))}
    </>
  );
}

/** Ilustrasi datar HR (profil pelamar, kalender, kantor); alasnya menempel ke tepi bawah panel biru. */
export function HrIllustration({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 560 340"
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
    >
      <path d="M0 340c70-46 168-62 292-62h268v62z" fill={DEEP} />
      <path
        d="M70 326h34M150 312h22M196 328h40"
        stroke={SKY}
        strokeWidth="3"
        strokeLinecap="round"
      />

      <circle cx="372" cy="128" r="74" fill={RED} />
      <path
        d="M452 58a13 13 0 0 1 3-26 20 20 0 0 1 37-5 16 16 0 0 1 24 12 10 10 0 0 1-2 19z"
        fill={SKY}
      />
      <path
        d="M34 118a10 10 0 0 1 2-20 15 15 0 0 1 28-4 12 12 0 0 1 18 9 8 8 0 0 1-1 15z"
        fill={SKY}
      />

      <Building x={418} width={48} height={112} color={LINEN} windows={SKY} columns={2} />
      <Building x={466} width={46} height={164} color={RED} windows="#ffffff" columns={2} />
      <Building x={512} width={48} height={214} color="#ffffff" windows={SKY} columns={2} />

      {/* Profil pelamar */}
      <rect x="226" y="60" width="164" height="238" rx="18" fill={NAVY} />
      <rect x="234" y="68" width="148" height="222" rx="12" fill="#ffffff" />
      <path d="M234 80a12 12 0 0 1 12-12h124a12 12 0 0 1 12 12v78H234z" fill={PALE} />
      <clipPath id="hr-portrait">
        <circle cx="308" cy="116" r="35" />
      </clipPath>
      <g clipPath="url(#hr-portrait)">
        <rect x="273" y="81" width="70" height="70" fill={SKY} />
        <path d="M278 156c0-21 13-31 30-31s30 10 30 31z" fill="#ffffff" />
        <path d="M301 118h14v12a7 7 0 0 1-14 0z" fill="#cf9871" />
        <circle cx="308" cy="110" r="14" fill={SKIN} />
        <path d="M293 106c-1-12 5-17 15-17s16 5 15 17z" fill={NAVY} />
      </g>
      <rect x="268" y="172" width="80" height="10" rx="5" fill={NAVY} />
      <rect x="282" y="190" width="52" height="7" rx="3.5" fill={SKY} />
      <rect x="250" y="212" width="116" height="7" rx="3.5" fill={PALE} />
      <rect x="250" y="226" width="84" height="7" rx="3.5" fill={PALE} />
      <rect x="250" y="246" width="116" height="28" rx="9" fill={RED} />
      <path
        d="m299 260 6 6 12-12"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Obrolan wawancara */}
      <path
        d="M112 62h84a13 13 0 0 1 13 13v28a13 13 0 0 1-13 13h-10l-18 17v-17h-56a13 13 0 0 1-13-13V75a13 13 0 0 1 13-13z"
        fill="#ffffff"
      />
      <circle cx="134" cy="89" r="5.5" fill={SKY} />
      <circle cx="154" cy="89" r="5.5" fill={SKY} />
      <circle cx="174" cy="89" r="5.5" fill={SKY} />

      {/* Kalender */}
      <rect x="104" y="184" width="104" height="108" rx="14" fill={LINEN} />
      <path d="M104 198a14 14 0 0 1 14-14h76a14 14 0 0 1 14 14v14H104z" fill={RED} />
      <path d="M130 177v14M182 177v14" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />
      {Array.from({ length: 12 }, (_, index) => (
        <rect
          key={index}
          x={116 + (index % 4) * 21}
          y={223 + Math.floor(index / 4) * 21}
          width="15"
          height="15"
          rx="4"
          fill={index === 6 ? BLUE : PALE}
        />
      ))}

      <path d="M66 300c-15-19-12-42 0-58 12 16 15 39 0 58zM84 304c-9-12-7-28 2-38 8 12 8 27-2 38z" fill={NAVY} />
      <path d="M402 300c-12-16-9-35 0-48 10 14 12 32 0 48z" fill={NAVY} />
    </svg>
  );
}
