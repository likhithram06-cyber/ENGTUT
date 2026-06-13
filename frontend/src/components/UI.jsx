import Lenis from "@studio-freight/lenis";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useChat } from "../hooks/useChat";
import { useMagnet } from "../hooks/useMagnet";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { TextReveal } from "./TextReveal";
import { VoiceInput } from "./VoiceInput";

const Curtain = () => (
  <motion.div
    style={{
      position: "fixed",
      inset: 0,
      background: "var(--bg-void)",
      zIndex: 100,
      transformOrigin: "top",
    }}
    initial={{ scaleY: 0 }}
    animate={{ scaleY: 1 }}
    exit={{ scaleY: 0 }}
    transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
  />
);

const Waveform = ({ hal = false, gold = false }) => (
  <div style={{ display: "flex", gap: 3, alignItems: "center", height: 20 }}>
    {[0, 1, 2].map((i) => (
      <motion.div
        key={i}
        style={{
          width: 3,
          background: gold ? "var(--accent-warm)" : hal ? "var(--accent-hal)" : "var(--text-bone)",
          borderRadius: 2,
        }}
        animate={{ height: [6, 18, 6] }}
        transition={{
          repeat: Infinity,
          duration: 0.8,
          delay: i * 0.15,
          ease: "easeInOut",
        }}
      />
    ))}
  </div>
);

const ChipButton = ({ chip, onClick, index = 0, magnet = false }) => {
  const prefersReduced = useReducedMotion();
  const { ref: magnetRef, style: magnetStyle, onMouseMove: magnetMouseMove, onMouseLeave: magnetMouseLeave } = useMagnet(0.2);

  const button = (
    <motion.button
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        delay: index * 0.06,
        duration: 0.25,
        ease: prefersReduced ? "easeOut" : [0.34, 1.56, 0.64, 1],
      }}
      onClick={onClick}
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-hull)",
        color: "var(--text-hull)",
        fontFamily: '"Outfit", sans-serif',
        fontWeight: 500,
        fontSize: 12,
        letterSpacing: "0.02em",
        padding: "6px 14px",
        borderRadius: 9999,
        cursor: "pointer",
        transition: "all 200ms",
      }}
      whileHover={{
        borderColor: "var(--accent-warm)",
        color: "var(--text-bone)",
      }}
    >
      {chip}
    </motion.button>
  );

  if (magnet && !prefersReduced) {
    return (
      <motion.div
        ref={magnetRef}
        style={magnetStyle}
        onMouseMove={magnetMouseMove}
        onMouseLeave={magnetMouseLeave}
      >
        {button}
      </motion.div>
    );
  }

  return button;
};



const MagneticButton = ({ children, className, style, onClick, disabled, animate }) => {
  const prefersReduced = useReducedMotion();
  const { ref: magnetRef, style: magnetStyle, onMouseMove: magnetMouseMove, onMouseLeave: magnetMouseLeave } = useMagnet(0.3);

  return (
    <motion.div
      ref={prefersReduced ? null : magnetRef}
      style={prefersReduced ? {} : magnetStyle}
      onMouseMove={prefersReduced ? undefined : magnetMouseMove}
      onMouseLeave={prefersReduced ? undefined : magnetMouseLeave}
    >
      <motion.button
        onClick={onClick}
        disabled={disabled}
        className={className}
        style={style}
        animate={animate}
      >
        {children}
      </motion.button>
    </motion.div>
  );
};

