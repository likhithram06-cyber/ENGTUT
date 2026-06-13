import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useChat } from "../hooks/useChat";

const facialExpressions = {
  default: {
    browInnerUp: 0.03,
    mouthSmileLeft: 0.04,
    mouthSmileRight: 0.04,
    eyeSquintLeft: 0.05,
    eyeSquintRight: 0.05,
  },
  smile: {
    mouthSmileLeft: 0.55,
    mouthSmileRight: 0.55,
    cheekSquintLeft: 0.35,
    cheekSquintRight: 0.35,
    eyeSquintLeft: 0.25,
    eyeSquintRight: 0.25,
    browInnerUp: 0.05,
  },
  funnyFace: {
    jawLeft: 0.63,
    mouthPucker: 0.53,
    noseSneerLeft: 1,
    noseSneerRight: 0.39,
    mouthLeft: 1,
    eyeLookUpLeft: 1,
    eyeLookUpRight: 1,
    cheekPuff: 0.9999924982764238,
    mouthDimpleLeft: 0.414743888682652,
    mouthRollLower: 0.32,
    mouthSmileLeft: 0.35499733688813034,
    mouthSmileRight: 0.35499733688813034,
  },
  sad: {
    browInnerUp: 0.65,
    browDownLeft: 0.15,
    browDownRight: 0.15,
    eyeSquintLeft: 0.2,
    eyeSquintRight: 0.2,
    eyeLookDownLeft: 0.3,
    eyeLookDownRight: 0.3,
    mouthFrownLeft: 0.6,
    mouthFrownRight: 0.6,
    mouthPucker: 0.25,
    mouthStretchLeft: 0.1,
    mouthStretchRight: 0.1,
    cheekSquintLeft: 0.1,
    cheekSquintRight: 0.1,
  },
  surprised: {
    browInnerUp: 0.9,
    browOuterUpLeft: 0.85,
    browOuterUpRight: 0.85,
    eyeWideLeft: 0.85,
    eyeWideRight: 0.85,
    eyeLookUpLeft: 0.2,
    eyeLookUpRight: 0.2,
    jawOpen: 0.35,
    mouthOpen: 0.35,
    mouthFunnel: 0.1,
    cheekSquintLeft: 0.05,
    cheekSquintRight: 0.05,
  },
  angry: {
    browDownLeft: 0.9,
    browDownRight: 0.9,
    eyeSquintLeft: 0.7,
    eyeSquintRight: 0.7,
    eyeLookDownLeft: 0.15,
    eyeLookDownRight: 0.15,
    noseSneerLeft: 0.5,
    noseSneerRight: 0.5,
    mouthPressLeft: 0.5,
    mouthPressRight: 0.5,
    mouthStretchLeft: 0.15,
    mouthStretchRight: 0.15,
    jawForward: 0.1,
  },
  crazy: {
    browInnerUp: 0.9,
    jawForward: 1,
    noseSneerLeft: 0.5700000000000001,
    noseSneerRight: 0.51,
    eyeLookDownLeft: 0.39435766259644545,
    eyeLookUpRight: 0.4039761421719682,
    eyeLookInLeft: 0.9618479575523053,
    eyeLookInRight: 0.9618479575523053,
    jawOpen: 0.9618479575523053,
    mouthDimpleLeft: 0.9618479575523053,
    mouthDimpleRight: 0.9618479575523053,
    mouthStretchLeft: 0.27893590769016857,
    mouthStretchRight: 0.2885543872656917,
    mouthSmileLeft: 0.5578718153803371,
    mouthSmileRight: 0.38473918302092225,
    tongueOut: 0.9618479575523053,
  },
  thinking: {
    browInnerUp: 0.4,
    browOuterUpLeft: 0.3,
    browOuterUpRight: 0.05,
    eyeLookUpLeft: 0.25,
    eyeLookUpRight: 0.15,
    eyeLookInLeft: 0.1,
    eyeSquintLeft: 0.1,
    mouthPucker: 0.35,
    mouthLeft: 0.25,
    mouthStretchRight: 0.05,
  },
  encouraging: {
    browInnerUp: 0.25,
    browOuterUpLeft: 0.1,
    browOuterUpRight: 0.1,
    eyeSquintLeft: 0.4,
    eyeSquintRight: 0.4,
    cheekSquintLeft: 0.3,
    cheekSquintRight: 0.3,
    mouthSmileLeft: 0.65,
    mouthSmileRight: 0.65,
    cheekPuff: 0.05,
    mouthDimpleLeft: 0.2,
    mouthDimpleRight: 0.2,
  },
};

