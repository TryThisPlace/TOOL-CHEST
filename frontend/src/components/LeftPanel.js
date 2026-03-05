import {
  Layers,
  Box,
  FileText,
  Workflow,
  MessageSquare,
  Package,
  CircleDot,
  Inbox,
  CheckCircle2,
} from "lucide-react";

const RECORD_TYPE_ICONS = {
  Tool: Box,
  "Tool Set": Package,
  Reference: FileText,
  Process: Workflow,
  "Chat Log": MessageSquare,
};

export default function LeftPanel({ toolSets, recordTypes, activeFilter, setActiveFilter, stats }) {
  const toggleToolSet = (ts) => {
    setActiveFilter((prev) => ({
      ...prev,
      toolSet: prev.toolSet === ts ? null : ts,
    }));
  };

  const toggleRecordType = (rt) => {
    setActiveFilter((prev) => ({
      ...prev,
      recordType: prev.recordType === rt ? null : rt,
    }));
  };

  const toggleLifecycle = (lc) => {
    setActiveFilter((prev) => ({
      ...prev,
      lifecycle: prev.lifecycle === lc ? null : lc,
    }));
  };

  return (
    <div
      data-testid="left-panel"
      className="w-56 shrink-0 border-r border-cyan-glow/10 bg-black/40 backdrop-blur-md
        flex flex-col overflow-hidden"
    >
      {/* Section: Tool Sets */}
      <div className="p-4 border-b border-cyan-glow/5">
        <div className="flex items-center gap-2 mb-3">
          <Layers className="w-3 h-3 text-cyan-glow/60" />
          <span className="text-[10px] font-mono tracking-[0.2em] text-cyan-glow/60 uppercase">
            PLATFORMS
          </span>
        </div>
        <div className="space-y-0.5">
          {toolSets.map((ts) => (
            <button
              key={ts}
              data-testid={`filter-toolset-${ts.toLowerCase().replace(/\s+/g, "-")}`}
              onClick={() => toggleToolSet(ts)}
              className={`w-full text-left px-3 py-1.5 text-xs font-body tracking-wide transition-all
                ${
                  activeFilter.toolSet === ts
                    ? "bg-cyan-glow/10 text-cyan-glow border-l-2 border-cyan-glow"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.02] border-l-2 border-transparent"
                }`}
            >
              {ts}
            </button>
          ))}
        </div>
      </div>

      {/* Section: Record Types */}
      <div className="p-4 border-b border-cyan-glow/5">
        <div className="flex items-center gap-2 mb-3">
          <CircleDot className="w-3 h-3 text-cyan-glow/60" />
          <span className="text-[10px] font-mono tracking-[0.2em] text-cyan-glow/60 uppercase">
            RECORD TYPES
          </span>
        </div>
        <div className="space-y-0.5">
          {recordTypes.map((rt) => {
            const Icon = RECORD_TYPE_ICONS[rt] || Box;
            const count = stats?.record_type_counts?.[rt] || 0;
            return (
              <button
                key={rt}
                data-testid={`filter-recordtype-${rt.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={() => toggleRecordType(rt)}
                className={`w-full text-left px-3 py-1.5 text-xs font-body tracking-wide flex items-center justify-between transition-all
                  ${
                    activeFilter.recordType === rt
                      ? "bg-cyan-glow/10 text-cyan-glow border-l-2 border-cyan-glow"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.02] border-l-2 border-transparent"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-3 h-3" />
                  <span>{rt}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-600">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section: Lifecycle */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-3 h-3 text-cyan-glow/60" />
          <span className="text-[10px] font-mono tracking-[0.2em] text-cyan-glow/60 uppercase">
            LIFECYCLE
          </span>
        </div>
        <div className="space-y-1">
          <button
            data-testid="filter-lifecycle-active"
            onClick={() => toggleLifecycle("Active")}
            className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-all
              ${
                activeFilter.lifecycle === "Active"
                  ? "bg-emerald-400/10 text-emerald-400 border-l-2 border-emerald-400"
                  : "text-slate-400 hover:text-slate-200 border-l-2 border-transparent"
              }`}
          >
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Active
            </span>
            <span className="text-[10px] font-mono text-slate-600">
              {stats?.active_tools || 0}
            </span>
          </button>
          <button
            data-testid="filter-lifecycle-inbox"
            onClick={() => toggleLifecycle("Inbox")}
            className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-all
              ${
                activeFilter.lifecycle === "Inbox"
                  ? "bg-amber-400/10 text-amber-400 border-l-2 border-amber-400"
                  : "text-slate-400 hover:text-slate-200 border-l-2 border-transparent"
              }`}
          >
            <span className="flex items-center gap-2">
              <Inbox className="w-3 h-3" />
              Inbox
            </span>
            <span className="text-[10px] font-mono text-slate-600">
              {stats?.inbox_tools || 0}
            </span>
          </button>
        </div>
      </div>

      {/* Clear filters */}
      {(activeFilter.toolSet || activeFilter.recordType || activeFilter.lifecycle) && (
        <div className="px-4 pb-4">
          <button
            data-testid="clear-filters-btn"
            onClick={() => setActiveFilter({ toolSet: null, recordType: null, lifecycle: null })}
            className="w-full py-2 text-[10px] font-mono tracking-[0.15em] uppercase text-red-400/60 border border-red-400/20
              hover:bg-red-400/5 hover:text-red-400 transition-colors"
          >
            CLEAR FILTERS
          </button>
        </div>
      )}
    </div>
  );
}
