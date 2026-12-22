"use client";

import { Environment, Float, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { spin } from "./spin";

/** Гинжний нэг холбоос: дотроо нүхтэй стадион хэлбэрийг ирмэгийг нь мөлийлгөж зузаатгана */
function useLinkGeometry() {
  return useMemo(() => {
    const stadium = <T extends THREE.Path>(path: T, half: number, r: number) => {
      path.moveTo(-half, -r);
      path.lineTo(half, -r);
      path.absarc(half, 0, r, -Math.PI / 2, Math.PI / 2, false);
      path.lineTo(-half, r);
      path.absarc(-half, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
      return path;
    };
    const shape = stadium(new THREE.Shape(), 0.62, 1);
    shape.holes.push(stadium(new THREE.Path(), 0.62, 0.56));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 10, curveSegments: 56 });
    g.center();
    return g;
  }, []);
}

function Links() {
  const group = useRef<THREE.Group>(null);
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const intro = useRef(0);
  const scroll = useRef(0);
  const geometry = useLinkGeometry();

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    const p = pointer.current;
    p.x = THREE.MathUtils.damp(p.x, state.pointer.x, 3, d);
    p.y = THREE.MathUtils.damp(p.y, state.pointer.y, 3, d);
    // Эхэндээ эргэлдэж ирээд тогтоно; доош гүйлгэхэд дагаж эргэнэ
    intro.current = THREE.MathUtils.damp(intro.current, 1, 2.2, d);
    scroll.current = THREE.MathUtils.damp(scroll.current, window.scrollY, 5, d);
    const left = 1 - intro.current;
    if (!spin.dragging) {
      spin.angle += spin.velocity * d;
      spin.velocity = THREE.MathUtils.damp(spin.velocity, 0, 1.6, d);
      // Зогсохдоо хамгийн ойрын бүтэн эргэлт рүүгээ буцна
      if (Math.abs(spin.velocity) < 1) spin.angle = THREE.MathUtils.damp(spin.angle, Math.round(spin.angle / (Math.PI * 2)) * Math.PI * 2, 1.5, d);
    }
    if (group.current) {
      group.current.scale.setScalar((1 - left * 0.35) * Math.min(1, state.viewport.width / 5.7));
      group.current.rotation.y = Math.sin(t * 0.28) * 0.55 + p.x * 0.65 + left * -3.6 + scroll.current * 0.0035 + spin.angle;
      group.current.rotation.x = Math.sin(t * 0.22) * 0.14 - p.y * 0.45;
    }
    // Хоёр холбоос бие биенийхээ эсрэг бага зэрэг эргэж, гинж амьд мэт харагдана
    if (a.current) a.current.rotation.x = 0.35 + Math.sin(t * 0.5) * 0.16 + p.y * 0.15;
    if (b.current) b.current.rotation.x = 0.35 + Math.PI / 2 - Math.sin(t * 0.5) * 0.16 - p.x * 0.2;
  });

  return (
    <group rotation={[0, 0, 0.42]}>
      <group ref={group}>
        <group ref={a} position={[-0.98, 0, 0]}>
          <mesh geometry={geometry}>
            <meshPhysicalMaterial color="#f3f4f7" roughness={0.22} metalness={0.05} clearcoat={1} clearcoatRoughness={0.12} />
          </mesh>
        </group>
        <group ref={b} position={[0.98, 0, 0]}>
          <mesh geometry={geometry}>
            <meshPhysicalMaterial color="#2643ff" roughness={0.32} metalness={0.12} clearcoat={1} clearcoatRoughness={0.14} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function HeroScene({ active, onReady }: { active: boolean; onReady: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 7.6], fov: 34 }}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        requestAnimationFrame(onReady);
      }}
      eventSource={document.getElementById("hero") ?? undefined}
      eventPrefix="client"
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <directionalLight position={[-6, -2, 3]} intensity={0.9} color="#5b74ff" />
      <Float speed={1.2} rotationIntensity={0} floatIntensity={0.5}>
        <Links />
      </Float>
      {/* Гаднын HDR файлгүй, гэрлийг кодоор байгуулна */}
      <Environment resolution={512} frames={1}>
        <color attach="background" args={["#0a0b0f"]} />
        <Lightformer form="rect" intensity={5} position={[0, 4, 3]} scale={[8, 1.6, 1]} rotation-x={Math.PI / 2.4} />
        <Lightformer form="rect" intensity={3} position={[-5, 1, 2]} scale={[1.2, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={3.5} position={[5, 0, 1]} scale={[1, 7, 1]} rotation-y={-Math.PI / 2} color="#8d9dff" />
        <Lightformer form="rect" intensity={1.5} position={[0, -4, 2]} scale={[9, 1, 1]} rotation-x={-Math.PI / 2} />
      </Environment>
    </Canvas>
  );
}
