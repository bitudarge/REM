"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { SleepInputs } from "@/types/sleep";

interface SleepDebtTimelineProps {
  inputs: SleepInputs;
}

const OPTIMAL = 8;

function buildData(inputs: SleepInputs) {
  return [
    { night: "4 nights ago", hours: inputs.night3Hours },
    { night: "3 nights ago", hours: inputs.night2Hours },
    { night: "2 nights ago", hours: inputs.night1Hours },
    { night: "Last night", hours: inputs.hoursLastNight },
  ];
}

function buildInterpretation(
  totalDebt: number,
  avgHours: string
): string {
  if (totalDebt === 0) {
    return "All four nights were within the optimal range. Your sleep bank looks healthy — no cumulative deficit to recover from.";
  }
  if (totalDebt <= 2) {
    return `A small deficit accumulated over these 4 nights. One or two good nights of sleep should be enough to fully restore your baseline.`;
  }
  if (totalDebt <= 5) {
    return `Averaging around ${avgHours}h per night — below the 8h target — means cumulative fatigue is building. Expect some fog and reduced reaction speed until you catch up.`;
  }
  return `Significant sleep debt across these 4 nights (avg ${avgHours}h/night). Vigilance, mood stability, and working memory are likely all noticeably affected.`;
}

export function SleepDebtTimeline({ inputs }: SleepDebtTimelineProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Derived values used in both JSX and the D3 effect
  const data = buildData(inputs);
  const totalDebt = data.reduce(
    (acc, d) => acc + Math.max(0, OPTIMAL - d.hours),
    0
  );
  const avgHours = (
    data.reduce((a, d) => a + d.hours, 0) / data.length
  ).toFixed(1);
  const interpretation = buildInterpretation(totalDebt, avgHours);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const containerW = containerRef.current.offsetWidth || 500;
    const margin = { top: 48, right: 44, bottom: 80, left: 60 };
    const W = Math.min(containerW, 560) - margin.left - margin.right;
    const H = 300;

    // Recompute inside effect from inputs (avoids closure over stale data)
    const pts = buildData(inputs);

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg
      .attr("width", W + margin.left + margin.right)
      .attr("height", H + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3
      .scalePoint()
      .domain(pts.map((d) => d.night))
      .range([0, W])
      .padding(0.42);

    const yMax = Math.max(10, ...pts.map((d) => d.hours)) + 1.8;
    const y = d3.scaleLinear().domain([0, yMax]).range([H, 0]);

    // Subtle horizontal grid lines
    [4, 6, 8, 10].forEach((v) => {
      g.append("line")
        .attr("x1", 0)
        .attr("y1", y(v))
        .attr("x2", W)
        .attr("y2", y(v))
        .attr("stroke", "#ede7dd")
        .attr("stroke-width", 1);
    });

    // ── Optimal zone (7–9h) ───────────────────────────────────────────────
    g.append("rect")
      .attr("x", 0)
      .attr("y", y(9))
      .attr("width", W)
      .attr("height", y(7) - y(9))
      .attr("fill", "rgba(90,138,95,0.07)")
      .attr("rx", 3);

    // 8h dashed reference line
    g.append("line")
      .attr("x1", 0)
      .attr("y1", y(OPTIMAL))
      .attr("x2", W)
      .attr("y2", y(OPTIMAL))
      .attr("stroke", "#5a8a5f")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "7 5")
      .attr("opacity", 0.45);

    // Optimal zone label — right side, vertically centered in the band
    g.append("text")
      .attr("x", W - 6)
      .attr("y", y(8) + 4)
      .attr("text-anchor", "end")
      .attr("font-size", 11)
      .attr("fill", "#5a8a5f")
      .attr("opacity", 0.72)
      .attr("font-family", "Caveat, cursive")
      .attr("font-weight", "600")
      .text("7–9h optimal");

    // ── Deficit fill area ─────────────────────────────────────────────────
    const areaGen = d3
      .area<(typeof pts)[0]>()
      .x((d) => x(d.night) ?? 0)
      .y0(y(OPTIMAL))
      .y1((d) => y(Math.min(d.hours, OPTIMAL)))
      .curve(d3.curveCatmullRom);

    g.append("path")
      .datum(pts)
      .attr("d", areaGen)
      .attr("fill", "rgba(217,95,59,0.10)")
      .attr("stroke", "none");

    // ── Main line ─────────────────────────────────────────────────────────
    const lineGen = d3
      .line<(typeof pts)[0]>()
      .x((d) => x(d.night) ?? 0)
      .y((d) => y(d.hours))
      .curve(d3.curveCatmullRom);

    const path = g
      .append("path")
      .datum(pts)
      .attr("d", lineGen)
      .attr("fill", "none")
      .attr("stroke", "#3d6fa8")
      .attr("stroke-width", 3)
      .attr("stroke-linecap", "round");

    const pathLength = (path.node() as SVGPathElement)?.getTotalLength() ?? 0;
    path
      .attr("stroke-dasharray", pathLength)
      .attr("stroke-dashoffset", pathLength)
      .transition()
      .duration(1000)
      .ease(d3.easeQuadInOut)
      .attr("stroke-dashoffset", 0);

    // ── Data points + labels ──────────────────────────────────────────────
    pts.forEach((d, i) => {
      const px = x(d.night) ?? 0;
      const py = y(d.hours);
      const isLast = i === pts.length - 1;
      const isLow = d.hours < 7;
      const dotColor = isLow ? "#d95f3b" : "#3d6fa8";

      // Dot
      g.append("circle")
        .attr("cx", px)
        .attr("cy", py)
        .attr("r", isLast ? 10 : 8)
        .attr("fill", dotColor)
        .attr("stroke", "white")
        .attr("stroke-width", isLast ? 3 : 2.5)
        .attr("opacity", 0)
        .transition()
        .duration(350)
        .delay(i * 160 + 700)
        .attr("opacity", 1);

      // Hours label — always above dot if there's room; otherwise below
      const labelAbove = py >= 34;
      const labelDy = labelAbove ? -26 : 34;

      g.append("text")
        .attr("x", px)
        .attr("y", py + labelDy)
        .attr("text-anchor", "middle")
        .attr("font-size", 15)
        .attr("fill", dotColor)
        .attr("font-weight", "700")
        .attr("font-family", "Caveat, cursive")
        .attr("opacity", 0)
        .text(`${d.hours}h`)
        .transition()
        .duration(300)
        .delay(i * 160 + 800)
        .attr("opacity", 1);

      // Deficit annotation — midpoint between dot and optimal line, offset right/left
      if (d.hours < OPTIMAL) {
        const deficit = OPTIMAL - d.hours;
        const defY = (py + y(OPTIMAL)) / 2 + 4;
        // Push right unless near right edge
        const nearRight = px > W * 0.72;
        const defX = nearRight ? px - 14 : px + 14;
        const anchor = nearRight ? "end" : "start";

        g.append("text")
          .attr("x", defX)
          .attr("y", defY)
          .attr("text-anchor", anchor)
          .attr("font-size", 11)
          .attr("fill", "#d95f3b")
          .attr("font-family", "Caveat, cursive")
          .attr("font-weight", "600")
          .attr("opacity", 0)
          .text(`−${deficit}h`)
          .transition()
          .duration(300)
          .delay(i * 160 + 930)
          .attr("opacity", 0.8);
      }
    });

    // ── Axes ──────────────────────────────────────────────────────────────
    // X-axis
    g.append("g")
      .attr("transform", `translate(0,${H})`)
      .call(d3.axisBottom(x).tickSize(0).tickPadding(18))
      .call((ax) => ax.select(".domain").remove())
      .call((ax) =>
        ax
          .selectAll("text")
          .style("fill", "#6b5c4a")
          .style("font-size", "13px")
          .style("font-family", "Caveat, cursive")
          .style("font-weight", "600")
          .attr("transform", "rotate(-10)")
          .attr("text-anchor", "end")
          .attr("dx", "-2px")
          .attr("dy", "6px")
      );

    // Y-axis
    g.append("g")
      .call(
        d3
          .axisLeft(y)
          .tickValues([4, 6, 8, 10])
          .tickSize(-W)
          .tickPadding(12)
      )
      .call((ax) => ax.select(".domain").remove())
      .call((ax) => ax.selectAll("line").style("stroke", "transparent"))
      .call((ax) =>
        ax
          .selectAll("text")
          .style("fill", "#9b8c7a")
          .style("font-size", "12px")
          .style("font-family", "Caveat, cursive")
          .style("font-weight", "600")
      );
  }, [inputs]);

  return (
    <div className="space-y-4">
      {/* ── Debt summary pill ──────────────────────────────────────────────── */}
      {totalDebt > 0 ? (
        <div style={{ textAlign: "center", paddingTop: 4 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(217,95,59,0.10)",
              border: "1px solid rgba(217,95,59,0.25)",
              borderRadius: 999,
              padding: "9px 22px",
              color: "#d95f3b",
              fontSize: 13,
              fontWeight: 700,
              fontFamily: "Caveat, cursive",
              letterSpacing: "0.02em",
            }}
          >
            <span style={{ fontSize: 15 }}>⏱</span>
            Total sleep deficit: {totalDebt.toFixed(1)}h over 4 nights
          </span>
        </div>
      ) : (
        <div style={{ textAlign: "center", paddingTop: 4 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(90,138,95,0.10)",
              border: "1px solid rgba(90,138,95,0.22)",
              borderRadius: 999,
              padding: "9px 22px",
              color: "#5a8a5f",
              fontSize: 13,
              fontWeight: 700,
              fontFamily: "Caveat, cursive",
            }}
          >
            <span style={{ fontSize: 15 }}>✓</span>
            No sleep deficit — all nights within optimal range
          </span>
        </div>
      )}

      {/* ── Chart ──────────────────────────────────────────────────────────── */}
      <div ref={containerRef} className="w-full">
        <svg
          ref={svgRef}
          className="w-full overflow-visible"
          style={{ minHeight: 320 }}
        />
      </div>

      {/* ── Interpretation ─────────────────────────────────────────────────── */}
      <p
        style={{
          fontSize: 12,
          color: "#9b8c7a",
          fontFamily: "var(--font-handwriting)",
          lineHeight: 1.65,
          margin: 0,
          paddingLeft: 12,
          borderLeft: "2px solid #e8dfd0",
        }}
      >
        {interpretation}
      </p>
    </div>
  );
}
