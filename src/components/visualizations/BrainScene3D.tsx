"use client";

import { useRef, useState, useMemo, Suspense, useCallback } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";

// ── Region definitions ────────────────────────────────────────────────────────

export interface BrainRegion {
  id: string;
  name: string;
  lobe: string;
  /** Position on / near the brain surface (not deep anatomical center) */
  markerPos: [number, number, number];
  color: string;
  isDeep: boolean;
  sleepRole: string;
  effects: string[];
}

export const BRAIN_REGIONS: BrainRegion[] = [
  {
    id: "prefrontal",
    name: "Prefrontal Cortex",
    lobe: "Frontal Lobe",
    markerPos: [0.1, 0.7, 2.05],
    color: "#e8734a",
    isDeep: false,
    sleepRole:
      "The most sleep-sensitive cortical region. Executive function, impulse control, and working memory degrade measurably after a single night of poor sleep — even when you feel 'fine'.",
    effects: ["Poor judgment", "Impulsive decisions", "Reduced working memory", "Difficulty focusing"],
  },
  {
    id: "hippocampus",
    name: "Hippocampus",
    lobe: "Temporal Lobe (medial)",
    markerPos: [1.9, -0.35, -0.15],
    color: "#9b59b6",
    isDeep: true,
    sleepRole:
      "During slow-wave sleep, the hippocampus replays the day's experiences and transfers them to the cortex for long-term storage. Sleep deprivation blocks this memory consolidation window entirely.",
    effects: ["Impaired new memory formation", "Trouble retaining facts", "Reduced learning capacity"],
  },
  {
    id: "amygdala",
    name: "Amygdala",
    lobe: "Temporal Lobe (medial)",
    markerPos: [1.95, -0.4, 0.65],
    color: "#d95f3b",
    isDeep: true,
    sleepRole:
      "Sleep-deprived brains show up to 60% more amygdala reactivity to negative images. The prefrontal cortex loses its ability to regulate amygdala responses, leading to emotional flooding.",
    effects: ["Emotional overreaction", "Heightened anxiety", "Mood instability", "Increased irritability"],
  },
  {
    id: "thalamus",
    name: "Thalamus",
    lobe: "Diencephalon (deep center)",
    markerPos: [0.5, 0.35, 1.5],
    color: "#3498db",
    isDeep: true,
    sleepRole:
      "The thalamus acts as the brain's sensory relay station. During deep sleep, it actively disconnects incoming signals — literally shutting the brain off from the outside world to allow restorative rest.",
    effects: [
      "Disrupted sensory gating",
      "Poor sleep spindle generation",
      "Fragmented sleep cycles",
    ],
  },
  {
    id: "hypothalamus",
    name: "Hypothalamus / SCN",
    lobe: "Diencephalon (deep)",
    markerPos: [0.2, -0.4, 1.7],
    color: "#27ae60",
    isDeep: true,
    sleepRole:
      "The suprachiasmatic nucleus (SCN) in the hypothalamus is your master biological clock. It controls the circadian rhythm that determines when adenosine builds up and when you feel sleepy.",
    effects: [
      "Disrupted circadian rhythm",
      "Difficulty initiating sleep",
      "Irregular sleep timing",
    ],
  },
  {
    id: "cerebellum",
    name: "Cerebellum",
    lobe: "Posterior Fossa",
    markerPos: [0.3, -2.12, -0.95],
    color: "#5a8a5f",
    isDeep: false,
    sleepRole:
      "Motor coordination and balance degrade measurably with sleep loss. The cerebellum coordinates fine motor control and adapts to new movement patterns — both highly sensitive to fatigue.",
    effects: [
      "Reduced coordination",
      "Slower reaction times",
      "Balance impairment",
      "Fine motor errors",
    ],
  },
];

// ── Brain geometry helpers ────────────────────────────────────────────────────

function createBrainGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 100, 76);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const baseColor = new THREE.Color();
  const blendColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const r = Math.sqrt(px * px + py * py + pz * pz);
    if (r < 0.0001) continue;

    // Normalized unit direction
    // Brain orientation: frontal lobe → +Z, top → +Y, right → +X
    const ux = px / r;
    const uy = py / r;
    const uz = pz / r;

    // Spherical coordinates (theta = horizontal, phi = 0 at top)
    const theta = Math.atan2(ux, uz);
    const phi = Math.acos(Math.max(-1, Math.min(1, uy)));

    // ── Base oval shape ──────────────────────────────────────────────────
    let rx = 2.24; // width (left-right)
    let ry = 1.84; // height (top-bottom)
    let rz = 2.08; // depth (front-back)

    // Flatten the very bottom (brainstem base)
    if (uy < -0.52) {
      const t = (-uy - 0.52) / 0.48;
      ry *= 1 - t * 0.28;
    }
    // Slightly narrow at top peak
    if (uy > 0.72) {
      const t = (uy - 0.72) / 0.28;
      rx *= 1 - t * 0.22;
      rz *= 1 - t * 0.12;
    }
    // Occipital protrusion (back-bottom bulge)
    if (uz < -0.4 && uy < 0.0) {
      rz += 0.12 * Math.max(0, -uz - 0.4) * Math.max(0, -uy);
    }

    // ── Gyri displacement (layered sinusoids) ────────────────────────────
    // Fine layers create the ridged brain texture
    const g1 = 0.138 * Math.sin(4.3 * theta + 0.42) * Math.cos(2.9 * phi - 0.28);
    const g2 = 0.082 * Math.sin(8.6 * theta - 1.18) * Math.cos(5.6 * phi + 0.88);
    const g3 = 0.048 * Math.sin(14.1 * theta + 2.65) * Math.cos(9.4 * phi - 1.12);
    const g4 = 0.026 * Math.cos(20.5 * theta - 0.72) * Math.sin(14.8 * phi + 2.08);
    const g5 = 0.015 * Math.sin(28.0 * theta + 1.35) * Math.cos(20.0 * phi - 0.58);
    const g6 = 0.009 * Math.cos(38.0 * theta - 2.1) * Math.sin(27.0 * phi + 1.4);
    const gyri = g1 + g2 + g3 + g4 + g5 + g6;

    // ── Major sulci (deeper grooves between lobes) ───────────────────────
    // Central sulcus: separates frontal from parietal
    const centralSulcus =
      -0.065 *
      Math.exp(-Math.pow((theta - 1.08) * 3.4, 2)) *
      Math.exp(-Math.pow(phi - 1.22, 2) * 3.8);

    // Lateral fissure (Sylvian): separates temporal from parietal/frontal
    const lateralFissure =
      -0.085 *
      Math.exp(-Math.pow(phi - 1.70, 2) * 7.0) *
      (1 - Math.abs(uz) * 0.4);

    // Parieto-occipital sulcus
    const parietoOcc =
      -0.052 *
      Math.exp(-Math.pow((uz + 0.45) * 3.2, 2)) *
      Math.exp(-Math.pow(uy - 0.45, 2) * 5.5);

    const sulcal = centralSulcus + lateralFissure + parietoOcc;

    // ── Longitudinal fissure (inter-hemispheric groove along top) ─────────
    const longFissure =
      0.24 * Math.exp(-ux * ux * 20) * Math.max(0, uy - 0.28);

    // ── Final position ────────────────────────────────────────────────────
    const totalDisp = gyri + sulcal;
    pos.setXYZ(
      i,
      ux * (rx + totalDisp) - ux * longFissure,
      uy * (ry + totalDisp) - longFissure * 0.52,
      uz * (rz + totalDisp)
    );

    // ── Vertex color by lobe zone ────────────────────────────────────────
    // Base: warm peach skin tone
    baseColor.setRGB(0.94, 0.76, 0.57);

    // Frontal lobe (positive z) → more orange
    if (uz > 0.22) {
      blendColor.setRGB(0.92, 0.64, 0.33);
      baseColor.lerp(blendColor, Math.min(1, (uz - 0.22) * 1.3));
    }
    // Occipital lobe (negative z) → slightly olive
    if (uz < -0.28) {
      blendColor.setRGB(0.80, 0.73, 0.48);
      baseColor.lerp(blendColor, Math.min(1, (-uz - 0.28) * 1.1));
    }
    // Temporal (bottom + sides) → slightly rose
    if (uy < -0.26 && Math.abs(ux) > 0.18) {
      blendColor.setRGB(0.87, 0.58, 0.58);
      baseColor.lerp(blendColor, Math.min(1, (-uy - 0.26) * 1.4));
    }
    // Parietal (top-middle) → slightly golden
    if (uy > 0.32 && Math.abs(uz) < 0.65) {
      blendColor.setRGB(0.84, 0.73, 0.46);
      baseColor.lerp(blendColor, Math.min(1, (uy - 0.32) * 1.3));
    }

    // Valley darkening: sulci and deep gyri grooves are darker (realistic)
    const valleyDepth = Math.max(0, -totalDisp) * 0.65;
    baseColor.multiplyScalar(1 - valleyDepth * 0.38);

    colors[i * 3] = baseColor.r;
    colors[i * 3 + 1] = baseColor.g;
    colors[i * 3 + 2] = baseColor.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function createCerebellumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 64, 48);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const r = Math.sqrt(px * px + py * py + pz * pz);
    if (r < 0.0001) continue;

    const ux = px / r, uy = py / r, uz = pz / r;
    const phi = Math.acos(Math.max(-1, Math.min(1, uy)));

    // Dense horizontal folia
    const folia =
      0.058 * Math.cos(13 * phi + 0.45) +
      0.028 * Math.cos(24 * phi - 0.9) +
      0.014 * Math.cos(38 * phi + 1.2) +
      0.008 * Math.cos(55 * phi - 0.4);

    pos.setXYZ(
      i,
      ux * (1.06 + folia),
      uy * (0.64 + folia * 0.42),
      uz * (0.74 + folia * 0.75)
    );

    c.setRGB(0.88, 0.71, 0.54);
    const valley = Math.max(0, -folia) * 1.1;
    c.multiplyScalar(1 - valley * 0.28);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

