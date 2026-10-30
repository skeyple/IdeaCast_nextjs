// Знак IC: только буквы, без подложки; на светлом фоне тёмный, на тёмном белый
export default function LogoMark({ light = false }: { light?: boolean }) {
  const ink = light ? "#ffffff" : "#210e0e";
  const echo = light ? "#f2a58b" : "#e22a0a";

  return (
    <svg viewBox="12 30 62 40" fill="none" aria-hidden="true">
      <path d="M70 34H42V66H70" stroke={echo} strokeWidth="8" />
      <path d="M62 34H34V66H62" stroke={ink} strokeWidth="8" />
      <path d="M16 30V70" stroke={ink} strokeWidth="8" />
    </svg>
  );
}
