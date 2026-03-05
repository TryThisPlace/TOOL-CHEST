import ToolCard from "@/components/ToolCard";
import ToolDetailView from "@/components/ToolDetailView";
import GraphView from "@/components/GraphView";
import { ArrowLeft, Hexagon } from "lucide-react";

export default function CenterViewport({ tools, allTools, links, selectedTool, setSelectedTool, viewMode, getToolById }) {
  if (selectedTool) {
    const toolLinks = links.filter(
      (l) => l.from_tool === selectedTool.id || l.to_tool === selectedTool.id
    );
    return (
      <div data-testid="center-viewport" className="flex-1 overflow-y-auto custom-scrollbar relative">
        <div className="p-6">
          <button
            data-testid="back-to-grid-btn"
            onClick={() => setSelectedTool(null)}
            className="flex items-center gap-2 mb-6 text-xs font-mono tracking-wider text-cyan-glow/60
              hover:text-cyan-glow transition-colors uppercase"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO OVERVIEW</span>
          </button>
          <ToolDetailView
            tool={selectedTool}
            toolLinks={toolLinks}
            getToolById={getToolById}
            setSelectedTool={setSelectedTool}
          />
        </div>
      </div>
    );
  }

  if (viewMode === "graph") {
    return (
      <div data-testid="center-viewport" className="flex-1 relative overflow-hidden">
        <GraphView tools={allTools} links={links} setSelectedTool={setSelectedTool} />
      </div>
    );
  }

  return (
    <div data-testid="center-viewport" className="flex-1 overflow-y-auto custom-scrollbar relative">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Hexagon className="w-4 h-4 text-cyan-glow/50" strokeWidth={1.5} />
          <h2 className="font-heading text-lg tracking-[0.15em] text-slate-200 uppercase">
            Tool Registry
          </h2>
          <span className="text-[10px] font-mono tracking-wider text-slate-500 ml-2">
            {tools.length} NODES
          </span>
        </div>

        {/* Tools Grid */}
        {tools.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Hexagon className="w-10 h-10 mb-4 text-cyan-glow/20" strokeWidth={1} />
            <p className="font-mono text-xs tracking-wider uppercase">NO TOOLS MATCH FILTERS</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {tools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                onClick={() => setSelectedTool(tool)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