// ── Brain mesh ────────────────────────────────────────────────────────────────

function BrainMesh({ isXRay }: { isXRay: boolean }) {
  const geo = useMemo(() => createBrainGeometry(), []);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(() => {
    const mat = matRef.current;
    if (!mat) return;
    const target = isXRay ? 0.11 : 1.0;
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, target, 0.09);
    mat.depthWrite = mat.opacity > 0.85;
  });

  return (
    <mesh geometry={geo} renderOrder={isXRay ? -1 : 0}>
      <meshStandardMaterial
        ref={matRef}
        vertexColors
        roughness={0.66}
        metalness={0.03}
        transparent
        opacity={1}
      />
    </mesh>
  );
}

// ── Cerebellum mesh ───────────────────────────────────────────────────────────

function CerebellumMesh({
  isSelected,
  onClick,
}: {
  isSelected: boolean;
  onClick: () => void;
}) {
  const geo = useMemo(() => createCerebellumGeometry(), []);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const [hov, setHov] = useState(false);

  useFrame(() => {
    const mat = matRef.current;
    if (!mat) return;
    const target = isSelected ? 0.25 : hov ? 0.12 : 0;
    mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, target, 0.1);
  });

  return (
    <mesh
      position={[0.28, -2.12, -0.98]}
      geometry={geo}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHov(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHov(false);
        document.body.style.cursor = "default";
      }}
    >
      <meshStandardMaterial
        ref={matRef}
        vertexColors
        roughness={0.66}
        metalness={0.03}
        emissive={new THREE.Color("#5a8a5f")}
        emissiveIntensity={0}
      />
    </mesh>
  );
}

// ── Brainstem ─────────────────────────────────────────────────────────────────

function BrainstemMesh() {
  return (
    <mesh position={[0, -2.6, 0.38]} rotation={[0.16, 0, 0]}>
      <cylinderGeometry args={[0.21, 0.32, 1.05, 16]} />
      <meshStandardMaterial color="#e8b890" roughness={0.7} metalness={0.02} />
    </mesh>
  );
}

// ── Region marker ─────────────────────────────────────────────────────────────

