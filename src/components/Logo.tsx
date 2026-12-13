interface LogoProps {
  className?: string;
}

/** Logo AskaraFakta dengan sumber WebP dan cadangan PNG. */
export function Logo({ className }: LogoProps) {
  return (
    <picture>
      <source type="image/webp" srcSet="/logo-mark.webp" />
      <img src="/logo-mark.png" alt="" width={256} height={195} decoding="async" className={className} />
    </picture>
  );
}
