"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { SleepScores } from "@/types/sleep";
import sleepStats from "@/../public/data/sleep_stats.json";

interface CompareChartProps {
  userScores: SleepScores;
  baselineScores: SleepScores;
  recoveryScores?: SleepScores;
  showRecovery?: boolean;
}

const METRICS = [
  { key: "vigilance" as keyof SleepScores, label: "Vigilance", color: "#d95f3b" },
  { key: "memory" as keyof SleepScores, label: "Memory", color: "#3d6fa8" },
  { key: "moodStability" as keyof SleepScores, label: "Mood", color: "#d4788a" },
  { key: "reactionTime" as keyof SleepScores, label: "Reaction", color: "#5a8a5f" },
];

export function CompareChart({
  userScores,
  baselineScores,
  recoveryScores,
  showRecovery = false,
}: CompareChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const containerW = containerRef.current.offsetWidth || 500;
    const margin = { top: 20, right: 30, bottom: 40, left: 60 };
    const W = Math.min(containerW, 580) - margin.left - margin.right;
    const H = 220 - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg
      .attr("width", W + margin.left + margin.right)
      .attr("height", H + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const groups = METRICS.map((m) => m.label);
    const seriesNames = showRecovery && recoveryScores
      ? ["You", "Rested Baseline", "Recovery (+8h)"]
      : ["You", "Rested Baseline"];

    const x0 = d3.scaleBand().domain(groups).range([0, W]).paddingInner(0.25);
    const x1 = d3.scaleBand().domain(seriesNames).range([0, x0.bandwidth()]).padding(0.08);
    const y = d3.scaleLinear().domain([0, 110]).range([H, 0]);

    // Grid lines
    for (let v = 0; v <= 100; v += 25) {
      g.append("line")
        .attr("x1", 0).attr("y1", y(v)).attr("x2", W).attr("y2", y(v))
        .attr("stroke", "#f0ebe3").attr("stroke-width", 1);
      g.append("text")
        .attr("x", -8).attr("y", y(v) + 4)
        .attr("text-anchor", "end").attr("font-size", 9).attr("fill", "#9b8c7a")
        .text(v);
    }

    // Bars
    METRICS.forEach((metric, mi) => {
      const groupX = x0(metric.label) ?? 0;
      const dataPoints = [
        { series: "You", value: userScores[metric.key] as number },
        { series: "Rested Baseline", value: baselineScores[metric.key] as number },
        ...(showRecovery && recoveryScores
          ? [{ series: "Recovery (+8h)", value: recoveryScores[metric.key] as number }]
          : []),
      ];

      dataPoints.forEach(({ series, value }, si) => {
        const barX = groupX + (x1(series) ?? 0);
        const barW = x1.bandwidth();
        const barH = H - y(value);
        const barY = y(value);
        const colors: Record<string, string> = {
          "You": metric.color,
          "Rested Baseline": "#d4c9b8",
          "Recovery (+8h)": "#5a8a5f",
        };
        const barColor = colors[series] ?? metric.color;

        g.append("rect")
          .attr("x", barX).attr("y", H)
          .attr("width", barW).attr("height", 0)
          .attr("rx", 4).attr("fill", barColor)
          .attr("opacity", series === "You" ? 0.9 : 0.5)
          .transition().duration(650).delay(mi * 80 + si * 60)
          .ease(d3.easeBackOut.overshoot(0.7))
          .attr("y", barY).attr("height", barH);

        if (si === 0) {
          g.append("text")
            .attr("x", barX + barW / 2).attr("y", barY - 5)
            .attr("text-anchor", "middle").attr("font-size", 10)
            .attr("fill", metric.color).attr("font-weight", "700")
            .attr("font-family", "Caveat, cursive")
            .attr("opacity", 0).text(Math.round(value))
            .transition().delay(mi * 80 + si * 60 + 500).attr("opacity", 0.9);
        }
      });
    });

    g.append("g")
      .attr("transform", `translate(0,${H})`)
      .call(d3.axisBottom(x0).tickSize(0).tickPadding(10))
      .call((ax) => ax.select(".domain").remove())
      .call((ax) => ax.selectAll("text")
        .style("fill", "#6b5c4a").style("font-size", "11px").style("font-weight", "600")
        .style("font-family", "Caveat, cursive"));
  }, [userScores, baselineScores, recoveryScores, showRecovery]);

  return (
    <div ref={containerRef} className="space-y-3">
      <div className="flex items-center gap-5 text-xs flex-wrap" style={{ color: "#9b8c7a" }}>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded" style={{ background: "#d95f3b", opacity: 0.9 }} />
          <span style={{ fontFamily: "var(--font-handwriting)" }}>Your scores</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded" style={{ background: "#d4c9b8", opacity: 0.6 }} />
          <span style={{ fontFamily: "var(--font-handwriting)" }}>Rested baseline (8h)</span>
        </div>
        {showRecovery && (
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded" style={{ background: "#5a8a5f" }} />
            <span style={{ fontFamily: "var(--font-handwriting)" }}>Recovery (+8h tonight)</span>
          </div>
        )}
      </div>
      <svg ref={svgRef} className="w-full overflow-visible" />
    </div>
  );
}

