
import { useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

const C = {
  pearl: "#F8F4F5",
  porcelain: "#E9DFE3",
  silver: "#C5BBC1",
  chrome: "#929098",
  crimson: "#B4233B",
  ruby: "#791B31",
  graphite: "#4D444A",
};

const NODES = [
  { id: 0, name: "Institution Profile", type: "Institutional Record", status: "Verified", position: [0, 0, 0], summary: "The institution's core identity and registered details.", findings: ["Identity record available", "Core institutional claims mapped"] },
  { id: 1, name: "Registration Certificate", type: "Legal Document", status: "Verified", position: [-1.8, 1.1, 0.5], summary: "Registration evidence supporting the institution's legal identity.", findings: ["Registration details available", "Linked to institutional identity"] },
  { id: 2, name: "Accreditation Record", type: "Accreditation", status: "Under Review", position: [1.7, 1.2, -0.4], summary: "Accreditation information associated with the institution.", findings: ["Accreditation claim identified", "Supporting evidence requires review"] },
  { id: 3, name: "Faculty Register", type: "Personnel Record", status: "Verified", position: [-2.1, -0.4, -0.6], summary: "Faculty information linked to the submitted institutional records.", findings: ["Faculty record represented", "Cross-document relationship mapped"] },
  { id: 4, name: "Infrastructure Report", type: "Infrastructure Evidence", status: "Under Review", position: [2.1, -0.4, 0.7], summary: "Infrastructure claims and their supporting evidence.", findings: ["Infrastructure claim identified", "Evidence relationship mapped"] },
  { id: 5, name: "Financial Statement", type: "Financial Evidence", status: "Verified", position: [-0.8, 2.0, -0.8], summary: "Financial information associated with the application.", findings: ["Financial record represented", "Related claims connected"] },
  { id: 6, name: "Compliance Declaration", type: "Declaration", status: "Needs Attention", position: [0.8, -1.8, -0.5], summary: "A declaration containing compliance-related claims.", findings: ["Compliance claim identified", "Manual review recommended"] },
  { id: 7, name: "Application Form", type: "Application", status: "Verified", position: [0.1, 0.8, 1.6], summary: "Primary application containing claims that reference other evidence.", findings: ["Application represented", "Related records linked"] },
  { id: 8, name: "Address Proof", type: "Identity Evidence", status: "Verified", position: [-2.5, 1.7, -0.4], summary: "Evidence associated with the institution's registered address.", findings: ["Address evidence represented", "Identity relationship mapped"] },
  { id: 9, name: "Inspection Report", type: "Inspection Evidence", status: "Under Review", position: [2.6, 1.7, 0.5], summary: "Inspection findings linked to institutional claims.", findings: ["Inspection record represented", "Supporting details require review"] },
  { id: 10, name: "Staff Declaration", type: "Declaration", status: "Needs Attention", position: [-2.5, -1.5, 0.7], summary: "A staff-related declaration connected to personnel records.", findings: ["Declaration represented", "Cross-check recommended"] },
  { id: 11, name: "Equipment Inventory", type: "Asset Record", status: "Verified", position: [2.6, -1.4, -0.6], summary: "Equipment information associated with infrastructure evidence.", findings: ["Asset record represented", "Infrastructure relationship mapped"] },
  { id: 12, name: "Supporting Annexure", type: "Supporting Document", status: "Verified", position: [-0.4, -0.2, -1.8], summary: "Supplementary evidence connected to the application.", findings: ["Supporting document represented", "Claim relationships mapped"] },
];

const EDGES = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
  [1, 8], [1, 7], [1, 5], [2, 9], [2, 7], [2, 5],
  [3, 10], [3, 7], [3, 6], [4, 11], [4, 7], [4, 9],
  [5, 7], [5, 8], [6, 10], [6, 12], [7, 8], [7, 9],
  [7, 10], [7, 11], [7, 12], [8, 12], [9, 11],
  [10, 12], [2, 4], [1, 3], [3, 12], [5, 12],
];

function makeConnections(selectedId) {
  if (selectedId === null) {
    return { connected: new Set(), activeEdges: new Set() };
  }

  const connected = new Set([selectedId]);
  const activeEdges = new Set();

  EDGES.forEach(([a, b], index) => {
    if (a === selectedId || b === selectedId) {
      connected.add(a);
      connected.add(b);
      activeEdges.add(index);
    }
  });

  return { connected, activeEdges };
}

