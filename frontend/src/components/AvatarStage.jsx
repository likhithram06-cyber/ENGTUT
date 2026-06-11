import React, { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows } from '@react-three/drei';
import { AvatarManager } from './AvatarManager';
import { motion } from 'framer-motion';

/**
 * AvatarStage - The Three.js Canvas and environment
 */
export function AvatarStage({
    state,
    emotion,
    lipsync,
    avatarPath = '/assets/avatars/female.glb'
}) {
    const isSpeaking = state === 'speaking';
    const containerRef = useRef();

    return (
        <motion.div
            ref={containerRef}
            className="w-full h-full relative overflow-hidden flex items-center justify-center bg-brand-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
        >
            {/* Cinematic Camera Drift Background */}
            <motion.div
                className="absolute inset-0 z-0 radial-gradient-warm"
                animate={{
                    scale: [1, 1.05, 1],
                    x: ["-1%", "1%", "-1%"],
                    y: ["-1%", "1%", "-1%"]
                }}
                transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />

            <Canvas
                shadows
                camera={{ position: [0, 1.6, 2], fov: 35 }}
                gl={{
                    preserveDrawingBuffer: true,
                    alpha: true,
                    antialias: true
                }}
                className="z-10"
            >
                <Suspense fallback={null}>
                    {/* Lighting - Brightened to ensure textures are clearly visible without being washed out */}
                    <ambientLight intensity={1.5} />
                    <directionalLight position={[0, 2, 5]} intensity={2.5} color="#ffffff" />
                    <spotLight
                        position={[2, 5, 2]}
                        angle={0.5}
                        penumbra={1}
                        intensity={3}
                        castShadow
                        color="#FFEBA0"
                    />
                    <pointLight position={[-2, 1, -2]} intensity={1.5} color="#C9A84C" />

                    {/* Character Rendering */}
                    <AvatarManager
                        modelPath={avatarPath}
                        state={state}
                        emotion={emotion}
                        lipsync={lipsync}
                        isSpeaking={isSpeaking}
                    />

                    {/* Environment removed temporarily as githack HDRs are failing */}

                    {/* Controls - Minimal movement */}
                    <OrbitControls
                        enableZoom={false}
                        enablePan={false}
                        enableRotate={false}
                        target={[0, 1.6, 0]}
                    />
                </Suspense>
            </Canvas>

            {/* Subtle Gradient Shadow Base */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-brand-bg/60 via-transparent to-transparent z-20" />
        </motion.div>
    );
}
