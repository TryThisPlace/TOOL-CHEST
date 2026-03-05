import { useState } from "react";
import HudTopBar from "@/components/HudTopBar";
import LeftPanel from "@/components/LeftPanel";
import CenterViewport from "@/components/CenterViewport";
import RightPanel from "@/components/RightPanel";

export default function ControlRoom({ tools, links, stats, onExit, onRefresh }) {
  const [selectedTool, setSelectedTool] = useState(null);
  const [activeFilter, setActiveFilter] = useState({ toolSet: null, recordType: null, lifecycle: null });
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid, graph

  const filteredTools = tools.filter((t) => {
    if (activeFilter.toolSet && !t.tool_set.includes(activeFilter.toolSet)) return false;
    if (activeFilter.recordType && t.record_type !== activeFilter.recordType) return false;
    if (activeFilter.lifecycle && t.lifecycle !== activeFilter.lifecycle) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const toolLinks = selectedTool
    ? links.filter((l) => l.from_tool === selectedTool.id || l.to_tool === selectedTool.id)
    : [];

  const getToolById = (id) => tools.find((t) => t.id === id);

  // Get unique tool sets
  const toolSets = [...new Set(tools.flatMap((t) => t.tool_set))].sort();
  const recordTypes = [...new Set(tools.map((t) => t.record_type))].sort();

  return (
    <div data-testid="control-room" className="h-screen w-screen overflow-hidden relative" style={{ background: "#02040a" }}>
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,243,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(0,243,255,0.4) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Scanlines */}
      <div className="absolute inset-0 scanlines pointer-events-none z-[100]" />

      {/* Vignette */}
      <div className="absolute inset-0 vignette pointer-events-none z-[90]" />

      {/* Main Grid Layout */}
      <div className="relative z-10 h-full flex flex-col">
        {/* Top Bar */}
        <HudTopBar
          stats={stats}
          onExit={onExit}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel */}
          <LeftPanel
            toolSets={toolSets}
            recordTypes={recordTypes}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            stats={stats}
          />

          {/* Center Viewport */}
          <CenterViewport
            tools={filteredTools}
            allTools={tools}
            links={links}
            selectedTool={selectedTool}
            setSelectedTool={setSelectedTool}
            viewMode={viewMode}
            getToolById={getToolById}
          />

          {/* Right Panel */}
          <RightPanel
            selectedTool={selectedTool}
            toolLinks={toolLinks}
            getToolById={getToolById}
            setSelectedTool={setSelectedTool}
          />
        </div>
      </div>
    </div>
  );
}