function NetworkEdges({ selectedId, rotationRef }) {
  const geometry = useMemo(() => {
    const points = [];

    EDGES.forEach(([a, b]) => {
      points.push(...NODES[a].position, ...NODES[b].position);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    return geo;
  }, []);

  const { activeEdges } = makeConnections(selectedId);

  return (
    <group ref={rotationRef}>
      {EDGES.map(([a, b], i) => {
        const active = activeEdges.has(i);
        const selected = selectedId !== null;

        return (
          <line key={`${a}-${b}`}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={2}
                array={new Float32Array([
                  ...NODES[a].position,
                  ...NODES[b].position,
                ])}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial
              color={active ? C.crimson : C.silver}
              transparent
              opacity={active ? 0.95 : selected ? 0.07 : 0.36}
              depthWrite={false}
            />
          </line>
        );
      })}
    </group>
  );
}

function EvidenceNode({ node, selectedId, onSelect, rotationRef }) {
  const meshRef = useMemo(() => ({ current: null }), []);
  const selected = selectedId === node.id;
  const { connected } = makeConnections(selectedId);
  const linked = connected.has(node.id);
  const dimmed = selectedId !== null && !linked;
  const attention = node.status === "Needs Attention";

  useFrame(({ clock }) => {
    if (!meshRef.current) return;

    const pulse = 1 + Math.sin(clock.elapsedTime * 3.2 + node.id) * 0.06;
    const target = selected ? 1.48 : linked ? 1.16 : 1;

    meshRef.current.scale.setScalar(
      THREE.MathUtils.lerp(
        meshRef.current.scale.x,
        target * (selected ? pulse : 1),
        0.12
      )
    );
  });

  return (
    <group position={node.position}>
      {linked && (
        <mesh>
          <sphereGeometry args={[selected ? 0.25 : 0.19, 24, 24]} />
          <meshBasicMaterial
            color={C.crimson}
            transparent
            opacity={selected ? 0.15 : 0.07}
          />
        </mesh>
      )}

      <mesh
        ref={meshRef}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(node.id);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[selected ? 0.135 : 0.105, 32, 32]} />
        <meshPhysicalMaterial
          color={selected || attention ? C.crimson : linked ? C.porcelain : C.pearl}
          emissive={selected || (linked && attention) ? C.crimson : linked ? C.porcelain : C.silver}
          emissiveIntensity={selected ? 2.2 : linked ? 0.8 : 0.22}
          metalness={0.45}
          roughness={0.17}
          clearcoat={1}
          clearcoatRoughness={0.08}
          transparent
          opacity={dimmed ? 0.22 : 1}
        />
      </mesh>

      <mesh scale={selected ? 1.8 : linked ? 1.4 : 1}>
        <sphereGeometry args={[0.105, 24, 24]} />
        <meshBasicMaterial
          color={selected || (linked && attention) ? C.crimson : C.porcelain}
          transparent
          opacity={selected ? 0.22 : linked ? 0.12 : 0.035}
          depthWrite={false}
        />
      </mesh>

      {selected && (
        <pointLight color={C.crimson} intensity={1.5} distance={2.2} />
      )}
    </group>
  );
}

function OrbitalRings() {
  return (
    <group rotation={[0.8, 0.3, -0.4]}>
      {[1.2, 1.55, 1.9].map((radius, i) => (
        <mesh key={radius} rotation={[i * 0.65, i * 0.4, i * 0.28]}>
          <torusGeometry args={[radius, 0.003, 8, 180]} />
          <meshBasicMaterial
            color={i === 1 ? C.crimson : C.silver}
            transparent
            opacity={i === 1 ? 0.34 : 0.22}
          />
        </mesh>
      ))}
    </group>
  );
}

function GraphScene({ selectedId, onSelect }) {
  const groupRef = useMemo(() => ({ current: null }), []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const targetSpeed = selectedId === null ? 0.045 : 0.012;
    groupRef.current.rotation.y += targetSpeed * 0.008;
    groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.12) * 0.035;
  });

  return (
    <group ref={groupRef}>
      <OrbitalRings />
      <NetworkEdges selectedId={selectedId} />
      {NODES.map((node) => (
        <EvidenceNode
          key={node.id}
          node={node}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

function DetailsPanel({ node, onClose, theme = 'dark' }) {
  if (!node) return null;

  const statusColor =
    node.status === "Verified"
      ? "#21845A"
      : node.status === "Needs Attention"
      ? C.crimson
      : "#B7791F";

  return (
    <div
      style={{
        position: "absolute",
        right: 22,
        top: 22,
        width: "min(310px, calc(100% - 44px))",
        padding: 22,
        border: "1px solid rgba(180,35,59,0.2)",
        borderRadius: 18,
        background: theme === 'dark'
  ? 'rgba(0,0,0,0.94)'
  : 'rgba(255,255,255,0.93)',
        backdropFilter: "blur(18px)",
        boxShadow: "0 18px 55px rgba(60,30,40,0.12)",
        color: C.graphite,
        zIndex: 5,
        fontFamily: "inherit",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div
          style={{
            color: C.crimson,
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
          }}
        >
          Evidence intelligence
        </div>
        <button
          onClick={onClose}
          aria-label="Close details"
          style={{
            border: 0,
            background: "transparent",
            color: C.graphite,
            fontSize: 20,
            cursor: "pointer",
            lineHeight: 1,
          }}
        >
          ×
        </button>
      </div>

      <h3 style={{ fontSize: 20, lineHeight: 1.25, margin: "13px 0 6px", fontWeight: 750 }}>
        {node.name}
      </h3>

      <div style={{ fontSize: 12, color: "#8B8187", marginBottom: 14 }}>
        {node.type}
      </div>

      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          borderRadius: 30,
          padding: "6px 10px",
          background: `${statusColor}12`,
          color: statusColor,
          fontSize: 11,
          fontWeight: 750,
        }}
      >
        <span style={{ width: 6, height: 6, borderRadius: 99, background: statusColor }} />
        {node.status}
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.7, color: "#635960", margin: "17px 0" }}>
        {node.summary}
      </p>

      <div style={{ height: 1, background: "#EEE7EA", marginBottom: 15 }} />

      <div
        style={{
          fontSize: 10,
          fontWeight: 800,
          letterSpacing: "0.13em",
          textTransform: "uppercase",
          marginBottom: 11,
        }}
      >
        Intelligence findings
      </div>

      {node.findings.map((finding, i) => (
        <div
          key={finding}
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 9,
            fontSize: 12,
            lineHeight: 1.55,
            color: "#635960",
            marginBottom: 9,
          }}
        >
          <span style={{ color: C.crimson, fontWeight: 900 }}>0{i + 1}</span>
          <span>{finding}</span>
        </div>
      ))}

      <div
        style={{
          marginTop: 17,
          padding: "11px 12px",
          borderRadius: 10,
          background: "#F8F3F5",
          fontSize: 11,
          lineHeight: 1.5,
          color: "#796A72",
        }}
      >
        <strong style={{ color: C.ruby }}>Relationship view:</strong> connected evidence nodes are illuminated in the network.
      </div>
    </div>
  );
}

