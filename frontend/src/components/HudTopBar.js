import {
  LogOut,
  Search,
  LayoutGrid,
  GitBranch,
  Activity,
  Database,
  Link,
  AlertTriangle,
  Box,
} from "lucide-react";

export default function HudTopBar({ stats, onExit, searchQuery, setSearchQuery, viewMode, setViewMode }) {
  return (
    <div
      data-testid="hud-top-bar"
      className="h-14 flex items-center justify-between px-5 border-b border-cyan-glow/10 bg-black/80 backdrop-blur-xl shrink-0"
    >
      {/* Left: Logo */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Box className="w-5 h-5 text-cyan-glow" strokeWidth={1.5} />
          <span className="font-display text-sm tracking-[0.2em] text-cyan-glow glow-text uppercase">
            TOOL CHEST
          </span>
        </div>
        <div className="w-px h-6 bg-cyan-glow/20" />
        <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">
          Control Room v1.0
        </span>
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-md mx-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-cyan-glow/40" />
          <input
            data-testid="search-input"
            type="text"
            placeholder="SEARCH TOOLS, TAGS, PROCESSES..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent border border-cyan-glow/10 pl-9 pr-4 py-2
              text-xs font-mono tracking-wider text-slate-300
              placeholder:text-slate-600 placeholder:text-[10px]
              focus:border-cyan-glow/30 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Right: Stats + Controls */}
      <div className="flex items-center gap-5">
        {/* View toggle */}
        <div className="flex items-center gap-1 border border-cyan-glow/10 p-0.5">
          <button
            data-testid="view-grid-btn"
            onClick={() => setViewMode("grid")}
            className={`p-1.5 transition-colors ${
              viewMode === "grid"
                ? "bg-cyan-glow/15 text-cyan-glow"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button
            data-testid="view-graph-btn"
            onClick={() => setViewMode("graph")}
            className={`p-1.5 transition-colors ${
              viewMode === "graph"
                ? "bg-cyan-glow/15 text-cyan-glow"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick stats */}
        {stats && (
          <div className="flex items-center gap-4 text-[10px] font-mono tracking-wider uppercase">
            <div className="flex items-center gap-1.5">
              <Database className="w-3 h-3 text-cyan-glow/50" />
              <span className="text-slate-400">{stats.total_tools}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-emerald-400/50" />
              <span className="text-emerald-400/70">{stats.active_tools}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Link className="w-3 h-3 text-purple-400/50" />
              <span className="text-purple-400/70">{stats.total_links}</span>
            </div>
            {stats.overdue_reviews > 0 && (
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3 text-amber-400/50" />
                <span className="text-amber-400/70">{stats.overdue_reviews}</span>
              </div>
            )}
          </div>
        )}

        {/* Exit */}
        <button
          data-testid="exit-control-room-btn"
          onClick={onExit}
          className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-mono tracking-[0.2em] uppercase
            text-slate-500 border border-slate-700/50
            hover:text-red-400 hover:border-red-400/30 transition-colors"
        >
          <LogOut className="w-3 h-3" />
          <span>EXIT</span>
        </button>
      </div>
    </div>
  );
}
