import { Canvas } from "@react-three/fiber";
import { AnimatePresence } from "framer-motion";
import { Experience } from "./components/Experience";
import { UI } from "./components/UI";
import { ChatProvider, useChat } from "./hooks/useChat";

function AppContent() {
  const { mode, splitPct, isDragging } = useChat();

  return (
    <div
      className="w-screen h-screen relative overflow-hidden"
      style={{ background: "transparent" }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: mode === "voice" ? "100%" : `${splitPct}%`,
          height: "100%",
          zIndex: 1,
          transition: isDragging ? "none" : "width 1.2s cubic-bezier(0.76, 0, 0.24, 1)",
        }}
      >
        <Canvas className="w-full h-full">
          <Experience />
        </Canvas>
      </div>
      <AnimatePresence mode="wait">
        <UI />
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <ChatProvider>
      <AppContent />
    </ChatProvider>
  );
}

export default App;
