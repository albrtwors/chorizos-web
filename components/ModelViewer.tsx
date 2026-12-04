"use client";

import { useFrame } from "@react-three/fiber";
import { Center, Environment, Lightformer, useGLTF } from "@react-three/drei";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { heroMotion, sampleHeroScrollEnergy } from "./hero-motion";
import type { HeroQuality } from "./hero-quality";
import type { ProductModelMedia } from "./product-media";

useGLTF.setDecoderPath("/draco/");

class ModelBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function ModelScene({
  media,
  autoRotate,
  pointerReactive,
  scrollReactive = false,
  quality = "full",
  onReady,
}: {
  media: ProductModelMedia;
  autoRotate: boolean;
  pointerReactive: boolean;
  scrollReactive?: boolean;
  quality?: HeroQuality;
  onReady?: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spinRef = useRef(media.rotationY ?? 0);
  const tiltRef = useRef({ x: 0, y: 0 });
  const elapsedRef = useRef(0);
  const { scene } = useGLTF(media.src, true);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const largestSide = Math.max(size.x, size.y, size.z) || 1;
    const scale = (media.displayScale ?? 3.1) / largestSide;

    clone.scale.setScalar(scale);
    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = false;
      child.receiveShadow = false;

      // Transmission is expensive (extra render pass). On low-end devices we
      // downgrade the plastic wrapper to a clear coated material and keep the
      // rest of the model intact.
      if (quality === "lite") {
        const apply = (mat: THREE.Material) => {
          const physical = mat as THREE.MeshPhysicalMaterial & {
            transmission?: number;
            specularIntensity?: number;
          };
          if (!("transmission" in physical) || !physical.transmission) return mat;
          const next = physical.clone() as THREE.MeshPhysicalMaterial & {
            transmission?: number;
            specularIntensity?: number;
          };
          next.transmission = 0;
          next.thickness = 0;
          next.ior = 1.2;
          next.opacity = Math.max(0.45, physical.opacity ?? 1);
          next.transparent = true;
          next.roughness = Math.min(0.25, physical.roughness ?? 0.15);
          next.metalness = 0;
          next.envMapIntensity = 0.8;
          next.specularIntensity = 0.7;
          next.needsUpdate = true;
          return next;
        };
        child.material = Array.isArray(child.material)
          ? child.material.map(apply)
          : apply(child.material);
      }
    });

    return clone;
  }, [media.displayScale, quality, scene]);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const step = Math.min(delta, 0.05);
    const elapsed = (elapsedRef.current += step);
    const energy = scrollReactive
      ? sampleHeroScrollEnergy(state.clock.elapsedTime, delta)
      : 0;
    const progress = scrollReactive ? heroMotion.scrollProgress : 0;
    const pointerX = heroMotion.pointerX;
    const pointerY = heroMotion.pointerY;

    if (autoRotate) {
      const baseSpeed = media.rotationSpeed ?? 0.14;
      const boost = scrollReactive
        ? progress * 0.35 + energy * 1.2
        : 0;
      spinRef.current += step * (baseSpeed + boost);
    }

    const targetX = pointerReactive
      ? THREE.MathUtils.clamp(pointerY * 0.22 - 0.04, -0.2, 0.16)
      : -0.04;
    // Cards turn their face toward the cursor; the hero keeps its original
    // "look around" response.
    const targetY = pointerReactive
      ? THREE.MathUtils.clamp(pointerX * 0.32, -0.3, 0.3)
      : 0;

    const tiltEase = 1 - Math.exp(-(scrollReactive ? 4.5 : 3) * step);
    tiltRef.current.x = THREE.MathUtils.lerp(
      tiltRef.current.x,
      targetX,
      tiltEase
    );
    tiltRef.current.y = THREE.MathUtils.lerp(
      tiltRef.current.y,
      targetY,
      tiltEase
    );

    const floatY =
      Math.sin(elapsed * 0.85) * 0.07 +
      Math.sin(elapsed * 1.6 + 0.8) * 0.018;
    const positionEase = 1 - Math.exp(-5 * step);

    group.rotation.x = tiltRef.current.x;
    group.rotation.y = spinRef.current + tiltRef.current.y;
    group.rotation.z =
      Math.sin(elapsed * 0.45) * 0.012 + pointerX * 0.02;
    group.position.x = THREE.MathUtils.lerp(
      group.position.x,
      pointerX * 0.09,
      tiltEase
    );
    group.position.y = THREE.MathUtils.lerp(
      group.position.y,
      floatY + pointerY * 0.05 + progress * 0.3,
      positionEase
    );

    const targetScale = 1 + energy * 0.02 + progress * 0.012;
    group.scale.setScalar(
      THREE.MathUtils.lerp(group.scale.x, targetScale, positionEase)
    );
  });

  return (
    <>
      <ambientLight intensity={scrollReactive ? 1.05 : 1.45} />
      <directionalLight position={[4, 6, 5]} intensity={2.1} />
      <directionalLight
        position={[-5, 2, -4]}
        intensity={0.9}
        color="#ffd79a"
      />

      {scrollReactive && (
        <>
          {/* Warm rim + ember fill so the pack reads clearly against the type. */}
          <hemisphereLight args={["#ffe2b0", "#1c0d05", 0.45]} />
          <directionalLight
            position={[-4.5, 3.5, -5]}
            intensity={2.1}
            color="#ffb347"
          />
          {quality === "full" ? (
            <>
              <directionalLight
                position={[5, -2.5, 3]}
                intensity={0.9}
                color="#d9381e"
              />
              <directionalLight
                position={[2.5, 4.5, 6]}
                intensity={1.2}
                color="#fff5e4"
              />

              <Environment resolution={48} frames={1}>
                <Lightformer
                  form="rect"
                  intensity={2}
                  color="#ffd08a"
                  position={[0, 2.5, -5]}
                  scale={[10, 6, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={1.2}
                  color="#fff3df"
                  position={[-6, 1, 3]}
                  scale={[4, 8, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={1.1}
                  color="#ff7a2e"
                  position={[6, -1, 2]}
                  scale={[4, 6, 1]}
                />
                <Lightformer
                  form="ring"
                  intensity={1.6}
                  color="#fff0c4"
                  position={[0, 4, 2]}
                  scale={3}
                />
              </Environment>
            </>
          ) : (
            <directionalLight
              position={[3, -1, 5]}
              intensity={0.9}
              color="#fff5e4"
            />
          )}
        </>
      )}

      <group ref={groupRef} rotation={[-0.04, media.rotationY ?? 0, 0]}>
        <Center precise={false}>
          <primitive object={model} />
        </Center>
      </group>
    </>
  );
}

export function ModelFallback({
  children,
  onError,
}: {
  children: ReactNode;
  onError?: () => void;
}) {
  return (
    <Suspense fallback={null}>
      <ModelBoundary onError={() => onError?.()}>{children}</ModelBoundary>
    </Suspense>
  );
}