// ─── Radar Chart ──────────────────────────────────────────────────────────────

interface RadarChartProps {
  userScores: SleepScores;
  baselineScores: SleepScores;
}

export function RadarChart({ userScores, baselineScores }: RadarChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const W = 300, H = 300, cx = W / 2, cy = H / 2, r = 100;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("width", W).attr("height", H).attr("viewBox", `0 0 ${W} ${H}`);

    // Only 4 axes (no overallWellbeing for clarity)
    const metrics = [
      { key: "vigilance" as keyof SleepScores, label: "Vigilance" },
      { key: "memory" as keyof SleepScores, label: "Memory" },
      { key: "moodStability" as keyof SleepScores, label: "Mood" },
      { key: "reactionTime" as keyof SleepScores, label: "Reaction" },
    ];
    const n = metrics.length;

    function getCoords(value: number, i: number, maxR: number) {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      const rr = (value / 100) * maxR;
      return { x: cx + rr * Math.cos(angle), y: cy + rr * Math.sin(angle) };
    }

    // Grid rings
    [25, 50, 75, 100].forEach((pct) => {
      const pts = metrics.map((_, i) => getCoords(pct, i, r));
      svg.append("polygon")
        .attr("points", pts.map((p) => `${p.x},${p.y}`).join(" "))
        .attr("fill", pct === 100 ? "#f5f0e8" : "none")
        .attr("stroke", "#e8dfd0").attr("stroke-width", 1);

      if (pct < 100) {
        svg.append("text")
          .attr("x", cx + 4).attr("y", cy - (pct / 100) * r - 3)
          .attr("font-size", 7).attr("fill", "#c4b8a8")
          .attr("font-family", "JetBrains Mono, monospace")
          .text(pct);
      }
    });

    // Axis lines
    metrics.forEach((_, i) => {
      const end = getCoords(100, i, r);
      svg.append("line")
        .attr("x1", cx).attr("y1", cy).attr("x2", end.x).attr("y2", end.y)
        .attr("stroke", "#e8dfd0").attr("stroke-width", 1);
    });

    // Baseline polygon — blue dashed
    const basePts = metrics.map((m, i) => getCoords(baselineScores[m.key] as number, i, r));
    svg.append("polygon")
      .attr("points", basePts.map((p) => `${p.x},${p.y}`).join(" "))
      .attr("fill", "rgba(61,111,168,0.08)")
      .attr("stroke", "#3d6fa8")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "5 3");

    // User polygon — coral at 30% opacity
    const userPts = metrics.map((m, i) => getCoords(userScores[m.key] as number, i, r));
    svg.append("polygon")
      .attr("points", userPts.map((p) => `${p.x},${p.y}`).join(" "))
      .attr("fill", "rgba(217,95,59,0.30)")
      .attr("stroke", "#d95f3b")
      .attr("stroke-width", 2);

    // User dots
    userPts.forEach((p, i) => {
      svg.append("circle").attr("cx", p.x).attr("cy", p.y).attr("r", 5)
        .attr("fill", "#d95f3b").attr("stroke", "white").attr("stroke-width", 1.5);
    });

    // Axis labels (Caveat)
    metrics.forEach((m, i) => {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      const lx = cx + (r + 24) * Math.cos(angle);
      const ly = cy + (r + 24) * Math.sin(angle);
      svg.append("text")
        .attr("x", lx).attr("y", ly + 4)
        .attr("text-anchor", "middle").attr("font-size", 12)
        .attr("fill", "#6b5c4a").attr("font-weight", "600")
        .attr("font-family", "Caveat, cursive")
        .text(m.label);
    });
  }, [userScores, baselineScores]);

  return (
    <div className="flex flex-col items-center gap-3">
      <svg ref={svgRef} className="mx-auto" />
      <div className="flex items-center gap-4 text-xs" style={{ color: "#9b8c7a" }}>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-0.5" style={{ background: "#d95f3b" }} />
          <span style={{ fontFamily: "var(--font-handwriting)" }}>You</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-0.5 border-t border-dashed" style={{ borderColor: "#3d6fa8" }} />
          <span style={{ fontFamily: "var(--font-handwriting)" }}>Rested baseline</span>
        </div>
      </div>
    </div>
  );
}

