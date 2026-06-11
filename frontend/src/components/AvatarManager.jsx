import React, { useRef, useEffect, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EmotionController } from './EmotionController';

/**
 * AvatarManager - High-level model management component
 * Loads the GLB, manages state, and handles procedurally generated animations.
 */
export function AvatarManager({
    modelPath = '/assets/avatars/female.glb',
    emotion = 'neutral',
    lipsync = null,
    isSpeaking = false
}) {
    const { scene, nodes } = useGLTF(modelPath);

    // Procedural animation references
    const headRef = useRef();
    const neckRef = useRef();
    const hipsRef = useRef();

    // Blink state
    const [blink, setBlink] = useState(false);
    const blinkTimer = useRef(0);
    const blinkDuration = 0.2;
    const nextBlink = useRef(4); // initialized statically, updated dynamically

    // Breathing variables
    const breathingTimer = useRef(0);
    const headSwayTimer = useRef(0);

    // Initial pose and bone mapping
    useEffect(() => {
        // Find important bones/nodes
        scene.traverse((child) => {
            if (child.isBone) {
                if (child.name.toLowerCase().includes('head')) headRef.current = child;
                if (child.name.toLowerCase().includes('neck')) neckRef.current = child;
                if (child.name.toLowerCase().includes('hips') || child.name.toLowerCase().includes('root')) hipsRef.current = child;
            }
        });
    }, [scene]);

    // Handle idle/breathing/swaying/blinking in useFrame
    useFrame((stateObj, delta) => {
        const time = stateObj.clock.getElapsedTime();
        const settings = EmotionController.getEmotionSettings(emotion);

        // 1. Random Eye Blink
        blinkTimer.current += delta;
        if (!blink && blinkTimer.current > nextBlink.current) {
            setBlink(true);
            blinkTimer.current = 0;
        } else if (blink && blinkTimer.current > blinkDuration) {
            setBlink(false);
            blinkTimer.current = 0;
            nextBlink.current = Math.random() * 3 + 3;
        }

        // Apply blink through blendshapes if available
        if (nodes.EyeLeft && nodes.EyeRight) {
            const blinkValue = blink ? 1 : 0;
            const targetBlink = THREE.MathUtils.lerp(
                nodes.EyeLeft.morphTargetInfluences[nodes.EyeLeft.morphTargetDictionary.eyeBlinkLeft || 0],
                blinkValue,
                0.2
            );

            // Apply to all eye-related meshes
            scene.traverse(node => {
                if (node.morphTargetDictionary && (node.morphTargetDictionary.eyeBlinkLeft !== undefined || node.morphTargetDictionary.eyeBlinkRight !== undefined)) {
                    node.morphTargetInfluences[node.morphTargetDictionary.eyeBlinkLeft] = targetBlink;
                    node.morphTargetInfluences[node.morphTargetDictionary.eyeBlinkRight] = targetBlink;
                }
            });
        }

        // 2. Breathing Animation (Chest/Hips)
        breathingTimer.current += delta;
        if (hipsRef.current) {
            hipsRef.current.position.y += Math.sin(breathingTimer.current * 1.2) * 0.0001; // Tiny lift
        }

        // 3. Subtle Head Sway
        headSwayTimer.current += delta;
        const swayAngle = Math.sin(headSwayTimer.current * (Math.PI / 4)) * (Math.PI / 180) * 2 * settings.posture.swayScale;
        if (headRef.current) {
            headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, swayAngle, 0.05);

            // Posture shifts (lean/tilt)
            headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, settings.posture.lean + (Math.sin(time) * 0.02), 0.05);
            headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, settings.posture.tilt, 0.05);
        }

        // 4. Lip Sync (Speaking)
        if (isSpeaking && lipsync && lipsync.mouthCues) {
            // Find current cue
            const currentTime = time % lipsync.metadata.duration; // Simple loop for visualization
            const currentCue = lipsync.mouthCues.find(cue => currentTime >= cue.start && currentTime <= cue.end);

            if (currentCue) {
                // Map phoneme B, A, E, U, F, D to blendshapes
                // This is a simplified mapping
                const phonemeToMorph = {
                    'A': 'mouthOpen', 'B': 'mouthPucker', 'E': 'mouthSmile',
                    'U': 'mouthRollLower', 'F': 'mouthPucker', 'D': 'mouthShrugLower'
                };

                const targetMorph = phonemeToMorph[currentCue.value] || 'mouthOpen';

                scene.traverse(node => {
                    if (node.morphTargetDictionary && node.morphTargetDictionary[targetMorph] !== undefined) {
                        node.morphTargetInfluences[node.morphTargetDictionary[targetMorph]] = THREE.MathUtils.lerp(
                            node.morphTargetInfluences[node.morphTargetDictionary[targetMorph]],
                            0.8,
                            0.2
                        );
                    }
                    // Diminish others
                    if (node.morphTargetDictionary) {
                        Object.keys(node.morphTargetDictionary).forEach(key => {
                            if (key !== targetMorph && key.startsWith('mouth')) {
                                node.morphTargetInfluences[node.morphTargetDictionary[key]] = THREE.MathUtils.lerp(
                                    node.morphTargetInfluences[node.morphTargetDictionary[key]],
                                    0,
                                    0.1
                                );
                            }
                        });
                    }
                });
            }
        } else {
            // Apply constant facial expression blendshapes
            const targetShapes = settings.blendshapes;
            scene.traverse(node => {
                if (node.morphTargetDictionary) {
                    Object.entries(targetShapes).forEach(([shape, value]) => {
                        if (node.morphTargetDictionary[shape] !== undefined) {
                            node.morphTargetInfluences[node.morphTargetDictionary[shape]] = THREE.MathUtils.lerp(
                                node.morphTargetInfluences[node.morphTargetDictionary[shape]],
                                value,
                                0.1
                            );
                        }
                    });
                }
            });
        }
    });

    return <primitive object={scene} />;
}

// Fallback if needed
useGLTF.preload('/assets/avatars/female.glb');
useGLTF.preload('/assets/avatars/male.glb');
