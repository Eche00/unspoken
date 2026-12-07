type LoaderProps = {
  /** Cover the whole screen on top of everything (for overlays) */
  fixed?: boolean;
  label?: string;
};

export default function Loader({ fixed = false, label = "Loading" }: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`${fixed ? "fixed inset-0 z-50" : "min-h-screen"} flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#130F25] via-[#1D1738] to-[#633DDE] font-[Inter,sans-serif] antialiased`}>
      {/* ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7957F5]/25 blur-3xl motion-safe:animate-pulse" />

      <div className="relative flex h-32 w-32 items-center justify-center">
        {/* soft expanding ring */}
        <span className="absolute inset-0 rounded-full border border-[#A995FF]/30 motion-safe:animate-ping" style={{ animationDuration: "2.4s" }} />

        {/* static track */}
        <span className="absolute inset-0 rounded-full border-2 border-white/10" />

        {/* spinning arc */}
        <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#C7B7FF] border-r-[#A995FF]/60 motion-safe:animate-spin" style={{ animationDuration: "1.2s" }} />

        {/* logo */}
        <img src="/logolight.png" alt="Unspkn" width={64} height={64} className="relative h-12 w-auto object-contain motion-safe:animate-pulse" style={{ animationDuration: "2s" }} />
      </div>

      {/* bouncing dots */}
      <div className="mt-8 flex items-center gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 rounded-full bg-[#C7B7FF] motion-safe:animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>

      <span className="sr-only">{label}</span>
    </div>
  );
}
