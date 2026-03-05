import { useState, useEffect } from "react";
import { Shield, ChevronRight, Loader2, Hexagon } from "lucide-react";

export default function EntryPortal({ onEnter, loading }) {
  const [bootPhase, setBootPhase] = useState(0);
  const [showEnter, setShowEnter] = useState(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => setBootPhase(1), 300),
      setTimeout(() => setBootPhase(2), 800),
      setTimeout(() => setBootPhase(3), 1400),
      setTimeout(() => setShowEnter(true), 2000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div
      data-testid="entry-portal"
      className="h-screen w-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: "#02040a" }}
    >
      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,243,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,243,255,0.3) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Vignette */}
      <div className="absolute inset-0 vignette pointer-events-none" />

      {/* Scanlines */}
      <div className="absolute inset-0 scanlines pointer-events-none" />

      {/* Central hexagon glow */}
      <div className="relative mb-12">
        <div className="relative">
          <Hexagon
            className="w-28 h-28 text-cyan-glow animate-float"
            strokeWidth={0.8}
            style={{
              filter: "drop-shadow(0 0 30px rgba(0,243,255,0.4))",
            }}
          />
          <Shield
            className="absolute inset-0 m-auto w-12 h-12 text-cyan-glow/80"
            strokeWidth={1.5}
          />
        </div>
      </div>

      {/* Title */}
      <div
        className={`transition-all duration-700 ${bootPhase >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
      >
        <h1
          className="font-display text-5xl md:text-6xl tracking-[0.3em] text-cyan-glow glow-text-strong uppercase"
          data-testid="portal-title"
        >
          TOOL CHEST
        </h1>
      </div>

      {/* Subtitle */}
      <div
        className={`mt-4 transition-all duration-700 delay-300 ${bootPhase >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
      >
        <p className="font-heading text-lg tracking-[0.25em] text-slate-400 uppercase">
          AI Council Control Room
        </p>
      </div>

      {/* Boot sequence lines */}
      <div
        className={`mt-10 font-mono text-xs space-y-1 transition-all duration-500 ${bootPhase >= 3 ? "opacity-100" : "opacity-0"}`}
      >
        <p className="text-emerald-400/70">
          <span className="text-cyan-glow/50">[SYS]</span> Notion canonical
          database connected
        </p>
        <p className="text-emerald-400/70">
          <span className="text-cyan-glow/50">[SYS]</span> Oracle runtime
          mirror status: standby
        </p>
        <p className="text-emerald-400/70">
          <span className="text-cyan-glow/50">[SYS]</span> Control Room
          interface loaded
        </p>
      </div>

      {/* Enter button */}
      <div
        className={`mt-12 transition-all duration-700 ${showEnter ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
      >
        {loading ? (
          <div className="flex items-center gap-3 text-cyan-glow/60 font-mono text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>INITIALIZING SYSTEMS...</span>
          </div>
        ) : (
          <button
            data-testid="enter-control-room-btn"
            onClick={onEnter}
            className="group relative flex items-center gap-3 px-10 py-4 font-heading text-sm tracking-[0.3em] uppercase
              text-cyan-glow border border-cyan-glow/30 bg-cyan-glow/5
              hover:bg-cyan-glow/10 hover:border-cyan-glow/60 hover:shadow-[0_0_40px_rgba(0,243,255,0.15)]
              transition-all duration-300"
          >
            <span>ENTER CONTROL ROOM</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            {/* Corner accents */}
            <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-glow/60" />
            <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-glow/60" />
            <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-glow/60" />
            <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-glow/60" />
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="absolute bottom-6 font-mono text-[10px] tracking-[0.2em] text-slate-600 uppercase">
        v1.0.0 // AI Council Operating Protocol // Notion Source of Truth
      </div>
    </div>
  );
}
