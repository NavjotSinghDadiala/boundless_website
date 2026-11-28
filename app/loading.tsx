export default function Loading() {
  return (
    <div
      role="progressbar"
      aria-label="Loading route"
      className="fixed top-0 left-0 right-0 z-[99999] h-[3px] pointer-events-none overflow-hidden bg-[#3B001B]/10"
    >
      <div
        className="h-full w-2/3 rounded-r-full bg-gradient-to-r from-[#3B001B] via-[#8B1E3F] to-[#FFE878] animate-pulse"
        style={{
          boxShadow: "0 0 8px rgba(59, 0, 27, 0.35)",
        }}
      />
    </div>
  );
}
