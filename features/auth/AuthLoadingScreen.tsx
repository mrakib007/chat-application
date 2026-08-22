export default function AuthLoadingScreen() {
  return (
    <main
      aria-label="Loading Relay"
      className="grid h-[100dvh] min-h-[100dvh] w-full overflow-hidden place-items-center bg-[#07111f] text-slate-100"
    >
      <div
        role="status"
        aria-label="Loading"
        className="h-9 w-9 animate-spin rounded-full border-2 border-cyan-300/30 border-t-cyan-300"
      />
    </main>
  );
}