const corresponding = {
  A: "viseme_PP",
  B: "viseme_kk",
  C: "viseme_I",
  D: "viseme_AA",
  E: "viseme_O",
  F: "viseme_U",
  G: "viseme_FF",
  H: "viseme_TH",
  X: "viseme_PP",
};

const warnedMorphs = new Set();

const getPreferredVoice = (availableVoices) => {
  const voices = (availableVoices && availableVoices.length > 0) 
    ? availableVoices 
    : window.speechSynthesis.getVoices();

  const englishVoices = voices.filter((v) => v.lang.startsWith("en"));

  // Premium, highly expressive neural voice keywords
  const premiumFemaleKeywords = [
    "natural", "neural", "online", "google us english", "jenny", "aria", "samantha"
  ];

  // Try to find a premium neural female English voice
  for (const keyword of premiumFemaleKeywords) {
    const found = englishVoices.find((v) => {
      const name = v.name.toLowerCase();
      // Ensure it is female (not male/guy)
      const isMale = name.includes("male") || name.includes("guy") || name.includes("david");
      return name.includes(keyword) && !isMale;
    });
    if (found) return found;
  }

  const maleKeywords = [
    "male", "guy", "david", "george", "ravi", "stefan", "mark", "daniel", 
    "james", "richard", "peter", "paul", "steven", "thomas", "john", "hector", 
    "pavel", "ben", "harry", "calum"
  ];

  const isMale = (v) => {
    const name = v.name.toLowerCase();
    if (name.includes("heera")) return false;
    const hasSam = name.includes("sam") && !name.includes("samantha");
    return maleKeywords.some((keyword) => name.includes(keyword)) || hasSam;
  };

  const femaleVoiceKeywords = [
    "female", "woman", "girl", "zira", "hazel", "susan", "samantha",
    "aria", "victoria", "karen", "moira", "tessa", "heera", "veena", "natural",
    "jenny", "sonia", "emily", "libby", "michelle", "clara", "online", "google us english"
  ];

  const isFemale = (v) => {
    const name = v.name.toLowerCase();
    if (isMale(v)) return false;
    return femaleVoiceKeywords.some((keyword) => name.includes(keyword));
  };

  // 1. Try to find a female English voice (e.g. en-GB, en-US, etc.)
  const englishFemale = englishVoices.find(isFemale);
  if (englishFemale) return englishFemale;

  // 2. Try to find any English voice that is NOT male
  const englishNonMale = englishVoices.find((v) => !isMale(v));
  if (englishNonMale) return englishNonMale;

  // 3. Fallback to any English voice
  if (englishVoices.length > 0) return englishVoices[0];

  // 4. Fallback to any non-male voice
  const anyNonMale = voices.find((v) => !isMale(v));
  if (anyNonMale) return anyNonMale;

  // 5. Absolute fallback
  return voices[0];
};

