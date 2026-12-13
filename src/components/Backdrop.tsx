/**
 * Latar bergerak di seluruh halaman (kecuali footer, yang memakai latar padat).
 * Hanya menganimasikan transform, tanpa blur, sehingga ringan di ponsel.
 */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="animate-drift-a absolute -top-40 left-[-12%] h-[32rem] w-[32rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--brand-bright) 20%, transparent), transparent 68%)',
        }}
      />
      <div
        className="animate-drift-b absolute top-1/3 right-[-14%] h-[28rem] w-[28rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--brand) 14%, transparent), transparent 66%)',
        }}
      />
      <div
        className="animate-drift-c absolute bottom-[-12rem] left-1/4 h-[26rem] w-[26rem] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--brand-bright) 12%, transparent), transparent 66%)',
        }}
      />
    </div>
  );
}