export default function IntelligenceCore({ theme = 'dark' }) {
  const [selectedId, setSelectedId] = useState(null);
  const selectedNode = NODES.find((node) => node.id === selectedId);
  const { connected } = makeConnections(selectedId);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 470,
        overflow: "hidden",
        background:
  theme === 'dark'
    ? 'radial-gradient(ellipse at 50% 45%, #080808 0%, #030303 56%, #000000 100%)'
    : 'radial-gradient(ellipse at 50% 45%, #FFFFFF 0%, #FCF9FA 56%, #F7F2F4 100%)',
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 22,
          left: 24,
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            color: C.crimson,
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: "0.19em",
            textTransform: "uppercase",
          }}
        >
          TRUSTLINE / INTELLIGENCE CORE
        </div>
        <div style={{ marginTop: 7, color: C.graphite, fontSize: 17, fontWeight: 750 }}>
          Evidence relationship map
        </div>
        <div style={{ marginTop: 5, color: "#9A8E95", fontSize: 11 }}>
          Select any node to explore its connections
        </div>
      </div>

      <Canvas
        camera={{ position: [0, 0, 8], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => setSelectedId(null)}
      >
        <ambientLight intensity={1.7} />
        <directionalLight position={[4, 5, 6]} intensity={2.2} color="#FFFFFF" />
        <pointLight position={[-4, 2, 3]} intensity={1.2} color="#EBC7D0" />
        <pointLight position={[3, -3, -2]} intensity={0.8} color={C.crimson} />
        <Float speed={0.7} rotationIntensity={0.08} floatIntensity={0.12}>
          <GraphScene selectedId={selectedId} onSelect={setSelectedId} />
        </Float>
      </Canvas>

      <DetailsPanel
  node={selectedNode}
  onClose={() => setSelectedNode(null)}
  theme={theme}
/>

      <div
        style={{
          position: "absolute",
          left: 22,
          bottom: 20,
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          gap: 13,
          padding: "10px 13px",
          border: "1px solid rgba(190,175,183,0.35)",
          borderRadius: 12,
          background: theme === 'dark'
  ? 'rgba(0,0,0,0.88)'
  : 'rgba(255,255,255,0.8)',
          color: "#81757C",
          fontSize: 10,
          backdropFilter: "blur(10px)",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 7, height: 7, borderRadius: 99, background: C.crimson }} />
          Selected
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 7, height: 7, borderRadius: 99, background: C.porcelain, border: "1px solid #C5BBC1" }} />
          Connected
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 7, height: 7, borderRadius: 99, background: C.silver }} />
          Other evidence
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          right: 22,
          bottom: 20,
          zIndex: 2,
          color: "#A3979E",
          fontSize: 10,
          letterSpacing: "0.08em",
          pointerEvents: "none",
        }}
      >
        {selectedId === null
          ? `${NODES.length} EVIDENCE NODES`
          : `${connected.size} RELATED NODES`}
      </div>
    </div>
  );
}
