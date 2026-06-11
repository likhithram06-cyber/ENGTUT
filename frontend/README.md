# Cinematic AI Avatar Chatbot Frontend

A premium, cinematic AI presence built with React, Three.js, and Tailwind CSS.

## Features
- **Cinematic UI**: Dark graphite theme with gold accents and elegant typography.
- **3D Avatar**: Real-time rendering with procedural breathing, blinking, and emotion-aware lip sync.
- **Voice Mode**: Immersive fullscreen experience with live transcription and ambient visual feedback.
- **Intelligent Feedback**: Rotating "thinking" messages and smart follow-up suggestions.
- **Personality Modes**: Switch between Professional, Friendly, Tutor, and Companion personas.

## Setup
1. Place your GLB avatar files in `public/assets/avatars/`:
   - `female.glb` (Default)
   - `male.glb` (Fallback)
2. Ensure the backend is running on `http://localhost:3000`.
3. Install dependencies: `npm install`
4. Start the dev server: `npm run dev`

## Tech Stack
- React (Vite)
- Three.js + @react-three/fiber + @react-three/drei
- Tailwind CSS (v4)
- Framer Motion
- Web Speech API (STT & TTS)
- Axios