export function Avatar(props) {
  const { message, onMessagePlayed, loading, mode, setAvatarTranscription } = useChat();
  const { nodes, materials, scene } = useGLTF("/models/64f1a714fe61576b46f27ca2.glb");
  const { animations } = useGLTF("/models/animations.glb");

  const [voices, setVoices] = useState([]);

  useEffect(() => {
    const updateVoices = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);
    };
    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const group = useRef();
  const headBone = useRef();
  const headBaseY = useRef(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const speechStartTime = useRef(0);
  const isSpeaking = useRef(false);
  const knownMorphs = useRef(new Set());

  const { actions } = useAnimations(animations, group);
  const targetAnimation = loading 
    ? "Thinking" 
    : (message?.animation || (animations.find((a) => a.name === "Idle") ? "Idle" : animations[0]?.name));

  const facialExpression = message?.facialExpression || "default";
  const lipsync = message?.lipsync;
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (!scene) return;
    knownMorphs.current = new Set();
    const worldPos = new THREE.Vector3();
    scene.traverse((obj) => {
      if (obj.isBone && obj.name === "Head") {
        headBone.current = obj;
        if (headBaseY.current === null) {
          headBaseY.current = obj.position.y;
        }
        obj.getWorldPosition(worldPos);
        console.log("[Avatar bones] Head world Y:", worldPos.y);
      }
      if (obj.isBone && obj.name === "Hips") {
        obj.getWorldPosition(worldPos);
        console.log("[Avatar bones] Hips world Y:", worldPos.y);
      }
      if (obj.isSkinnedMesh && obj.morphTargetDictionary) {
        Object.keys(obj.morphTargetDictionary).forEach((k) =>
          knownMorphs.current.add(k)
        );
      }
    });
  }, [scene]);

  useEffect(() => {
    const handler = (e) => {
      mousePos.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, []);

  useEffect(() => {
    if (loading || !message) return;

    const speechText = message.speechText || message.text;
    let revealInterval;
    let audio;

    if (message.audio) {
      setAvatarTranscription("");
      audio = new Audio("data:audio/mp3;base64," + message.audio);
      audio.play().catch((err) => console.error("Audio playback error:", err));
      speechStartTime.current = performance.now() / 1000;
      isSpeaking.current = true;

      audio.ontimeupdate = () => {
        if (!audio.duration) return;
        const progress = audio.currentTime / audio.duration;
        const words = speechText.split(" ");
        const count = Math.min(words.length, Math.ceil(progress * words.length));
        setAvatarTranscription(words.slice(0, count).join(" "));
      };

      audio.onended = () => {
        isSpeaking.current = false;
        setAvatarTranscription(speechText); // Ensure full text displays at end
        onMessagePlayed();
      };
    } else {
      const utterance = new SpeechSynthesisUtterance(speechText);
      const voice = getPreferredVoice(voices);
      if (voice) utterance.voice = voice;
      utterance.rate = 1.08; // Conversational speech speed (slightly reduced)
      utterance.pitch = 1.0;

      let boundaryFired = false;
      let wordIndex = 0;
      const words = speechText.split(/\s+/);

      utterance.onstart = () => {
        speechStartTime.current = performance.now() / 1000;
        isSpeaking.current = true;
        setAvatarTranscription("");

        // Start fallback interval to reveal words sequentially in case onboundary doesn't fire.
        const msPerWord = 360;
        revealInterval = setInterval(() => {
          if (!boundaryFired && wordIndex < words.length) {
            wordIndex++;
            setAvatarTranscription(words.slice(0, wordIndex).join(" "));
          }
        }, msPerWord);
      };

      utterance.onboundary = (event) => {
        if (event.name === "word") {
          boundaryFired = true;
          if (revealInterval) {
            clearInterval(revealInterval);
          }
          const charIndex = event.charIndex;
          let wordEnd = charIndex;
          if (event.charLength !== undefined) {
            wordEnd = charIndex + event.charLength;
          } else {
            const remaining = speechText.substring(charIndex);
            const nextSpace = remaining.search(/\s/);
            wordEnd = nextSpace === -1 ? speechText.length : charIndex + nextSpace;
          }
          const textSoFar = speechText.substring(0, wordEnd);
          setAvatarTranscription(textSoFar);
        }
      };

      utterance.onend = () => {
        isSpeaking.current = false;
        if (revealInterval) {
          clearInterval(revealInterval);
        }
        setAvatarTranscription(speechText); // Ensure full text displays at end
        onMessagePlayed();
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }

    return () => {
      if (revealInterval) {
        clearInterval(revealInterval);
      }
      if (audio) {
        audio.pause();
      } else {
        window.speechSynthesis.cancel();
      }
      isSpeaking.current = false;
    };
  }, [message, loading, onMessagePlayed, setAvatarTranscription, voices]);

  useEffect(() => {
    if (!targetAnimation || !actions[targetAnimation]) return;
    actions[targetAnimation]
      .reset()
      .fadeIn(0.15)
      .play();
    return () => actions[targetAnimation]?.fadeOut(0.15);
  }, [targetAnimation, actions]);

  useEffect(() => {
    let blinkTimeout;
    let openTimeout;

    const doBlink = (onComplete) => {
      setBlink(true);
      openTimeout = setTimeout(() => {
        setBlink(false);
        onComplete?.();
      }, 120);
    };

    const scheduleBlink = () => {
      const delay = THREE.MathUtils.randInt(2000, 6000);
      blinkTimeout = setTimeout(() => {
        if (Math.random() < 0.15) {
          doBlink(() => {
            setTimeout(() => doBlink(scheduleBlink), 150);
          });
        } else {
          doBlink(scheduleBlink);
        }
      }, delay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(blinkTimeout);
      clearTimeout(openTimeout);
    };
  }, []);

  const lerpMorphTarget = (target, value, speed = 0.1) => {
    if (!knownMorphs.current.has(target)) {
      if (!warnedMorphs.has(target)) {
        console.warn(`Morph target not found: ${target}`);
        warnedMorphs.add(target);
      }
      return;
    }
    scene.traverse((child) => {
      if (child.isSkinnedMesh && child.morphTargetDictionary) {
        const index = child.morphTargetDictionary[target];
        if (
          index === undefined ||
          child.morphTargetInfluences[index] === undefined
        ) {
          return;
        }
        child.morphTargetInfluences[index] = THREE.MathUtils.lerp(
          child.morphTargetInfluences[index],
          value,
          speed
        );
      }
    });
  };

  useFrame((state) => {
    const { clock, camera } = state;

    // Lock character position and Y-rotation to prevent root drift/turning
    if (nodes.Hips) {
      // eslint-disable-next-line react-hooks/immutability
      nodes.Hips.position.x = 0;
      nodes.Hips.position.z = 0;
      nodes.Hips.rotation.y = mode === "chat" ? 0.32 : 0;
    }

    if (headBone.current) {
      const targetX = mousePos.current.y * 0.08;

      // In chat mode, the camera is offset, so calculate the horizontal rotation Y required to
      // face the camera directly. Adding the mouse position allows looking slightly left/right.
      const baseRotationY = mode === "chat" ? 0.22 : 0;
      const targetY = baseRotationY + mousePos.current.x * 0.15;

      headBone.current.rotation.x = THREE.MathUtils.lerp(
        headBone.current.rotation.x,
        targetX,
        0.05
      );
      headBone.current.rotation.y = THREE.MathUtils.lerp(
        headBone.current.rotation.y,
        targetY,
        0.05
      );

      if (targetAnimation === "Idle") {
        const t = clock.getElapsedTime();
        const bob = Math.sin(t * 0.8) * 0.003;
        headBone.current.position.y =
          (headBaseY.current ?? 0) + bob;
      }
    }

    const morphRef = nodes?.EyeLeft || nodes?.Wolf3D_Head;
    if (morphRef?.morphTargetDictionary) {
      Object.keys(morphRef.morphTargetDictionary).forEach((key) => {
        const mapping = facialExpressions[facialExpression];
        if (key === "eyeBlinkLeft" || key === "eyeBlinkRight") return;
        if (mapping && mapping[key]) {
          lerpMorphTarget(key, mapping[key], 0.1);
        } else {
          lerpMorphTarget(key, 0, 0.1);
        }
      });
    }

    lerpMorphTarget("eyeBlinkLeft", blink ? 1 : 0, 0.5);
    lerpMorphTarget("eyeBlinkRight", blink ? 1 : 0, 0.5);

    const appliedMorphTargets = [];
    if (message && lipsync && isSpeaking.current) {
      const currentAudioTime =
        performance.now() / 1000 - speechStartTime.current;
      for (let i = 0; i < lipsync.mouthCues.length; i++) {
        const mouthCue = lipsync.mouthCues[i];
        if (
          currentAudioTime >= mouthCue.start &&
          currentAudioTime <= mouthCue.end
        ) {
          appliedMorphTargets.push(corresponding[mouthCue.value]);
          lerpMorphTarget(corresponding[mouthCue.value], 1, 0.2);
          break;
        }
      }
    }

    Object.values(corresponding).forEach((value) => {
      if (appliedMorphTargets.includes(value)) return;
      lerpMorphTarget(value, 0, 0.1);
    });
  });

  const hasStandardNodes = nodes?.Wolf3D_Head && nodes?.EyeLeft;

  if (!hasStandardNodes) {
    return (
      <group {...props} ref={group} dispose={null}>
        <primitive object={scene} />
      </group>
    );
  }

  return (
    <group {...props} ref={group} dispose={null}>
      <primitive object={nodes.Hips} />
      <skinnedMesh
        name="EyeLeft"
        geometry={nodes.EyeLeft.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeLeft.skeleton}
        morphTargetDictionary={nodes.EyeLeft.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeLeft.morphTargetInfluences}
      />
      <skinnedMesh
        name="EyeRight"
        geometry={nodes.EyeRight.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeRight.skeleton}
        morphTargetDictionary={nodes.EyeRight.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeRight.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Head"
        geometry={nodes.Wolf3D_Head.geometry}
        material={materials.Wolf3D_Skin}
        skeleton={nodes.Wolf3D_Head.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Head.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Head.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Teeth"
        geometry={nodes.Wolf3D_Teeth.geometry}
        material={materials.Wolf3D_Teeth}
        skeleton={nodes.Wolf3D_Teeth.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Teeth.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Teeth.morphTargetInfluences}
      />
      {nodes.Wolf3D_Hair && (
        <skinnedMesh
          geometry={nodes.Wolf3D_Hair.geometry}
          material={materials.Wolf3D_Hair}
          skeleton={nodes.Wolf3D_Hair.skeleton}
        />
      )}
      {nodes.Wolf3D_Outfit_Top && (
        <skinnedMesh
          geometry={nodes.Wolf3D_Outfit_Top.geometry}
          material={materials.Wolf3D_Outfit_Top}
          skeleton={nodes.Wolf3D_Outfit_Top.skeleton}
        />
      )}
      {nodes.Wolf3D_Outfit_Bottom && (
        <skinnedMesh
          geometry={nodes.Wolf3D_Outfit_Bottom.geometry}
          material={materials.Wolf3D_Outfit_Bottom}
          skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton}
        />
      )}
      {nodes.Wolf3D_Outfit_Footwear && (
        <skinnedMesh
          geometry={nodes.Wolf3D_Outfit_Footwear.geometry}
          material={materials.Wolf3D_Outfit_Footwear}
          skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton}
        />
      )}
      {nodes.Wolf3D_Body && (
        <skinnedMesh
          geometry={nodes.Wolf3D_Body.geometry}
          material={materials.Wolf3D_Body}
          skeleton={nodes.Wolf3D_Body.skeleton}
        />
      )}
    </group>
  );
}

useGLTF.preload("/models/64f1a714fe61576b46f27ca2.glb");
useGLTF.preload("/models/animations.glb");
