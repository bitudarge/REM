"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";

const HEALTHY_DATA = [
  { hour: 0, stage: 0 },
  { hour: 0.25, stage: 2 },
  { hour: 0.75, stage: 3 },
  { hour: 1.5, stage: 4 },
  { hour: 2, stage: 1 },
  { hour: 2.5, stage: 2 },
  { hour: 3, stage: 3 },
  { hour: 4, stage: 1 },
  { hour: 4.5, stage: 2 },
  { hour: 5.5, stage: 1 },
  { hour: 6, stage: 2 },
  { hour: 7, stage: 1 },
  { hour: 8, stage: 0 },
];

const DEPRIVED_DATA = [
  { hour: 0, stage: 0 },
  { hour: 0.3, stage: 2 },
  { hour: 0.8, stage: 3 },
  { hour: 1.5, stage: 1 },
  { hour: 2, stage: 2 },
  { hour: 2.8, stage: 1 },
  { hour: 3.5, stage: 2 },
  { hour: 4.5, stage: 1 },
  { hour: 5, stage: 0 },
];

const STAGE_LABELS: Record<number, string> = {
  0: "Wake",
  1: "REM",
  2: "Light",
  3: "Deep",
  4: "Deepest",
};

// Annotation x-positions (hours) and their legend entries
const ANNOTATIONS = [
  { hour: 1.5, label: "growth hormone", color: "#5a8a5f" },
  { hour: 2.5, label: "memory consolidation", color: "#8b6b9a" },
  { hour: 2.1, label: "emotional processing", color: "#d4788a" },
];

interface SleepStageChartProps {
  showDeprived?: boolean;
}

