import InfiniteCanvas from "@/components/canvas/InfiniteCanvas";

export default function Home() {
  return (
    <main className="w-full h-full relative">
      <InfiniteCanvas />

      {/* Overlay UI (Placeholder for Toolbar) */}
      <div className="absolute top-4 left-4 z-50 pointer-events-none">
        <h1 className="text-xl font-bold bg-white/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/40 shadow-sm text-stone-800 pointer-events-auto">
          Sophia_
        </h1>
      </div>
    </main>
  );
}