export const UI = () => {
  const {
    chat,
    loading,
    message,
    chips,
    setChips,
    mode,
    setMode,
    lastUserMessage,
    chatMessages,
    splitPct,
    setSplitPct,
    isDragging,
    setIsDragging,
    userTranscription,
    avatarTranscription,
    stopSpeaking,
  } = useChat();

  const inputRef = useRef();
  const messagesRef = useRef();
  const [listening, setListening] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [curtainVisible, setCurtainVisible] = useState(false);
  const [micHovered, setMicHovered] = useState(false);
  const prevModeRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const isDraggingRef = useRef(false);
  const containerRef = useRef(null);
  const transcriptionEndRef = useRef(null);

  // Auto-listen turn-taking logic
  useEffect(() => {
    if (mode === "voice" && !loading && !message) {
      const timer = setTimeout(() => {
        setListening(true);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setListening(false);
    }
  }, [mode, loading, message]);

  // Scroll to bottom of transcription panel
  useEffect(() => {
    if (transcriptionEndRef.current) {
      transcriptionEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [userTranscription, avatarTranscription]);

  const handleDividerMouseDown = () => {
    isDraggingRef.current = true;
    setIsDragging(true);
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!isDraggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.min(75, Math.max(35, pct)));
      document.body.style.userSelect = "none";
    };
    
    const onUp = () => {
      isDraggingRef.current = false;
      setIsDragging(false);
      document.body.style.userSelect = "";
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove);
    window.addEventListener("touchend", onUp);
    
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [setSplitPct, setIsDragging]);

  const isSpeaking = !!message;
  const currentEmotion = message?.facialExpression || "neutral";
  const avatarInitial = "N";

  useEffect(() => {
    if (prevModeRef.current !== null && prevModeRef.current !== mode) {
      requestAnimationFrame(() => setCurtainVisible(true));
      const timer = setTimeout(() => setCurtainVisible(false), 400);
      prevModeRef.current = mode;
      return () => clearTimeout(timer);
    }
    prevModeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (!messagesRef.current || prefersReduced || mode !== "chat") return;
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wrapper: messagesRef.current,
      content: messagesRef.current.firstElementChild,
    });
    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [mode, prefersReduced]);

  const handleChipClick = (chip) => {
    setChips([]);
    chat(chip);
  };

  const sendMessage = () => {
    const text = inputRef.current?.value?.trim();
    if (!text || loading || message) return;
    chat(text);
    inputRef.current.value = "";
    setInputValue("");
  };

  const toggleListening = () => {
    if (loading || message) return;
    setListening((prev) => !prev);
  };

  const voiceLayout = (
    <motion.div
      key="voice"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-10"
      style={{ background: "transparent" }}
    >
      <VoiceInput listening={listening} setListening={setListening} />
      <div className="avatar-vignette" />

      {/* Chat button in the top-right corner */}
      <div className="absolute top-6 right-6 z-30 pointer-events-auto">
        <button
          onClick={() => setMode("chat")}
          style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontWeight: 600,
            fontSize: 15,
            letterSpacing: "0.12em",
            color: "var(--text-hull)",
            background: "rgba(31, 33, 45, 0.6)",
            backdropFilter: "blur(8px)",
            border: "1px solid var(--border-hull)",
            borderRadius: 9999,
            padding: "8px 20px",
            cursor: "pointer",
            transition: "all 200ms",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "var(--text-bone)";
            e.currentTarget.style.borderColor = "var(--accent-warm)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "var(--text-hull)";
            e.currentTarget.style.borderColor = "var(--border-hull)";
          }}
        >
          Chat →
        </button>
      </div>

      <div
        className="pointer-events-none flex flex-col justify-end h-full"
        style={{ padding: "0 24px 32px" }}
      >
        <div className="pointer-events-auto flex flex-col gap-4 max-w-2xl mx-auto w-full">
          
          {/* Status Badges */}
          <div className="flex justify-center items-center gap-2 mb-2">
            {listening && !loading && !isSpeaking && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold text-green-400 uppercase tracking-widest"
                style={{
                  background: "rgba(34, 197, 94, 0.15)",
                  border: "1px solid rgba(34, 197, 94, 0.3)",
                  fontFamily: '"Outfit", sans-serif',
                }}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                Listening
                <div className="ml-1 flex items-center">
                  <Waveform gold />
                </div>
              </motion.div>
            )}
            {loading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold text-amber-400 uppercase tracking-widest"
                style={{
                  background: "rgba(245, 158, 11, 0.15)",
                  border: "1px solid rgba(245, 158, 11, 0.3)",
                  fontFamily: '"Outfit", sans-serif',
                }}
              >
                <svg
                  className="animate-spin h-3.5 w-3.5 text-amber-400"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Processing
              </motion.div>
            )}
            {isSpeaking && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold text-red-400 uppercase tracking-widest"
                style={{
                  background: "rgba(239, 68, 68, 0.15)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  fontFamily: '"Outfit", sans-serif',
                }}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                Speaking
                <div className="ml-1 flex items-center">
                  <Waveform hal />
                </div>
              </motion.div>
            )}
          </div>

          {/* Glassmorphism Transcription Container */}
          <AnimatePresence mode="wait">
            {(avatarTranscription || userTranscription) && (
              <motion.div
                key={avatarTranscription ? "avatar" : "user"}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  background: "rgba(11, 12, 16, 0.45)",
                  backdropFilter: "blur(24px)",
                  WebkitBackdropFilter: "blur(24px)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "1.25rem",
                  padding: "20px 24px",
                  color: "var(--text-bone)",
                  fontFamily: '"Outfit", sans-serif',
                  fontSize: "16px",
                  lineHeight: "1.6",
                  maxHeight: "150px",
                  overflowY: "auto",
                  boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
                  position: "relative",
                  WebkitMaskImage: "linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)",
                  maskImage: "linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)",
                }}
                className="scrollbar-none"
              >
                <div style={{ textAlign: "center", fontWeight: 400, letterSpacing: "0.01em" }}>
                  {avatarTranscription ? (
                    <span>{avatarTranscription}</span>
                  ) : (
                    <span style={{ color: "rgba(227, 222, 195, 0.7)", fontStyle: "italic" }}>
                      You: "{userTranscription}"
                    </span>
                  )}
                </div>
                <div ref={transcriptionEndRef} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Control Bar */}
          <div
            className="flex items-center justify-between"
            style={{
              background: "rgba(13, 13, 21, 0.65)",
              backdropFilter: "blur(12px)",
              borderRadius: "1rem",
              padding: "12px 16px",
              border: "1px solid var(--border-hull)",
            }}
          >
            <span
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontWeight: 700,
                fontSize: 30,
                letterSpacing: "0.18em",
                color: "var(--accent-warm)",
                width: 84, // Explicit width matching the right spacer for perfect alignment
              }}
            >
              ENGTUT
            </span>

            <MagneticButton
              onClick={loading ? undefined : (isSpeaking ? stopSpeaking : toggleListening)}
              disabled={loading}
              animate={
                listening && !prefersReduced
                  ? { scale: [1, 1.12, 1] }
                  : { scale: 1 }
              }
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "var(--bg-surface)",
                border: `1px solid ${isSpeaking ? "var(--accent-hal)" : listening ? "var(--accent-warm)" : "var(--border-hull)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 200ms",
                opacity: loading ? 0.7 : 1,
              }}
            >
              <div
                onMouseEnter={() => setMicHovered(true)}
                onMouseLeave={() => setMicHovered(false)}
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isSpeaking ? (
                  micHovered ? (
                    <svg width={14} height={14} fill="var(--accent-hal)" viewBox="0 0 24 24">
                      <rect x={4} y={4} width={16} height={16} rx={2} />
                    </svg>
                  ) : (
                    <Waveform hal />
                  )
                ) : listening ? (
                  <Waveform gold />
                ) : (
                  <svg
                    width={24}
                    height={24}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="var(--text-bone)"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                    />
                  </svg>
                )}
              </div>
            </MagneticButton>

            {/* Stop button on the right slot, or spacer to maintain visual balance */}
            {isSpeaking ? (
              <button
                onClick={stopSpeaking}
                style={{
                  fontFamily: '"Bebas Neue", sans-serif',
                  fontWeight: 600,
                  fontSize: 15,
                  letterSpacing: "0.12em",
                  color: "#ff4444",
                  background: "rgba(140, 28, 28, 0.15)",
                  border: "1px solid rgba(255, 68, 68, 0.3)",
                  borderRadius: 9999,
                  padding: "8px 16px",
                  cursor: "pointer",
                  transition: "all 200ms",
                  width: 84,
                  textAlign: "center",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(140, 28, 28, 0.3)";
                  e.currentTarget.style.borderColor = "#ff4444";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(140, 28, 28, 0.15)";
                  e.currentTarget.style.borderColor = "rgba(255, 68, 68, 0.3)";
                }}
              >
                Stop ■
              </button>
            ) : (
              <div style={{ width: 84 }} />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const chatLayout = (
    <motion.div
      ref={containerRef}
      key="chat"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-10 flex"
      style={{ fontFamily: '"Outfit", sans-serif' }}
    >
      <div
        className="relative"
        style={{
          width: `${splitPct}%`,
          height: "100%",
          background: "transparent",
          flexShrink: 0,
        }}
      >
        <div className="avatar-vignette" />

        <div
          className="absolute bottom-0 left-0 right-0 z-20 flex flex-col gap-3"
          style={{ padding: 24 }}
        >
          <div className="flex items-center gap-3">
            <span
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontWeight: 500,
                fontSize: 11,
                letterSpacing: "0.28em",
                textTransform: "uppercase",
                color: "var(--text-hull)",
              }}
            >
              {loading ? "thinking" : currentEmotion}
            </span>
            {isSpeaking && <Waveform hal />}
          </div>
          <button
            onClick={() => setMode("voice")}
            style={{
              alignSelf: "flex-start",
              fontFamily: '"Bebas Neue", sans-serif',
              fontWeight: 600,
              fontSize: 15,
              letterSpacing: "0.12em",
              color: "var(--text-hull)",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-hull)",
              borderRadius: 9999,
              padding: "8px 16px",
              cursor: "pointer",
              transition: "all 200ms",
            }}
          >
            ← Voice
          </button>
        </div>
      </div>

      {/* Draggable divider */}
      <div
        onMouseDown={handleDividerMouseDown}
        onTouchStart={handleDividerMouseDown}
        style={{
          width: 5,
          cursor: "col-resize",
          background: isDragging ? "var(--accent-warm)" : "var(--border-hull)",
          flexShrink: 0,
          position: "relative",
          transition: "background 150ms",
          zIndex: 10,
        }}
        onMouseEnter={e => e.currentTarget.style.background = "var(--accent-warm)"}
        onMouseLeave={e => {
          if (!isDraggingRef.current) {
            e.currentTarget.style.background = "var(--border-hull)";
          }
        }}
      >
        {/* Drag handle dots */}
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%,-50%)",
          display: "flex", flexDirection: "column", gap: 4,
        }}>
          {[0,1,2].map(i => (
            <div key={i} style={{ width: 3, height: 3, borderRadius: "50%", background: "var(--text-hull)" }} />
          ))}
        </div>
      </div>

      <div
        className="flex flex-col"
        style={{
          flex: 1,
          height: "100%",
          background: "var(--bg-void)",
        }}
      >
        <div
          className="flex items-center justify-between"
          style={{
            padding: "20px 28px",
            borderBottom: "1px solid var(--border-hull)",
          }}
        >
          <span
            style={{
              fontFamily: '"Bebas Neue", sans-serif',
              fontWeight: 700,
              fontSize: 30,
              letterSpacing: "0.18em",
              color: "var(--accent-warm)",
            }}
          >
            ENGTUT
          </span>
          <button
            onClick={() => setMode("voice")}
            style={{
              fontFamily: '"Bebas Neue", sans-serif',
              fontWeight: 600,
              fontSize: 15,
              letterSpacing: "0.12em",
              color: "var(--text-hull)",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-hull)",
              borderRadius: 9999,
              padding: "8px 16px",
              cursor: "pointer",
              transition: "all 200ms",
            }}
          >
            Voice
          </button>
        </div>

        <div
          ref={messagesRef}
          className="flex-grow overflow-y-auto"
          style={{
            padding: "24px 28px",
            scrollbarWidth: "thin",
            scrollbarColor: "var(--border-hull) transparent",
          }}
        >
          <div className="flex flex-col gap-4">
            {chatMessages.map((msg, i) => (
              <div
                key={i}
                className={`flex flex-col ${msg.isAI ? "items-start" : "items-end"}`}
              >
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  whileHover={prefersReduced ? {} : { y: -2, transition: { duration: 0.2 } }}
                  style={{
                    maxWidth: "85%",
                    padding: "14px 18px",
                    borderRadius: "1rem",
                    fontFamily: '"Outfit", sans-serif',
                    fontWeight: 400,
                    fontSize: 14,
                    lineHeight: 1.6,
                    color: "var(--text-bone)",
                    background: msg.isAI ? "var(--bg-hull)" : "var(--bg-surface)",
                    border: msg.isAI
                      ? "none"
                      : "1px solid var(--border-hull)",
                    borderLeft: msg.isAI
                      ? "2px solid var(--accent-warm)"
                      : undefined,
                    borderBottomRightRadius: msg.isAI ? undefined : 4,
                    borderBottomLeftRadius: msg.isAI ? 4 : undefined,
                  }}
                >
                  {msg.isAI && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 8,
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          background: "var(--bg-surface)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: '"Bebas Neue", sans-serif',
                          fontSize: 10,
                          fontWeight: 700,
                          color: "var(--text-bone)",
                        }}
                      >
                        {avatarInitial}
                      </div>
                    </div>
                  )}
                  {msg.isAI ? (
                    <TextReveal text={msg.text} />
                  ) : (
                    msg.text
                  )}
                </motion.div>
                {msg.isAI &&
                  msg.chips?.length > 0 &&
                  i === chatMessages.length - 1 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {msg.chips.map((chip, ci) => (
                        <ChipButton
                          key={chip}
                          chip={chip}
                          index={ci}
                          magnet
                          onClick={() => handleChipClick(chip)}
                        />
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  alignSelf: "flex-start",
                  padding: "14px 18px",
                  borderRadius: "1rem",
                  background: "var(--bg-hull)",
                  borderLeft: "2px solid var(--accent-warm)",
                  color: "var(--text-hull)",
                  fontFamily: '"Outfit", sans-serif',
                  fontWeight: 400,
                  fontSize: 14,
                }}
              >
                Thinking…
              </motion.div>
            )}
          </div>
        </div>

        <div
          className="flex items-center gap-3"
          style={{
            background: "var(--bg-hull)",
            borderTop: "1px solid var(--border-hull)",
            padding: "16px 20px",
          }}
        >
          <input
            ref={inputRef}
            type="text"
            placeholder="Type your message…"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={loading || isSpeaking}
            style={{
              flex: 1,
              background: "var(--bg-surface)",
              border: "1px solid var(--border-hull)",
              borderRadius: 9999,
              padding: "12px 20px",
              fontFamily: '"Outfit", sans-serif',
              fontWeight: 300,
              fontSize: 14,
              color: "var(--text-bone)",
              outline: "none",
              transition: "all 200ms",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "var(--accent-warm)";
              e.currentTarget.style.boxShadow =
                "0 0 0 1px var(--accent-warm)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "var(--border-hull)";
              e.currentTarget.style.boxShadow = "none";
            }}
          />
          {isSpeaking && (
            <button
              onClick={stopSpeaking}
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontWeight: 600,
                fontSize: 15,
                letterSpacing: "0.12em",
                color: "#ff4444",
                background: "rgba(140, 28, 28, 0.15)",
                border: "1px solid rgba(255, 68, 68, 0.3)",
                borderRadius: 9999,
                padding: "8px 16px",
                cursor: "pointer",
                transition: "all 200ms",
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(140, 28, 28, 0.3)";
                e.currentTarget.style.borderColor = "#ff4444";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(140, 28, 28, 0.15)";
                e.currentTarget.style.borderColor = "rgba(255, 68, 68, 0.3)";
              }}
            >
              Stop ■
            </button>
          )}
          <AnimatePresence>
            {!isSpeaking && inputValue.trim() && (
              <motion.div
                key="send"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <MagneticButton
                  onClick={sendMessage}
                  disabled={loading}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "var(--accent-warm)",
                    color: "var(--bg-void)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    border: "none",
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width={16}
                    height={16}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </MagneticButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );

  return (
    <>
      <AnimatePresence>
        {curtainVisible && !prefersReduced && <Curtain key="curtain" />}
      </AnimatePresence>
      <AnimatePresence>
        {mode === "voice" ? voiceLayout : chatLayout}
      </AnimatePresence>
    </>
  );
};
