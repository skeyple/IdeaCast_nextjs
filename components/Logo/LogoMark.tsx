// Знак: красный кружок с «звуковой волной», средний столбик — лампочка-идея (жёлтая искра)
export default function LogoMark({ size = 36, stroke = "#231a14" }: { size?: number; stroke?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="18.5" fill="#ff5a36" stroke={stroke} strokeWidth="2.5" />
      <g stroke="#fff4e3" strokeWidth="3.4" strokeLinecap="round">
        <path d="M11.5 17v6" />
        <path d="M16 13.5v13" />
        <path d="M24 15.5v9" />
        <path d="M28.5 18v4" />
      </g>
      <circle cx="20" cy="20" r="3" fill="#ffc83d" stroke={stroke} strokeWidth="1.8" />
    </svg>
  );
}
