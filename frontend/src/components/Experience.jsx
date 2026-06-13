import { CameraControls, ContactShadows, Environment } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import { useChat } from "../hooks/useChat";
import { Avatar } from "./Avatar";
import { Particles } from "./Particles";

const transparentFallback = <div style={{ background: "transparent" }} />;

export const Experience = () => {
  const cameraControls = useRef();
  const { mode, splitPct, isDragging } = useChat();
  const camera = useThree((state) => state.camera);
  const { width, height } = useThree((state) => state.size);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (cameraControls.current) {
      cameraControls.current.smoothTime = 1.2;
    }
  }, []);

  useEffect(() => {
    if (!cameraControls.current) return;

    let targetX = 0;
    if (mode === "chat") {
      const aspect = width / height;
      const fovRad = (42 * Math.PI) / 180;
      const halfWidthWorld = 1.4 * Math.tan(fovRad / 2) * aspect;
      const ndcCenter = -1 + splitPct / 100;
      // Adding 0.12 shifts the camera right, which moves the avatar slightly left in the viewport
      targetX = -ndcCenter * halfWidthWorld + 0.12;
    }

    const transition = isDragging ? false : true;

    if (isFirstRender.current) {
      cameraControls.current.setLookAt(targetX, 1.47, 1.4, targetX, 1.37, 0, false);
      isFirstRender.current = false;
    } else {
      cameraControls.current.setLookAt(targetX, 1.47, 1.4, targetX, 1.37, 0, transition);
    }
  }, [mode, splitPct, isDragging, width, height]);

  useFrame((state, delta) => {
    const targetFov = mode === "voice" ? 38 : 42;
    if (Math.abs(camera.fov - targetFov) > 0.01) {
      // eslint-disable-next-line react-hooks/immutability
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, delta * 4);
      camera.updateProjectionMatrix();
    }
  });

  return (
    <>
      <CameraControls
        ref={cameraControls}
        makeDefault
        dolly={false}
        azimuthRotate={false}
        polarRotate={false}
        truck={false}
        mouseButtons={{ left: 0, middle: 0, right: 0 }}
        touches={{ one: 0, two: 0, three: 0 }}
      />
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 2, 2]} intensity={0.8} color="#c8a96e" />
      <pointLight position={[-2, 1, 1]} intensity={0.3} color="#1a0f0a" />
      <Environment preset="city" />
      <Particles />
      <Suspense fallback={transparentFallback}>
        <Avatar />
      </Suspense>
      <ContactShadows opacity={0.7} />
    </>
  );
};
