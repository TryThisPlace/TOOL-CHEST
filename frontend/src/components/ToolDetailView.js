import {
  Box, Package, FileText, Workflow, MessageSquare,
  ExternalLink, Tag, Calendar, User, Brain, Cpu,
  Rocket, Sparkles, Cloud, HardDrive, Globe,
  Database, Link as LinkIcon, ScrollText, FileCode, Users,
  RefreshCw, Monitor, Layout, Clock, ShieldCheck,
  ArrowRight,
} from "lucide-react";

const ICON_MAP = {
  brain: Brain, cpu: Cpu, rocket: Rocket, sparkles: Sparkles,
  cloud: Cloud, "hard-drive": HardDrive, globe: Globe,
  database: Database, link: LinkIcon, scroll: ScrollText,
  "file-code": FileCode, users: Users, "refresh-cw": RefreshCw,
  monitor: Monitor, layout: Layout, "file-text": FileText,
  box: Box,
};

const REL_COLORS = {
  Requires: "text-red-400 border-red-400/20 bg-red-400/5",
  Optional: "text-amber-400 border-amber-400/20 bg-amber-400/5",
  "Bundle/Tool Set": "text-purple-400 border-purple-400/20 bg-purple-400/5",
  Replaces: "text-cyan-glow border-cyan-glow/20 bg-cyan-glow/5",
  Related: "text-slate-400 border-slate-500/20 bg-slate-500/5",
};

export default function ToolDetailView({ tool, toolLinks, getToolById, setSelectedTool }) {
  const IconComponent = ICON_MAP[tool.icon] || Box;

  const formatDate = (iso) => {
    if (!iso) return "Not set";
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });
  };

  return (
    <div data-testid="tool-detail-view" className="animate-boot">
      {/* Header */}
      <div className="glass-panel p-6 corner-brackets mb-6">
        <div className="flex items-start gap-5">
          <div className="p-4 bg-cyan-glow/5 border border-cyan-glow/15">
            <IconComponent className="w-8 h-8 text-cyan-glow" strokeWidth={1.2} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-heading text-2xl tracking-wider text-slate-100 uppercase">
                {tool.name}
              </h1>
              <span
                className={`text-[10px] font-mono tracking-wider px-2.5 py-1 uppercase
                  ${tool.lifecycle === "Active" ? "lifecycle-active" : "lifecycle-inbox"}`}
              >
                {tool.lifecycle}
              </span>
            </div>
            <p className="text-xs font-mono tracking-wider text-slate-500 uppercase mb-3">
              {tool.record_type} // {tool.tool_set.join(" / ")}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
              {tool.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { icon: Tag, label: "Tags", value: tool.tags.join(", ") || "None" },
          { icon: User, label: "Added By", value: tool.added_by || "Unknown" },
          { icon: Calendar, label: "Date Added", value: formatDate(tool.date_added) },
          { icon: Clock, label: "Next Review", value: formatDate(tool.next_review) },
        ].map((item) => (
          <div key={item.label} className="glass-panel p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <item.icon className="w-3 h-3 text-cyan-glow/40" />
              <span className="text-[9px] font-mono tracking-[0.15em] text-cyan-glow/40 uppercase">
                {item.label}
              </span>
            </div>
            <p className="text-xs text-slate-300 truncate">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-6">
        {tool.primary_link && (
          <a
            href={tool.primary_link}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="primary-link"
            className="glass-panel glass-panel-hover p-4 flex items-center justify-between group"
          >
            <div>
              <span className="text-[9px] font-mono tracking-[0.15em] text-cyan-glow/40 uppercase block mb-1">
                Primary Link
              </span>
              <span className="text-xs text-slate-300 group-hover:text-cyan-glow transition-colors truncate block max-w-xs">
                {tool.primary_link}
              </span>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-cyan-glow transition-colors shrink-0" />
          </a>
        )}
        {tool.secondary_link && (
          <a
            href={tool.secondary_link}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="secondary-link"
            className="glass-panel glass-panel-hover p-4 flex items-center justify-between group"
          >
            <div>
              <span className="text-[9px] font-mono tracking-[0.15em] text-cyan-glow/40 uppercase block mb-1">
                Secondary Link
              </span>
              <span className="text-xs text-slate-300 group-hover:text-cyan-glow transition-colors truncate block max-w-xs">
                {tool.secondary_link}
              </span>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-cyan-glow transition-colors shrink-0" />
          </a>
        )}
      </div>

      {/* Relationships */}
      {toolLinks.length > 0 && (
        <div className="glass-panel p-5">
          <div className="flex items-center gap-2 mb-4">
            <LinkIcon className="w-3.5 h-3.5 text-cyan-glow/50" />
            <span className="text-[10px] font-mono tracking-[0.2em] text-cyan-glow/60 uppercase">
              RELATIONSHIPS ({toolLinks.length})
            </span>
          </div>
          <div className="space-y-2">
            {toolLinks.map((link) => {
              const isFrom = link.from_tool === tool.id;
              const connectedId = isFrom ? link.to_tool : link.from_tool;
              const connectedTool = getToolById(connectedId);
              const relClass = REL_COLORS[link.relationship_type] || REL_COLORS.Related;

              return (
                <button
                  key={link.id}
                  data-testid={`relationship-${link.id}`}
                  onClick={() => connectedTool && setSelectedTool(connectedTool)}
                  className="w-full text-left p-3 border border-cyan-glow/5 bg-black/20
                    hover:border-cyan-glow/15 hover:bg-black/40 transition-all flex items-center gap-3"
                >
                  <span className={`text-[9px] font-mono tracking-wider px-2 py-0.5 border uppercase ${relClass}`}>
                    {link.relationship_type}
                  </span>
                  <ArrowRight className="w-3 h-3 text-slate-600" />
                  <span className="text-xs text-slate-300">
                    {connectedTool?.name || "Unknown Tool"}
                  </span>
                  {link.notes && (
                    <span className="text-[10px] text-slate-500 ml-auto truncate max-w-xs">
                      {link.notes}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Verification */}
      <div className="mt-4 flex items-center gap-4 text-[9px] font-mono tracking-wider text-slate-600 uppercase">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3 h-3" />
          Last Verified: {formatDate(tool.last_verified)}
        </div>
      </div>
    </div>
  );
}
