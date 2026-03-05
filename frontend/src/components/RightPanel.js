import {
  Hexagon,
  ArrowRight,
  Link,
  FileText,
  Calendar,
  Tag,
  Clock,
  Activity,
} from "lucide-react";

const REL_BADGES = {
  Requires: "text-red-400 bg-red-400/5 border-red-400/20",
  Optional: "text-amber-400 bg-amber-400/5 border-amber-400/20",
  "Bundle/Tool Set": "text-purple-400 bg-purple-400/5 border-purple-400/20",
  Replaces: "text-cyan-glow bg-cyan-glow/5 border-cyan-glow/20",
  Related: "text-slate-400 bg-slate-500/5 border-slate-500/20",
};

export default function RightPanel({ selectedTool, toolLinks, getToolById, setSelectedTool }) {
  if (!selectedTool) {
    return (
      <div
        data-testid="right-panel"
        className="w-64 shrink-0 border-l border-cyan-glow/10 bg-black/40 backdrop-blur-md
          flex flex-col items-center justify-center p-6"
      >
        <Hexagon className="w-8 h-8 text-cyan-glow/10 mb-3" strokeWidth={1} />
        <p className="text-[10px] font-mono tracking-wider text-slate-600 uppercase text-center">
          SELECT A TOOL TO VIEW DETAILS
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="right-panel"
      className="w-64 shrink-0 border-l border-cyan-glow/10 bg-black/40 backdrop-blur-md
        flex flex-col overflow-hidden"
    >
      {/* Tool Quick Info */}
      <div className="p-4 border-b border-cyan-glow/5">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="w-3 h-3 text-cyan-glow/50" />
          <span className="text-[9px] font-mono tracking-[0.2em] text-cyan-glow/50 uppercase">
            SELECTED NODE
          </span>
        </div>
        <h3 className="font-heading text-sm tracking-wide text-slate-200 mb-1">
          {selectedTool.name}
        </h3>
        <div className="flex items-center gap-2">
          <span
            className={`text-[8px] font-mono tracking-wider px-1.5 py-0.5 uppercase
              ${selectedTool.lifecycle === "Active" ? "lifecycle-active" : "lifecycle-inbox"}`}
          >
            {selectedTool.lifecycle}
          </span>
          <span className="text-[8px] font-mono text-slate-500 uppercase">
            {selectedTool.record_type}
          </span>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="p-4 border-b border-cyan-glow/5 space-y-2">
        <InfoRow icon={Tag} label="Tags" value={selectedTool.tags.slice(0, 3).join(", ")} />
        <InfoRow icon={FileText} label="Platform" value={selectedTool.tool_set.join(", ")} />
        <InfoRow
          icon={Calendar}
          label="Added"
          value={selectedTool.date_added ? new Date(selectedTool.date_added).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" }) : "N/A"}
        />
        <InfoRow
          icon={Clock}
          label="Review"
          value={selectedTool.next_review ? new Date(selectedTool.next_review).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Not set"}
        />
      </div>

      {/* Relationships */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        <div className="flex items-center gap-2 mb-3">
          <Link className="w-3 h-3 text-cyan-glow/50" />
          <span className="text-[9px] font-mono tracking-[0.2em] text-cyan-glow/50 uppercase">
            EDGES ({toolLinks.length})
          </span>
        </div>
        {toolLinks.length === 0 ? (
          <p className="text-[10px] font-mono text-slate-600 text-center py-4">
            NO RELATIONSHIPS
          </p>
        ) : (
          <div className="space-y-1.5">
            {toolLinks.map((link) => {
              const isFrom = link.from_tool === selectedTool.id;
              const connectedId = isFrom ? link.to_tool : link.from_tool;
              const connected = getToolById(connectedId);
              const badgeClass = REL_BADGES[link.relationship_type] || REL_BADGES.Related;

              return (
                <button
                  key={link.id}
                  data-testid={`edge-${link.id}`}
                  onClick={() => connected && setSelectedTool(connected)}
                  className="w-full text-left p-2 border border-cyan-glow/5 bg-black/20
                    hover:border-cyan-glow/15 hover:bg-black/40 transition-all"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`text-[7px] font-mono tracking-wider px-1.5 py-0.5 border uppercase ${badgeClass}`}>
                      {link.relationship_type}
                    </span>
                    <ArrowRight className="w-2.5 h-2.5 text-slate-600" />
                  </div>
                  <span className="text-[11px] text-slate-300 block truncate">
                    {connected?.name || "Unknown"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Primary Link */}
      {selectedTool.primary_link && (
        <div className="p-4 border-t border-cyan-glow/5">
          <a
            href={selectedTool.primary_link}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="right-panel-link"
            className="flex items-center gap-2 text-[10px] font-mono tracking-wider text-cyan-glow/50
              hover:text-cyan-glow transition-colors uppercase"
          >
            <Link className="w-3 h-3" />
            <span>OPEN PRIMARY LINK</span>
          </a>
        </div>
      )}
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="w-3 h-3 text-slate-600 mt-0.5 shrink-0" />
      <div className="min-w-0">
        <span className="text-[8px] font-mono tracking-wider text-slate-600 uppercase block">
          {label}
        </span>
        <span className="text-[10px] text-slate-400 truncate block">{value}</span>
      </div>
    </div>
  );
}
