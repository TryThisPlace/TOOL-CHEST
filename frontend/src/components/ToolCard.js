import {
  Box, Package, FileText, Workflow, MessageSquare,
  ExternalLink, Tag, Calendar, User, Brain, Cpu,
  Rocket, Sparkles, Cloud, HardDrive, Globe,
  Database, Link, ScrollText, FileCode, Users,
  RefreshCw, Monitor, Layout,
} from "lucide-react";

const ICON_MAP = {
  brain: Brain, cpu: Cpu, rocket: Rocket, sparkles: Sparkles,
  cloud: Cloud, "hard-drive": HardDrive, globe: Globe,
  database: Database, link: Link, scroll: ScrollText,
  "file-code": FileCode, users: Users, "refresh-cw": RefreshCw,
  monitor: Monitor, layout: Layout, "file-text": FileText,
  box: Box,
};

export default function ToolCard({ tool, onClick }) {
  const IconComponent = ICON_MAP[tool.icon] || Box;

  return (
    <button
      data-testid={`tool-card-${tool.id}`}
      onClick={onClick}
      className="group text-left w-full p-4 border border-cyan-glow/[0.07] bg-black/30
        hover:border-cyan-glow/25 hover:bg-black/50
        hover:shadow-[0_0_20px_rgba(0,243,255,0.06)]
        transition-all duration-300 relative"
    >
      {/* Corner accent */}
      <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-cyan-glow/20
        group-hover:border-cyan-glow/50 transition-colors" />

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-glow/5 border border-cyan-glow/10 group-hover:border-cyan-glow/25 transition-colors">
            <IconComponent className="w-4 h-4 text-cyan-glow/70" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-heading text-sm tracking-wide text-slate-200 group-hover:text-cyan-glow transition-colors">
              {tool.name}
            </h3>
            <span className="text-[9px] font-mono tracking-[0.15em] text-slate-500 uppercase">
              {tool.record_type}
            </span>
          </div>
        </div>
        <span
          className={`text-[9px] font-mono tracking-wider px-2 py-0.5 uppercase
            ${tool.lifecycle === "Active" ? "lifecycle-active" : "lifecycle-inbox"}`}
        >
          {tool.lifecycle}
        </span>
      </div>

      {/* Summary */}
      <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2 mb-3">
        {tool.summary}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1">
        {tool.tags.slice(0, 4).map((tag) => (
          <span
            key={tag}
            className="text-[8px] font-mono tracking-wider text-cyan-glow/40 border border-cyan-glow/10 px-1.5 py-0.5 uppercase"
          >
            {tag}
          </span>
        ))}
        {tool.tags.length > 4 && (
          <span className="text-[8px] font-mono text-slate-600">
            +{tool.tags.length - 4}
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-cyan-glow/5">
        <div className="flex items-center gap-1.5">
          {tool.tool_set.slice(0, 2).map((ts) => (
            <span key={ts} className="text-[8px] font-mono text-purple-400/50 tracking-wider">
              {ts}
            </span>
          ))}
        </div>
        {tool.primary_link && (
          <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-cyan-glow/40 transition-colors" />
        )}
      </div>
    </button>
  );
}
