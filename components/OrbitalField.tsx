"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { sampleHeroScrollEnergy } from "./hero-motion";

const FULL_PARTICLE_COUNT = 96;
const LITE_PARTICLE_COUNT = 36;
const FULL_PEPPER_COUNT = 12;
const LITE_PEPPER_COUNT = 5;
const FULL_LEAF_COUNT = 6;
const LITE_LEAF_COUNT = 3;

const orbitalVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uEnergy;

  attribute vec3 aOrbit;
  attribute vec3 aColor;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aSeed;
  attribute float aSize;
  attribute float aKind;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float speed = aSpeed * (1.0 + uEnergy * 2.2);
    float angle = aPhase + uTime * speed;

    float radiusX = aOrbit.x * (1.0 + uEnergy * 0.07);
    float radiusZ = aOrbit.y;
    float inclination = aOrbit.z;
    float swung = sin(angle) * radiusZ;

    vec3 orbit;
    orbit.x = cos(angle) * radiusX;
    orbit.y = swung * sin(inclination);
    orbit.z = swung * cos(inclination);

    float turbulence = 0.032 + uEnergy * 0.15;
    orbit.x += sin(uTime * 1.3 + aSeed * 19.0) * turbulence;
    orbit.y += cos(uTime * 1.7 + aSeed * 13.0) * turbulence;
    orbit.z += sin(uTime * 1.1 + aSeed * 7.0) * turbulence;
    orbit.y += sin(uTime * 0.7 + aSeed * 6.2831) * (0.045 + uEnergy * 0.1);

    vec4 viewPosition = modelViewMatrix * vec4(orbit, 1.0);
    gl_Position = projectionMatrix * viewPosition;

    float depth = clamp(1.0 - (-viewPosition.z - 3.0) / 7.0, 0.35, 1.3);
    float twinkle = 0.58 + 0.42 * sin(uTime * (1.8 + aSeed * 4.2) + aSeed * 31.0);
    float kindPulse = mix(1.0, twinkle, aKind);

    gl_PointSize =
      aSize * uPixelRatio * depth * kindPulse * (0.85 + uEnergy * 0.55);

    vColor = aColor;
    vAlpha =
      mix(0.55 + 0.25 * sin(uTime * 1.6 + aSeed * 9.0), twinkle, aKind) *
      (0.55 + 0.45 * depth);
  }
`;

const orbitalFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 center = gl_PointCoord - 0.5;
    float distanceToCenter = length(center);

    if (distanceToCenter > 0.5) discard;

    float core = smoothstep(0.5, 0.0, distanceToCenter);
    float glow = pow(core, 2.4);
    float alpha = glow * vAlpha;

    gl_FragColor = vec4(vColor * (1.0 + glow * 1.9), alpha);
  }
`;

type ParticleUniforms = {
  uTime: { value: number };
  uPixelRatio: { value: number };
  uEnergy: { value: number };
};

