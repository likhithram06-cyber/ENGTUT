import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

const count = 120;

const generateParticles = () => {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    arr[i * 3] = (Math.random() - 0.5) * 8;
    arr[i * 3 + 1] = Math.random() * 5;
    arr[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
  }
  return arr;
};

const positions1 = generateParticles();
const positions2 = generateParticles();

export const Particles = () => {
  const prefersReduced = useReducedMotion();
  const meshRef1 = useRef();
  const meshRef2 = useRef();

  useFrame(({ clock }) => {
    if (prefersReduced) return;
    const t = clock.getElapsedTime();
    if (meshRef1.current) meshRef1.current.rotation.y = t * 0.01;
    if (meshRef2.current) meshRef2.current.rotation.y = -t * 0.006;
  });

  if (prefersReduced) return null;

  return (
    <group>
      <points ref={meshRef1}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions1, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.008}
          color="#c8a96e"
          transparent
          opacity={0.25}
          sizeAttenuation
        />
      </points>
      <points ref={meshRef2}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions2, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.004}
          color="#8090c0"
          transparent
          opacity={0.15}
          sizeAttenuation
        />
      </points>
    </group>
  );
};