export function SleepStageChart({ showDeprived = false }: SleepStageChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const containerW = containerRef.current.offsetWidth || 560;
    const margin = { top: 20, right: 24, bottom: 58, left: 68 };
    const W = Math.min(containerW, 620) - margin.left - margin.right;
    const H = 240 - margin.top - margin.bottom; // taller inner drawing area

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg
      .attr("width", W + margin.left + margin.right)
      .attr("height", H + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain([0, 8]).range([0, W]);
    const y = d3.scaleLinear().domain([-0.3, 4.3]).range([H, 0]);

    // Background stage bands
    [0, 1, 2, 3, 4].forEach((stage) => {
      g.append("rect")
        .attr("x", 0)
        .attr("y", y(stage + 0.5))
        .attr("width", W)
        .attr("height", y(stage - 0.5) - y(stage + 0.5))
        .attr("fill", stage === 4 ? "#1e4d8222" : stage === 3 ? "#3d6fa815" : stage === 2 ? "#7bacd40d" : stage === 1 ? "#8b6b9a10" : "#e8dfd018");
    });

    // Vertical grid lines
    [1, 2, 3, 4, 5, 6, 7].forEach((h) => {
      g.append("line")
        .attr("x1", x(h)).attr("y1", 0)
        .attr("x2", x(h)).attr("y2", H)
        .attr("stroke", "#e8dfd0")
        .attr("stroke-width", 1);
    });

    // Annotation vertical dashed lines (no text inside SVG)
    ANNOTATIONS.forEach((ann) => {
      g.append("line")
        .attr("x1", x(ann.hour)).attr("y1", 0)
        .attr("x2", x(ann.hour)).attr("y2", H)
        .attr("stroke", ann.color)
        .attr("stroke-width", 1.5)
        .attr("stroke-dasharray", "4 3")
        .attr("opacity", 0.55);
    });

    // Healthy sleep area
    const areaGen = d3.area<typeof HEALTHY_DATA[0]>()
      .x((d) => x(d.hour))
      .y0(y(0))
      .y1((d) => y(d.stage))
      .curve(d3.curveCatmullRom.alpha(0.5));

    const lineGen = d3.line<typeof HEALTHY_DATA[0]>()
      .x((d) => x(d.hour))
      .y((d) => y(d.stage))
      .curve(d3.curveCatmullRom.alpha(0.5));

    g.append("path")
      .datum(HEALTHY_DATA)
      .attr("d", areaGen)
      .attr("fill", "#3d6fa8")
      .attr("opacity", 0.10);

    const healthyPath = g.append("path")
      .datum(HEALTHY_DATA)
      .attr("d", lineGen)
      .attr("fill", "none")
      .attr("stroke", "#3d6fa8")
      .attr("stroke-width", 2.5)
      .attr("stroke-linecap", "round");

    const pathLen = (healthyPath.node() as SVGPathElement)?.getTotalLength() ?? 0;
    healthyPath
      .attr("stroke-dasharray", pathLen)
      .attr("stroke-dashoffset", pathLen)
      .transition().duration(1100).ease(d3.easeQuadInOut)
      .attr("stroke-dashoffset", 0);

    // Deprived overlay
    if (showDeprived) {
      const deprivedLine = d3.line<typeof DEPRIVED_DATA[0]>()
        .x((d) => x(d.hour))
        .y((d) => y(d.stage))
        .curve(d3.curveCatmullRom.alpha(0.5));

      g.append("path")
        .datum(DEPRIVED_DATA)
        .attr("d", deprivedLine)
        .attr("fill", "none")
        .attr("stroke", "#d95f3b")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "7 4")
        .attr("stroke-linecap", "round")
        .attr("opacity", 0.8);
    }

    // X axis
    g.append("g")
      .attr("transform", `translate(0,${H})`)
      .call(d3.axisBottom(x).ticks(8).tickFormat((d) => `${d}h`).tickSize(0).tickPadding(10))
      .call((ax) => ax.select(".domain").remove())
      .call((ax) => ax.selectAll("text")
        .style("fill", "#9b8c7a").style("font-size", "11px").style("font-family", "Caveat, cursive"));

    // Y axis
    g.append("g")
      .call(d3.axisLeft(y).tickValues([0, 1, 2, 3, 4])
        .tickFormat((d) => STAGE_LABELS[d as number] ?? "")
        .tickSize(0).tickPadding(10))
      .call((ax) => ax.select(".domain").remove())
      .call((ax) => ax.selectAll("text")
        .style("fill", "#9b8c7a").style("font-size", "11px").style("font-family", "Caveat, cursive"));

    // X axis label
    g.append("text")
      .attr("x", W / 2).attr("y", H + 48)
      .attr("text-anchor", "middle").attr("font-size", 11)
      .attr("fill", "#9b8c7a").attr("font-family", "Caveat, cursive")
      .attr("letter-spacing", "0.08em").text("HOURS OF SLEEP");

  }, [showDeprived]);

  return (
    <div ref={containerRef} className="w-full" style={{ padding: "0 1.5rem" }}>
      {/* Annotation legend strip ABOVE the chart */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        {ANNOTATIONS.map((ann) => (
          <div key={ann.label} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: ann.color }} />
            <span style={{ color: "#9b8c7a", fontFamily: "Caveat, cursive", fontSize: "12px" }}>
              {ann.label}
            </span>
          </div>
        ))}
        <div className="flex items-center gap-1.5 ml-auto">
          <div className="w-8 h-0.5" style={{ background: "#3d6fa8" }} />
          <span style={{ color: "#9b8c7a", fontFamily: "Caveat, cursive", fontSize: "12px" }}>healthy 8h</span>
        </div>
        {showDeprived && (
          <div className="flex items-center gap-1.5">
            <div className="w-8 h-0.5 border-t-2 border-dashed" style={{ borderColor: "#d95f3b" }} />
            <span style={{ color: "#d95f3b", fontFamily: "Caveat, cursive", fontSize: "12px" }}>sleep-deprived</span>
          </div>
        )}
      </div>

      <svg ref={svgRef} className="w-full overflow-visible" style={{ minHeight: 280 }} />
    </div>
  );
}