type SpiceOrbit = {
  phase: number;
  speed: number;
  radiusX: number;
  radiusZ: number;
  inclination: number;
  size: number;
  spin: number;
  tilt: number;
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const EMBER_PALETTE = ["#ff6a2a", "#ff9a3c", "#d9381e", "#ffb347", "#e07a2f"];
const SPARK_PALETTE = ["#ffd88a", "#fff3c9", "#e5a93c", "#ffe6b0"];

function pick<T>(random: () => number, list: T[]) {
  return list[Math.floor(random() * list.length)];
}

function buildParticleGeometry(count: number) {
  const random = mulberry32(0x5f3759df);

  const positions = new Float32Array(count * 3);
  const orbits = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const kinds = new Float32Array(count);

  for (let index = 0; index < count; index += 1) {
    const isSpark = random() > 0.72;
    const color = new THREE.Color(
      pick(random, isSpark ? SPARK_PALETTE : EMBER_PALETTE)
    );
    color.offsetHSL(0, 0, (random() - 0.5) * 0.06);

    orbits[index * 3] = 1.45 + random() * 1.6;
    orbits[index * 3 + 1] = 0.9 + random() * 1.55;
    orbits[index * 3 + 2] = 0.32 + random() * 0.88;

    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;

    speeds[index] = isSpark
      ? 0.24 + random() * 0.42
      : 0.1 + random() * 0.3;
    phases[index] = random() * Math.PI * 2;
    seeds[index] = random();
    sizes[index] = isSpark
      ? 1.6 + random() * 2.4
      : 2.7 + random() * 4.1;
    kinds[index] = isSpark ? 1 : 0;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aOrbit", new THREE.BufferAttribute(orbits, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aKind", new THREE.BufferAttribute(kinds, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4.5);

  return geometry;
}

function buildSpiceOrbits(
  random: () => number,
  count: number,
  kind: "pepper" | "leaf"
): SpiceOrbit[] {
  return Array.from({ length: count }, () => ({
    phase: random() * Math.PI * 2,
    speed: 0.1 + random() * 0.24,
    radiusX: 1.35 + random() * 1.55,
    radiusZ: 0.8 + random() * 1.5,
    inclination: 0.35 + random() * 0.8,
    size:
      kind === "leaf"
        ? 0.11 + random() * 0.08
        : 0.055 + random() * 0.04,
    spin: 0.35 + random() * 0.9,
    tilt: random() * Math.PI,
  }));
}

function updateSpices(
  mesh: THREE.InstancedMesh | null,
  orbits: SpiceOrbit[],
  elapsed: number,
  speedFactor: number,
  energy: number,
  dummy: THREE.Object3D,
  leaf: boolean
) {
  if (!mesh) return;

  for (let index = 0; index < orbits.length; index += 1) {
    const orbit = orbits[index];
    const angle = orbit.phase + elapsed * orbit.speed * speedFactor;
    const sinAngle = Math.sin(angle);
    const drift =
      Math.sin(elapsed * 0.65 + orbit.phase * 2.3) * (0.03 + energy * 0.08);

    dummy.position.set(
      Math.cos(angle) * orbit.radiusX +
        Math.sin(elapsed * 1.2 + orbit.phase * 11) * energy * 0.05,
      sinAngle * orbit.radiusZ * Math.sin(orbit.inclination) + drift,
      sinAngle * orbit.radiusZ * Math.cos(orbit.inclination)
    );
    dummy.rotation.set(
      elapsed * orbit.spin + orbit.tilt,
      elapsed * orbit.spin * 0.7 + orbit.phase,
      angle + orbit.tilt
    );

    const pulse =
      1 + Math.sin(elapsed * 1.8 + orbit.phase * 4) * 0.08 + energy * 0.12;

    if (leaf) {
      dummy.scale.set(
        orbit.size * pulse,
        orbit.size * 0.13,
        orbit.size * 0.58
      );
    } else {
      dummy.scale.setScalar(orbit.size * pulse);
    }

    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  }

  mesh.instanceMatrix.needsUpdate = true;
}

/**
 * Warm embers, golden sparks, peppercorns and bay leaves orbiting the package
 * on inclined, multi-speed ellipses. Particles sit at real 3D depths, so some
 * pass in front of the package and others disappear behind it.
 */
export default function OrbitalField({
  quality = "full",
}: {
  quality?: "full" | "lite";
}) {
  const lite = quality === "lite";
  const particleCount = lite ? LITE_PARTICLE_COUNT : FULL_PARTICLE_COUNT;
  const pepperCount = lite ? LITE_PEPPER_COUNT : FULL_PEPPER_COUNT;
  const leafCount = lite ? LITE_LEAF_COUNT : FULL_LEAF_COUNT;
  const pepperRef = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const geometry = useMemo(
    () => buildParticleGeometry(particleCount),
    [particleCount]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const pepperOrbits = useMemo(
    () => buildSpiceOrbits(mulberry32(0x1f3a5c7d), pepperCount, "pepper"),
    []
  );
  const leafOrbits = useMemo(
    () => buildSpiceOrbits(mulberry32(0x7a1c2e9b), leafCount, "leaf"),
    []
  );

  const uniforms = useMemo<ParticleUniforms>(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uEnergy: { value: 0 },
    }),
    []
  );

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    const energy = sampleHeroScrollEnergy(elapsed, delta);
    const speedFactor = 1 + energy * 2.2;

    uniforms.uTime.value = elapsed;
    uniforms.uEnergy.value = energy;
    uniforms.uPixelRatio.value = state.gl.getPixelRatio();

    updateSpices(
      pepperRef.current,
      pepperOrbits,
      elapsed,
      speedFactor,
      energy,
      dummy,
      false
    );
    updateSpices(
      leafRef.current,
      leafOrbits,
      elapsed,
      speedFactor,
      energy,
      dummy,
      true
    );
  });

  return (
    <group>
      <points geometry={geometry}>
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={orbitalVertexShader}
          fragmentShader={orbitalFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>

      <instancedMesh
        ref={pepperRef}
        args={[undefined, undefined, pepperCount]}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#2c1b10"
          roughness={0.58}
          metalness={0.18}
          emissive="#321505"
          emissiveIntensity={0.3}
        />
      </instancedMesh>

      <instancedMesh
        ref={leafRef}
        args={[undefined, undefined, leafCount]}
      >
        <sphereGeometry args={[1, 6, 4]} />
        <meshStandardMaterial
          color="#67733a"
          roughness={0.82}
          metalness={0}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
}