function RegionMarker({
  region,
  isActive,
  onSelect,
}: {
  region: BrainRegion;
  isActive: boolean;
  onSelect: () => void;
}) {
  const dotRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const [hov, setHov] = useState(false);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const dot = dotRef.current;
    const halo = haloRef.current;
    if (!dot || !halo) return;

    const targetDotScale = isActive
      ? 1.0 + Math.sin(t * 3.2) * 0.14
      : hov
      ? 0.95
      : 0.72;
    dot.scale.setScalar(
      THREE.MathUtils.lerp(dot.scale.x, targetDotScale, 0.14)
    );

    const targetHaloScale = isActive
      ? 2.0 + Math.sin(t * 3.2) * 0.18
      : hov
      ? 1.5
      : 0;
    halo.scale.setScalar(
      THREE.MathUtils.lerp(halo.scale.x, targetHaloScale, 0.1)
    );

    // Update dot emissive
    const mat = dot.material as THREE.MeshStandardMaterial;
    if (mat) {
      const targetEmissive = isActive ? 0.55 : hov ? 0.28 : 0.08;
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        mat.emissiveIntensity,
        targetEmissive,
        0.12
      );
    }
  });

  return (
    <group position={region.markerPos}>
      {/* Glow halo */}
      <mesh ref={haloRef} scale={0}>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshBasicMaterial
          color={region.color}
          transparent
          opacity={0.18}
          depthWrite={false}
        />
      </mesh>

      {/* Main dot */}
      <mesh
        ref={dotRef}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHov(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHov(false);
          document.body.style.cursor = "default";
        }}
      >
        <sphereGeometry args={[0.155, 20, 14]} />
        <meshStandardMaterial
          color={region.color}
          emissive={new THREE.Color(region.color)}
          emissiveIntensity={0.08}
          roughness={0.28}
          metalness={0.12}
        />
      </mesh>

      {/* Point light when active */}
      {isActive && (
        <pointLight color={region.color} intensity={1.4} distance={3.5} />
      )}

      {/* HTML label */}
      {(isActive || hov) && (
        <Html distanceFactor={9} style={{ pointerEvents: "none" }}>
          <div
            style={{
              background: "rgba(42,33,24,0.92)",
              color: region.color,
              padding: "4px 10px 4px 8px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 700,
              fontFamily: "Caveat, cursive",
              whiteSpace: "nowrap",
              border: `1px solid ${region.color}50`,
              backdropFilter: "blur(6px)",
              userSelect: "none",
            }}
          >
            {region.name}
          </div>
        </Html>
      )}
    </group>
  );
}

// ── Scene ─────────────────────────────────────────────────────────────────────

function Scene({
  activeRegionId,
  onRegionSelect,
}: {
  activeRegionId: string | null;
  onRegionSelect: (id: string | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [interacted, setInteracted] = useState(false);

  const activeRegion = BRAIN_REGIONS.find((r) => r.id === activeRegionId) ?? null;
  const isXRay = activeRegion?.isDeep === true;

  // Gentle auto-rotate until user drags
  useFrame((_, delta) => {
    if (!groupRef.current || interacted) return;
    groupRef.current.rotation.y += delta * 0.16;
  });

  const handleRegionSelect = useCallback(
    (id: string) => {
      onRegionSelect(activeRegionId === id ? null : id);
    },
    [activeRegionId, onRegionSelect]
  );

  return (
    <>
      {/* Lights */}
      <ambientLight intensity={0.52} />
      <directionalLight position={[4.5, 8, 5.5]} intensity={1.15} castShadow />
      <directionalLight position={[-4, -2, -4]} intensity={0.26} color="#c8d4f0" />
      <pointLight position={[0, 5, 5]} intensity={0.45} color="#ffe8d0" />
      <pointLight position={[0, -4, -5]} intensity={0.18} color="#d0e8ff" />

      <group ref={groupRef}>
        <BrainMesh isXRay={isXRay} />
        <CerebellumMesh
          isSelected={activeRegionId === "cerebellum"}
          onClick={() => handleRegionSelect("cerebellum")}
        />
        <BrainstemMesh />

        {BRAIN_REGIONS.filter((r) => r.id !== "cerebellum").map((region) => (
          <RegionMarker
            key={region.id}
            region={region}
            isActive={activeRegionId === region.id}
            onSelect={() => handleRegionSelect(region.id)}
          />
        ))}
      </group>

      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={4.5}
        maxDistance={11}
        onStart={() => setInteracted(true)}
      />
    </>
  );
}

// ── Export ────────────────────────────────────────────────────────────────────

interface BrainScene3DProps {
  activeRegionId: string | null;
  onRegionSelect: (id: string | null) => void;
}

export function BrainScene3D({ activeRegionId, onRegionSelect }: BrainScene3DProps) {
  return (
    <Canvas
      camera={{ position: [2.8, 1.4, 6.8], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <Suspense fallback={null}>
        <Scene activeRegionId={activeRegionId} onRegionSelect={onRegionSelect} />
      </Suspense>
    </Canvas>
  );
}
