import { useEffect, useRef, useState } from "react";

const NODE_COLORS = {
  Tool: "#00f3ff",
  "Tool Set": "#d946ef",
  Reference: "#10b981",
  Process: "#ffb800",
  "Chat Log": "#94a3b8",
};

const EDGE_COLORS = {
  Requires: "#ff3b30",
  Optional: "#ffb800",
  "Bundle/Tool Set": "#d946ef",
  Replaces: "#00f3ff",
  Related: "#475569",
};

export default function GraphView({ tools, links, setSelectedTool }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [nodes, setNodes] = useState([]);
  const [hoveredNode, setHoveredNode] = useState(null);
  const dragRef = useRef({ dragging: false, node: null, offsetX: 0, offsetY: 0 });

  // Initialize node positions
  useEffect(() => {
    const centerX = 400;
    const centerY = 300;
    const radius = 220;
    const positioned = tools.map((t, i) => {
      const angle = (2 * Math.PI * i) / tools.length - Math.PI / 2;
      return {
        ...t,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
        vx: 0,
        vy: 0,
      };
    });
    setNodes(positioned);
  }, [tools]);

  // Draw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || nodes.length === 0) return;
    const ctx = canvas.getContext("2d");

    const draw = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw edges
      links.forEach((link) => {
        const source = nodes.find((n) => n.id === link.from_tool);
        const target = nodes.find((n) => n.id === link.to_tool);
        if (!source || !target) return;

        const color = EDGE_COLORS[link.relationship_type] || "#475569";
        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);
        ctx.strokeStyle = color + "40";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Arrow
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len > 0) {
          const mx = source.x + dx * 0.65;
          const my = source.y + dy * 0.65;
          const nx = dx / len;
          const ny = dy / len;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx - 6 * nx + 3 * ny, my - 6 * ny - 3 * nx);
          ctx.lineTo(mx - 6 * nx - 3 * ny, my - 6 * ny + 3 * nx);
          ctx.closePath();
          ctx.fillStyle = color + "60";
          ctx.fill();
        }
      });

      // Draw nodes
      nodes.forEach((node) => {
        const color = NODE_COLORS[node.record_type] || "#00f3ff";
        const isHovered = hoveredNode === node.id;
        const r = isHovered ? 22 : 16;

        // Glow
        if (isHovered) {
          const grad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r * 2.5);
          grad.addColorStop(0, color + "30");
          grad.addColorStop(1, "transparent");
          ctx.fillStyle = grad;
          ctx.fillRect(node.x - r * 2.5, node.y - r * 2.5, r * 5, r * 5);
        }

        // Node circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = isHovered ? color + "30" : "#050a14";
        ctx.fill();
        ctx.strokeStyle = isHovered ? color : color + "60";
        ctx.lineWidth = isHovered ? 2 : 1;
        ctx.stroke();

        // Lifecycle indicator
        const indicatorColor = node.lifecycle === "Active" ? "#10b981" : "#ffb800";
        ctx.beginPath();
        ctx.arc(node.x + r * 0.7, node.y - r * 0.7, 3, 0, Math.PI * 2);
        ctx.fillStyle = indicatorColor;
        ctx.fill();

        // Label
        ctx.fillStyle = isHovered ? "#e2e8f0" : "#94a3b8";
        ctx.font = isHovered ? "bold 10px Barlow" : "9px Barlow";
        ctx.textAlign = "center";
        ctx.fillText(node.name, node.x, node.y + r + 14);
      });

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [nodes, links, hoveredNode]);

  // Mouse handlers
  const getNodeAt = (x, y) => {
    return nodes.find((n) => {
      const dx = n.x - x;
      const dy = n.y - y;
      return dx * dx + dy * dy < 400;
    });
  };

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (dragRef.current.dragging && dragRef.current.node) {
      setNodes((prev) =>
        prev.map((n) =>
          n.id === dragRef.current.node
            ? { ...n, x: x - dragRef.current.offsetX, y: y - dragRef.current.offsetY }
            : n
        )
      );
      return;
    }

    const node = getNodeAt(x, y);
    setHoveredNode(node?.id || null);
    canvasRef.current.style.cursor = node ? "pointer" : "default";
  };

  const handleMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const node = getNodeAt(x, y);
    if (node) {
      dragRef.current = { dragging: true, node: node.id, offsetX: x - node.x, offsetY: y - node.y };
    }
  };

  const handleMouseUp = (e) => {
    if (dragRef.current.dragging && dragRef.current.node) {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const node = nodes.find((n) => n.id === dragRef.current.node);
      // If barely moved, treat as click
      if (node && Math.abs(x - (node.x + dragRef.current.offsetX)) < 3) {
        const tool = tools.find((t) => t.id === node.id);
        if (tool) setSelectedTool(tool);
      }
    }
    dragRef.current = { dragging: false, node: null, offsetX: 0, offsetY: 0 };
  };

  return (
    <div data-testid="graph-view" className="w-full h-full relative">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
      />
      {/* Legend */}
      <div className="absolute bottom-4 left-4 glass-panel p-3">
        <span className="text-[9px] font-mono tracking-[0.15em] text-cyan-glow/40 uppercase block mb-2">
          LEGEND
        </span>
        <div className="flex flex-wrap gap-3">
          {Object.entries(NODE_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-[8px] font-mono text-slate-400 uppercase">{type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
