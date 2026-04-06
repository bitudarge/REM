"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface HeroBrainProps {
  sleepHours: number; // 3–10
  className?: string;
}

interface Node {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  layer: number; // 0=dim, 1=normal, 2=bright
}

export function HeroBrain({ sleepHours, className = "" }: HeroBrainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<Node[]>([]);
  const animRef = useRef<number>(0);
  const hoursRef = useRef(sleepHours);

  // Update hours ref without re-initializing
  useEffect(() => {
    hoursRef.current = sleepHours;
  }, [sleepHours]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;

    // Brain-shaped ellipse distribution
    function inBrainShape(x: number, y: number): boolean {
      const nx = (x - cx) / (W * 0.38);
      const ny = (y - cy) / (H * 0.35);
      // Slightly irregular brain ellipse
      return nx * nx + ny * ny < 1 + Math.sin(Math.atan2(ny, nx) * 3) * 0.05;
    }

    // Initialize nodes
    const NODE_COUNT = 70;
    nodesRef.current = [];
    let attempts = 0;
    while (nodesRef.current.length < NODE_COUNT && attempts < 2000) {
      attempts++;
      const x = cx + (Math.random() - 0.5) * W * 0.75;
      const y = cy + (Math.random() - 0.5) * H * 0.68;
      if (inBrainShape(x, y)) {
        nodesRef.current.push({
          x,
          y,
          r: Math.random() * 2.5 + 1,
          vx: (Math.random() - 0.5) * 0.15,
          vy: (Math.random() - 0.5) * 0.15,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.015 + 0.005,
          layer: Math.random() < 0.15 ? 2 : Math.random() < 0.5 ? 1 : 0,
        });
      }
    }

    let t = 0;

    function draw() {
      if (!ctx) return;
      const hours = hoursRef.current;

      // Activity intensity based on sleep hours (0.15 to 1.0)
      const activity = Math.max(0.15, Math.min(1, (hours - 3) / 7));

      ctx.clearRect(0, 0, W, H);

      // Background brain glow
      const glowR = Math.min(W, H) * 0.42;
      const glowAlpha = activity * 0.18;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
      grad.addColorStop(0, `rgba(59,130,246,${glowAlpha * 1.5})`);
      grad.addColorStop(0.5, `rgba(99,102,241,${glowAlpha * 0.8})`);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const nodes = nodesRef.current;

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 80) {
            const pulse = Math.sin(t * 2 + nodes[i].phase) * 0.5 + 0.5;
            const alpha = ((1 - dist / 80) * 0.25 * activity * pulse) *
              (nodes[i].layer === 2 || nodes[j].layer === 2 ? 1.5 : 1);
            ctx.strokeStyle = `rgba(96,165,250,${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const node of nodes) {
        const pulse = Math.sin(t * node.speed * 60 + node.phase);
        const alpha = (0.3 + pulse * 0.35 + (node.layer * 0.2)) * activity;
        const glowSize = node.r * (2 + pulse * 1.5) * (node.layer === 2 ? 2 : 1);

        // Glow
        if (node.layer > 0) {
          const nodeGrad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, glowSize * 3);
          const c = node.layer === 2 ? `rgba(34,211,238,${alpha * 0.4})` : `rgba(99,102,241,${alpha * 0.2})`;
          nodeGrad.addColorStop(0, c);
          nodeGrad.addColorStop(1, "transparent");
          ctx.fillStyle = nodeGrad;
          ctx.beginPath();
          ctx.arc(node.x, node.y, glowSize * 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Core dot
        const color = node.layer === 2
          ? `rgba(34,211,238,${alpha * 1.2})`
          : node.layer === 1
          ? `rgba(99,102,241,${alpha})`
          : `rgba(59,130,246,${alpha * 0.6})`;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r + (pulse * 0.5), 0, Math.PI * 2);
        ctx.fill();

        // Drift
        node.x += node.vx * activity;
        node.y += node.vy * activity;
        node.phase += node.speed;

        // Bounce inside brain shape
        if (!inBrainShape(node.x, node.y)) {
          node.vx *= -1;
          node.vy *= -1;
          node.x += node.vx * 2;
          node.y += node.vy * 2;
        }
      }

      // Scan line effect (subtle)
      const scanY = (t * 80) % (H + 40) - 20;
      const scanGrad = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
      scanGrad.addColorStop(0, "transparent");
      scanGrad.addColorStop(0.5, `rgba(59,130,246,${0.04 * activity})`);
      scanGrad.addColorStop(1, "transparent");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 30, W, 60);

      t += 0.016;
      animRef.current = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const glowOpacity = Math.max(0.1, (sleepHours - 3) / 7);

  return (
    <div className={`relative ${className}`}>
      {/* Outer glow rings */}
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{
          boxShadow: `0 0 ${glowOpacity * 120}px ${glowOpacity * 60}px rgba(59,130,246,${glowOpacity * 0.15})`,
        }}
        transition={{ duration: 0.6 }}
      />

      {/* Brain canvas */}
      <canvas
        ref={canvasRef}
        width={500}
        height={400}
        className="w-full h-full"
        style={{ mixBlendMode: "screen" }}
      />

      {/* Vignette overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(3,7,18,0.6) 100%)",
        }}
      />

      {/* Sleep label */}
      <motion.div
        className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center"
        animate={{ opacity: glowOpacity }}
      >
        <p className="text-xs text-brain-cyan/50 font-mono tracking-widest uppercase">
          {sleepHours < 6
            ? "Low neural activity"
            : sleepHours < 7.5
            ? "Moderate activity"
            : "High neural coherence"}
        </p>
      </motion.div>
    </div>
  );
}
