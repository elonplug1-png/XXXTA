const LOGO_URL = "/image0.png";

export function LogoMark({ size = 36, className = "" }) {
  return (
    <img
      src={LOGO_URL}
      alt="XXXTA"
      width={size}
      height={size}
      className={`rounded-xl object-cover ${className}`}
      data-testid="logo-mark"
    />
  );
}

export function Wordmark({ className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`} data-testid="wordmark">
      <LogoMark size={36} />
      <span className="font-serif-x text-2xl tracking-[0.28em] font-semibold">XXXTA</span>
    </div>
  );
}