// ─── Lollipop Chart (country sleep) ──────────────────────────────────────────

export function LollipopChart() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    // Sort ascending
    const data = [...sleepStats.averageSleepByCountry].sort((a, b) => a.avg_hours - b.avg_hours);

    const containerW = containerRef.current.offsetWidth || 320;
    const margin = { top: 12, right: 48, bottom: 28, left: 88 };
    const W = Math.min(containerW, 380) - margin.left - margin.right;
    const H = data.length * 28;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("width", W + margin.left + margin.right)
       .attr("height", H + margin.top + margin.bottom);

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain([5.5, 9]).range([0, W]);
    const y = d3.scaleBand().domain(data.map((d) => d.country)).range([0, H]).padding(0.4);

    // 7h baseline reference
    g.append("line")
      .attr("x1", x(7)).attr("y1", 0).attr("x2", x(7)).attr("y2", H)
      .attr("stroke", "#5a8a5f").attr("stroke-width", 1).attr("stroke-dasharray", "4 3").attr("opacity", 0.5);

    g.append("text")
      .attr("x", x(7)).attr("y", -4)
      .attr("text-anchor", "middle").attr("font-size", 8).attr("fill", "#5a8a5f")
      .attr("font-family", "Caveat, cursive").text("7h");

    // Tooltip group
    const tooltip = g.append("g").style("opacity", 0).style("pointer-events", "none");
    tooltip.append("rect").attr("rx", 5).attr("fill", "#fffef9").attr("stroke", "#e8dfd0").attr("stroke-width", 1);
    tooltip.append("text").attr("class", "tt").attr("font-size", 10).attr("fill", "#6b5c4a")
      .attr("font-family", "JetBrains Mono, monospace");

    data.forEach((d, i) => {
      const cy = (y(d.country) ?? 0) + y.bandwidth() / 2;
      const barColor = d.avg_hours >= 7 ? "#5a8a5f" : d.avg_hours >= 6.5 ? "#e8c040" : "#d95f3b";

      // Stem from baseline (7h) to value
      g.append("line")
        .attr("x1", x(7)).attr("y1", cy)
        .attr("x2", x(7)).attr("y2", cy)
        .attr("stroke", barColor).attr("stroke-width", 2).attr("opacity", 0.7)
        .transition().duration(500).delay(i * 50)
        .attr("x2", x(d.avg_hours));

      // Dot
      const dot = g.append("circle")
        .attr("cx", x(7)).attr("cy", cy).attr("r", 7)
        .attr("fill", barColor).attr("stroke", "white").attr("stroke-width", 1.5)
        .attr("cursor", "pointer")
        .transition().duration(500).delay(i * 50)
        .attr("cx", x(d.avg_hours));

      // Hours label
      g.append("text")
        .attr("x", x(d.avg_hours) + (d.avg_hours >= 7 ? 12 : -12))
        .attr("y", cy + 4)
        .attr("text-anchor", d.avg_hours >= 7 ? "start" : "end")
        .attr("font-size", 10).attr("fill", barColor)
        .attr("font-family", "JetBrains Mono, monospace")
        .attr("font-weight", "600")
        .attr("opacity", 0)
        .text(`${d.avg_hours}h`)
        .transition().delay(i * 50 + 400).attr("opacity", 1);

      // Hover interaction circle (invisible, larger hit area)
      g.append("circle")
        .attr("cx", x(d.avg_hours)).attr("cy", cy).attr("r", 12)
        .attr("fill", "transparent")
        .attr("cursor", "pointer")
        .on("mouseover", function() {
          d3.select(this.parentNode as Element).selectAll(`circle:not([fill='transparent'])`).filter(function(_, idx) { return idx === i; })
            .attr("r", 10);

          const label = `${d.country}: ${d.avg_hours}h avg`;
          const ttext = tooltip.select("text.tt");
          ttext.text(label);
          const twidth = (ttext.node() as SVGTextElement)?.getComputedTextLength() ?? 80;
          const boxW = twidth + 14, boxH = 22;
          let tx = x(d.avg_hours) - boxW / 2;
          if (tx < 0) tx = 0;
          if (tx + boxW > W) tx = W - boxW;
          const ty = cy - boxH - 6;
          tooltip.select("rect").attr("x", tx).attr("y", ty).attr("width", boxW).attr("height", boxH);
          ttext.attr("x", tx + 7).attr("y", ty + 14.5);
          tooltip.style("opacity", 1);
        })
        .on("mouseout", function() {
          d3.select(this.parentNode as Element).selectAll("circle").attr("r", function() {
            return (d3.select(this).attr("fill") === "transparent") ? 12 : 7;
          });
          tooltip.style("opacity", 0);
        });
    });

    // Country labels (Y axis)
    g.append("g")
      .call(d3.axisLeft(y).tickSize(0).tickPadding(8))
      .call((ax) => ax.select(".domain").remove())
      .call((ax) => ax.selectAll("text")
        .style("fill", "#6b5c4a").style("font-size", "11px")
        .style("font-family", "Caveat, cursive").style("font-weight", "600"));

    // X axis
    g.append("g")
      .attr("transform", `translate(0,${H})`)
      .call(d3.axisBottom(x).tickValues([6, 7, 8, 9]).tickFormat((d) => `${d}h`).tickSize(0).tickPadding(8))
      .call((ax) => ax.select(".domain").remove())
      .call((ax) => ax.selectAll("text").style("fill", "#9b8c7a").style("font-size", "10px").style("font-family", "Caveat, cursive"));
  }, []);

  return (
    <div ref={containerRef} className="w-full">
      <p className="text-sm font-bold mb-3" style={{ color: "#2a2118", fontFamily: "var(--font-display)", fontVariationSettings: "'opsz' 72" }}>
        Average sleep by country
      </p>
      <svg ref={svgRef} className="w-full overflow-visible" />
      <p className="text-xs italic mt-2" style={{ color: "#c4b8a8", fontFamily: "var(--font-handwriting)" }}>
        Source: illustrative survey values
      </p>
    </div>
  );
}
